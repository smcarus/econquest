import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seededRandom } from '../src/utils/backtest';
import type { AlfredDef, AlfredRow } from '../src/utils/alfredVintages';
import { figureAsOf, firstRelease, fromLog, indexVintages, periodKeyOf, realTimeCases, seriesAsOf, toLog, weoRealTimeCases } from '../src/utils/realTimeEval';
import { realTimeRun } from '../src/utils/forecastEvalRun';
import { benchmark, judgeForecast, type ForecastSpec } from '../src/utils/forecastEval';
import type { WeoVintageStore } from '../src/utils/weoVintages';

const Q: AlfredDef = { id: 'X', label: 'x', unit: '%', transform: 'level', freq: 'quarterly' };
const day = (y: number, m: number, d = 15) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
const qDate = (i: number) => `${2000 + Math.floor(i / 4)}-${String((i % 4) * 3 + 1).padStart(2, '0')}-01`;

/** Quarterly level series: each quarter first published a month after it ends at `first`, revised by +10 a year later. */
function vintages(n: number, seed = 5): { rows: AlfredRow[]; first: number[] } {
  const rand = seededRandom(seed);
  const rows: AlfredRow[] = [];
  const first: number[] = [];
  let x = 0;
  for (let i = 0; i < n; i++) {
    x = 0.5 * x + (rand() - 0.5);
    first.push(x);
    const y = 2000 + Math.floor(i / 4);
    const endMonth = (i % 4) * 3 + 3;
    const pub = endMonth === 12 ? day(y + 1, 1) : day(y, endMonth + 1);
    const rev = `${Number(pub.slice(0, 4)) + 1}${pub.slice(4)}`;
    rows.push({ date: qDate(i), value: x, from: pub, to: rev });
    rows.push({ date: qDate(i), value: x + 10, from: rev, to: '9999-12-31' });
  }
  return { rows, first };
}

test('the series as known on a day holds first figures for recent quarters and revisions for old ones', () => {
  const { rows, first } = vintages(12);
  const ix = indexVintages(Q, rows);
  const s = seriesAsOf(ix, '2002-02-20');
  // 2001-Q4 came out 2002-01-15; quarters published before 2001-02-20 were revised by then.
  assert.equal(s.dates[s.dates.length - 1], '2001-10-01');
  assert.equal(s.values[s.values.length - 1], first[7]);
  assert.equal(s.values[0], first[0] + 10);
  assert.equal(figureAsOf(ix, '2003-01-01', '2002-02-20'), undefined);
  assert.deepEqual(firstRelease(ix, qDate(3)), { day: '2001-01-15', value: first[3] });
  assert.equal(periodKeyOf(Q, '2001-10-01'), '2001-Q4');
});

test('growth rates as published use both periods from the same vintage', () => {
  const G: AlfredDef = { ...Q, transform: 'qoq' };
  const rows: AlfredRow[] = [
    { date: '2020-01-01', value: 100, from: '2020-04-30', to: '2020-07-29' },
    { date: '2020-01-01', value: 110, from: '2020-07-30', to: '9999-12-31' },
    { date: '2020-04-01', value: 105, from: '2020-07-30', to: '9999-12-31' },
  ];
  const ix = indexVintages(G, rows);
  assert.equal(figureAsOf(ix, '2020-04-01', '2020-08-01')!.toFixed(4), (((105 / 110) - 1) * 100).toFixed(4));
  assert.equal(firstRelease(ix, '2020-04-01')!.day, '2020-07-30');
});

const spec = (over: Partial<ForecastSpec> = {}): ForecastSpec => ({
  id: 'gdp_forecast_realtime', version: 1, registeredOn: '2026-11-22', registeredBy: 't', hypothesis: '', target: 'gdp_realtime_q',
  params: { maxLag: 2, d: 0, intercept: 1, window: 0, minTrain: 20 }, benchmark: 'mean', horizons: [1, 4], sample: { from: '2005-Q1' },
  passMark: { maxRelRmse: 0.95, maxPValue: 0.1, minSeriesShare: 0.5, minCasesPerHorizon: 10, minYears: 3 }, knownLimits: [], ...over,
});

