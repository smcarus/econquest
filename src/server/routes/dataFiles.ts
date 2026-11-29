import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import express from 'express';
import { appendAudit } from '../../utils/auditStore';
import { RateLimiter, type Bucket } from '../../utils/requestLimits';
import { writeFileAtomic } from '../../utils/atomicWrite';
import { AUDIT_FILES, DATA_DIR } from '../config';
import { DATA_FILE_MAX_MB, DATA_FILE_SETS, dataFileSet, uploadName, type DataFilesReply } from '../../data/dataFiles';
import { dataFileDir, dataFileStatus, listDataFiles } from '../dataFileStatus';

/**
 * Menu > Settings > Data files (src/data/dataFiles.ts): list the files in each dataset's folder under
 * data/local/ with what the app made of them, add a file from the browser, remove one. Adding and
 * removing follow the API keys rule: only the computer running the app, or an administrator when
 * sign-in is on. Every add and remove goes to the audit log with the file's name, size and SHA-256.
 * Files stay on this computer; they are never in downloads or backups.
 */
export interface DataFilesDeps {
  /** True when this request may add or remove files. */
  canChange: (req: express.Request, res: express.Response) => boolean;
  /** Who did it, for the audit log. */
  who: (res: express.Response) => string;
  /** Called after a file is added or removed (the server forgets its cached connection check). */
  onChanged?: (id: string) => void;
  dataDir?: string;
}

/** Per caller, on top of the app-wide limit: reading runs every dataset's reader, so it is kept modest too. */
export const DATA_FILE_LIMITS: Record<'read' | 'write', Bucket> = {
  read: { burst: 30, perMinute: 30 },
  write: { burst: 20, perMinute: 10 },
};

const LOCKED = 'Data files can only be added or removed from the computer running the app, or by an administrator when sign-in is on.';

export function registerDataFileRoutes(app: express.Express, deps: DataFilesDeps): void {
  const dataDir = deps.dataDir ?? DATA_DIR;
  const limiter = new RateLimiter();
  const dataFilesRateLimit = (kind: keyof typeof DATA_FILE_LIMITS): express.RequestHandler => (req, res, next) => {
    const wait = limiter.take(`${req.socket.remoteAddress ?? 'unknown'}:${kind}`, DATA_FILE_LIMITS[kind]);
    if (wait > 0) {
      res.setHeader('Retry-After', String(wait));
      return res.status(429).json({ error: `Too many data file requests; try again in ${wait} seconds.` });
    }
    next();
  };

  const reply = async (req: express.Request, res: express.Response): Promise<DataFilesReply> => ({
    sets: await Promise.all(DATA_FILE_SETS.map((s) => dataFileStatus(dataDir, s))),
    canChange: deps.canChange(req, res),
  });

  app.get('/api/settings/data-files', dataFilesRateLimit('read'), async (req, res) => {
    res.json(await reply(req, res));
  });

  app.put('/api/settings/data-files/:id', dataFilesRateLimit('write'), express.raw({ type: () => true, limit: `${DATA_FILE_MAX_MB}mb` }), async (req, res) => {
    if (!deps.canChange(req, res)) return res.status(403).json({ error: LOCKED });
    const set = dataFileSet(req.params.id);
    if (!set) return res.status(400).json({ error: `Unknown dataset "${req.params.id}".` });
    const named = uploadName(set, typeof req.query.name === 'string' ? req.query.name : '');
    if (!named.ok) {
      const why =
        named.problem === 'type'
          ? `This dataset takes ${set.exts.join(', ')} files.`
          : named.problem === 'edition'
            ? 'The file name must say the edition, as the IMF names it (for example WEOOct2019all.xls).'
            : 'The file has no name.';
      return res.status(400).json({ error: why });
    }
    // express.raw gives a Buffer; anything else (an array or object from another parser) is refused.
    const raw: unknown = req.body;
    const body: Buffer = !Array.isArray(raw) && Buffer.isBuffer(raw) ? raw : Buffer.alloc(0);
    const bytes = body.byteLength;
    if (!bytes) return res.status(400).json({ error: 'The file is empty.' });
    if (bytes > set.maxMb * 1024 * 1024) return res.status(413).json({ error: `The file is larger than ${set.maxMb} MB, the most this dataset takes.` });
    // .zip and .xlsx are zip archives: refuse a file that is not one before it is saved.
    if (/\.(zip|xlsx)$/i.test(named.name) && !(body[0] === 0x50 && body[1] === 0x4b)) return res.status(400).json({ error: 'The file is not a .zip or .xlsx inside (it may be a web page saved under that name).' });
    const file = path.join(dataFileDir(dataDir, set), named.name);
    try {
      writeFileAtomic(file, body, 0o600);
    } catch (e: any) {
      return res.status(500).json({ error: `Could not save the file (${e?.code || e?.message || 'unknown error'}).` });
    }
    const sha256 = crypto.createHash('sha256').update(body).digest('hex');
    appendAudit(AUDIT_FILES, { kind: 'own_data', summary: `Added ${named.name} to data/local/${set.folder}/ (${set.name}) by ${deps.who(res)}`, detail: { dataset: set.id, file: named.name, bytes, sha256 } });
    deps.onChanged?.(set.id);
    res.json({ ...(await reply(req, res)), saved: named.name });
  });

  app.delete('/api/settings/data-files/:id/:name', dataFilesRateLimit('write'), async (req, res) => {
    if (!deps.canChange(req, res)) return res.status(403).json({ error: LOCKED });
    const set = dataFileSet(req.params.id);
    if (!set) return res.status(400).json({ error: `Unknown dataset "${req.params.id}".` });
    // Only a file the page listed: the name is matched against the folder, never joined as given.
    const hit = listDataFiles(dataDir, set).find((f) => f.name === req.params.name);
    if (!hit) return res.status(404).json({ error: `No file named "${req.params.name}" in data/local/${set.folder}/.` });
    try {
      fs.unlinkSync(path.join(dataFileDir(dataDir, set), hit.name));
    } catch (e: any) {
      return res.status(500).json({ error: `Could not remove the file (${e?.code || e?.message || 'unknown error'}).` });
    }
    appendAudit(AUDIT_FILES, { kind: 'own_data', summary: `Removed ${hit.name} from data/local/${set.folder}/ (${set.name}) by ${deps.who(res)}`, detail: { dataset: set.id, file: hit.name, bytes: hit.bytes } });
    deps.onChanged?.(set.id);
    res.json(await reply(req, res));
  });
}
