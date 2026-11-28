import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { addMonths, binomialUpperTail, cftcCrowdingCases, cliTurnPolicyCases, cycleClockCases, regimeQuadrantCases, timingUnwindCases, judge, judgeWithRobustness, monthlyRuns, robustness, taylorGapCases, ruleFamilyCases, scorecardDefaultCases, type BacktestCase, type BacktestSpec, type DefaultTable, type OpenCall, type WgiTable } from '../src/utils/backtest';
import { targetIn } from '../src/data/inflationTargetHistory';
import { loadSpecs, loadValidation, parseWbPage, runBacktests, sha256, wgiAllUrls } from '../src/utils/backtestRun';
import { registerEntry } from '../src/data/modelRegister';
import type { CftcWeek } from '../src/utils/cftcPositioning';

const SPEC_DIR = path.join(process.cwd(), 'docs', 'validation', 'preregistered');
const spec = (over: Partial<BacktestSpec> = {}): BacktestSpec => ({
  id: 'x',
  version: 1,
  registeredOn: '2026-11-05',
  registeredBy: 'test',
  hypothesis: 'h',
  method: 'cli_turn_policy',
  params: {},
  sample: { from: '1990-01' },
  passMark: { minCases: 5, minLiftPts: 10, maxPValue: 0.05 },
  knownLimits: [],
  ...over,
});

test('every registered test file matches its hash in manifest.json and names a register entry', () => {
  const specs = loadSpecs(SPEC_DIR);
  assert.ok(specs.length >= 2);
  for (const s of specs) {
    assert.equal(s.problem, undefined, `${s.file}: ${s.problem}`);
    assert.ok(registerEntry(s.spec!.id), `${s.file} names no register entry`);
    assert.ok(s.file === `${s.spec!.id}.json` ? s.spec!.version === 1 : s.file === `${s.spec!.id}.v${s.spec!.version}.json`, `${s.file} should be ${s.spec!.id}.json (v1) or ${s.spec!.id}.v${s.spec!.version}.json`);
    if (s.spec!.version > 1) assert.equal(s.spec!.framework, 2, `${s.file}: later versions are judged by method 2`);
    if (s.spec!.retestOf) assert.ok(s.spec!.retestOf.version < s.spec!.version && s.spec!.retestOf.change.length > 20);
  }
});

test('a test file changed after registration is refused', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'spec-'));
  fs.writeFileSync(path.join(dir, 'a.json'), JSON.stringify(spec({ id: 'a' })));
  fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify({ files: { 'a.json': sha256('something else') } }));
  fs.writeFileSync(path.join(dir, 'b.json'), '{}');
  const [a, b] = loadSpecs(dir);
  assert.match(a.problem!, /changed after it was registered/);
  assert.match(b.problem!, /not in manifest/);
});

test('binomialUpperTail matches exact values', () => {
  assert.ok(Math.abs(binomialUpperTail(10, 8, 0.5) - 56 / 1024) < 1e-12);
  assert.equal(binomialUpperTail(10, 0, 0.3), 1);
  assert.equal(binomialUpperTail(10, 11, 0.3), 0);
});

test('judge: too few cases, pass and fail follow the pass mark fixed in the spec', () => {
  const mk = (n: number, hits: number, base: number): BacktestCase[] => Array.from({ length: n }, (_, i) => ({ where: 'A', when: `2000-${i}`, what: '', hit: i < hits, base }));
  assert.equal(judge(spec(), mk(4, 4, 0.2)).status, 'too_few_cases');
  const pass = judge(spec(), mk(20, 12, 0.3));
  assert.equal(pass.status, 'passed');
  assert.equal(pass.liftPts, 30);
  const weak = judge(spec(), mk(20, 7, 0.3));
  assert.equal(weak.status, 'failed');
  assert.match(weak.verdict, /^Failed\. Followed 7 of 20/);
});

test('monthlyRuns splits at gaps', () => {
  const runs = monthlyRuns([{ period: '2020-01' }, { period: '2020-02' }, { period: '2020-04' }]);
  assert.deepEqual(runs.map((r) => r.length), [2, 1]);
  assert.equal(addMonths('2020-11', 3), '2021-02');
});

/** A CLI rising to a peak in 2001-06, then falling: two months each way confirm it. */
const cliPeak = () => {
  const pts: { period: string; value: number }[] = [];
  for (let i = 0; i < 36; i++) pts.push({ period: addMonths('2000-01', i), value: i <= 17 ? 99 + i * 0.1 : 99 + 17 * 0.1 - (i - 17) * 0.1 });
  return pts;
};

test('CLI turn: dated when it could be known, hit when the bank cuts within the window, base rate from all months', () => {
  const cli = cliPeak();
  // Turn month 2001-06; known 2001-09 (2 confirm + 1 publication). Cut in 2001-12.
  const policy = cli.map((p) => ({ period: p.period, pct: p.period >= '2001-12' ? 5 : 6 }));
  const cases = cliTurnPolicyCases(spec({ params: { confirmMonths: 2, publicationLagMonths: 1, windowMonths: 6 } }), 'BRA', cli, policy);
  assert.equal(cases.length, 1);
  assert.equal(cases[0].when, '2001-09');
  assert.equal(cases[0].hit, true);
  assert.ok(cases[0].base > 0 && cases[0].base < 1);
  // A cut after the window does not count.
  const late = cli.map((p) => ({ period: p.period, pct: p.period >= '2002-05' ? 5 : 6 }));
  assert.equal(cliTurnPolicyCases(spec(), 'BRA', cli, late)[0].hit, false);
});

