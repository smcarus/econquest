import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { addDays, callFromRun, councilRecordSentence, scoreCall, summariseCouncilCalls, weakerBaseRate, type CouncilCallBody } from '../src/utils/councilCalls';
import { appendCouncilCall, loadCouncilCalls } from '../src/utils/councilCallsStore';

/** Daily points from 2018-01-01, every day, with value f(i). */
const daily = (n: number, f: (i: number) => number) => Array.from({ length: n }, (_, i) => ({ date: addDays('2018-01-01', i), value: f(i) }));

const call = (over: Partial<CouncilCallBody> = {}): CouncilCallBody => ({
  kind: 'council_call',
  v: 1,
  at: '2024-01-02T10:00:00Z',
  iso3: 'BRA',
  countryName: 'Brazil',
  currency: 'BRL',
  reportId: 'SMCR-1.0-BRA-1',
  model: 'qwen2.5:32b',
  verdict: 'HOLD_AND_MONITOR',
  compositeRisk: 0.5,
  agents: [{ id: 'a', name: 'A', stance: 'BEARISH', confidence: 0.7 }],
  weakerProb: 0.7,
  ...over,
});

test('a call is open until its 91 days are up, then scored with a Brier score against the base rate (Wolfers lens W1)', () => {
  // A currency that weakens steadily: every 91-day window in the past ends weaker.
  const pts = daily(3000, (i) => 4 + i * 0.001);
  assert.equal(scoreCall(call(), pts, '2024-03-01').status, 'open');
  const s = scoreCall(call(), pts, '2024-06-01');
  assert.equal(s.status, 'scored');
  if (s.status !== 'scored') return;
  assert.equal(s.due, '2024-04-02');
  assert.equal(s.weaker, true);
  assert.equal(s.baseRate, 1);
  assert.equal(s.baseBrier, 0);
  assert.equal(s.stated!.brier, 0.09);
  assert.equal(s.stated!.hit, true);
});

test('the base rate uses only windows that ended before the call', () => {
  const pts = daily(3000, (i) => (i < 2000 ? 4 + i * 0.001 : 100 - i * 0.001));
  const at = addDays('2018-01-01', 2000);
  const b = weakerBaseRate(pts, at)!;
  assert.equal(b.rate, 1, 'the fall after the call does not leak into the base rate');
});

test('no rates, too little history or no stated chance: Missing or nothing to score, never a made-up score', () => {
  assert.equal(scoreCall(call(), null, '2025-01-01').status, 'missing');
  assert.equal(scoreCall(call(), daily(2200, () => 4).slice(2000), '2025-01-01').status, 'missing');
  const s = scoreCall(call({ weakerProb: null }), daily(3000, (i) => 4 + i * 0.001), '2025-01-01');
  assert.equal(s.status === 'scored' && s.stated, null);
  const sum = summariseCouncilCalls([s]);
  assert.equal(sum.statedCalls, 0);
  assert.match(councilRecordSentence(sum), /None with a stated chance has reached its 91 days/);
});

test('the summary compares with the base rate and says when there are too few calls', () => {
  const pts = daily(3000, (i) => 4 + Math.sin(i / 20));
  const scores = ['2023-01-02', '2023-02-02', '2023-03-02'].map((d) => scoreCall(call({ at: `${d}T00:00:00Z`, weakerProb: 0.5 }), pts, '2025-01-01'));
  const sum = summariseCouncilCalls(scores);
  assert.equal(sum.scored, 3);
  assert.equal(sum.statedCalls, 3);
  assert.equal(sum.statedBrier, 0.25);
  assert.ok(sum.tooFew);
  assert.match(councilRecordSentence(sum), /3 council reports recorded, 3 scored.*Brier score.*Too few scored calls to lean on/);
  assert.match(councilRecordSentence(summariseCouncilCalls([])), /No council calls recorded yet/);
});

test('only a report a model wrote, for a currency other than the dollar, is recorded; the chance is read as a share', () => {
  const run = {
    iso3: 'BRA',
    countryName: 'Brazil',
    openData: { currencyCode: 'brl' },
    subAgents: [{ agentId: 'a1', agentName: 'A', stance: 'BEARISH', confidence: 0.8 }, { agentId: 'a2', agentName: 'B', stance: 'odd', confidence: NaN }],
    supremeCouncil: { fromModel: true, reportId: 'R1', decisionVerdict: 'HOLD_AND_MONITOR', compositeRiskScore: 0.4, currencyWeakerChancePct: 62.5 },
  };
  const c = callFromRun(run, 'm', '2026-11-28T00:00:00Z')!;
  assert.equal(c.currency, 'BRL');
  assert.equal(c.weakerProb, 0.625);
  assert.deepEqual(c.agents.map((a) => [a.stance, a.confidence]), [['BEARISH', 0.8], ['NEUTRAL', null]]);
  assert.equal(callFromRun({ ...run, supremeCouncil: { ...run.supremeCouncil, fromModel: false } }, 'm'), null);
  assert.equal(callFromRun({ ...run, openData: { currencyCode: 'USD' } }, 'm'), null);
  assert.equal(callFromRun({ ...run, supremeCouncil: { ...run.supremeCouncil, currencyWeakerChancePct: null } }, 'm')!.weakerProb, null);
});

test('the record file is hash-chained, keeps one call per country per day and shows a changed line', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cc-'));
  const file = path.join(dir, 'council-calls.jsonl');
  assert.equal(appendCouncilCall(file, call()), true);
  assert.equal(appendCouncilCall(file, call({ reportId: 'again', at: '2024-01-02T18:00:00Z' })), false, 'second run the same day not kept');
  assert.equal(appendCouncilCall(file, call({ at: '2024-01-03T10:00:00Z' })), true);
  let got = loadCouncilCalls(file);
  assert.equal(got.lines.length, 2);
  assert.ok(got.chainOk);
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace('"weakerProb":0.7', '"weakerProb":0.9'));
  got = loadCouncilCalls(file);
  assert.equal(got.chainOk, false);
});
