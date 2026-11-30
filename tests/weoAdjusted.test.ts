import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { originDay, weoAdjustedCases, yearSoFar } from '../src/utils/weoAdjusted';
import { judgeForecast, type ForecastSpec } from '../src/utils/forecastEval';
import { imfBasedRun } from '../src/utils/forecastEvalRun';
import { combine, inverseMseWeights, weoCombinedCases } from '../src/utils/weoCombined';
import { seededRandom } from '../src/utils/backtest';
import type { WeoVintageStore } from '../src/utils/weoVintages';

const read = (f: string) => JSON.parse(fs.readFileSync(new URL(`../docs/validation/forecasts/${f}`, import.meta.url), 'utf8'));

test('origin day: the end of the month lagMonths after the edition', () => {
  assert.equal(originDay('2019-04', 2), '2019-06-30');
  assert.equal(originDay('2019-10', 2), '2019-12-31');
  assert.equal(originDay('2019-11', 3), '2020-02-29');
});

test('year so far, monthly inflation: the average of the months out by the day, from January on', () => {
  const pts = [
    { date: '2019-01', value: 2 },
    { date: '2019-02', value: 4 },
    { date: '2019-03', value: 6 },
  ];
  // March counts as out 30 days after it ends (30 April).
  assert.deepEqual(yearSoFar('cpi_yoy_m', pts, 2019, '2019-04-29', 30), { value: 3, share: 2 / 12 });
  assert.deepEqual(yearSoFar('cpi_yoy_m', pts, 2019, '2019-04-30', 30), { value: 4, share: 3 / 12 });
  assert.equal(yearSoFar('cpi_yoy_m', pts, 2020, '2020-12-31', 30), null);
});

test('year so far, quarterly GDP: chained levels, year-to-date average against the same quarters a year earlier', () => {
  const pts: Array<{ date: string; value: number }> = [];
  for (const y of [2018, 2019]) for (let q = 1; q <= 4; q++) pts.push({ date: `${y}-Q${q}`, value: 1 });
  // Steady 1% a quarter: any year-to-date growth is 1.01^4 - 1.
  const two = yearSoFar('gdp_qoq', pts, 2019, '2019-08-29', 60)!;
  assert.equal(two.share, 0.5);
  assert.ok(Math.abs(two.value - (Math.pow(1.01, 4) - 1) * 100) < 1e-9);
  // Q2 2019 is not out until 60 days after 30 June.
  assert.equal(yearSoFar('gdp_qoq', pts, 2019, '2019-08-28', 60)!.share, 0.25);
  // A missing quarter in the year before breaks the chain: nothing is filled in.
  assert.equal(yearSoFar('gdp_qoq', pts.filter((p) => p.date !== '2018-Q3'), 2019, '2019-12-31', 60), null);
});

/** IMF projects last year's inflation for this year; the monthly figures show the real path. */
function world(countries = 30) {
  const rand = seededRandom(7);
  const truth: Record<string, Record<number, number>> = {};
  const monthly: Array<{ iso3: string; points: Array<{ date: string; value: number }> }> = [];
  for (let c = 0; c < countries; c++) {
    const iso = `C${String.fromCharCode(65 + Math.floor(c / 26))}${String.fromCharCode(65 + (c % 26))}`;
    truth[iso] = {};
    let v = 3;
    for (let y = 1990; y <= 2022; y++) truth[iso][y] = v = Math.max(0, 0.5 * v + 1.5 + 3 * (rand() - 0.5));
    const points = [];
    for (let y = 1990; y <= 2022; y++) for (let m = 1; m <= 12; m++) points.push({ date: `${y}-${String(m).padStart(2, '0')}`, value: truth[iso][y] + 0.3 * (rand() - 0.5) });
    monthly.push({ iso3: iso, points });
  }
  const editions = [] as WeoVintageStore['editions'];
  for (let y = 2000; y <= 2022; y++) {
    for (const mo of ['04', '10']) {
      const rows: WeoVintageStore['editions'][number]['rows'] = {};
      for (const iso of Object.keys(truth)) {
        const years: Record<string, number> = {};
        for (let t = 1990; t <= y - 1; t++) years[String(t)] = truth[iso][t];
        years[String(y)] = truth[iso][y - 1];
        years[String(y + 1)] = truth[iso][y - 1];
        rows[iso] = { PCPIPCH: { estimatesAfter: y - 1, years } };
      }
      editions.push({ vintage: `${y}-${mo}`, publishedBy: `${y}-${mo}-${mo === '04' ? '30' : '31'}`, file: `WEO${mo}${y}.xls`, rows });
    }
  }
  return { store: { editions, skipped: [] } as WeoVintageStore, monthly, truth };
}

const spec = (over: Partial<ForecastSpec> = {}): ForecastSpec => ({
  id: 't', version: 1, registeredOn: '', registeredBy: '', hypothesis: '', target: 'cpi_weo_imf_adjusted_a',
  params: { lagMonths: 2, releaseLagDays: 30, minFit: 40 }, benchmark: 'imf', horizons: [1], sample: { from: '2002-01' },
  passMark: { maxRelRmse: 0.95, maxPValue: 0.1, minSeriesShare: 0.5, minCasesPerHorizon: 100, minYears: 8 }, knownLimits: [], ...over,
});