test('CFTC crowding: bands from past weeks only, entry then unwind counts as a hit', () => {
  const weeks = Array.from({ length: 120 }, (_, i) => {
    const share = i < 75 ? Math.sin(i / 3) * 5 : i < 80 ? -5 : i === 80 ? 20 : i < 84 ? 19 : 10;
    const date = new Date(Date.UTC(2010, 0, 5 + i * 7)).toISOString().slice(0, 10);
    return { date, openInterest: 1000, levNet: share * 10, assetMgrNet: 0 };
  });
  const cases = cftcCrowdingCases(spec({ method: 'cftc_crowding', sample: { from: '2010-01-01' } }), 'BRL', weeks);
  const entry = cases.find((c) => c.when === weeks[80].date);
  assert.ok(entry, 'the jump to 20% is an entry into crowded long');
  assert.equal(entry!.hit, true);
  assert.match(entry!.what, /crowded long/);
});

test('runBacktests pulls the histories once, judges each registered test and saves the verdicts', async () => {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bt-'));
  const resultFile = path.join(dataDir, 'local', 'validation', 'results.json');
  const cli = cliPeak();
  const bisCsv = ['FREQ,REF_AREA,UNIT_MEASURE,TIME_PERIOD,OBS_VALUE', ...cli.map((p) => `M,BR,368,${p.period},${p.period >= '2001-12' ? 5 : 6}`)].join('\n');
  const dbn = { series: { docs: [{ dimensions: { REF_AREA: 'BRA', FREQ: 'M', MEASURE: 'LI', ADJUSTMENT: 'AA', METHODOLOGY: 'H', UNIT_MEASURE: 'IX', TRANSFORMATION: 'IX' }, period: cli.map((p) => p.period), value: cli.map((p) => p.value) }] } };
  const urls: string[] = [];
  const out = await runBacktests({
    specDir: SPEC_DIR,
    resultFile,
    now: new Date('2026-11-05T21:00:00Z'),
    fetcher: async (url) => {
      urls.push(url);
      if (url.includes('stats.bis.org')) return bisCsv;
      if (url.includes('DF_PRICES_ALL')) throw new Error('HTTP 502');
      if (url.includes('db.nomics')) return JSON.stringify(dbn);
      throw new Error('HTTP 503');
    },
  });
  const core = urls.filter((u) => !u.includes('NGDP_RPCH') && !u.includes('ec.europa.eu') && !u.includes('fred.stlouisfed.org') && !u.includes('api.worldbank.org') && !u.includes('bankofcanada.ca'));
  // scorecard_default: each of the six WGI estimates once (all countries), then the BoC-BoE editions newest first; no verdict when they do not answer.
  const wgi = urls.filter((u) => u.includes('api.worldbank.org'));
  // Each code: GOV_WGI_<code> in source 3, the same without the source, then the old code.
  assert.equal(wgi.length, 18);
  assert.deepEqual([...new Set(wgi.map((u) => u.match(/indicator\/(?:GOV_WGI_)?([A-Z]{2}\.EST)\?/)![1]))], ['VA.EST', 'PV.EST', 'GE.EST', 'RQ.EST', 'RL.EST', 'CC.EST']);
  assert.ok(wgi[0].includes('GOV_WGI_VA.EST?source=3&'));
  assert.ok(urls.some((u) => u.includes('bankofcanada.ca/valet/observations/group/DEBT_2026/csv')));
  assert.ok(out.problems.some((p) => /World Bank WGI estimates did not answer with data for VA.EST/.test(p)));
  assert.ok(out.problems.some((p) => /BoC-BoE Sovereign Default Database/.test(p)));
  assert.equal(out.results.scorecard_default, undefined, 'no verdict without WGI and BoC-BoE');
  assert.equal(core.length, 4, 'BIS, leading indicator, CFTC and consumer prices, each once');
  // inflation_expectations_lead (G32): the EC price-expectations survey and HICP, each once; no successor HICP pull when the first fails.
  const eurostat = urls.filter((u) => u.includes('ec.europa.eu'));
  assert.deepEqual(eurostat.map((u) => u.match(/data\/(\w+)\?/)![1]), ['ei_bsco_m', 'prc_hicp_manr']);
  assert.ok(out.problems.some((p) => /consumer survey \(ei_bsco_m, BS-PT-NY\) did not answer/.test(p)));
  assert.equal(out.results.inflation_expectations_lead, undefined, 'no verdict without the survey and HICP');
  // yield_curve_recession (G25): each FRED 10-year series once, from 1990; no verdict when FRED does not answer.
  const fred = urls.filter((u) => u.includes('fred.stlouisfed.org'));
  assert.equal(fred.length, new Set(fred).size);
  assert.ok(fred.length >= 30 && fred.every((u) => u.includes('cosd=1990-01-01')));
  assert.ok(out.problems.some((p) => /FRED 10-year yields did not answer/.test(p)));
  const growth = urls.filter((u) => u.includes('NGDP_RPCH'));
  assert.equal(new Set(growth).size, growth.length, 'IMF real growth once per country (Taylor gap v2 output gap)');
  assert.ok(out.problems.some((p) => /IMF real GDP growth did not answer/.test(p)));
  assert.ok(urls.some((u) => u.includes('startPeriod=1990-01')));
  assert.ok(urls.some((u) => u.includes('2006-06-01')));
  const r = out.results.cli_turn_policy;
  assert.equal(r.status, 'too_few_cases');
  assert.equal(r.cases, 1);
  assert.equal(r.specHash, loadSpecs(SPEC_DIR).find((s) => s.file === 'cli_turn_policy.json')!.hash);
  assert.equal(out.results.cftc_crowding, undefined);
  assert.ok(out.problems.some((p) => /CFTC did not answer/.test(p)));
  assert.ok(out.problems.some((p) => /OECD consumer prices did not answer/.test(p)));
  assert.equal(out.results.taylor_gap, undefined, 'no verdict without inflation history');
  assert.ok(out.results.cycle_clock, 'the cycle clock needs only BIS policy rates');
  assert.equal(out.results.regime_quadrant, undefined, 'no verdict without inflation history');
  assert.equal(out.results.timing_agent, undefined, 'no verdict without CFTC');
  assert.deepEqual(Object.keys(JSON.parse(fs.readFileSync(resultFile, 'utf8')).results).sort(), ['cli_turn_policy', 'cycle_clock']);
});

