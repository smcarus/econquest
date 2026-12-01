/**
 * The IMF's projection as the starting point, with only the correction modelled (Sam, 2026-11-30).
 *
 * The app's own AR lost clearly to the IMF's WEO projections (gdp_weo_vs_imf, cpi_weo_vs_imf v1 and
 * v2, 30 November 2026). Instead of competing with the IMF from scratch, this rule starts from the
 * IMF's number in the latest edition and adds a correction learned only from earlier years:
 *
 *   forecast = IMF projection + a_h + b_h * w * gap
 *
 *   gap  = the year in progress so far, from figures published after the edition (quarterly GDP
 *          growth chained into a year-to-date growth rate, or the average of the monthly year-on-year
 *          inflation rates out so far), minus the IMF's projection for that year.
 *   w    = the share of that year already published (quarters out / 4, months out / 12); 0 when none.
 *   a_h, b_h = least squares of the IMF's past misses (outturn minus projection) on w * gap, one pair
 *          per horizon, pooled over every country, fitted at each origin only on cases whose outturn
 *          had been published by then (the first edition that marks the target year as actual).
 *
 * The year in progress is the year after the last one the edition marks as actual. Horizon 1 is that
 * year; horizon 2 is the year after, corrected with the same gap (an IMF miss on this year tends to
 * carry into the next).
 *
 * Origins: lagMonths after the month of each edition, at the end of that month. The figures read are
 * those out by then under the registered release lags. The benchmark is the same edition's
 * projection, which is still the IMF's latest number on that day, so the comparison is the one a user
 * faces: the IMF's latest figure alone, or the same figure corrected with what came out since.
 *
 * Pure and browser-safe. The monthly and quarterly figures are today's vintage (a known limit stated
 * in each test file); the WEO figures are as each edition published them.
 */
import { addDays, periodEnd, type DatedPoint } from './forecastModels';
import { allBenchmarks, type ForecastCase, type ForecastSpec } from './forecastEval';
import { ols } from './stats';
import { weoValueKind, type WeoEdition, type WeoVintageStore } from './weoVintages';

/** What the correction reads for each country: quarterly GDP growth (% q/q) or monthly inflation (% y/y). */
export interface InterimSeries {
  iso3: string;
  points: DatedPoint[];
}

export type InterimKind = 'gdp_qoq' | 'cpi_yoy_m';

/** End of the month `months` after the edition's month (YYYY-MM-DD). */
export function originDay(vintage: string, months: number): string {
  const [y, m] = vintage.split('-').map(Number);
  const t = y * 12 + (m - 1) + months;
  return periodEnd(`${Math.floor(t / 12)}-${String((t % 12) + 1).padStart(2, '0')}`);
}

/**
 * The year in progress so far, from the figures published by `day`: { value, share } or null when
 * nothing of the year is out yet (share 0) or the figures needed are missing.
 * gdp_qoq: levels chained from q/q growth over the year before and the quarters of `year` out, then
 * the growth of the year-to-date average level over the same quarters a year earlier.
 * cpi_yoy_m: the average of the year-on-year rates of `year`'s months out.
 */
export function yearSoFar(kind: InterimKind, points: DatedPoint[], year: number, day: string, releaseLagDays: number): { value: number; share: number } | null {
  const out = new Map<string, number>();
  for (const p of points) if (Number.isFinite(p.value) && addDays(periodEnd(p.date), releaseLagDays) <= day) out.set(p.date, p.value);
  if (kind === 'cpi_yoy_m') {
    const vals: number[] = [];
    for (let m = 1; m <= 12; m++) {
      const v = out.get(`${year}-${String(m).padStart(2, '0')}`);
      if (v === undefined) break;
      vals.push(v);
    }
    if (!vals.length) return null;
    return { value: vals.reduce((a, b) => a + b, 0) / vals.length, share: vals.length / 12 };
  }
  // Quarters of `year` out, in order from Q1, and every quarter of the year before (for the base).
  let k = 0;
  while (k < 4 && out.has(`${year}-Q${k + 1}`)) k++;
  if (!k) return null;
  const levels: number[] = [];
  let level = 100;
  // Q1 of the year before is the base; its own growth is not needed.
  if (!out.has(`${year - 1}-Q1`)) return null;
  levels.push(level);
  for (let i = 1; i < 4 + k; i++) {
    const key = i < 4 ? `${year - 1}-Q${i + 1}` : `${year}-Q${i - 3}`;
    const g = out.get(key);
    if (g === undefined) return null;
    level *= 1 + g / 100;
    levels.push(level);
  }
  const before = levels.slice(0, k).reduce((a, b) => a + b, 0);
  const now = levels.slice(4, 4 + k).reduce((a, b) => a + b, 0);
  return { value: (now / before - 1) * 100, share: k / 4 };
}

