import test from 'node:test';
import assert from 'node:assert/strict';
import { TOO_OLD_MONTHS, ageNote, tooOldNote, verdictAge } from '../src/utils/verdictAge.ts';
import { economistBrief } from '../src/utils/countryNotes.ts';
import { policySignal } from '../src/utils/divergences.ts';
import { regimeFor } from '../src/utils/regimeQuadrant.ts';
import { buildBaselineOpenData } from '../src/data/presetsAndBaselines.ts';
import { markLive } from './helpers/live.ts';

const NOW = new Date('2026-12-02T00:00:00Z');

test('a monthly figure is current, older than usual, or too old to judge from', () => {
  assert.deepEqual(verdictAge('2026-10', NOW), { period: '2026-10', yearly: false, months: 2, stale: false, tooOld: false });
  assert.equal(verdictAge('2026-03', NOW)!.stale, true);
  assert.equal(verdictAge('2026-03', NOW)!.tooOld, false);
  assert.equal(verdictAge('2022-03', NOW)!.tooOld, true);
  assert.equal(verdictAge('2024-12', NOW)!.months, TOO_OLD_MONTHS);
  assert.equal(verdictAge('2024-12', NOW)!.tooOld, true);
  assert.equal(verdictAge(undefined, NOW), undefined);
  assert.equal(verdictAge('soon', NOW), undefined);
});

test('a yearly average is judged on its year', () => {
  assert.equal(verdictAge('2026', NOW)!.stale, false);
  assert.equal(verdictAge('2025', NOW)!.stale, true);
  assert.equal(verdictAge('2025', NOW)!.tooOld, false);
  assert.equal(verdictAge('2024', NOW)!.tooOld, true);
});

test('the notes name the date in plain words', () => {
  assert.equal(ageNote(verdictAge('2026-10', NOW), 'inflation'), '');
  assert.match(ageNote(verdictAge('2026-03', NOW), 'inflation'), /The inflation figure is for Mar 2026, 9 months old, so read this with that date\./);
  assert.match(ageNote(verdictAge('2025', NOW), 'inflation'), /uses the 2025 yearly average because no monthly inflation figure is held/);
  assert.equal(tooOldNote(verdictAge('2022-03', NOW)!, 'inflation', 'whether monetary policy is tight or loose'), 'The latest inflation figure is from Mar 2022, too old to judge whether monetary policy is tight or loose.');
});

function ghanaLike(cpiYear: string) {
  const openData = buildBaselineOpenData('GHA');
  openData.dataStatus = { verifiedLiveSources: [], checkedAt: '2026-12-01T00:00:00Z' } as never;
  openData.imfIndicators.cpiInflationPct = 14.2;
  openData.imfIndicators.years = { ...(openData.imfIndicators.years || {}), 'imf.cpiInflationPct': cpiYear } as never;
  openData.monetaryAndMarket.policyRatePct = 14;
  markLive(openData, ['imf.cpiInflationPct', 'market.policyRatePct']);
  return { iso3: 'GHA', countryName: 'Ghana', openData } as never;
}

test('Summary: the policy verdict says when it rests on last year\'s average', () => {
  const lines = economistBrief(ghanaLike('2025'), NOW, []).judgements.join('\n');
  assert.match(lines, /Real interest rates are negative/);
  assert.match(lines, /uses the 2025 yearly average because no monthly inflation figure is held/);
});

test('Summary: no policy verdict from an average two years old', () => {
  const lines = economistBrief(ghanaLike('2024'), NOW, []).judgements.join('\n');
  assert.doesNotMatch(lines, /Real interest rates are negative|Monetary policy is/);
  assert.match(lines, /The latest inflation figure is from the 2024 yearly average, too old to judge whether monetary policy is tight or loose\./);
});

test('Summary: a stale monthly figure is dated in the verdict', () => {
  const peer = { iso3: 'GHA', oecdCpi: { iso3: 'GHA', month: '2026-03', yoyPct: 20, basis: 'imf', pulledAt: '2026-12-01T00:00:00Z' } } as never;
  const lines = economistBrief(ghanaLike('2025'), NOW, [peer]).judgements.join('\n');
  assert.match(lines, /The inflation figure is for Mar 2026, 9 months old/);
});

test('Compare: no "Behind the curve" from inflation four years old', () => {
  const row = { iso3: 'RUS', countryName: 'Russia', policyRatePct: 14, cpiInflationPct: 16.7, cpiSource: 'oecd', cpiMonth: '2022-03', policyRateSource: 'bis' } as never;
  assert.equal(policySignal(row, NOW), null);
  const fresh = { ...(row as object), cpiMonth: '2026-10' } as never;
  assert.equal(policySignal(fresh, NOW)?.label, 'Behind the curve');
});

test('Quadrant: a country whose inflation month is years old is not placed', () => {
  const row = { iso3: 'JPN', countryName: 'Japan', oecdCli: { month: '2026-05', change6m: 0.27 }, oecdCpi: { month: '2021-06', change3mPts: -0.1 } } as never;
  const res = regimeFor(row, NOW);
  assert.equal(res.ok, false);
  assert.match((res as { missing: string[] }).missing.join(' '), /a monthly inflation figure newer than 2 years \(the latest is Jun 2021\)/);
  const fresh = { ...(row as object), oecdCpi: { month: '2026-04', change3mPts: -0.1 } } as never;
  assert.equal(regimeFor(fresh, NOW).ok, true);
});
