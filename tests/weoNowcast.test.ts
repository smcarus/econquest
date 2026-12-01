import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { weoNowcastCases, yearGrowthFromQuarters } from '../src/utils/weoNowcast';
import { imfBasedRun } from '../src/utils/forecastEvalRun';
import { seededRandom } from '../src/utils/backtest';
import type { CountryData } from '../src/utils/forecastCases';
import type { ForecastSpec } from '../src/utils/forecastEval';
import type { WeoVintageStore } from '../src/utils/weoVintages';

const read = (f: string) => JSON.parse(fs.readFileSync(new URL(`../docs/validation/forecasts/${f}`, import.meta.url), 'utf8'));

test('yearly growth from quarters: average level of the year over the year before', () => {
  const q = new Map<string, number>();
  for (const y of [2018, 2019]) for (let i = 1; i <= 4; i++) q.set(`${y}-Q${i}`, 1);
  assert.ok(Math.abs(yearGrowthFromQuarters(q, 2019)! - (Math.pow(1.01, 4) - 1) * 100) < 1e-9);
  q.delete('2019-Q4');
  assert.equal(yearGrowthFromQuarters(q, 2019), null);
});

/** GDP growth follows the monthly activity index; the IMF projects last year's growth. */
function world() {
  const rand = seededRandom(3);
  const data: CountryData[] = [];
  const truth: Record<string, Record<number, number>> = {};
  for (let c = 0; c < 3; c++) {
    const iso = ['FRA', 'DEU', 'ITA'][c];
    const activity: Array<{ date: string; value: number }> = [];
    const gdpQoq: Array<{ date: string; value: number }> = [];
    let level = 100;
    let g = 0.5;
    for (let y = 1995; y <= 2021; y++) {
      for (let q = 1; q <= 4; q++) {
        g = 0.5 * g + 0.25 + (rand() - 0.5);
        for (let m = 0; m < 3; m++) {
          level *= 1 + g / 300;
          activity.push({ date: `${y}-${String((q - 1) * 3 + m + 1).padStart(2, '0')}`, value: level });
        }
        gdpQoq.push({ date: `${y}-Q${q}`, value: g });
      }
    }
    data.push({ iso3: iso, gdpQoq, activity });
    const map = new Map(gdpQoq.map((p) => [p.date, p.value]));
    truth[iso] = {};
    for (let y = 1996; y <= 2021; y++) truth[iso][y] = yearGrowthFromQuarters(map, y)!;
  }
  const editions = [] as WeoVintageStore['editions'];
  for (let y = 2006; y <= 2021; y++) {
    for (const mo of ['04', '10']) {
      const rows: WeoVintageStore['editions'][number]['rows'] = {};
      for (const iso of Object.keys(truth)) {
        const years: Record<string, number> = {};
        for (let t = 1996; t <= y - 1; t++) years[String(t)] = truth[iso][t];
        years[String(y)] = truth[iso][y - 1];
        rows[iso] = { NGDP_RPCH: { estimatesAfter: y - 1, years } };
      }
      editions.push({ vintage: `${y}-${mo}`, publishedBy: `${y}-${mo}-28`, file: `WEO${mo}${y}`, rows });
    }
  }
  return { store: { editions, skipped: [] } as WeoVintageStore, data };
}

const spec = (): ForecastSpec => ({ ...(read('gdp_year_nowcast_vs_imf.json') as ForecastSpec), passMark: { maxRelRmse: 0.95, maxPValue: 0.1, minSeriesShare: 0.5, minCasesPerHorizon: 10, minYears: 5 } });

test('year nowcast: nowcasts the quarters not yet out, judged against the same edition\'s IMF projection', () => {
  const { store, data } = world();
  const cases = weoNowcastCases(store, data, spec());
  assert.ok(cases.length >= 60, String(cases.length));
  for (const c of cases) {
    assert.equal(c.h, 1);
    assert.equal(c.bench.mean, c.others!.imf);
    assert.equal(c.target, String(Number(c.origin.slice(0, 4))));
  }
  // The nowcast reads the year's own data; the IMF here only repeats last year, so the nowcast is much closer.
  const rmse = (f: (c: (typeof cases)[number]) => number) => Math.sqrt(cases.reduce((a, c) => a + (c.actual - f(c)) ** 2, 0) / cases.length);
  assert.ok(rmse((c) => c.model.mean) < 0.6 * rmse((c) => c.bench.mean));
  const got = imfBasedRun(spec(), store, data);
  assert.ok('cases' in got && got.cases.length === cases.length && /dynamic factor model/.test(got.data));
});

test('a country without a monthly activity index or leading indicator is left out', () => {
  const { store, data } = world();
  const cases = weoNowcastCases(store, data.map((c, i) => (i === 0 ? { ...c, activity: undefined } : c)), spec());
  assert.ok(!cases.some((c) => c.where === 'FRA'));
});

