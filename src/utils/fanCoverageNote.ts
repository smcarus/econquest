/**
 * How often the debt fan's 10th-90th percentile band has held the outcome in the past (Wolfers
 * lens W4, Sam 2026-11-28). A band labelled 10-90 invites a reader to expect the outcome inside it
 * about 80% of the time; the pre-registered coverage test (src/utils/fanCoverage.ts,
 * docs/validation/forecasts/debt_fan_coverage.json) measured how often it actually did on past IMF
 * WEO editions. This note puts that measured figure next to the chart.
 *
 * Source, in order: the test as run on this computer (data/local/validation/forecasts.json), else
 * the project's published run (docs/validation/recorded-verdicts.json, read from its own summary
 * line). Nothing is shown when neither has the figures. The verdict itself is not changed or read
 * here: a "too few cases" verdict still has measured coverage at the horizons it could score.
 *
 * Browser-safe, pure.
 */

export interface FanCoverageNote {
  /** Share of outcomes inside the band, by years ahead, 0-1. */
  byH: Array<{ h: number; coverage: number; cases?: number }>;
  /** Where most misses fell, when one side holds clearly more of them. */
  misses?: 'above' | 'below';
  ranAt: string;
  from: 'this_computer' | 'published';
}

/** The share the band should hold if it were well calibrated. */
export const FAN_NOMINAL = 0.8;

interface LocalHorizon {
  h: number;
  cases: number;
  coverage: number;
  below: number;
  above: number;
}

/** Coverage from a local run of the test (the `coverage` field of its result). */
export function noteFromLocal(r: { ranAt: string; coverage?: LocalHorizon[] } | undefined): FanCoverageNote | null {
  const cov = (r?.coverage || []).filter((c) => c.cases > 0 && Number.isFinite(c.coverage));
  if (!r || !cov.length) return null;
  const below = cov.reduce((s, c) => s + c.below * c.cases, 0);
  const above = cov.reduce((s, c) => s + c.above * c.cases, 0);
  const misses = above > 1.5 * below ? 'above' : below > 1.5 * above ? 'below' : undefined;
  return { byH: cov.map((c) => ({ h: c.h, coverage: c.coverage, cases: c.cases })), ...(misses ? { misses } : {}), ranAt: r.ranAt, from: 'this_computer' };
}

/**
 * Coverage from the published record's summary line, written by the test run itself, e.g.
 * "Outturns inside the 10-90 band (80% if calibrated): 1y 66%, 2y 64%, ...; misses mostly above the band."
 */
export function noteFromSummary(v: { ranAt: string; summary: string } | undefined): FanCoverageNote | null {
  if (!v) return null;
  const part = /inside the 10-90 band[^:]*:([^;.]*)/i.exec(v.summary)?.[1];
  if (!part) return null;
  const byH = [...part.matchAll(/(\d+)y (\d+(?:\.\d+)?)%/g)].map((m) => ({ h: Number(m[1]), coverage: Number(m[2]) / 100 }));
  if (!byH.length) return null;
  const side = /misses mostly (above|below)/i.exec(v.summary)?.[1]?.toLowerCase() as 'above' | 'below' | undefined;
  return { byH, ...(side ? { misses: side } : {}), ranAt: v.ranAt, from: 'published' };
}

/** One plain sentence for the chart. */
export function fanCoverageSentence(n: FanCoverageNote): string {
  const list = n.byH.map((b) => `${Math.round(b.coverage * 100)}% at ${b.h} year${b.h === 1 ? '' : 's'}`).join(', ');
  const side = n.misses ? ` Most misses were ${n.misses} the band, so debt has tended to turn out ${n.misses === 'above' ? 'higher' : 'lower'} than the fan suggests.` : '';
  return `If the band were right, about ${Math.round(FAN_NOMINAL * 100)}% of outcomes would fall inside it. When this fan was rebuilt on past IMF editions, it held ${list}.${side}`;
}
