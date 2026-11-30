/**
 * A forecast combination built on the IMF projection (Sam, 2026-11-30): the IMF's WEO projection,
 * the corrected IMF projection (src/utils/weoAdjusted.ts), the app's yearly AR and the random walk
 * with drift, averaged with weights from each one's past accuracy.
 *
 * Weights (Bates and Granger 1969; Stock and Watson 2004, "Combination forecasts of output growth in
 * a seven-country data set", Journal of Forecasting 23): each part's weight is 1 / its mean squared
 * error on earlier cases of the same horizon, pooled over every country, counting only cases whose
 * outturn had been published by the origin day. A part with fewer than minWeightCases such cases is
 * left out of the average until it has them. A part a case lacks (the correction needs quarterly GDP
 * or monthly inflation, which most countries do not publish in the feeds) is left out of that case's
 * average; the others are reweighted.
 *
 * The equal-weight average of the same parts is reported beside the verdict (others.equal), never
 * used for it. Prediction markets (Polymarket, Kalshi) have no past prices for yearly country GDP or
 * inflation, so they cannot be part of this backtest.
 *
 * Origins and scoring as in weoAdjusted.ts: lagMonths after each edition; the benchmark is the same
 * edition's projection; scored against the first edition that marks the target year as actual.
 * Pure and browser-safe.
 */
import { fitAr, forecastAr } from './forecastModels';
import { allBenchmarks, benchmark, type ForecastCase, type ForecastSpec } from './forecastEval';
import { originDay, weoAdjustedCases, type InterimKind, type InterimSeries } from './weoAdjusted';
import { weoValueKind, type WeoVintageStore } from './weoVintages';

export const COMBINATION_PARTS = ['imf', 'adjusted', 'ar', 'drift'] as const;
export type CombinationPart = (typeof COMBINATION_PARTS)[number];

interface Candidate {
  where: string;
  vintage: string;
  day: string;
  target: string;
  h: number;
  actual: number;
  knownBy: string;
  parts: Partial<Record<CombinationPart, number>>;
  others: ForecastCase['others'];
}

/** Weights from past mean squared errors: 1 / MSE for each part with at least `min` past cases. */
export function inverseMseWeights(past: Array<{ actual: number; parts: Partial<Record<CombinationPart, number>> }>, min: number): Partial<Record<CombinationPart, number>> {
  const out: Partial<Record<CombinationPart, number>> = {};
  for (const k of COMBINATION_PARTS) {
    let n = 0;
    let s = 0;
    for (const p of past) {
      const f = p.parts[k];
      if (f === undefined) continue;
      n++;
      s += (p.actual - f) ** 2;
    }
    if (n >= min && s > 0) out[k] = n / s;
  }
  return out;
}

/** The weighted average of the parts a case has, over the weights given; undefined when none overlap. */
export function combine(parts: Partial<Record<CombinationPart, number>>, weights: Partial<Record<CombinationPart, number>>): number | undefined {
  let sw = 0;
  let sf = 0;
  for (const k of COMBINATION_PARTS) {
    const f = parts[k];
    const w = weights[k];
    if (f === undefined || w === undefined) continue;
    sw += w;
    sf += w * f;
  }
  return sw > 0 ? sf / sw : undefined;
}

/**
 * Cases for the combination. Spec params: lagMonths, releaseLagDays, minFit and maxAbsValue as in
 * weoAdjustedCases; arMaxLag, arWindow, arMinTrain for the AR (as the WEO real-time tests);
 * minWeightCases (past cases a part needs before it gets a weight); equalWeights = 1 to average the
 * parts equally instead; imfAdjustedOnly = 1 to average only the IMF projection and the corrected IMF
 * projection, leaving out every case without the correction (the AR and the drift, each about three
 * times worse than the IMF in the 30 November 2026 run, are dropped).
 */
