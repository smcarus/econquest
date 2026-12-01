/**
 * Nowcast of the year in progress from monthly data, judged against the IMF (Sam, 2026-11-30).
 *
 * The IMF's edge over the app's yearly AR is that it already sees part of the year it projects. This
 * rule closes that gap with the app's own dynamic factor model (src/utils/dynamicFactor.ts): two
 * months after each WEO edition, the factor is read from the monthly indicators published by then
 * (activity index, OECD leading indicator, inflation, policy rate), GDP growth is bridged on it, and
 * every quarter of the year in progress not yet published is nowcast in turn (a later quarter uses the
 * nowcast of the one before as its lag; months after the newest figure come from the filter's
 * projection). The published and nowcast quarters are chained into levels and give the year's
 * growth: the average level of the year over the average level of the year before.
 *
 * The year in progress is the year after the last one the edition marks as actual. The benchmark is
 * that edition's projection for it, still the IMF's latest number on the origin day; scored against
 * the first edition that marks the year as actual. Pure and browser-safe. The quarterly and monthly
 * figures are today's vintage, a known limit stated in the test file.
 */
import { addMonthsTo, monthsOf, publishedBy } from './forecastModels';
import { allBenchmarks, type ForecastCase, type ForecastSpec } from './forecastEval';
import type { CountryData } from './forecastCases';
import { factorInputs, fitFactorModel, quarterFactor } from './dynamicFactor';
import { ols } from './stats';
import { originDay, type ImfCorrection } from './weoAdjusted';
import { weoValueKind, type WeoVintageStore } from './weoVintages';

const nextQuarter = (q: string) => (q.endsWith('Q4') ? `${Number(q.slice(0, 4)) + 1}-Q1` : `${q.slice(0, 4)}-Q${Number(q.slice(-1)) + 1}`);

/** Yearly growth (%) from q/q growth of the year before (Q2-Q4) and the year (Q1-Q4); null when a quarter is missing. */
export function yearGrowthFromQuarters(qoq: Map<string, number>, year: number): number | null {
  let level = 100;
  const levels = [level];
  for (let i = 1; i < 8; i++) {
    const key = i < 4 ? `${year - 1}-Q${i + 1}` : `${year}-Q${i - 3}`;
    const g = qoq.get(key);
    if (g === undefined) return null;
    level *= 1 + g / 100;
    levels.push(level);
  }
  const before = levels.slice(0, 4).reduce((a, b) => a + b, 0);
  const now = levels.slice(4).reduce((a, b) => a + b, 0);
  return (now / before - 1) * 100;
}

/**
 * The nowcast of one year's GDP growth for one country, from the figures out by `day` (the rule
 * described at the top of this file). null when the country lacks the data the rule needs.
 */
export function nowcastYear(c: CountryData, year: number, day: string, p: ForecastSpec['params']): number | null {
  const lags = { gdp: p.gdpLagDays ?? 60, activity: p.activityLagDays ?? 45, cli: p.cliLagDays ?? 45, cpi: p.cpiLagDays ?? 30, policy: p.policyLagDays ?? 1 };
  const minQuarters = p.minQuarters ?? 24;
  if (!c.gdpQoq?.length) return null;
  const gdp = publishedBy(c.gdpQoq!.slice().sort((a, b) => (a.date < b.date ? -1 : 1)), day, lags.gdp);
  if (!gdp.length) return null;
  const qoq = new Map(gdp.map((g) => [g.date, g.value]));
  const lastQ = gdp[gdp.length - 1].date;
  // The quarters still to nowcast, from the one after the newest published to the year's Q4.
  const todo: string[] = [];
  for (let q = nextQuarter(lastQ); q <= `${year}-Q4`; q = nextQuarter(q)) todo.push(q);
  if (todo.length) {
    const inputs = factorInputs(c, day, lags);
    if (!inputs) return null;
    const fm = fitFactorModel(inputs, monthsOf(`${year}-Q4`)[2], p.minBalancedMonths ?? 36);
    if ('error' in fm) return null;
    const y: number[] = [];
    const X: number[][] = [];
    for (let i = 1; i < gdp.length; i++) {
      const f = quarterFactor(fm, gdp[i].date);
      if (f === undefined || addMonthsTo(monthsOf(gdp[i - 1].date)[0], 3) !== monthsOf(gdp[i].date)[0]) continue;
      y.push(gdp[i].value);
      X.push([f, gdp[i - 1].value]);
    }
    if (y.length < minQuarters) return null;
    const reg = ols(y, X, minQuarters);
    if ('error' in reg) return null;
    let prev = gdp[gdp.length - 1].value;
    let ok = true;
    for (const q of todo) {
      const f = quarterFactor(fm, q);
      if (f === undefined) {
        ok = false;
        break;
      }
      prev = reg.coef[0] + reg.coef[1] * f + reg.coef[2] * prev;
      qoq.set(q, prev);
    }
    if (!ok) return null;
  }
  const mean = yearGrowthFromQuarters(qoq, year);
  return mean === null || !Number.isFinite(mean) ? null : mean;
}