test('corrected IMF projection: learns the IMF miss from the months out since, beats the projection alone, uses only published outturns', () => {
  const { store, monthly } = world();
  const s = spec();
  const cases = weoAdjustedCases(store, 'PCPIPCH', 'cpi_yoy_m', monthly, s);
  assert.ok(cases.length > 300);
  for (const c of cases) {
    assert.equal(c.h, 1);
    assert.equal(c.others!.imf, c.bench.mean);
    // The outturn of the target year is first marked actual in the next year's April edition; the
    // first cases need 40 such outturns before the correction is fitted.
    assert.ok(c.origin >= '2002-01');
  }
  const v = judgeForecast(s, 'h', cases, 'd');
  assert.equal(v.status, 'passed', v.verdict);
  assert.ok(v.horizons[0].relRmse < 0.8);
  // The first fitted cases come only once 40 past outturns were published by the origin day.
  const first = cases.map((c) => c.origin).sort()[0];
  assert.ok(first >= '2003-04', first);
});

test('a country without monthly figures is left out, not filled in', () => {
  const { store, monthly } = world(30);
  const cases = weoAdjustedCases(store, 'PCPIPCH', 'cpi_yoy_m', monthly.slice(0, 29), spec());
  assert.ok(!cases.some((c) => c.where === monthly[29].iso3));
});

test('the runner needs saved WEO editions and the IMF projection as benchmark', () => {
  const s = spec();
  assert.match((imfBasedRun(s, undefined, []) as { problem: string }).problem, /no past WEO editions/);
  assert.match((imfBasedRun({ ...s, benchmark: 'mean' }, world().store, []) as { problem: string }).problem, /benchmark imf/);
  const { store, monthly } = world();
  const got = imfBasedRun(s, store, monthly.map((m) => ({ iso3: m.iso3, cpi: m.points })));
  assert.ok('cases' in got && got.cases.length > 0 && /IMF projection as the base/.test(got.data));
});

test('the registered corrected-IMF tests: in the manifest, judged against the IMF, the year in progress only', () => {
  const manifest = read('manifest.json').files;
  for (const [f, target] of [['gdp_imf_adjusted.json', 'gdp_weo_imf_adjusted_a'], ['cpi_imf_adjusted.json', 'cpi_weo_imf_adjusted_a']]) {
    const s = read(f) as ForecastSpec;
    assert.ok(manifest[f], f);
    assert.equal(s.target, target);
    assert.equal(s.benchmark, 'imf');
    assert.deepEqual(s.horizons, [1]);
    assert.equal(s.params.lagMonths, 2);
    assert.equal(s.passMark.maxRelRmse, 0.95);
  }
  assert.equal(read('cpi_imf_adjusted.json').params.maxAbsValue, 40);
});

/* ------------------------------------------------------------------ combination (weoCombined.ts) */

test('combination weights: 1 / past mean squared error, only for parts with enough past cases', () => {
  const past = [
    { actual: 2, parts: { imf: 1, ar: 4 } },
    { actual: 2, parts: { imf: 3, ar: 0 } },
    { actual: 2, parts: { imf: 2, drift: 2.5 } },
  ];
  const w = inverseMseWeights(past, 2);
  assert.ok(Math.abs(w.imf! - 3 / 2) < 1e-12);
  assert.ok(Math.abs(w.ar! - 2 / 8) < 1e-12);
  assert.equal(w.drift, undefined);
  // A part the case lacks is left out and the rest reweighted.
  assert.ok(Math.abs(combine({ imf: 2, ar: 4 }, w)! - (1.5 * 2 + 0.25 * 4) / 1.75) < 1e-12);
  assert.equal(combine({ drift: 1 }, w), undefined);
});

test('combination: weighted towards the parts that did well, beats the IMF alone, equal average reported beside', () => {
  const { store, monthly } = world();
  const s = spec({ target: 'cpi_weo_combined_a', horizons: [1, 2], params: { lagMonths: 2, releaseLagDays: 30, minFit: 40, arMaxLag: 2, arWindow: 18, arMinTrain: 10, minWeightCases: 40 } });
  const cases = weoCombinedCases(store, 'PCPIPCH', 'cpi_yoy_m', monthly, s);
  assert.ok(cases.length > 300);
  assert.ok(cases.every((c) => c.bench.mean === c.others!.imf && Number.isFinite(c.others!.equal)));
  const v = judgeForecast(s, 'h', cases.filter((c) => c.h === 1), 'd');
  assert.equal(v.horizons[0].cases > 0, true);
  assert.ok(v.horizons[0].relRmse < 1, v.verdict);
  assert.ok(v.horizons[0].alsoAgainst!.some((a) => a.benchmark === 'equal'));
  const eq = weoCombinedCases(store, 'PCPIPCH', 'cpi_yoy_m', monthly, { ...s, params: { ...s.params, equalWeights: 1 } });
  const one = eq.find((c) => c.h === 1)!;
  assert.ok(Math.abs(one.model.mean - one.others!.equal!) < 1e-9);
  const got = imfBasedRun(s, store, monthly.map((m) => ({ iso3: m.iso3, cpi: m.points })));
  assert.ok('cases' in got && /past-accuracy-weighted average/.test(got.data));
});