test('targetIn gives the target as it stood in that month, and nothing before the first row', () => {
  assert.equal(targetIn('BRA', '2010-06')?.pct, 4.5);
  assert.equal(targetIn('BRA', '2024-03')?.pct, 3);
  assert.equal(targetIn('ZAF', '2025-10')?.pct, 4.5);
  assert.equal(targetIn('ZAF', '2025-11')?.pct, 3);
  assert.equal(targetIn('USA', '2011-12'), undefined, 'no numeric Fed target before 2012');
  assert.equal(targetIn('TUR', '2020-01'), undefined, 'Turkey is left out');
});

test('taylorGapCases calls tight and loose at the start of each run, with inflation lagged, and checks the move', () => {
  const months = Array.from({ length: 30 }, (_, i) => addMonths('2014-01', i));
  // Inflation 2% on a 2% target: rule = 2 + 2 + 0 = 4%.
  const inflation = months.map((period) => ({ period, value: 2 }));
  // Policy 4% (neutral) for 6 months, 6% (tight) from 2014-07, cut to 5.5% (still tight) in 2014-11,
  // 1% (loose) from 2015-09, hiked to 1.5% (still loose) in 2015-12.
  const policy = months.map((period, i) => ({ period, pct: i < 6 ? 4 : i < 10 ? 6 : i < 20 ? 5.5 : i < 23 ? 1 : 1.5 }));
  const cases = taylorGapCases(spec({ method: 'taylor_gap', sample: { from: '2014-01' }, params: { publicationLagMonths: 2, windowMonths: 6, bandPts: 1 } }), 'USA', inflation, policy);
  assert.equal(cases.length, 2, 'one call per run, not one per month');
  const tight = cases.find((c) => c.when === '2014-07');
  assert.ok(tight, 'first tight month is a call');
  assert.equal(tight!.hit, true, 'cut 4 months later');
  assert.match(tight!.what, /tight: policy 6\.00% vs rule 4\.00%/);
  const loose = cases.find((c) => c.when === '2015-09');
  assert.ok(loose);
  assert.equal(loose!.hit, true);
});

test('taylorGapCases: no move within the window is a miss, and no target means no case', () => {
  const months = Array.from({ length: 24 }, (_, i) => addMonths('2014-01', i));
  const inflation = months.map((period) => ({ period, value: 2 }));
  const policy = months.map((period, i) => ({ period, pct: i < 4 ? 4 : i < 16 ? 6 : 5 }));
  const s = spec({ method: 'taylor_gap', sample: { from: '2014-01' }, params: { publicationLagMonths: 2, windowMonths: 6, bandPts: 1 } });
  const cases = taylorGapCases(s, 'USA', inflation, policy);
  assert.equal(cases.length, 1);
  assert.equal(cases[0].when, '2014-05');
  assert.equal(cases[0].hit, false, 'the cut comes 12 months later');
  assert.deepEqual(taylorGapCases(s, 'TUR', inflation, policy), []);
});

test('ruleFamilyCases: a rate above every rule is one case per run, and a cut within the window is a hit', () => {
  const months = Array.from({ length: 24 }, (_, i) => addMonths('2014-01', i));
  // Inflation -2% on a 2% target, gap 0: level rules -2%, first difference = rate - 2, inertial 0.85 x rate - 0.3.
  const inflation = Array.from({ length: 30 }, (_, i) => ({ period: addMonths('2013-11', i), value: -2 }));
  // 8% (above every rule) for 4 months, cut to 7.5% (still above), held.
  const policy = months.map((period, i) => ({ period, pct: i < 4 ? 8 : 7.5 }));
  const gaps = [{ year: '2011', gap: 0 }, { year: '2012', gap: 0 }, { year: '2013', gap: 0 }, { year: '2014', gap: 0 }];
  const s = spec({ method: 'rule_family', sample: { from: '2014-01' }, params: { publicationLagMonths: 2, windowMonths: 6, gapPublishMonth: 4, rStar: 2 } });
  const cases = ruleFamilyCases(s, 'USA', inflation, policy, gaps);
  assert.equal(cases.length, 1, 'one case per run');
  assert.equal(cases[0].when, '2014-01');
  assert.equal(cases[0].hit, true, 'cut 4 months later');
  assert.match(cases[0].what, /above every rule/);
  assert.deepEqual(ruleFamilyCases(s, 'TUR', inflation, policy, gaps), [], 'no target, no case');
  assert.deepEqual(ruleFamilyCases(s, 'USA', inflation, policy, []), [], 'no gap, no case');
});

