import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { groupEstimates, ownEstimates, pooledForecast, weoPooledCases } from '../src/utils/weoPooled';
import { realTimeRun } from '../src/utils/forecastEvalRun';
import { UN_REGIONS } from '../src/data/unRegions';
import { seededRandom } from '../src/utils/backtest';
import type { ForecastSpec } from '../src/utils/forecastEval';
import type { WeoVintageStore } from '../src/utils/weoVintages';

const read = (f: string) => JSON.parse(fs.readFileSync(new URL(`../docs/validation/forecasts/${f}`, import.meta.url), 'utf8'));

test('UN M49 groups: every country the app knows has a sub-region and region', () => {
  for (const iso of ['USA', 'BRA', 'KEN', 'GHA', 'IND', 'DEU', 'FJI', 'UVK', 'EGY', 'SAU']) assert.ok(UN_REGIONS[iso], iso);
  assert.deepEqual(UN_REGIONS.KEN, ['Sub-Saharan Africa', 'Africa']);
  assert.deepEqual(UN_REGIONS.EGY, ['Northern Africa', 'Africa']);
});

test('partial pooling: a short record leans on its group, a long one on itself', () => {
  const own = ownEstimates([1, 3, 1, 3]);
  assert.equal(own.mu, 2);
  assert.ok(own.rho! < 0);
  const g = groupEstimates([{ z: [4, 5, 6, 7], mu: 5.5 }, { z: [6, 5, 4, 3], mu: 4.5 }]);
  assert.equal(g.mu, 5);
  assert.ok(g.rho > 0);
  // kappa 10: four years weigh 4/14 against the group.
  const f = pooledForecast({ z: [1, 3, 1, 3], ...own }, g, 10, 1)[0];
  const lambda = 4 / 14;
  const mu = lambda * 2 + (1 - lambda) * 5;
  const rho = lambda * own.rho! + (1 - lambda) * g.rho;
  assert.ok(Math.abs(f - (mu + rho * (3 - mu))) < 1e-12);
  assert.ok(Math.abs(pooledForecast({ z: [1, 3, 1, 3], ...own }, g, 1e-9, 1)[0] - (2 + own.rho! * 1)) < 1e-6);
});

/** Kenya, Ghana, Nigeria... share a mean of 5; each country's record is short and noisy. */
function store(): WeoVintageStore {
  const rand = seededRandom(5);
  const isos = Object.entries(UN_REGIONS).filter(([, r]) => r[0] === 'Sub-Saharan Africa').map(([i]) => i).slice(0, 20);
  const truth: Record<string, Record<number, number>> = {};
  for (const iso of isos) {
    truth[iso] = {};
    let v = 5;
    for (let t = 2000; t <= 2022; t++) truth[iso][t] = v = 5 + 0.3 * (v - 5) + 4 * (rand() - 0.5);
  }
  const editions = [] as WeoVintageStore['editions'];
  for (let y = 2008; y <= 2021; y++) {
    const rows: WeoVintageStore['editions'][number]['rows'] = {};
    for (const iso of isos) {
      const years: Record<string, number> = {};
      // Records start in 2002: six to nineteen years, too short for the plain AR early on.
      for (let t = 2002; t <= y - 1; t++) years[String(t)] = truth[iso][t];
      years[String(y)] = 9;
      years[String(y + 1)] = 9;
      rows[iso] = { NGDP_RPCH: { estimatesAfter: y - 1, years } };
    }
    editions.push({ vintage: `${y}-10`, publishedBy: `${y}-10-31`, file: `WEOOct${y}`, rows });
  }
  return { editions, skipped: [] };
}

test('pooled cases: countries too short for the plain AR take part, judged against the IMF, plain AR beside where it fits', () => {
  const s = read('gdp_weo_pooled_vs_imf.json') as ForecastSpec;
  const cases = weoPooledCases(store(), 'NGDP_RPCH', s);
  assert.ok(cases.some((c) => c.origin === '2008-10'), 'six-year records already forecast');
  assert.ok(cases.every((c) => c.bench.mean === 9 && c.others!.imf === 9));
  assert.ok(cases.some((c) => c.others!.ar !== undefined) && cases.some((c) => c.others!.ar === undefined));
  const rmse = (f: (c: (typeof cases)[number]) => number) => Math.sqrt(cases.reduce((a, c) => a + (c.actual - f(c)) ** 2, 0) / cases.length);
  assert.ok(rmse((c) => c.model.mean) < rmse((c) => c.bench.mean));
  const got = realTimeRun(s, store(), undefined);
  assert.ok('cases' in got && got.cases.length === cases.length);
});

test('the registered pooled tests: in the manifest, judged against the IMF; inflation as cpi_weo_log_vs_imf', () => {
  const manifest = read('manifest.json').files;
  for (const f of ['gdp_weo_pooled_vs_imf.json', 'cpi_weo_pooled_vs_imf.json']) {
    const s = read(f);
    assert.ok(manifest[f], f);
    assert.equal(s.params.pool, 1);
    assert.equal(s.benchmark, 'imf');
    assert.equal(s.params.kappa, 10);
  }
  const c = read('cpi_weo_pooled_vs_imf.json').params;
  const l = read('cpi_weo_log_vs_imf.json').params;
  for (const k of ['window', 'trainCap', 'logTransform', 'maxAbsValue']) assert.equal(c[k], l[k], k);
});