test('real-time cases are scored on the first published figure and never on a later revision', () => {
  const { rows, first } = vintages(80);
  const cases = realTimeCases([{ where: 'USA', def: Q, rows }], spec());
  assert.ok(cases.length > 40);
  const byTarget = new Map(first.map((v, i) => [periodKeyOf(Q, qDate(i)), v]));
  for (const c of cases) assert.equal(c.actual, byTarget.get(c.target), c.target);
  assert.ok(cases.every((c) => c.origin >= '2005-Q1'));
  // One quarter ahead of origin 2010-Q1 is 2010-Q2; four ahead is 2011-Q1.
  const o = cases.filter((c) => c.origin === '2010-Q1');
  assert.deepEqual(o.map((c) => `${c.h}:${c.target}`).sort(), ['1:2010-Q2', '4:2011-Q1']);
  // The mean benchmark is taken on the vintage: it includes the +10 revisions of quarters over a year old.
  assert.ok(o[0].bench.mean > 5);
  assert.ok(cases.every((c) => c.others && Number.isFinite(c.others.drift)));
});

function weoStore(): WeoVintageStore {
  // Growth 2.0 every year, first published as 2.0 and later revised to 3.0; IMF projects 2.5.
  const editions = [] as WeoVintageStore['editions'];
  for (let y = 2010; y <= 2016; y++) {
    const years: Record<string, number> = {};
    for (let t = 1990; t <= y + 1; t++) years[String(t)] = t <= y - 1 ? (t <= y - 3 ? 3 : 2) : 2.5;
    editions.push({ vintage: `${y}-04`, publishedBy: `${y}-04-30`, file: `WEOApr${y}all.xls`, rows: { AAA: { NGDP_RPCH: { estimatesAfter: y - 1, years } }, WHQ: { NGDP_RPCH: { estimatesAfter: y - 1, years } } } });
  }
  return { editions, skipped: [] };
}

test('WEO real-time cases: fitted on the years an edition marks as actual, scored on the first actual figure, IMF projection kept beside', () => {
  const store = weoStore();
  const s = spec({ target: 'gdp_weo_realtime_a', horizons: [1, 2], params: { maxLag: 1, d: 0, intercept: 1, window: 0, minTrain: 10 }, sample: { from: '2010-01' } });
  const cases = weoRealTimeCases(store, 'NGDP_RPCH', s, (iso) => iso === 'AAA');
  assert.ok(cases.length > 0);
  assert.ok(cases.every((c) => c.where === 'AAA'));
  for (const c of cases) {
    assert.equal(c.actual, 2, `${c.origin} ${c.target}`);
    assert.equal(c.others!.imf, 2.5);
  }
  const first = cases.find((c) => c.origin === '2010-04' && c.h === 1)!;
  assert.equal(first.target, '2010');
  const r = realTimeRun(s, store, undefined);
  assert.ok('cases' in r && /7 editions \(2010-04 to 2016-04\)/.test(r.data));
});

test('a real-time spec with nothing to read says so', () => {
  assert.match((realTimeRun(spec({ target: 'gdp_weo_realtime_a' }), undefined, undefined) as { problem: string }).problem, /no past WEO editions/);
  assert.match((realTimeRun(spec(), undefined, { gdp: [], cpi: [], missing: ['US GDPC1: needs your free FRED API key'] }) as { problem: string }).problem, /FRED API key/);
});