test('ruleFamilyCases: below every rule with no hike in the window is a miss; inside the range is no case', () => {
  const months = Array.from({ length: 24 }, (_, i) => addMonths('2014-01', i));
  // Inflation 6% on 2%: level rules 10%, first difference rate + 2, inertial 0.85 x rate + 1.5.
  const inflation = Array.from({ length: 30 }, (_, i) => ({ period: addMonths('2013-11', i), value: 6 }));
  const gaps = [{ year: '2012', gap: 0 }, { year: '2013', gap: 0 }, { year: '2014', gap: 0 }];
  const s = spec({ method: 'rule_family', sample: { from: '2014-01' }, params: { publicationLagMonths: 2, windowMonths: 6, gapPublishMonth: 4, rStar: 2 } });
  const low = ruleFamilyCases(s, 'USA', inflation, months.map((period) => ({ period, pct: 1 })), gaps);
  assert.equal(low.length, 1);
  assert.equal(low[0].hit, false);
  assert.match(low[0].what, /below every rule.*hike within 6 months/);
  // 9%: inertial 9.15, first difference 11, level rules 10: inside the range.
  assert.deepEqual(ruleFamilyCases(s, 'USA', inflation, months.map((period) => ({ period, pct: 9 })), gaps), []);
});

/* ------------------------------------------------------------------ method 2 */

const yearCases = (years: number, perYear: number, hitsPerYear: number, base: number, where = (y: number, i: number) => `S${i % 4}`): BacktestCase[] =>
  Array.from({ length: years }, (_, y) =>
    Array.from({ length: perYear }, (_, i) => ({ where: where(y, i), when: `${2000 + y}-0${(i % 9) + 1}`, what: '', hit: i < hitsPerYear, base }))
  ).flat();

test('method 2: the same cases always give the same p-value (fixed seed)', () => {
  const cases = yearCases(15, 8, 5, 0.4);
  const a = robustness(spec(), cases);
  const b = robustness(spec(), cases);
  assert.equal(a.pValue, b.pValue);
  assert.deepEqual(a.liftRangePts, b.liftRangePts);
  assert.equal(a.years, 15);
});

test('method 2: a lift spread evenly over many years and series passes', () => {
  const r = robustness(spec({ passMark: { minCases: 30, minLiftPts: 10, maxPValue: 0.05 } }), yearCases(20, 8, 5, 0.4));
  assert.equal(r.status, 'passed', r.verdict);
  assert.ok(r.liftRangePts[0] > 0);
  assert.equal(r.seriesPositive, r.seriesTested);
});

test('method 2: a lift that comes from two clustered years fails, though method 1 passes', () => {
  // 18 quiet years at the base rate, then two years where every case is a hit.
  const quiet = yearCases(18, 6, 2, 0.35);
  const burst = Array.from({ length: 2 }, (_, y) => Array.from({ length: 30 }, (_, i) => ({ where: `S${i % 4}`, when: `${2030 + y}-01`, what: '', hit: true, base: 0.35 }))).flat();
  const cases = [...quiet, ...burst];
  const s = spec({ passMark: { minCases: 30, minLiftPts: 10, maxPValue: 0.05 } });
  assert.equal(judge(s, cases).status, 'passed', 'independent cases: looks strong');
  const r = robustness(s, cases);
  assert.equal(r.status, 'failed', r.verdict);
  assert.match(r.verdict, /same year/);
});

test('method 2: a lift carried by one series fails the spread check and names it', () => {
  const cases = yearCases(20, 8, 0, 0.3, () => 'B').map((c, i) => (i % 2 ? c : { ...c, where: 'A', hit: true }));
  const s = spec({ passMark: { minCases: 30, minLiftPts: 10, maxPValue: 0.05 } });
  const r = robustness(s, cases);
  assert.equal(r.seriesTested, 2);
  assert.equal(r.seriesPositive, 1);
  assert.equal(r.worstWithoutOne?.without, 'A');
  assert.ok(r.worstWithoutOne!.liftPts < 0);
});

test('method 2: too few years is too few cases', () => {
  const r = robustness(spec({ passMark: { minCases: 5, minLiftPts: 10, maxPValue: 0.05 } }), yearCases(4, 10, 8, 0.3));
  assert.equal(r.status, 'too_few_cases');
});

test('judgeWithRobustness: a method 1 test keeps its verdict; a framework 2 test is judged by method 2', () => {
  const quiet = yearCases(18, 6, 2, 0.35);
  const burst = Array.from({ length: 2 }, (_, y) => Array.from({ length: 30 }, (_, i) => ({ where: `S${i % 4}`, when: `${2030 + y}-01`, what: '', hit: true, base: 0.35 }))).flat();
  const cases = [...quiet, ...burst];
  const pm = { minCases: 30, minLiftPts: 10, maxPValue: 0.05 };
  const v1 = judgeWithRobustness(spec({ passMark: pm }), cases);
  assert.equal(v1.framework, 1);
  assert.equal(v1.status, 'passed');
  assert.equal(v1.robustness.status, 'failed');
  const v2 = judgeWithRobustness(spec({ passMark: pm, framework: 2 }), cases);
  assert.equal(v2.framework, 2);
  assert.equal(v2.status, 'failed');
  assert.equal(v2.pValue, v2.robustness.pValue);
  assert.match(v2.verdict, /method 2/);
});

