/**
 * Yearly forecasts pooled across neighbouring countries (Sam, 2026-11-30).
 *
 * A country with a short or noisy record gives its own AR little to learn from. This rule lets it
 * borrow strength from the countries of its UN region (src/data/unRegions.ts): an AR(1) around a
 * mean, y_t - mu = rho (y_{t-1} - mu), whose mean and persistence are the country's own estimates
 * shrunk towards its group's (partial pooling; the empirical Bayes idea of Efron and Morris 1975):
 *
 *   mu*  = lambda mu_i  + (1 - lambda) mu_group
 *   rho* = lambda rho_i + (1 - lambda) rho_group,   lambda = n_i / (n_i + kappa)
 *
 *   mu_i, rho_i: the country's own mean and lag-1 least-squares slope on its training years;
 *   mu_group:    the average of the group's country means; rho_group: the pooled within-country slope
 *                (every country's deviations from its own mean stacked into one regression);
 *   n_i:         the country's training years; kappa (registered) sets how fast its own record wins.
 *
 * Forecast h years ahead: mu* + rho*^h (y_last - mu*). Group: the M49 sub-region when the edition has
 * at least minGroup countries with training data in it, else the M49 region, else every country.
 * Everything is estimated again at each WEO edition from the years that edition marks as actual, so
 * nothing from later editions is used.
 *
 * Options as in the WEO real-time tests: window (last years kept), trainCap, logTransform,
 * maxAbsValue. The country's own plain AR (lag 0-2 by BIC) is kept as others.ar where it can be fitted.
 * Pure and browser-safe.
 */
import { fitAr, forecastAr } from './forecastModels';
import { allBenchmarks, type ForecastCase, type ForecastSpec } from './forecastEval';
import { fromLog, toLog } from './realTimeEval';
import { UN_REGIONS } from '../data/unRegions';
import { weoValueKind, type WeoVintageStore } from './weoVintages';

interface Train {
  iso: string;
  last: number;
  /** Actual years as published (for the benchmarks and the plain AR). */
  values: number[];
  /** Training values after cap, log and window. */
  z: number[];
  mu: number;
  rho: number | null;
}

const RHO_LIMIT = 0.95;
const clampRho = (r: number) => Math.max(-RHO_LIMIT, Math.min(RHO_LIMIT, r));

/** Own mean and lag-1 slope of the deviations (null slope with fewer than 3 years or no variation). */
export function ownEstimates(z: number[]): { mu: number; rho: number | null } {
  const mu = z.reduce((a, b) => a + b, 0) / z.length;
  let sxy = 0;
  let sxx = 0;
  for (let t = 1; t < z.length; t++) {
    sxy += (z[t] - mu) * (z[t - 1] - mu);
    sxx += (z[t - 1] - mu) ** 2;
  }
  return { mu, rho: z.length >= 3 && sxx > 0 ? clampRho(sxy / sxx) : null };
}

/** Group mean (average of country means) and pooled within-country slope. */
export function groupEstimates(members: Array<{ z: number[]; mu: number }>): { mu: number; rho: number } {
  const mu = members.reduce((a, m) => a + m.mu, 0) / members.length;
  let sxy = 0;
  let sxx = 0;
  for (const m of members) {
    for (let t = 1; t < m.z.length; t++) {
      sxy += (m.z[t] - m.mu) * (m.z[t - 1] - m.mu);
      sxx += (m.z[t - 1] - m.mu) ** 2;
    }
  }
  return { mu, rho: sxx > 0 ? clampRho(sxy / sxx) : 0 };
}

/** The pooled point forecasts 1..maxH for one country. */
export function pooledForecast(own: { z: number[]; mu: number; rho: number | null }, group: { mu: number; rho: number }, kappa: number, maxH: number): number[] {
  const n = own.z.length;
  const lambda = n / (n + kappa);
  const mu = lambda * own.mu + (1 - lambda) * group.mu;
  const rho = own.rho === null ? group.rho : lambda * own.rho + (1 - lambda) * group.rho;
  const last = own.z[n - 1];
  return Array.from({ length: maxH }, (_, i) => mu + Math.pow(rho, i + 1) * (last - mu));
}

/**
 * Cases for the pooled forecast, judged against the spec's benchmark (the IMF projection when
 * benchmark is imf; a case without one is then left out). Spec params: kappa, minGroup, minTrain
 * (years a country needs to take part), window, trainCap, logTransform, maxAbsValue; maxLag for the
 * plain AR reported beside.
 */