/**
 * Cases for the nowcast of the year in progress. Spec params: lagMonths (origin after the edition);
 * gdpLagDays, activityLagDays, cliLagDays, cpiLagDays, policyLagDays (when figures count as out);
 * minQuarters (published quarters the bridge needs); minBalancedMonths (months with every indicator,
 * for the factor). A country without quarterly GDP or a monthly activity or leading indicator is left out.
 */
export function weoNowcastCases(store: WeoVintageStore, data: CountryData[], spec: Pick<ForecastSpec, 'params' | 'sample'>, keep: (iso3: string) => boolean = () => true): ForecastCase[] {
  const p = spec.params;
  const lagMonths = p.lagMonths ?? 2;
  const code = 'NGDP_RPCH';
  const byIso = new Map(data.filter((c) => c.gdpQoq?.length).map((c) => [c.iso3, c]));
  const editions = store.editions.slice().sort((a, b) => (a.vintage < b.vintage ? -1 : 1));
  const firstActual = new Map<string, number>();
  for (const e of editions) {
    for (const [iso, codes] of Object.entries(e.rows)) {
      const row = codes[code];
      if (!row) continue;
      for (const [y, v] of Object.entries(row.years)) {
        const k = `${iso}|${y}`;
        if (!firstActual.has(k) && Number.isFinite(v) && weoValueKind(e, row, y) === 'actual') firstActual.set(k, v);
      }
    }
  }
  const out: ForecastCase[] = [];
  for (const e of editions) {
    if (e.vintage < spec.sample.from || (spec.sample.to && e.vintage > spec.sample.to)) continue;
    const day = originDay(e.vintage, lagMonths);
    for (const [iso, codes] of Object.entries(e.rows)) {
      const c = byIso.get(iso);
      const row = codes[code];
      if (!keep(iso) || !c || !row) continue;
      const years = Object.keys(row.years).filter((y) => Number.isFinite(row.years[y]) && weoValueKind(e, row, y) === 'actual').map(Number);
      if (!years.length) continue;
      const last = Math.max(...years);
      const values: number[] = [];
      for (let y = last; Number.isFinite(row.years[String(y)]) && weoValueKind(e, row, String(y)) === 'actual'; y--) values.unshift(row.years[String(y)]);
      const year = last + 1;
      const imf = row.years[String(year)];
      const actual = firstActual.get(`${iso}|${year}`);
      if (!Number.isFinite(imf) || actual === undefined) continue;
      const mean = nowcastYear(c, year, day, p);
      if (mean === null) continue;
      out.push({ where: iso, origin: e.vintage, target: String(year), h: 1, actual, model: { mean }, bench: { mean: imf }, others: { ...allBenchmarks(values, 1, 1), imf } });
    }
  }
  return out;
}

/**
 * The IMF projection corrected with the nowcast (Sam, 2026-11-30, after the 30 November run): the
 * nowcast above came out with a lower RMSE than the IMF (0.805) but its edge was not steady across
 * years and countries. This rule keeps the IMF's number as the base and moves it towards the nowcast
 * only as far as earlier years say it should:
 *
 *   forecast = IMF projection + a + b * (nowcast - IMF projection)
 *
 * a and b are least squares of the IMF's past misses (outturn minus projection) on the past gaps
 * (nowcast minus projection), pooled over every country, fitted at each origin only on cases whose
 * outturn had been published by then (the first edition that marks the year as actual). Cases before
 * minFit such past cases exist are left out. The plain nowcast is reported beside the verdict
 * (others.nowcast). Spec params: those of weoNowcastCases, plus minFit.
 */