test('runBacktests runs every version and keeps each verdict; the latest version shows on the badge', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'spec-'));
  const base = { method: 'cli_turn_policy' as const, sample: { from: '1990-01' }, passMark: { minCases: 1, minLiftPts: 10, maxPValue: 0.05 } };
  const v1 = JSON.stringify(spec({ id: 'r', ...base }));
  const v2 = JSON.stringify(spec({ id: 'r', version: 2, framework: 2, retestOf: { version: 1, verdict: 'failed', change: 'something stated before the run' }, ...base }));
  fs.writeFileSync(path.join(dir, 'r.json'), v1);
  fs.writeFileSync(path.join(dir, 'r.v2.json'), v2);
  fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify({ files: { 'r.json': sha256(v1), 'r.v2.json': sha256(v2) } }));
  const resultFile = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'bt-')), 'results.json');
  const cli = cliPeak();
  const bisCsv = ['FREQ,REF_AREA,UNIT_MEASURE,TIME_PERIOD,OBS_VALUE', ...cli.map((p) => `M,BR,368,${p.period},${p.period >= '2001-12' ? 5 : 6}`)].join('\n');
  const dbn = { series: { docs: [{ dimensions: { REF_AREA: 'BRA', FREQ: 'M', MEASURE: 'LI', ADJUSTMENT: 'AA', METHODOLOGY: 'H', UNIT_MEASURE: 'IX', TRANSFORMATION: 'IX' }, period: cli.map((p) => p.period), value: cli.map((p) => p.value) }] } };
  const out = await runBacktests({
    specDir: dir,
    resultFile,
    fetcher: async (url) => (url.includes('stats.bis.org') ? bisCsv : url.includes('db.nomics') && !url.includes('PRICES') ? JSON.stringify(dbn) : Promise.reject(new Error('HTTP 503'))),
  });
  assert.equal(out.results.r.specVersion, 2);
  assert.equal(out.results.r.framework, 2);
  assert.deepEqual(Object.keys(out.versions!).sort(), ['r v1', 'r v2']);
  assert.equal(out.versions!['r v1'].framework, 1);
  assert.deepEqual(Object.keys(loadValidation(resultFile).versions!).sort(), ['r v1', 'r v2']);
});

test('runBacktests with skipRecorded never runs a version that has a verdict, so the verdict cannot change (your own tests)', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'spec-'));
  const body = JSON.stringify(spec({ id: 'mine_r', method: 'cli_turn_policy', sample: { from: '1990-01' }, passMark: { minCases: 1, minLiftPts: 10, maxPValue: 0.05 } }));
  fs.writeFileSync(path.join(dir, 'mine_r.json'), body);
  fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify({ files: { 'mine_r.json': sha256(body) } }));
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'bt-'));
  const resultFile = path.join(out, 'user-results.json');
  const forwardFile = path.join(out, 'user-forward.jsonl');
  const cli = cliPeak();
  const bisCsv = ['FREQ,REF_AREA,UNIT_MEASURE,TIME_PERIOD,OBS_VALUE', ...cli.map((p) => `M,BR,368,${p.period},${p.period >= '2001-12' ? 5 : 6}`)].join('\n');
  const dbn = { series: { docs: [{ dimensions: { REF_AREA: 'BRA', FREQ: 'M', MEASURE: 'LI', ADJUSTMENT: 'AA', METHODOLOGY: 'H', UNIT_MEASURE: 'IX', TRANSFORMATION: 'IX' }, period: cli.map((p) => p.period), value: cli.map((p) => p.value) }] } };
  const fetcher = async (url: string) => (url.includes('stats.bis.org') ? bisCsv : url.includes('db.nomics') && !url.includes('PRICES') ? JSON.stringify(dbn) : Promise.reject(new Error('HTTP 503')));
  const first = await runBacktests({ specDir: dir, resultFile, forwardFile, skipRecorded: true, fetcher, now: new Date('2026-11-08T10:00:00Z') });
  const recorded = first.versions!['mine_r v1'];
  assert.ok(recorded, 'the first run records a verdict');
  let calls = 0;
  const again = await runBacktests({ specDir: dir, resultFile, forwardFile, skipRecorded: true, fetcher: async (u) => (calls++, fetcher(u)), now: new Date('2026-12-08T10:00:00Z') });
  assert.equal(calls, 0, 'nothing to run, so nothing is downloaded');
  assert.deepEqual(again.versions!['mine_r v1'], recorded, 'the recorded verdict is unchanged');
  assert.ok(!fs.existsSync(path.join(path.dirname(resultFile), 'results.json')), 'the app\'s own results file is not touched');
});

test('taylorGapCases with an output gap: uses the gap of the latest year published by then, and skips months without one', () => {
  const months = Array.from({ length: 36 }, (_, i) => addMonths('2014-01', i));
  const inflation = months.map((period) => ({ period, value: 2 }));
  // Rule without a gap = 4%. Policy 4% throughout: neutral in version 1.
  const policy = months.map((period) => ({ period, pct: 4 }));
  const s = spec({ method: 'taylor_gap', sample: { from: '2014-01' }, params: { publicationLagMonths: 2, windowMonths: 6, bandPts: 1, outputWeight: 0.5, gapPublishMonth: 4 } });
  // 2013 gap -4% (known from 2014-04): rule 2%, policy 4% = tight from 2014-04, not before.
  const cases = taylorGapCases(s, 'USA', inflation, policy, [{ year: '2013', gap: -4 }]);
  assert.equal(cases[0].when, '2014-04');
  assert.match(cases[0].what, /tight.*output gap -4\.0% in 2013/);
  assert.deepEqual(taylorGapCases(s, 'USA', inflation, policy), [], 'no gap series, no cases');
  assert.deepEqual(taylorGapCases({ ...s, params: { ...s.params, outputWeight: 0 } }, 'USA', inflation, policy), [], 'version 1 rule: neutral');
});

/* ------------------------------------------------------------------ quadrant, cycle clock, timing */