interface Candidate {
  where: string;
  vintage: string;
  day: string;
  target: string;
  h: number;
  actual: number;
  /** The day the outturn counts as known: the publication day of the first edition that marks it actual. */
  knownBy: string;
  imf: number;
  feature: number;
  others: ForecastCase['others'];
}

/** The unbroken run of years an edition marks as actual for a row, ending at the last one. */
function actualRun(e: WeoEdition, row: WeoEdition['rows'][string][string]): { last: number; values: number[] } | null {
  const years = Object.keys(row.years).filter((y) => Number.isFinite(row.years[y]) && weoValueKind(e, row, y) === 'actual').map(Number);
  if (!years.length) return null;
  const last = Math.max(...years);
  const values: number[] = [];
  for (let y = last; Number.isFinite(row.years[String(y)]) && weoValueKind(e, row, String(y)) === 'actual'; y--) values.unshift(row.years[String(y)]);
  return { last, values };
}

/**
 * Cases for the corrected IMF projection. `interim` holds each country's quarterly GDP growth or
 * monthly inflation; a country without it is left out (nothing is filled in). Spec params:
 * lagMonths (origin after the edition), releaseLagDays (when a quarter or month counts as out),
 * minFit (past cases needed before the correction is fitted; earlier cases are left out),
 * maxAbsValue (optional: a case is left out, for both forecasts, when the last actual year or the
 * outturn is above it in absolute value).
 */
function adjustedCandidates(store: WeoVintageStore, code: string, kind: InterimKind, interim: InterimSeries[], spec: Pick<ForecastSpec, 'params' | 'horizons' | 'sample'>, keep: (iso3: string) => boolean): Candidate[] {
  const lagMonths = spec.params.lagMonths ?? 2;
  const releaseLag = spec.params.releaseLagDays ?? (kind === 'gdp_qoq' ? 60 : 30);
  const maxAbs = spec.params.maxAbsValue;
  const byIso = new Map(interim.filter((s) => s.points.length).map((s) => [s.iso3, s.points]));
  const editions = store.editions.slice().sort((a, b) => (a.vintage < b.vintage ? -1 : 1));
  const firstActual = new Map<string, { value: number; knownBy: string }>();
  for (const e of editions) {
    for (const [iso, codes] of Object.entries(e.rows)) {
      const row = codes[code];
      if (!row) continue;
      for (const [y, v] of Object.entries(row.years)) {
        const k = `${iso}|${y}`;
        if (!firstActual.has(k) && Number.isFinite(v) && weoValueKind(e, row, y) === 'actual') firstActual.set(k, { value: v, knownBy: e.publishedBy });
      }
    }
  }
  const cands: Candidate[] = [];
  for (const e of editions) {
    if (e.vintage < spec.sample.from || (spec.sample.to && e.vintage > spec.sample.to)) continue;
    const day = originDay(e.vintage, lagMonths);
    for (const [iso, codes] of Object.entries(e.rows)) {
      if (!keep(iso)) continue;
      const pts = byIso.get(iso);
      const row = codes[code];
      if (!pts || !row) continue;
      const run = actualRun(e, row);
      if (!run) continue;
      const current = run.last + 1;
      const imfCurrent = row.years[String(current)];
      if (!Number.isFinite(imfCurrent)) continue;
      const sofar = yearSoFar(kind, pts, current, day, releaseLag);
      const feature = sofar ? sofar.share * (sofar.value - imfCurrent) : 0;
      for (const h of spec.horizons) {
        const target = String(run.last + h);
        const imf = row.years[target];
        const outturn = firstActual.get(`${iso}|${target}`);
        if (!Number.isFinite(imf) || !outturn) continue;
        if (maxAbs !== undefined && (Math.abs(outturn.value) > maxAbs || Math.abs(run.values[run.values.length - 1]) > maxAbs)) continue;
        cands.push({ where: iso, vintage: e.vintage, day, target, h, actual: outturn.value, knownBy: outturn.knownBy, imf, feature, others: { ...allBenchmarks(run.values, h, 1), imf } });
      }
    }
  }
  return cands;
}

