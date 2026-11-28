/**
 * The council call record file (data/local/validation/council-calls.jsonl) and its hash chain,
 * the same chain rule as the forward record (src/utils/forwardRecordStore.ts). Server only; the
 * record is described in src/utils/councilCalls.ts.
 */
import fs from 'fs';
import path from 'path';
import { forwardHash } from './forwardRecordStore';
import type { CouncilCallBody, CouncilCallLine } from './councilCalls';
import type { ForwardBody } from './forwardRecord';

export function councilCallsPath(dataDir: string): string {
  return path.join(dataDir, 'local', 'validation', 'council-calls.jsonl');
}

const hashOf = (prev: string, body: CouncilCallBody) => forwardHash(prev, body as unknown as ForwardBody);

export function loadCouncilCalls(file: string): { lines: CouncilCallLine[]; chainOk: boolean; badLines: number } {
  let text = '';
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch {
    return { lines: [], chainOk: true, badLines: 0 };
  }
  const lines: CouncilCallLine[] = [];
  let prev = '';
  let chainOk = true;
  let badLines = 0;
  for (const raw of text.split('\n')) {
    if (!raw.trim()) continue;
    try {
      const l = JSON.parse(raw) as CouncilCallLine;
      const { hash, ...body } = l;
      if (hashOf(prev, body) !== hash) chainOk = false;
      prev = hash;
      lines.push(l);
    } catch {
      badLines++;
      chainOk = false;
    }
  }
  return { lines, chainOk, badLines };
}

/**
 * Appends one call. Only the first report a model writes for a country on a day is kept: runs
 * repeated the same day would count one view many times over.
 */
export function appendCouncilCall(file: string, body: CouncilCallBody): boolean {
  const { lines } = loadCouncilCalls(file);
  if (lines.some((l) => l.iso3 === body.iso3 && l.at.slice(0, 10) === body.at.slice(0, 10))) return false;
  const prev = lines.length ? lines[lines.length - 1].hash : '';
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.appendFileSync(file, `${JSON.stringify({ ...body, hash: hashOf(prev, body) })}\n`, { mode: 0o600 });
  return true;
}