export function weoNowcastAdjustedCases(store: WeoVintageStore, data: CountryData[], spec: Pick<ForecastSpec, 'params' | 'sample'>, keep: (iso3: string) => boolean = () => true): ForecastCase[] {
  const lagMonths = spec.params.lagMonths ?? 2;
  const minFit = spec.params.minFit ?? 40;
  const code = 'NGDP_RPCH';
  const knownBy = new Map<string, string>();
  for (const e of store.editions.slice().sort((a, b) => (a.vintage < b.vintage ? -1 : 1))) {
    for (const [iso, codes] of Object.entries(e.rows)) {
      const row = codes[code];
      if (!row) continue;
      for (const [y, v] of Object.entries(row.years)) {
        const k = `${iso}|${y}`;
        if (!knownBy.has(k) && Number.isFinite(v) && weoValueKind(e, row, y) === 'actual') knownBy.set(k, e.publishedBy);
      }
    }
  }
  const cands = weoNowcastCases(store, data, spec, keep)
    .map((c) => ({ c, day: originDay(c.origin, lagMonths), known: knownBy.get(`${c.where}|${c.target}`)! }))
    .sort((a, b) => (a.day < b.day ? -1 : a.day > b.day ? 1 : a.c.where < b.c.where ? -1 : 1));
  const out: ForecastCase[] = [];
  for (const { c, day } of cands) {
    const past = cands.filter((p) => p.day < day && p.known <= day);
    if (past.length < minFit) continue;
    const fit = ols(past.map((p) => p.c.actual - p.c.bench.mean), past.map((p) => [p.c.model.mean - p.c.bench.mean]), minFit);
    if ('error' in fit) continue;
    const [a, b] = fit.coef;
    const sd = Math.sqrt(fit.rss / Math.max(1, fit.n - fit.k));
    const imf = c.bench.mean;
    out.push({ ...c, model: { mean: imf + a + b * (c.model.mean - imf), sd }, others: { ...c.others, nowcast: c.model.mean } });
  }
  return out;
}

/**
 * The rule of gdp_imf_nowcast_adjusted for the year in progress, shown in Official forecasts while
 * that test passes: a and b fitted on every past case whose outturn was out by asOf, and each
 * country's nowcast of the year asOf is in, read from the figures out by asOf. Returned in the shape
 * of the corrected-IMF rule (src/utils/weoAdjusted.ts) with kind gdp_nowcast and share 1, so that
 * imf + a + b * share * (value - imf) is the registered imf + a + b * (nowcast - imf).
 */
export function weoNowcastRule(store: WeoVintageStore, data: CountryData[], spec: Pick<ForecastSpec, 'params' | 'sample'>, asOf: string, keep: (iso3: string) => boolean = () => true): ImfCorrection | null {
  const lagMonths = spec.params.lagMonths ?? 2;
  const minFit = spec.params.minFit ?? 40;
  const knownBy = new Map<string, string>();
  for (const e of store.editions.slice().sort((a, b) => (a.vintage < b.vintage ? -1 : 1))) {
    for (const [iso, codes] of Object.entries(e.rows)) {
      const row = codes.NGDP_RPCH;
      if (!row) continue;
      for (const [y, v] of Object.entries(row.years)) {
        const k = `${iso}|${y}`;
        if (!knownBy.has(k) && Number.isFinite(v) && weoValueKind(e, row, y) === 'actual') knownBy.set(k, e.publishedBy);
      }
    }
  }
  const past = weoNowcastCases(store, data, spec, keep).filter((c) => originDay(c.origin, lagMonths) <= asOf && (knownBy.get(`${c.where}|${c.target}`) ?? '9999') <= asOf);
  if (past.length < minFit) return null;
  const fit = ols(past.map((c) => c.actual - c.bench.mean), past.map((c) => [c.model.mean - c.bench.mean]), minFit);
  if ('error' in fit) return null;
  const year = Number(asOf.slice(0, 4));
  const sofar: ImfCorrection['sofar'] = {};
  for (const c of data) {
    if (!keep(c.iso3)) continue;
    const v = nowcastYear(c, year, asOf, spec.params);
    if (v !== null) sofar[c.iso3] = { year, value: Math.round(v * 1000) / 1000, share: 1 };
  }
  const through = past.map((c) => c.origin).sort().pop()!;
  return { kind: 'gdp_nowcast', a: fit.coef[0], b: fit.coef[1], sd: Math.sqrt(fit.rss / Math.max(1, fit.n - fit.k)), n: fit.n, through, asOf, sofar };
}