test('the WEO inflation test: version 1 (15-year window) could never fit; version 2 (18 years) does', async () => {
  const fs = await import('node:fs');
  const read = (f: string) => JSON.parse(fs.readFileSync(new URL(`../docs/validation/forecasts/${f}`, import.meta.url), 'utf8')) as ForecastSpec;
  const rand = seededRandom(11);
  const editions = [] as WeoVintageStore['editions'];
  const truth: Record<string, number> = {};
  for (let t = 1980; t <= 2020; t++) truth[String(t)] = 4 + 3 * rand();
  for (let y = 2010; y <= 2018; y++) {
    const years: Record<string, number> = {};
    for (let t = 1980; t <= y + 1; t++) years[String(t)] = truth[String(t)];
    editions.push({ vintage: `${y}-10`, publishedBy: `${y}-10-31`, file: `WEOOct${y}all.xls`, rows: { AAA: { PCPIPCH: { estimatesAfter: y - 1, years } } } });
  }
  const store = { editions, skipped: [] };
  const v1 = read('cpi_weo_realtime.json');
  const v2 = read('cpi_weo_realtime.v2.json');
  assert.equal(v2.version, 2);
  assert.equal(weoRealTimeCases(store, 'PCPIPCH', v1).length, 0);
  const cases = weoRealTimeCases(store, 'PCPIPCH', v2);
  assert.ok(cases.length > 0);
  assert.ok(cases.every((c) => c.where === 'AAA' && Number.isFinite(c.model.mean)));
});

test('how the app compares with the IMF: benchmark imf scores the AR against the same edition\'s projection', async () => {
  const store = weoStore();
  // One edition gives no projection for AAA: those cases are left out, not filled.
  const ed = store.editions.find((e) => e.vintage === '2012-04')!;
  const years = { ...ed.rows.AAA.NGDP_RPCH.years };
  delete years['2012'];
  delete years['2013'];
  ed.rows.AAA.NGDP_RPCH = { ...ed.rows.AAA.NGDP_RPCH, years };
  const s = spec({ target: 'gdp_weo_realtime_a', benchmark: 'imf', horizons: [1, 2], params: { maxLag: 1, d: 0, intercept: 1, window: 0, minTrain: 10 }, sample: { from: '2010-01' } });
  const cases = weoRealTimeCases(store, 'NGDP_RPCH', s, (iso) => iso === 'AAA');
  assert.ok(cases.length > 0);
  for (const c of cases) assert.equal(c.bench.mean, 2.5, `${c.origin} ${c.target}`);
  assert.ok(!cases.some((c) => c.origin === '2012-04'));
  const v = judgeForecast({ ...s, passMark: { ...s.passMark, minCasesPerHorizon: 1, minYears: 1 } }, 'h', cases, 'd');
  assert.match(v.verdict, /against the IMF projection/);
  // Only the WEO targets can use it.
  assert.match((realTimeRun(spec({ benchmark: 'imf' }), undefined, { gdp: [], cpi: [], missing: [] }) as { problem: string }).problem, /only in the WEO real-time tests/);
  assert.throws(() => benchmark('imf', [1, 2, 3]));
  // The two registered comparisons read the WEO targets, are in the manifest, and repeat their source test's model.
  const fs = await import('node:fs');
  const read = (f: string) => JSON.parse(fs.readFileSync(new URL(`../docs/validation/forecasts/${f}`, import.meta.url), 'utf8'));
  const manifest = read('manifest.json').files;
  for (const [f, src] of [['gdp_weo_vs_imf.json', 'gdp_weo_realtime.json'], ['cpi_weo_vs_imf.json', 'cpi_weo_realtime.v2.json']]) {
    const a = read(f);
    const b = read(src);
    assert.equal(a.benchmark, 'imf');
    assert.equal(a.target, b.target);
    assert.deepEqual([a.params, a.horizons, a.sample, a.passMark], [b.params, b.horizons, b.sample, b.passMark], f);
    assert.ok(manifest[f], f);
    assert.ok(a.knownLimits.some((k: string) => /year in progress/.test(k)), f);
  }
});

