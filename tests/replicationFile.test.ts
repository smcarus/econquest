import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { zipSync, strToU8 } from 'fflate';
import type { PolicyReview, ReviewFrame } from '../src/utils/policyReview';
import type { OptionsStep, PolicyOption } from '../src/utils/reviewOptions';
import { buildDiagnosis, DIAGNOSIS_FIELDS } from '../src/utils/reviewDiagnosis';
import { FIGURES_HEADER, type Cell } from '../src/utils/csvExport';
import { stepHash } from '../src/utils/policyReviewStore';
import { buildSnapshot, verifySnapshot } from '../src/utils/answerSnapshotStore';
import { compareSources, councilReplication, isReplication, replayCouncil, replayReview, replicationFiles, reviewReplication, type ReviewReplication } from '../src/utils/replicationFile';
import { manifestChecks, readZip } from '../scripts/replay';
import type { AgentAnswer } from '../src/utils/askCouncil';

const sha = (t: string) => createHash('sha256').update(t).digest('hex');
const col = (n: string) => FIGURES_HEADER.indexOf(n);
const VALUES: Record<string, number> = { 'imf.cpiInflationPct': 4.4, 'market.policyRatePct': 10.5, 'imf.realGdpGrowthPct': 2.1, 'market.sovereign10YBondYieldPct': 12.0 };
const rows: Cell[][] = DIAGNOSIS_FIELDS.map((d) => {
  const r: Cell[] = FIGURES_HEADER.map(() => '');
  const v = VALUES[d.field];
  r[col('iso3')] = 'BRA';
  r[col('field')] = d.field;
  r[col('figure')] = d.field;
  r[col('value')] = v ?? '';
  r[col('status')] = v === undefined ? 'Missing' : 'Live';
  r[col('period')] = '2026';
  r[col('source')] = 'IMF WEO, 2026';
  return r;
});
const d = buildDiagnosis(rows, { iso3: 'BRA', asOf: '2026-11-01', pullDate: '2026-10-30', pulledAt: '2026-10-30T06:00:00Z', incomplete: false });
const frame: ReviewFrame = { iso3: 'BRA', problem: 'Inflation is above target.', goal: { indicator: 'Inflation', direction: 'lower' }, constraints: [], asOf: '2026-11-01' };
const opt = (rank: number, title: string): PolicyOption => ({ rank, title, lever: 'fiscal', how: 'h', effect: 'e', timeToEffect: 't', tradeoffs: 'x', whoBears: 'w', mustBeTrue: 'm', risks: 'r', refs: [1], views: {}, fromUser: false });
const o: OptionsStep = { templateVersion: 'v', model: 'qwen2.5:32b', temperature: 0, promptHash: 'p', options: [opt(1, 'Hold rates'), opt(2, 'Raise rates')], ranking: '', gaps: [], userOptions: [], removed: [] };

function review(): ReviewReplication['review'] {
  const steps: PolicyReview['steps'] = {};
  let prev: string | undefined;
  for (const [step, content] of [['frame', frame], ['diagnose', d], ['options', o]] as const) {
    const hash = stepHash(step, content, prev);
    steps[step] = { content, savedAt: '2026-11-01T00:00:00Z', hash, ...(prev ? { basedOn: prev } : {}) };
    prev = hash;
  }
  return { id: 'r1', title: 'BRA: lower Inflation (as of 2026-11-01)', templateVersion: 'policy-review-v1', steps };
}

test('review replication: figures as stored, AI marked, and replay gives Same for everything', async () => {
  const rep = reviewReplication(review(), '0.3.0 (abc1234)', new Date('2026-11-29T12:00:00Z'));
  assert.ok(isReplication(rep));
  assert.equal(rep.figures.find((f) => f.field === 'imf.cpiInflationPct')?.value, '4.4');
  assert.equal(rep.ai[0].model, 'qwen2.5:32b');
  assert.ok(rep.outputs.optionsBrief?.length);
  assert.equal(rep.outputs.readings?.find((r) => r.id === 'real_policy_rate')?.value, 6.1);
  const checks = replayReview(JSON.parse(JSON.stringify(rep)), stepHash as never);
  assert.ok(checks.length >= 6);
  assert.deepEqual(checks.filter((c) => c.state !== 'same'), []);
});

