/**
 * UNHCR refugee population statistics per country (PP4, src/utils/displacement.ts), kept in
 * data/live/unhcr.json. Yearly figures, so each country is asked again after 7 days; a failed ask is
 * not repeated for 30 minutes, and what was saved before is kept.
 */
import fs from 'fs';
import path from 'path';
import { DATA_DIR } from '../config';
import { parseUnhcr, unhcrUrl, type UnhcrSaved } from '../../utils/displacement';
import { describeNetworkError } from '../../utils/connectionCheck';
import { writeFileAtomic } from '../../utils/atomicWrite';

type UnhcrFile = { countries: Record<string, UnhcrSaved> };
const REFRESH_MS = 7 * 24 * 60 * 60 * 1000;
const RETRY_MS = 30 * 60 * 1000;
const TIMEOUT_MS = 20000;
const triedAt = new Map<string, number>();
const inFlight = new Map<string, Promise<UnhcrSaved | null>>();

function unhcrFile(): string {
  return path.join(DATA_DIR, 'live', 'unhcr.json');
}

export function loadUnhcrFile(): UnhcrFile {
  try {
    const f = JSON.parse(fs.readFileSync(unhcrFile(), 'utf8')) as UnhcrFile;
    if (f?.countries && typeof f.countries === 'object') return f;
  } catch {
    // never pulled
  }
  return { countries: {} };
}

async function getRows(url: string) {
  const res = await fetch(url, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const rows = parseUnhcr(await res.json());
  if (!rows) throw new Error('unexpected answer');
  return rows;
}

/** The saved UNHCR figures for a country, asking UNHCR first when they are missing or a week old. */
export function fetchUnhcr(iso3: string): Promise<UnhcrSaved | null> {
  const key = String(iso3 || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3);
  if (key.length !== 3) return Promise.resolve(null);
  const file = loadUnhcrFile();
  const saved = file.countries[key] ?? null;
  const fresh = saved && Date.now() - Date.parse(saved.pulledAt) < REFRESH_MS;
  if (fresh || Date.now() - (triedAt.get(key) || 0) < RETRY_MS) return Promise.resolve(saved);
  const running = inFlight.get(key);
  if (running) return running;
  triedAt.set(key, Date.now());
  const year = new Date().getUTCFullYear();
  const job = (async () => {
    try {
      const [asylum, origin] = await Promise.all([getRows(unhcrUrl(key, 'asylum', year)), getRows(unhcrUrl(key, 'origin', year))]);
      const entry: UnhcrSaved = { pulledAt: new Date().toISOString(), asylum, origin };
      const now = loadUnhcrFile();
      now.countries[key] = entry;
      fs.mkdirSync(path.dirname(unhcrFile()), { recursive: true });
      writeFileAtomic(unhcrFile(), JSON.stringify(now));
      return entry;
    } catch (e) {
      console.warn(`[UNHCR] ${key}: ${describeNetworkError(e, TIMEOUT_MS)}`);
      return saved;
    } finally {
      inFlight.delete(key);
    }
  })();
  inFlight.set(key, job);
  return job;
}