test('the registered combination tests: in the manifest, judged against the IMF, weights from past accuracy', () => {
  const manifest = read('manifest.json').files;
  for (const [f, target, src] of [['gdp_imf_combined.json', 'gdp_weo_combined_a', 'gdp_weo_realtime.json'], ['cpi_imf_combined.json', 'cpi_weo_combined_a', 'cpi_weo_realtime.v2.json']]) {
    const s = read(f) as ForecastSpec;
    const ar = read(src) as ForecastSpec;
    assert.ok(manifest[f], f);
    assert.equal(s.target, target);
    assert.equal(s.benchmark, 'imf');
    assert.equal(s.params.equalWeights, undefined);
    // The AR part is the registered yearly AR.
    assert.equal(s.params.arMaxLag, ar.params.maxLag);
    assert.equal(s.params.arWindow, ar.params.window);
    assert.equal(s.params.arMinTrain, ar.params.minTrain);
    // The correction part repeats the corrected-IMF test's settings.
    const adj = read(f.replace('combined', 'adjusted')) as ForecastSpec;
    for (const k of ['lagMonths', 'releaseLagDays', 'minFit', 'maxAbsValue']) assert.equal(s.params[k], adj.params[k], `${f} ${k}`);
  }
});

test('two-part combination: only the IMF and the corrected projection, only where the correction exists', () => {
  const { store, monthly } = world();
  const s = spec({ target: 'cpi_weo_combined_a', params: { lagMonths: 2, releaseLagDays: 30, minFit: 40, minWeightCases: 40, imfAdjustedOnly: 1 } });
  const adj = weoAdjustedCases(store, 'PCPIPCH', 'cpi_yoy_m', monthly.slice(0, 20), s);
  const cases = weoCombinedCases(store, 'PCPIPCH', 'cpi_yoy_m', monthly.slice(0, 20), s);
  assert.ok(cases.length > 100);
  const byKey = new Map(adj.map((c) => [`${c.where}|${c.origin}`, c.model.mean]));
  for (const c of cases) {
    const a = byKey.get(`${c.where}|${c.origin}`);
    assert.ok(a !== undefined, 'a case without the correction is left out');
    assert.ok(Math.abs(c.others!.equal! - (a + c.bench.mean) / 2) < 1e-9);
    // The weighted average lies between its two parts.
    assert.ok(c.model.mean >= Math.min(a, c.bench.mean) - 1e-9 && c.model.mean <= Math.max(a, c.bench.mean) + 1e-9);
  }
  const got = imfBasedRun(s, store, monthly.map((m) => ({ iso3: m.iso3, cpi: m.points })));
  assert.ok('cases' in got && /average of the IMF projection and the corrected IMF projection/.test(got.data));
});

test('the registered two-part combinations: in the manifest, the corrected-IMF settings, the year in progress only', () => {
  const manifest = read('manifest.json').files;
  for (const g of ['gdp', 'cpi']) {
    const s = read(`${g}_imf_adjusted_combined.json`) as ForecastSpec;
    const adj = read(`${g}_imf_adjusted.json`) as ForecastSpec;
    assert.ok(manifest[`${g}_imf_adjusted_combined.json`]);
    assert.equal(s.target, `${g}_weo_combined_a`);
    assert.equal(s.benchmark, 'imf');
    assert.equal(s.params.imfAdjustedOnly, 1);
    assert.equal(s.params.equalWeights, undefined);
    assert.deepEqual(s.horizons, [1]);
    for (const k of Object.keys(adj.params)) assert.equal(s.params[k], adj.params[k], `${g} ${k}`);
    assert.deepEqual(s.passMark, adj.passMark);
  }
});

test('the rule for the app: fitted on every past case, with each country\'s year so far on the day', async () => {
  const { weoCorrectionRule, applyImfCorrection } = await import('../src/utils/weoAdjusted');
  const { store, monthly } = world();
  const rule = weoCorrectionRule(store, 'PCPIPCH', 'cpi_yoy_m', monthly, spec(), '2022-05-31')!;
  assert.ok(rule && rule.n > 300);
  assert.equal(rule.through, '2021-10');
  // Jan-Apr 2022 out by 31 May under the 30-day lag.
  const s0 = rule.sofar[monthly[0].iso3];
  assert.equal(s0.year, 2022);
  assert.equal(s0.share, 4 / 12);
  assert.equal(applyImfCorrection({ a: 0.5, b: 0.6 }, 3, { value: 5, share: 0.5 }), 3 + 0.5 + 0.6 * 0.5 * 2);
  assert.equal(applyImfCorrection({ a: 0.5, b: 0.6 }, 3, undefined), 3.5);
});