export function weoCombinedCases(store: WeoVintageStore, code: string, kind: InterimKind, interim: InterimSeries[], spec: Pick<ForecastSpec, 'params' | 'horizons' | 'sample'>, keep: (iso3: string) => boolean = () => true): ForecastCase[] {
  const p = spec.params;
  const lagMonths = p.lagMonths ?? 2;
  const maxAbs = p.maxAbsValue;
  const arMaxLag = p.arMaxLag ?? 2;
  const arWindow = p.arWindow ?? 0;
  const arMinTrain = p.arMinTrain ?? 15;
  const minWeight = p.minWeightCases ?? 40;
  const equal = p.equalWeights === 1;
  const twoParts = p.imfAdjustedOnly === 1;
  const maxH = Math.max(...spec.horizons);
  // The corrected IMF projection for every case it can make, by country, edition and horizon.
  const adjusted = new Map(weoAdjustedCases(store, code, kind, interim, spec, keep).map((c) => [`${c.where}|${c.origin}|${c.h}`, c.model.mean]));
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
      const row = codes[code];
      if (!row) continue;
      const years = Object.keys(row.years).filter((y) => Number.isFinite(row.years[y]) && weoValueKind(e, row, y) === 'actual').map(Number);
      if (!years.length) continue;
      const last = Math.max(...years);
      const values: number[] = [];
      for (let y = last; Number.isFinite(row.years[String(y)]) && weoValueKind(e, row, String(y)) === 'actual'; y--) values.unshift(row.years[String(y)]);
      const train = arWindow > 0 ? values.slice(-arWindow) : values;
      const fit = values.length >= arMinTrain ? fitAr(train, { maxLag: arMaxLag, d: 0, intercept: true }) : null;
      const ar = fit && !('error' in fit) ? forecastAr(fit, train, maxH) : null;
      for (const h of spec.horizons) {
        const target = String(last + h);
        const imf = row.years[target];
        const outturn = firstActual.get(`${iso}|${target}`);
        if (!Number.isFinite(imf) || !outturn) continue;
        if (maxAbs !== undefined && (Math.abs(outturn.value) > maxAbs || Math.abs(values[values.length - 1]) > maxAbs)) continue;
        const adj = adjusted.get(`${iso}|${e.vintage}|${h}`);
        if (twoParts && adj === undefined) continue;
        const parts: Partial<Record<CombinationPart, number>> = twoParts ? { imf } : { imf, drift: benchmark('drift', values, h, 1).mean };
        if (adj !== undefined) parts.adjusted = adj;
        if (!twoParts && ar && Number.isFinite(ar[h - 1].mean)) parts.ar = ar[h - 1].mean;
        const eq = Object.values(parts) as number[];
        cands.push({ where: iso, vintage: e.vintage, day, target, h, actual: outturn.value, knownBy: outturn.knownBy, parts, others: { ...allBenchmarks(values, h, 1), imf, equal: eq.reduce((a, b) => a + b, 0) / eq.length } });
      }
    }
  }
  const out: ForecastCase[] = [];
  for (const h of spec.horizons) {
    const hc = cands.filter((c) => c.h === h).sort((a, b) => (a.day < b.day ? -1 : a.day > b.day ? 1 : a.where < b.where ? -1 : 1));
    for (const c of hc) {
      let weights: Partial<Record<CombinationPart, number>>;
      if (equal) weights = Object.fromEntries(Object.keys(c.parts).map((k) => [k, 1]));
      else {
        const past = hc.filter((q) => q.day < c.day && q.knownBy <= c.day);
        weights = inverseMseWeights(past, minWeight);
        // The IMF projection is the anchor: no average is made until it has its weight.
        if (weights.imf === undefined) continue;
      }
      const mean = combine(c.parts, weights);
      if (mean === undefined) continue;
      out.push({ where: c.where, origin: c.vintage, target: c.target, h, actual: c.actual, model: { mean }, bench: { mean: c.parts.imf! }, others: c.others });
    }
  }
  return out;
}