test('cpi_weo_vs_imf v2: high-inflation cases (above maxAbsValue at the origin or in the outturn) are left out for both forecasts', async () => {
  const fs = await import('node:fs');
  const v2 = JSON.parse(fs.readFileSync(new URL('../docs/validation/forecasts/cpi_weo_vs_imf.v2.json', import.meta.url), 'utf8')) as ForecastSpec;
  assert.equal(v2.params.maxAbsValue, 40);
  assert.equal(v2.benchmark, 'imf');
  const editions = [] as WeoVintageStore['editions'];
  for (let y = 2010; y <= 2018; y++) {
    const calm: Record<string, number> = {};
    const hot: Record<string, number> = {};
    for (let t = 1980; t <= y + 1; t++) {
      calm[String(t)] = 4 + (t % 3);
      hot[String(t)] = t >= 2014 ? 900 : 5 + (t % 4);
    }
    editions.push({ vintage: `${y}-10`, publishedBy: `${y}-10-31`, file: `WEOOct${y}all.xls`, rows: { AAA: { PCPIPCH: { estimatesAfter: y - 1, years: calm } }, BBB: { PCPIPCH: { estimatesAfter: y - 1, years: hot } } } });
  }
  const store = { editions, skipped: [] };
  const cases = weoRealTimeCases(store, 'PCPIPCH', v2);
  assert.ok(cases.some((c) => c.where === 'AAA'));
  assert.ok(cases.every((c) => Math.abs(c.actual) <= 40), 'no outturn above 40');
  // BBB keeps only cases whose origin and outturn are both before its high-inflation years.
  assert.ok(cases.filter((c) => c.where === 'BBB').every((c) => Number(c.target) < 2014));
  const v1 = { ...v2, params: { ...v2.params, maxAbsValue: undefined as unknown as number } };
  delete (v1.params as Record<string, number | undefined>).maxAbsValue;
  assert.ok(weoRealTimeCases(store, 'PCPIPCH', v1).length > cases.length);
});

test('cpi_weo_log_vs_imf: training years capped at 40 and fitted in logs, plain AR kept beside, same cases as v2', async () => {
  const fs = await import('node:fs');
  const read = (f: string) => JSON.parse(fs.readFileSync(new URL(`../docs/validation/forecasts/${f}`, import.meta.url), 'utf8')) as ForecastSpec;
  const s = read('cpi_weo_log_vs_imf.json');
  const v2 = read('cpi_weo_vs_imf.v2.json');
  assert.ok((read('manifest.json') as unknown as { files: Record<string, string> }).files['cpi_weo_log_vs_imf.json']);
  assert.equal(s.params.trainCap, 40);
  assert.equal(s.params.logTransform, 1);
  for (const k of ['maxLag', 'd', 'intercept', 'window', 'minTrain', 'maxAbsValue']) assert.equal(s.params[k], v2.params[k], k);
  assert.equal(toLog(fromLog(12.3)).toFixed(9), '12.300000000');
  // A calm country whose history holds one old hyperinflation year: the cap keeps it from pulling the forecast up.
  const editions = [] as WeoVintageStore['editions'];
  for (let y = 2010; y <= 2018; y++) {
    const years: Record<string, number> = {};
    for (let t = 1980; t <= y + 1; t++) years[String(t)] = t === 2000 ? 3000 : 5 + (t % 3);
    editions.push({ vintage: `${y}-10`, publishedBy: `${y}-10-31`, file: `WEOOct${y}all.xls`, rows: { AAA: { PCPIPCH: { estimatesAfter: y - 1, years } } } });
  }
  const store = { editions, skipped: [] };
  const logged = weoRealTimeCases(store, 'PCPIPCH', s);
  const plain = weoRealTimeCases(store, 'PCPIPCH', v2);
  assert.equal(logged.length, plain.length);
  for (const c of logged) {
    assert.ok(Number.isFinite(c.others!.ar));
    assert.ok(c.model.mean < 20, `${c.origin} ${c.model.mean}`);
  }
  const p = plain.find((c) => c.origin === '2012-10' && c.h === 1)!;
  const l = logged.find((c) => c.origin === '2012-10' && c.h === 1)!;
  assert.equal(l.others!.ar, p.model.mean);
  assert.ok(Math.abs(l.model.mean - 6) < Math.abs(p.model.mean - 6));
});