test('regimeQuadrantCases: both up calls a hike, both down a cut, with data lagged to publication; mixed makes no call', () => {
  const months = Array.from({ length: 48 }, (_, i) => addMonths('2010-01', i));
  // CLI rising for the first 24 months then falling; inflation rising then falling the same way.
  const cli = months.map((period, i) => ({ period, value: i < 24 ? 100 + i * 0.1 : 102.4 - (i - 24) * 0.1 }));
  const infl = months.map((period, i) => ({ period, value: i < 24 ? 2 + i * 0.1 : 4.4 - (i - 24) * 0.1 }));
  // Hike in 2010-12, cut in 2012-09.
  const policy = months.map((period) => ({ period, pct: period < '2010-12' ? 5 : period < '2012-09' ? 5.5 : 5 }));
  const s = spec({ method: 'regime_quadrant', sample: { from: '2010-01' }, params: {} });
  const cases = regimeQuadrantCases(s, 'BRA', cli, infl, policy);
  const up = cases.find((c) => /growth up.*inflation up/.test(c.what));
  const down = cases.find((c) => /growth down.*inflation down/.test(c.what));
  assert.ok(up && down, 'one call each way');
  assert.equal(up!.when, '2010-08', 'first month with a 6-month CLI change read a month back');
  assert.equal(up!.hit, true, 'hike 4 months later');
  assert.equal(down!.when, '2012-06', 'first month both changes read at or below zero');
  assert.equal(down!.hit, true, 'cut 4 months later');
  assert.equal(cases.length, 2, 'one call per run');
});

test('cycleClockCases: the first hiking month is a call, hit when another hike follows within the window', () => {
  const months = Array.from({ length: 40 }, (_, i) => addMonths('2015-01', i));
  // Hikes 2015-06 and 2015-09 (a run), then hold, then one lone cut 2017-01.
  const policy = months.map((period) => ({ period, pct: period < '2015-06' ? 4 : period < '2015-09' ? 4.25 : period < '2017-01' ? 4.5 : 4.25 }));
  const cases = cycleClockCases(spec({ method: 'cycle_clock', sample: { from: '2015-01' }, params: {} }), 'USA', policy);
  const hike = cases.find((c) => c.when === '2015-06');
  assert.ok(hike);
  assert.equal(hike!.hit, true, 'another hike three months later');
  assert.equal(cases.filter((c) => /hiking/.test(c.what)).length, 1, 'the second hike continues the run, no new call');
  const cut = cases.find((c) => c.when === '2017-01');
  assert.ok(cut);
  assert.equal(cut!.hit, false, 'no second cut');
  assert.ok(cut!.base > 0 && cut!.base < 1);
});

test('timingUnwindCases: crowded and already turning is a setup; hit when it unwinds further', () => {
  const weeks: CftcWeek[] = [];
  const d0 = Date.UTC(2010, 0, 5);
  // 60 calm weeks near 0%, then a jump to 20% (crowded long), 2 weeks there, then down 4 pts, then down 4 more.
  const path = [...Array.from({ length: 60 }, (_, i) => (i % 2 ? 1 : -1)), 20, 20, 19, 18, 16, 16, 12, 11, 10, 10, 10, 10, 10, 10, 10];
  path.forEach((v, i) => weeks.push({ date: new Date(d0 + i * 7 * 864e5).toISOString().slice(0, 10), levNet: v * 1000, openInterest: 100_000 } as CftcWeek));
  const cases = timingUnwindCases(spec({ method: 'timing_unwind', sample: { from: '2010-01-01' }, params: { minLookbackWeeks: 52, turnWeeks: 4, turnPts: 3 } }), 'EUR', weeks);
  assert.equal(cases.length, 1);
  assert.match(cases[0].what, /crowded long and turning/);
  assert.equal(cases[0].hit, true);
});

test('tests registered ahead of their tool match their hashes and are not yet runnable', () => {
  const dir = path.join(process.cwd(), 'docs', 'validation', 'pending');
  const manifest = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8')).files as Record<string, string>;
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json') && f !== 'manifest.json');
  assert.ok(files.length >= 1);
  for (const f of files) {
    const body = fs.readFileSync(path.join(dir, f));
    assert.equal(manifest[f], sha256(body.toString('utf8')), `${f}: hash differs from pending/manifest.json`);
    const spec = JSON.parse(body.toString('utf8'));
    assert.equal(f, spec.version === 1 ? `${spec.id}.json` : `${spec.id}.v${spec.version}.json`);
    assert.ok(spec.plannedStep && spec.hypothesis && spec.passMark && spec.knownLimits.length, f);
    assert.ok(!fs.existsSync(path.join(SPEC_DIR, f)), `${f} is in both pending/ and preregistered/`);
  }
});

