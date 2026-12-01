/**
 * Population outlook (PP1, people and living-standards data, Sam's pick of 1 December 2026): how
 * many people a country has, how its age mix is changing and where it is heading by 2050.
 *
 * From the World Bank Population estimates and projections database (database 40, CC BY 4.0), which
 * republishes the UN World Population Prospects (medium variant): total population, shares of
 * children (0-14), working age (15-64) and older people (65+), the fertility rate, the urban share
 * and net migration. Years from the current one on are UN projections and are labelled so.
 *
 * Read from the official history the app saves per country (src/utils/officialHistory.ts). Nothing
 * built in: a figure the World Bank does not publish is Missing with the reason. Browser-safe, pure.
 */
import type { YearValue } from './fiscalRules';

export const POP_IDS = ['pop_un', 'pop_young_share', 'pop_working_share', 'pop_old_share', 'fertility', 'urban_share', 'net_migration'] as const;
export type PopId = (typeof POP_IDS)[number];

export const POP_SOURCES = 'World Bank Population estimates and projections (UN World Population Prospects, medium variant), CC BY 4.0';

export const POP_METHOD =
  'Latest year before this one is the latest figure; years from this one on are UN projections (medium variant), which assume fertility, death and migration rates keep moving along past trends. The working-age peak is the year the 15-64 share is highest between 1960 and 2050. An "aged" population has 14% or more of its people aged 65 and over (UN convention); 2.1 births per woman is roughly the rate that keeps a population the same size over time, before migration. A description, not a forecast by the app.';

/** Share of people 65 and over from which the UN calls a population "aged". */
export const AGED_SHARE = 14;
/** Births per woman that keep a population the same size over time (replacement), before migration. */
export const REPLACEMENT_FERTILITY = 2.1;
export const OUTLOOK_YEARS = [2030, 2050] as const;

export interface YearFig {
  year: number;
  value: number;
}

export interface NowAndLater {
  now: YearFig;
  y2030?: YearFig;
  y2050?: YearFig;
}

export interface PopulationOutlook {
  population?: NowAndLater & { change2050Pct?: number };
  populationMissing?: string;
  working?: NowAndLater & { peak: YearFig; trend: 'rising' | 'falling' | 'peaks-2050' };
  young?: NowAndLater;
  old?: NowAndLater & { agedYear?: number; agedAlready?: boolean };
  fertility?: NowAndLater & { belowReplacementYear?: number; belowAlready?: boolean };
  urban?: NowAndLater;
  /** Thousand people a year, latest year and the average of the five years to it. */
  netMigration?: YearFig & { avg5?: number };
  sources: string;
  method: string;
}

const r1 = (v: number) => Math.round(v * 10) / 10;
const r2 = (v: number) => Math.round(v * 100) / 100;

const clean = (points: YearValue[] | undefined) => (points ?? []).filter((p) => Number.isFinite(p.year) && Number.isFinite(p.value)).sort((a, b) => a.year - b.year);

function nowAndLater(points: YearValue[] | undefined, thisYear: number, round = r1): NowAndLater | undefined {
  const pts = clean(points);
  const past = pts.filter((p) => p.year < thisYear);
  const last = past[past.length - 1];
  if (!last) return undefined;
  const at = (y: number) => {
    const p = pts.find((x) => x.year === y);
    return p && y > last.year ? { year: y, value: round(p.value) } : undefined;
  };
  const y2030 = at(2030);
  const y2050 = at(2050);
  return { now: { year: last.year, value: round(last.value) }, ...(y2030 ? { y2030 } : {}), ...(y2050 ? { y2050 } : {}) };
}

/** First year at or after `from` when the value crosses the threshold in the given direction. */
function firstCross(points: YearValue[] | undefined, from: number, threshold: number, dir: 'up' | 'down'): number | undefined {
  for (const p of clean(points)) {
    if (p.year < from) continue;
    if (dir === 'up' ? p.value >= threshold : p.value <= threshold) return p.year;
  }
  return undefined;
}