test('review replication: a changed figure or line is caught as Different', () => {
  const rep = JSON.parse(JSON.stringify(reviewReplication(review(), 'x'))) as ReviewReplication;
  const fig = (rep.review.steps.diagnose!.content as typeof d).figures.find((f) => f.field === 'market.policyRatePct')!;
  fig.value = 11;
  rep.outputs.optionsBrief![0] = 'Something else';
  const bad = replayReview(rep, stepHash as never).filter((c) => c.state === 'different').map((c) => c.what);
  assert.ok(bad.includes('Step hash: diagnose'));
  assert.ok(bad.includes('Reading: Real policy rate'));
  assert.ok(bad.some((w) => w.startsWith('Options brief')));
});

test('sources read again: Same, Revised, No longer answers', () => {
  const rep = reviewReplication(review(), 'x');
  const now = rows.map((r) => [...r]);
  now.find((r) => r[col('field')] === 'imf.cpiInflationPct')![col('value')] = 4.6;
  const gone = now.find((r) => r[col('field')] === 'market.sovereign10YBondYieldPct')!;
  gone[col('status')] = 'Missing';
  const by = Object.fromEntries(compareSources(rep.figures, now).map((s) => [s.label, s.state]));
  assert.equal(by['imf.cpiInflationPct'], 'revised');
  assert.equal(by['market.policyRatePct'], 'same');
  assert.equal(by['market.sovereign10YBondYieldPct'], 'gone');
});

test('council replication: hashes check out and every number in the AI text traces to a figure', () => {
  const answers = [{ id: 'cb', name: 'Central Bank Watcher', why: '', missing: [], findings: [{ iso3: 'BRA', countryName: 'Brazil', reading: 'r', weight: 1, figures: [{ label: 'Policy rate', value: '10.5%', source: 'BCB, Nov 2026', tag: 'live' }] }] }] as unknown as AgentAnswer[];
  const snap = buildSnapshot({
    inputs: { question: 'Is policy tight in Brazil?', earlier: [], askedAt: '2026-11-29T12:00:00Z', asOf: null, answers },
    settings: { step: 'COUNCIL_SYNTHESIS', mode: 'summary', providerMode: 'ollama', model: 'qwen2.5:32b', temperature: 0, seed: 42, templateHash: 't', promptHash: 'p' },
    output: { provider: 'Local Ollama', brief: { headline: 'Yes: the policy rate is 10.5%.', points: ['It is 99 points above.'], disagreements: [], gaps: [] }, removed: 0, contradicted: 0 },
    via: 'test',
  });
  const rep = councilReplication(snap, 'x');
  assert.equal(rep.kind, 'council');
  assert.equal(rep.figures[0].value, '10.5%');
  const checks = replayCouncil(JSON.parse(JSON.stringify(rep)), verifySnapshot);
  assert.equal(checks[0].state, 'same');
  assert.equal(checks[1].state, 'same');
  assert.equal(checks.find((c) => c.what.includes('10.5%'))?.state, 'same');
  assert.equal(checks.find((c) => c.what.includes('99 points'))?.state, 'different');
});

test('zip: manifest matches, and a changed file is caught', async () => {
  const files = await replicationFiles(reviewReplication(review(), 'x'), sha);
  assert.deepEqual(Object.keys(files).sort(), ['MANIFEST.txt', 'README.md', 'ai.md', 'figures.csv', 'replication.json', 'rules.md']);
  const zip = zipSync(Object.fromEntries(Object.entries(files).map(([n, t]) => [`stem/${n}`, strToU8(t)])));
  const back = readZip(zip);
  assert.ok(manifestChecks(back).every((c) => c.state === 'same'));
  back['figures.csv'] += 'x';
  assert.equal(manifestChecks(back).find((c) => c.what === 'File: figures.csv')?.state, 'different');
  assert.match(files['ai.md'], /Written by the AI model qwen2\.5:32b/);
});
