/**
 * Replay a replication file (src/utils/replicationFile.ts), made with "Download replication file"
 * under a council answer, a what-if answer or a policy review.
 *
 *   npm run replay -- replication-review-....zip
 *   npm run replay -- file.zip --url http://localhost:3737     the running app, to read sources again
 *   npm run replay -- file.zip --offline                       recompute only, read nothing
 *   npm run replay -- file.zip --json                          the results as JSON
 *
 * 1. Checks every file against MANIFEST.txt.
 * 2. Recomputes every number the app works out without AI and says Same or Different.
 * 3. For a policy review, asks the running app for the same country's figures now and says Same,
 *    Revised or No longer answers for each.
 * AI text is not recomputed: use Re-run under the answer in the app.
 * Exits 1 when anything recomputed is Different, 0 otherwise (revised sources are reported, not failed).
 */
import fs from 'fs';
import { createHash } from 'crypto';
import { unzipSync } from 'fflate';
import { compareSources, isReplication, replayCouncil, replayReview, type ReplayCheck, type SourceCheck } from '../src/utils/replicationFile.ts';
import { stepHash } from '../src/utils/policyReviewStore.ts';
import { verifySnapshot } from '../src/utils/answerSnapshotStore.ts';
import { figureRows } from '../src/utils/csvExport.ts';
import type { ReviewStep } from '../src/utils/policyReview.ts';

const args = process.argv.slice(2);
const opt = (name: string) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const file = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--url' && args[i - 1] !== '--token');
const base = (opt('--url') || process.env.APP_URL || 'http://localhost:3000').replace(/\/$/, '');
const token = opt('--token') || process.env.APP_TOKEN;
const json = args.includes('--json');
const offline = args.includes('--offline');

const sha = (b: Uint8Array | string) => createHash('sha256').update(b).digest('hex');

export function readZip(buf: Uint8Array): Record<string, string> {
  const raw = unzipSync(buf);
  const out: Record<string, string> = {};
  for (const [name, bytes] of Object.entries(raw)) {
    if (name.endsWith('/')) continue;
    // Buffer keeps a byte-order mark (TextDecoder drops it), so the sums match the files as written.
    out[name.replace(/^[^/]+\//, '')] = Buffer.from(bytes).toString('utf8');
  }
  return out;
}

export function manifestChecks(files: Record<string, string>): ReplayCheck[] {
  const m = files['MANIFEST.txt'];
  if (!m) return [{ what: 'MANIFEST.txt', state: 'different', detail: 'missing from the zip' }];
  return m
    .split('\n')
    .filter(Boolean)
    .map((line) => {
      const [sum, name] = line.split(/\s{2}/);
      const text = files[name];
      return { what: `File: ${name}`, state: text !== undefined && sha(text) === sum ? 'same' : 'different', ...(text === undefined ? { detail: 'missing' } : sha(text) !== sum ? { detail: 'changed after export' } : {}) } as ReplayCheck;
    });
}

async function main() {
  if (!file) {
    console.error('Give the replication zip: npm run replay -- replication-....zip');
    process.exit(2);
  }
  const files = readZip(new Uint8Array(fs.readFileSync(file)));
  const rep = JSON.parse(files['replication.json'] || 'null');
  if (!isReplication(rep)) {
    console.error(`${file} is not an EconQuest replication file (no replication.json in format econquest-replication-v1).`);
    process.exit(2);
  }
  const checks: ReplayCheck[] = [...manifestChecks(files)];
  checks.push(...(rep.kind === 'review' ? replayReview(rep, (s, c, b) => stepHash(s as ReviewStep, c, b)) : replayCouncil(rep, verifySnapshot)));
  let sources: SourceCheck[] | null = null;
  let sourceNote = '';
  if (rep.kind !== 'review') sourceNote = 'Council and what-if figures are read again by asking the same question in the app (Re-run under the answer).';
  else if (offline) sourceNote = 'Sources not read again (--offline).';
  else {
    const iso3 = rep.figures[0]?.iso3;
    try {
      const r = await fetch(`${base}/api/open-data/${encodeURIComponent(iso3 || '')}`, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const j = (await r.json()) as { snapshot?: Parameters<typeof figureRows>[0] };
      if (!j.snapshot) throw new Error('no snapshot in the reply');
      sources = compareSources(rep.figures, figureRows(j.snapshot));
    } catch (e) {
      sourceNote = `Sources not read again: the app at ${base} did not answer (${(e as Error).message}). Start it or pass --url, or use --offline.`;
    }
  }
  const different = checks.filter((c) => c.state === 'different');
  if (json) {
    console.log(JSON.stringify({ file, kind: rep.kind, title: rep.title, app: rep.app, made: rep.made, checks, sources, sourceNote, ai: rep.ai.map((p) => ({ part: p.part, model: p.model })) }, null, 2));
  } else {
    console.log(`${rep.title}\n${rep.kind === 'review' ? 'Policy review' : rep.kind === 'whatif' ? 'What-if answer' : 'Council answer'}, exported ${rep.made.slice(0, 10)} by EconQuest ${rep.app}\n`);
    console.log('Recomputed without AI:');
    for (const c of checks) console.log(`  ${c.state === 'same' ? 'Same     ' : 'Different'}  ${c.what}${c.detail ? ` (${c.detail})` : ''}`);
    if (sources) {
      console.log('\nSources read again:');
      const word = { same: 'Same            ', revised: 'Revised         ', gone: 'No longer answers' } as const;
      for (const s of sources) console.log(`  ${word[s.state]}  ${s.ref ? `[${s.ref}] ` : ''}${s.label}: ${s.stored}${s.state === 'revised' ? ` now ${s.now}` : ''}`);
    }
    if (sourceNote) console.log(`\n${sourceNote}`);
    for (const p of rep.ai) console.log(`\nAI text not recomputed: ${p.part}, written by ${p.model ?? 'no named model'}.`);
    console.log(`\n${checks.length - different.length} of ${checks.length} recomputed checks Same${different.length ? `, ${different.length} Different` : ''}.`);
  }
  if (different.length) process.exit(1);
}

if (process.argv[1] && /replay\.ts$/.test(process.argv[1])) void main();