test('scorecardDefaultCases: bottom quarter of the six-estimate average, used a year late, against a default start in t+2 to t+4', () => {
  const sc = spec({ method: 'scorecard_default', sample: { from: '1996', to: 'x' }, params: { bottomShare: 0.25, releaseLagYears: 1, horizonYears: 3 } as unknown as Record<string, number> });
  const six = (v: number) => ({ 'VA.EST': v, 'PV.EST': v, 'GE.EST': v, 'RQ.EST': v, 'RL.EST': v, 'CC.EST': v });
  // Eight made-up countries, readings -2 (AAA) up to +1.5 (HHH), for 2016 to 2021.
  const names = ['AAA', 'BBB', 'CCC', 'DDD', 'EEE', 'FFF', 'GGG', 'HHH'];
  const wgi: WgiTable = {};
  names.forEach((n, i) => {
    wgi[n] = {};
    for (let y = 2016; y <= 2021; y++) wgi[n][String(y)] = six(-2 + i * 0.5);
  });
  delete wgi.HHH['2018']['RL.EST']; // one estimate missing: HHH is out of 2018
  wgi.ZZZ = { '2016': six(-3) }; // no BoC-BoE row: never in the universe
  const defaults: DefaultTable = { edition: 2026, span: { from: 1960, to: 2025 }, countries: {} };
  for (const n of names) {
    defaults.countries[n] = {};
    for (let y = 1960; y <= 2025; y++) defaults.countries[n][String(y)] = { TOTAL: 0 };
  }
  defaults.countries.AAA['2019'] = { TOTAL: 50 }; // AAA defaults in 2019
  defaults.countries.BBB['2017'] = { TOTAL: 10 }; // BBB in default at the end of 2017: its 2016 reading is left out
  defaults.countries.EEE['2022'] = { TOTAL: 5 }; // a default start outside the bottom quarter
  const open: OpenCall[] = [];
  const cases = scorecardDefaultCases(sc, wgi, defaults, open);
  // 8 countries a year -> the 2 lowest are calls; 2018 has 7 (HHH out) -> 1 call.
  // AAA 2018 is left out: AAA is in default at the end of 2019, when that reading is first usable.
  assert.deepEqual(cases.map((c) => `${c.where} ${c.when} ${c.hit}`), ['AAA 2016 true', 'AAA 2017 true', 'AAA 2019 false', 'AAA 2020 false', 'AAA 2021 false', 'BBB 2017 false', 'BBB 2019 false', 'BBB 2020 false', 'BBB 2021 false']);
  assert.ok(!cases.some((c) => c.where === 'BBB' && c.when === '2016'), 'in default when first usable');
  assert.ok(!cases.some((c) => c.where === 'ZZZ'));
  // Base rate: every judged country-year (called or not) followed by a start, pooled.
  assert.ok(cases.every((c) => c.base === cases[0].base) && cases[0].base > 0 && cases[0].base < 0.2);
  assert.equal(open.length, 0, 'every window ends inside the 2026 edition');
  // With the edition ending in 2023, years from 2019 are open calls due in t+4.
  const short: DefaultTable = { ...defaults, span: { from: 1960, to: 2023 } };
  const open2: OpenCall[] = [];
  const c2 = scorecardDefaultCases(sc, wgi, short, open2);
  assert.ok(c2.length && c2.every((c) => Number(c.when) <= 2019));
  assert.deepEqual(open2.map((o) => `${o.where} ${o.when}`), ['AAA 2020', 'BBB 2020', 'AAA 2021', 'BBB 2021']);
  assert.ok(open2.length > 0 && open2.every((o) => Number(o.due) === Number(o.when) + 4));
});

test('parseWbPage reads every country-year of a World Bank reply and the page count', () => {
  const into: WgiTable = {};
  const pages = parseWbPage([{ page: 1, pages: 3 }, [
    { countryiso3code: 'KEN', date: '2020', value: -0.42 },
    { countryiso3code: 'KEN', date: '2019', value: null },
    { countryiso3code: '', date: '2020', value: 1 },
  ]], 'GE.EST', into);
  assert.equal(pages, 3);
  assert.deepEqual(into, { KEN: { '2020': { 'GE.EST': -0.42 } } });
  assert.throws(() => parseWbPage({ message: 'x' }, 'GE.EST', into));
  const tries = wgiAllUrls('CC.EST', 2, 2026);
  assert.equal(tries[0], 'https://api.worldbank.org/v2/country/all/indicator/GOV_WGI_CC.EST?source=3&format=json&per_page=20000&date=1996:2026&page=2');
  assert.match(tries[1], /indicator\/GOV_WGI_CC\.EST\?format=json/);
  assert.match(tries[2], /indicator\/CC\.EST\?format=json/);
});

test('runBacktests judges scorecard_default from the WGI and BoC-BoE replies (made-up rows)', async () => {
  const specDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sc-'));
  const body = fs.readFileSync(path.join(SPEC_DIR, 'scorecard_default.json'));
  fs.writeFileSync(path.join(specDir, 'scorecard_default.json'), body);
  fs.writeFileSync(path.join(specDir, 'manifest.json'), JSON.stringify({ files: { 'scorecard_default.json': sha256(body) } }));
  const names = Array.from({ length: 12 }, (_, i) => `Q${String.fromCharCode(65 + i)}X`);
  const wb = (code: string) => JSON.stringify([{ page: 1, pages: 1 }, names.flatMap((n, i) => Array.from({ length: 26 }, (_, k) => ({ countryiso3code: n, date: String(1996 + k), value: code === 'RL.EST' && n === 'QLX' && k === 0 ? null : -1.5 + i * 0.25 })))]);
  const head = '"k","DEBT_COUNTRY","DEBT_COUNTRY_GROUP","DEBT_YEAR","DEBT_TOTAL_2026"';
  const rows = names.flatMap((n, i) => Array.from({ length: 66 }, (_, k) => 1960 + k).map((y) => `"${n}_${y}","${n}","x","${y}","${i < 3 && y % 7 === i ? '10.00' : ''}"`));
  const csv = ['"OBSERVATIONS"', head, ...rows].join('\n');
  const out = await runBacktests({
    specDir,
    resultFile: path.join(specDir, 'results.json'),
    forwardFile: path.join(specDir, 'forward.jsonl'),
    now: new Date('2026-11-19T12:00:00Z'),
    fetcher: async (url) => {
      // The old codes answer with the World Bank's "indicator was not found" message (as since 2025); GOV_WGI_<code> in source 3 has the data.
      const m = url.match(/api\.worldbank\.org\/v2\/country\/all\/indicator\/GOV_WGI_([A-Z.]+)\?source=3&/);
      if (m) return wb(m[1]);
      if (url.includes('api.worldbank.org')) return JSON.stringify([{ message: [{ id: '175', key: 'Invalid format', value: 'The indicator was not found. It may have been deleted or archived.' }] }]);
      if (url.includes('DEBT_2026')) return csv;
      throw new Error('HTTP 404');
    },
  });
  const r = out.results.scorecard_default;
  assert.ok(r, out.problems.join('; '));
  assert.equal(r.framework, 2);
  assert.ok(r.cases > 0 && r.series.every((s) => ['QAX', 'QBX', 'QCX'].includes(s)), 'the calls are the lowest quarter: 3 of 12');
  assert.match(r.data, /2026 edition \(1960 to 2025\)/);
  assert.ok(r.span.to <= '2021', 'judged years end where the three-year window leaves the edition');
});