test('the registered year nowcast repeats the dynamic factor nowcast\'s settings and is in the manifest', () => {
  const s = read('gdp_year_nowcast_vs_imf.json');
  const dfm = read('gdp_nowcast_dfm.json');
  assert.ok(read('manifest.json').files['gdp_year_nowcast_vs_imf.json']);
  assert.equal(s.benchmark, 'imf');
  for (const k of ['gdpLagDays', 'activityLagDays', 'cliLagDays', 'cpiLagDays', 'policyLagDays', 'minQuarters', 'minBalancedMonths']) assert.equal(s.params[k], dfm.params[k], k);
});

test('IMF corrected towards the nowcast: fitted only on earlier published outturns, plain nowcast beside', async () => {
  const { weoNowcastAdjustedCases } = await import('../src/utils/weoNowcast');
  const { store, data } = world();
  const s = { ...(read('gdp_imf_nowcast_adjusted.json') as ForecastSpec), passMark: spec().passMark, params: { ...read('gdp_imf_nowcast_adjusted.json').params, minFit: 20 } };
  const plain = weoNowcastCases(store, data, s);
  const cases = weoNowcastAdjustedCases(store, data, s);
  assert.ok(cases.length > 0 && cases.length < plain.length, `${cases.length} of ${plain.length}`);
  for (const c of cases) {
    const p = plain.find((q) => q.where === c.where && q.origin === c.origin)!;
    assert.equal(c.others!.nowcast, p.model.mean);
    assert.equal(c.bench.mean, p.bench.mean);
  }
  // The IMF here only repeats last year, so the fitted rule leans on the nowcast and beats the IMF.
  const rmse = (f: (c: (typeof cases)[number]) => number) => Math.sqrt(cases.reduce((a, c) => a + (c.actual - f(c)) ** 2, 0) / cases.length);
  assert.ok(rmse((c) => c.model.mean) < 0.8 * rmse((c) => c.bench.mean));
  const got = imfBasedRun(s, store, data);
  assert.ok('cases' in got && got.cases.length === cases.length && /corrected towards the nowcast/.test(got.data));
});

test('the registered nowcast-corrected test: in the manifest, the nowcast settings of the year nowcast', () => {
  const s = read('gdp_imf_nowcast_adjusted.json');
  const nc = read('gdp_year_nowcast_vs_imf.json');
  assert.ok(read('manifest.json').files['gdp_imf_nowcast_adjusted.json']);
  assert.equal(s.target, 'gdp_weo_nowcast_adjusted_a');
  assert.equal(s.benchmark, 'imf');
  assert.deepEqual(s.horizons, [1]);
  assert.equal(s.params.minFit, 40);
  for (const k of Object.keys(nc.params)) assert.equal(s.params[k], nc.params[k], k);
  assert.deepEqual(s.passMark, nc.passMark);
});

test('the nowcast-adjusted rule for the app: fitted on outturns out by the run day, this year\'s nowcast per country', async () => {
  const { weoNowcastRule, weoNowcastAdjustedCases, nowcastYear } = await import('../src/utils/weoNowcast');
  const { correctedImf } = await import('../src/utils/officialForecasts');
  const { store, data } = world();
  const s = { ...(read('gdp_imf_nowcast_adjusted.json') as ForecastSpec), passMark: spec().passMark, params: { ...read('gdp_imf_nowcast_adjusted.json').params, minFit: 20 } };
  const rule = weoNowcastRule(store, data, s, '2019-11-30')!;
  assert.equal(rule.kind, 'gdp_nowcast');
  // Only years whose outturn an edition had marked actual by 30 November 2019 (2018 and before) are fitted.
  assert.ok(rule.n > 0 && rule.n < weoNowcastCases(store, data, s).length);
  assert.ok(rule.through <= '2019-10');
  for (const iso of ['FRA', 'DEU', 'ITA']) {
    const got = rule.sofar[iso];
    assert.equal(got.year, 2019);
    assert.equal(got.share, 1);
    const c = data.find((d) => d.iso3 === iso)!;
    assert.ok(Math.abs(got.value - nowcastYear(c, 2019, '2019-11-30', s.params)!) < 0.001);
  }
  // Shown in Official forecasts as imf + a + b * (nowcast - imf).
  const row = { source: 'imf_weo' as const, measure: 'gdp' as const, values: { '2019': 1.5 }, basis: 'annual_average' as const };
  const shown = correctedImf(row, '2019', 'FRA', { test: 'gdp_imf_nowcast_adjusted v1', ranAt: '2019-11-30T23:00:00Z', rule })!;
  assert.equal(shown.kind, 'gdp_nowcast');
  assert.equal(shown.value, Math.round((1.5 + rule.a + rule.b * (rule.sofar.FRA.value - 1.5)) * 10) / 10);
  assert.ok(weoNowcastAdjustedCases(store, data, s).length > 0);
});