export function populationOutlook(series: Partial<Record<PopId, YearValue[]>>, thisYear: number, historySaved = true): PopulationOutlook {
  const out: PopulationOutlook = { sources: POP_SOURCES, method: POP_METHOD };
  const pop = nowAndLater(series.pop_un, thisYear, (v) => Math.round(v * 1000) / 1000);
  if (pop) {
    out.population = { ...pop, ...(pop.y2050 && pop.now.value > 0 ? { change2050Pct: r1(((pop.y2050.value - pop.now.value) / pop.now.value) * 100) } : {}) };
  } else {
    out.populationMissing = historySaved
      ? 'The World Bank population projections do not cover this country'
      : 'No saved World Bank history for this country yet (Data health > World Bank)';
  }
  const work = nowAndLater(series.pop_working_share, thisYear);
  if (work) {
    const pts = clean(series.pop_working_share);
    const peakPt = pts.reduce((a, b) => (b.value > a.value ? b : a));
    const lastYear = pts[pts.length - 1].year;
    const trend = peakPt.year >= lastYear && lastYear >= 2050 ? 'peaks-2050' : peakPt.year > work.now.year ? 'rising' : 'falling';
    out.working = { ...work, peak: { year: peakPt.year, value: r1(peakPt.value) }, trend };
  }
  const young = nowAndLater(series.pop_young_share, thisYear);
  if (young) out.young = young;
  const old = nowAndLater(series.pop_old_share, thisYear);
  if (old) {
    const agedAlready = old.now.value >= AGED_SHARE;
    const agedYear = agedAlready ? undefined : firstCross(series.pop_old_share, old.now.year + 1, AGED_SHARE, 'up');
    out.old = { ...old, ...(agedAlready ? { agedAlready } : {}), ...(agedYear ? { agedYear } : {}) };
  }
  const fert = nowAndLater(series.fertility, thisYear, r2);
  if (fert) {
    const belowAlready = fert.now.value <= REPLACEMENT_FERTILITY;
    const belowReplacementYear = belowAlready ? undefined : firstCross(series.fertility, fert.now.year + 1, REPLACEMENT_FERTILITY, 'down');
    out.fertility = { ...fert, ...(belowAlready ? { belowAlready } : {}), ...(belowReplacementYear ? { belowReplacementYear } : {}) };
  }
  const urban = nowAndLater(series.urban_share, thisYear);
  if (urban) out.urban = urban;
  const mig = clean(series.net_migration).filter((p) => p.year < thisYear);
  const lastMig = mig[mig.length - 1];
  if (lastMig) {
    const five = mig.filter((p) => p.year > lastMig.year - 5);
    out.netMigration = { year: lastMig.year, value: r1(lastMig.value), ...(five.length === 5 ? { avg5: r1(five.reduce((a, p) => a + p.value, 0) / 5) } : {}) };
  }
  return out;
}

const fmtPop = (m: number) => (m >= 1 ? `${r1(m)} million` : `${Math.round(m * 1000).toLocaleString('en-US')} thousand`);

/** One English sentence for Explain in chat. */
export function popSentence(o: PopulationOutlook, country: string): string {
  if (!o.population) return `${country}: population outlook Missing (${o.populationMissing}).`;
  const p = o.population;
  let s = `${country} had about ${fmtPop(p.now.value)} people in ${p.now.year}`;
  if (p.y2050) s += `; the UN projects ${fmtPop(p.y2050.value)} in 2050 (${p.change2050Pct !== undefined && p.change2050Pct >= 0 ? '+' : ''}${p.change2050Pct}%)`;
  s += '.';
  if (o.working) {
    const w = o.working;
    s += ` People of working age are ${w.now.value}% of the population`;
    s += w.trend === 'falling' ? `, past their peak of ${w.peak.value}% in ${w.peak.year}.` : w.trend === 'peaks-2050' ? ', still rising in 2050.' : `, projected to peak at ${w.peak.value}% in ${w.peak.year}.`;
  }
  if (o.old) s += ` People aged 65 and over: ${o.old.now.value}%${o.old.y2050 ? `, ${o.old.y2050.value}% in 2050` : ''}.`;
  if (o.fertility) s += ` Fertility: ${o.fertility.now.value} births per woman.`;
  return s;
}