test('tougher rivals (Wolfers lens W5): same calls, only the base rate changes', () => {
  // Cycle clock: rival = after any month with a move the same way.
  const months = Array.from({ length: 60 }, (_, i) => addMonths('2015-01', i));
  const policy = months.map((period) => ({ period, pct: period < '2015-06' ? 4 : period < '2015-09' ? 4.25 : period < '2016-01' ? 4.5 : period < '2018-01' ? 4.75 : 4.5 }));
  const plain = cycleClockCases(spec({ method: 'cycle_clock', sample: { from: '2015-01' }, params: {} }), 'USA', policy);
  const tough = cycleClockCases(spec({ method: 'cycle_clock', sample: { from: '2015-01' }, params: { rivalAfterAnyMove: 1 } }), 'USA', policy);
  assert.deepEqual(tough.map((c) => [c.when, c.hit]), plain.map((c) => [c.when, c.hit]));
  const hikePlain = plain.find((c) => c.when === '2015-06')!;
  const hikeTough = tough.find((c) => c.when === '2015-06')!;
  // Hikes in 2015-06, 2015-09, 2016-01: two of the three are followed by another hike within 6 months.
  assert.equal(Number(hikeTough.base.toFixed(4)), Number((2 / 3).toFixed(4)));
  assert.ok(hikeTough.base > hikePlain.base);

  // CFTC crowding: rival = weeks 75th-90th percentile.
  const weeks = Array.from({ length: 200 }, (_, i) => {
    const share = Math.sin(i / 4) * 10 + (i % 7);
    return { date: new Date(Date.UTC(2010, 0, 5 + i * 7)).toISOString().slice(0, 10), openInterest: 1000, levNet: share * 10, assetMgrNet: 0 };
  });
  const c1 = cftcCrowdingCases(spec({ method: 'cftc_crowding', sample: { from: '2010-01-01' }, params: {} }), 'BRL', weeks);
  const c2 = cftcCrowdingCases(spec({ method: 'cftc_crowding', sample: { from: '2010-01-01' }, params: { rivalBandPct: 15 } }), 'BRL', weeks);
  assert.ok(c1.length > 0);
  assert.deepEqual(c2.map((c) => [c.when, c.hit]), c1.map((c) => [c.when, c.hit]));
  assert.ok(c2.some((c, i) => c.base !== c1[i].base), 'the rival base rate differs');

  // Timing Agent: rival = turned the same way without being crowded.
  const t1 = timingUnwindCases(spec({ method: 'timing_unwind', sample: { from: '2010-01-01' }, params: {} }), 'EUR', weeks as CftcWeek[]);
  const t2 = timingUnwindCases(spec({ method: 'timing_unwind', sample: { from: '2010-01-01' }, params: { rivalTurnOnly: 1 } }), 'EUR', weeks as CftcWeek[]);
  assert.deepEqual(t2.map((c) => [c.when, c.hit]), t1.map((c) => [c.when, c.hit]));
  if (t1.length) assert.ok(t2.some((c, i) => c.base !== t1[i].base));

  // The verdict names the rival, not "after any period".
  const v = judge(spec({ rivalOf: { version: 1, rival: 'after any month with a move the same way' }, passMark: { minCases: 1, minLiftPts: 5, maxPValue: 0.05 } }), tough);
  assert.match(v.verdict, /after any month with a move the same way/);
  assert.doesNotMatch(v.verdict, /after any period/);
});

test('the three tougher-rival files are registered, name the version they toughen and keep its calls', () => {
  const specs = loadSpecs(SPEC_DIR);
  for (const [file, of] of [['cycle_clock.v2.json', 'cycle_clock.json'], ['cftc_crowding.v3.json', 'cftc_crowding.v2.json'], ['timing_agent.v2.json', 'timing_agent.json']]) {
    const s = specs.find((x) => x.file === file)!;
    const base = specs.find((x) => x.file === of)!;
    assert.ok(s.spec, `${file} registered`);
    assert.ok(s.spec!.rivalOf, `${file} names its rival`);
    const strip = (p: Record<string, number>) => Object.fromEntries(Object.entries(p).filter(([k]) => !k.startsWith('rival')));
    assert.deepEqual(strip(s.spec!.params), base.spec!.params, `${file} keeps the calls of ${of}`);
    assert.deepEqual(s.spec!.sample, base.spec!.sample);
    assert.equal(s.spec!.method, base.spec!.method);
  }
});