export function weoPooledCases(store: WeoVintageStore, code: string, spec: Pick<ForecastSpec, 'params' | 'benchmark' | 'horizons' | 'sample'>, keep: (iso3: string) => boolean = () => true): ForecastCase[] {
  const p = spec.params;
  const kappa = p.kappa ?? 10;
  const minGroup = p.minGroup ?? 8;
  const minTrain = p.minTrain ?? 5;
  const window = p.window ?? 0;
  const trainCap = p.trainCap;
  const logT = p.logTransform === 1;
  const maxAbs = p.maxAbsValue;
  const maxLag = p.maxLag ?? 2;
  const maxH = Math.max(...spec.horizons);
  const againstImf = spec.benchmark === 'imf';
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
    const trains: Train[] = [];
    for (const [iso, codes] of Object.entries(e.rows)) {
      if (!keep(iso)) continue;
      const row = codes[code];
      if (!row) continue;
      const years = Object.keys(row.years).filter((y) => Number.isFinite(row.years[y]) && weoValueKind(e, row, y) === 'actual').map(Number);
      if (!years.length) continue;
      const last = Math.max(...years);
      const values: number[] = [];
      for (let y = last; Number.isFinite(row.years[String(y)]) && weoValueKind(e, row, String(y)) === 'actual'; y--) values.unshift(row.years[String(y)]);
      const kept = window > 0 ? values.slice(-window) : values;
      if (kept.length < minTrain) continue;
      const z = kept.map((v) => (trainCap !== undefined ? Math.min(v, trainCap) : v)).map((v) => (logT ? toLog(v) : v));
      if (!z.every(Number.isFinite)) continue;
      trains.push({ iso, last, values, z, ...ownEstimates(z) });
    }
    // Groups for this edition: sub-region when it has enough countries, else region, else everyone.
    const count = (key: (t: Train) => string | undefined) => {
      const m = new Map<string, Train[]>();
      for (const t of trains) {
        const k = key(t);
        if (k) m.set(k, [...(m.get(k) || []), t]);
      }
      return m;
    };
    const subs = count((t) => UN_REGIONS[t.iso]?.[0]);
    const regions = count((t) => UN_REGIONS[t.iso]?.[1]);
    const world = trains.length ? groupEstimates(trains) : null;
    const cache = new Map<string, { mu: number; rho: number }>();
    const groupOf = (t: Train) => {
      const [sub, region] = UN_REGIONS[t.iso] || [];
      const members = sub && (subs.get(sub)?.length ?? 0) >= minGroup ? subs.get(sub)! : region && (regions.get(region)?.length ?? 0) >= minGroup ? regions.get(region)! : null;
      if (!members) return world!;
      const key = sub && members === subs.get(sub) ? `s:${sub}` : `r:${region}`;
      if (!cache.has(key)) cache.set(key, groupEstimates(members));
      return cache.get(key)!;
    };
    for (const t of trains) {
      const row = e.rows[t.iso][code];
      const f = pooledForecast(t, groupOf(t), kappa, maxH).map((v) => (logT ? fromLog(v) : v));
      const plainTrain = window > 0 ? t.values.slice(-window) : t.values;
      const fit = plainTrain.length >= 15 ? fitAr(plainTrain, { maxLag, d: 0, intercept: true }) : null;
      const plain = fit && !('error' in fit) ? forecastAr(fit, plainTrain, maxH) : null;
      for (const h of spec.horizons) {
        const target = String(t.last + h);
        const actual = firstActual.get(`${t.iso}|${target}`);
        if (actual === undefined || !Number.isFinite(f[h - 1])) continue;
        if (maxAbs !== undefined && (Math.abs(actual) > maxAbs || Math.abs(t.values[t.values.length - 1]) > maxAbs)) continue;
        const imf = row.years[target];
        if (againstImf && !Number.isFinite(imf)) continue;
        const bench = againstImf ? imf : allBenchmarks(t.values, h, 1)[spec.benchmark as 'mean' | 'naive' | 'drift'];
        if (bench === undefined) continue;
        out.push({
          where: t.iso,
          origin: e.vintage,
          target,
          h,
          actual,
          model: { mean: f[h - 1] },
          bench: { mean: bench },
          others: { ...allBenchmarks(t.values, h, 1), ...(Number.isFinite(imf) ? { imf } : {}), ...(plain ? { ar: plain[h - 1].mean } : {}) },
        });
      }
    }
  }
  return out;
}