export function weoAdjustedCases(store: WeoVintageStore, code: string, kind: InterimKind, interim: InterimSeries[], spec: Pick<ForecastSpec, 'params' | 'horizons' | 'sample'>, keep: (iso3: string) => boolean = () => true): ForecastCase[] {
  const minFit = spec.params.minFit ?? 40;
  const cands = adjustedCandidates(store, code, kind, interim, spec, keep);
  const out: ForecastCase[] = [];
  for (const h of spec.horizons) {
    const hc = cands.filter((c) => c.h === h).sort((a, b) => (a.day < b.day ? -1 : a.day > b.day ? 1 : a.where < b.where ? -1 : 1));
    for (const c of hc) {
      // Fitted only on cases made before this origin whose outturn was published by it.
      const past = hc.filter((p) => p.day < c.day && p.knownBy <= c.day);
      if (past.length < minFit) continue;
      const fit = ols(past.map((p) => p.actual - p.imf), past.map((p) => [p.feature]), minFit);
      if ('error' in fit) continue;
      const [a, b] = fit.coef;
      const sd = Math.sqrt(fit.rss / Math.max(1, fit.n - fit.k));
      out.push({ where: c.where, origin: c.vintage, target: c.target, h, actual: c.actual, model: { mean: c.imf + a + b * c.feature, sd }, bench: { mean: c.imf }, others: c.others });
    }
  }
  return out;
}

/** The correction rule as the app applies it today, and each country's year so far. */
export interface ImfCorrection {
  /** gdp_nowcast: the rule of gdp_imf_nowcast_adjusted (src/utils/weoNowcast.ts); sofar then holds the year's nowcast with share 1. */
  kind: InterimKind | 'gdp_nowcast';
  /** a and b of the rule, fitted on every past case of the year in progress. */
  a: number;
  b: number;
  /** Standard deviation of the fitted misses, and the cases it was fitted on. */
  sd: number;
  n: number;
  /** The newest edition in the fit. */
  through: string;
  /** The day the year so far was read (figures out by then under the registered release lag). */
  asOf: string;
  sofar: Record<string, { year: number; value: number; share: number }>;
}

/**
 * The rule of a passing corrected-IMF test, fitted on all its past cases of the year in progress,
 * with each country's year so far on `asOf` (the calendar year of that day). Null when it cannot be
 * fitted. The app adds it to the IMF's latest projection (src/utils/officialForecasts.ts).
 */
export function weoCorrectionRule(store: WeoVintageStore, code: string, kind: InterimKind, interim: InterimSeries[], spec: Pick<ForecastSpec, 'params' | 'horizons' | 'sample'>, asOf: string, keep: (iso3: string) => boolean = () => true): ImfCorrection | null {
  const minFit = spec.params.minFit ?? 40;
  const releaseLag = spec.params.releaseLagDays ?? (kind === 'gdp_qoq' ? 60 : 30);
  const cands = adjustedCandidates(store, code, kind, interim, { ...spec, horizons: [1] }, keep);
  if (cands.length < minFit) return null;
  const fit = ols(cands.map((c) => c.actual - c.imf), cands.map((c) => [c.feature]), minFit);
  if ('error' in fit) return null;
  const year = Number(asOf.slice(0, 4));
  const sofar: ImfCorrection['sofar'] = {};
  for (const s of interim) {
    if (!keep(s.iso3) || !s.points.length) continue;
    const got = yearSoFar(kind, s.points, year, asOf, releaseLag);
    if (got) sofar[s.iso3] = { year, value: Math.round(got.value * 1000) / 1000, share: got.share };
  }
  const through = cands.map((c) => c.vintage).sort().pop()!;
  return { kind, a: fit.coef[0], b: fit.coef[1], sd: Math.sqrt(fit.rss / Math.max(1, fit.n - fit.k)), n: fit.n, through, asOf, sofar };
}

/** The IMF projection corrected by the rule: imf + a + b * share * (year so far - imf). */
export function applyImfCorrection(rule: Pick<ImfCorrection, 'a' | 'b'>, imf: number, sofar: { value: number; share: number } | undefined): number {
  const feature = sofar ? sofar.share * (sofar.value - imf) : 0;
  return imf + rule.a + rule.b * feature;
}
