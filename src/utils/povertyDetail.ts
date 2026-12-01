/**
 * Poverty detail (PP2, people and living-standards data, Sam's pick of 1 December 2026): what the
 * three international poverty rates (G17) leave out.
 *
 * - SI.POV.NAHC: poverty at the country's own national poverty line(s), the figure governments use.
 * - SI.POV.GAPS, SI.POV.LMIC.GP: poverty gap at the lowest and lower-middle-income international
 *   lines: the average shortfall below the line across all people (non-poor count as zero), % of the
 *   line. Divided by the headcount of the same survey it gives how far below the line the average
 *   poor person lives.
 * - SI.DST.50MD: people living on less than half the country's median income (relative poverty).
 * - SI.SPR.PCAP, SI.SPR.PC40: average daily income or consumption per person, all people and the
 *   poorest 40%, 2021 PPP dollars.
 * - SI.SPR.PCAP.ZG, SI.SPR.PC40.ZG: their yearly growth over about five years (shared prosperity:
 *   is the poorest 40% catching up?).
 * - SI.DST.FRST.10, SI.DST.10TH.10: income shares of the poorest and richest tenth.
 *
 * All from the World Bank Poverty and Inequality Platform through World Development Indicators
 * (CC BY 4.0), read from the official history the app saves per country. Household surveys, so only
 * in survey years; a survey older than GINI_LOOKBACK_YEARS is not used. Browser-safe, pure.
 */
import type { YearValue } from './fiscalRules';
import { GINI_LOOKBACK_YEARS, GINI_OLD_YEARS } from './distributionTaxes';

export const PD_IDS = [
  'poverty_national',
  'poverty_lowest',
  'poverty_lower_middle',
  'poverty_gap_lowest',
  'poverty_gap_lower_middle',
  'relative_poverty',
  'survey_mean',
  'bottom40_mean',
  'survey_mean_growth',
  'bottom40_growth',
  'income_share_bottom10',
  'income_share_top10',
] as const;
export type PdId = (typeof PD_IDS)[number];

export const PD_SOURCES = 'World Bank Poverty and Inequality Platform, through World Development Indicators (household surveys), CC BY 4.0';

export const PD_METHOD = `Latest household survey before this year, up to ${GINI_LOOKBACK_YEARS} years back; a survey more than ${GINI_OLD_YEARS} years old is flagged. How far below the line: the poverty gap divided by the poverty rate of the same survey. Shared prosperity: yearly growth of average income or consumption of the poorest 40% against all people, over about five years. A description, not a score.`;

export interface YearFig {
  year: number;
  value: number;
}

export interface PovertyDetail {
  national?: YearFig & { previous?: YearFig };
  nationalMissing?: string;
  /** Poverty gap and rate in the same survey; shortfall = gap / rate, % of the line. */
  depthLowest?: { year: number; gap: number; rate: number; shortfallPct: number };
  depthLowerMiddle?: { year: number; gap: number; rate: number; shortfallPct: number };
  relative?: YearFig;
  /** Daily income or consumption per person, 2021 PPP dollars, same survey. */
  means?: { year: number; all: number; bottom40?: number; bottom40ShareOfMean?: number };
  sharedProsperity?: { year: number; all: number; bottom40: number; premium: number };
  tenths?: { year: number; bottom10: number; top10: number; ratio?: number };
  /** Year of the newest survey shown; flagged old when more than GINI_OLD_YEARS before this year. */
  newestSurvey?: number;
  anyMissing?: string;
  sources: string;
  method: string;
}

const r1 = (v: number) => Math.round(v * 10) / 10;
const r2 = (v: number) => Math.round(v * 100) / 100;

function surveys(points: YearValue[] | undefined, thisYear: number): YearValue[] {
  const oldest = thisYear - GINI_LOOKBACK_YEARS;
  return (points ?? []).filter((p) => p.year < thisYear && p.year >= oldest && Number.isFinite(p.value)).sort((a, b) => b.year - a.year);
}
const at = (points: YearValue[] | undefined, year: number) => {
  const p = (points ?? []).find((x) => x.year === year && Number.isFinite(x.value));
  return p ? p.value : undefined;
};

/** Latest year where every listed series has a value, newest first. */
function commonYear(series: Array<YearValue[] | undefined>, thisYear: number): number | undefined {
  for (const p of surveys(series[0], thisYear)) if (series.slice(1).every((s) => at(s, p.year) !== undefined)) return p.year;
  return undefined;
}

function depth(gapS: YearValue[] | undefined, rateS: YearValue[] | undefined, thisYear: number) {
  const y = commonYear([gapS, rateS], thisYear);
  if (y === undefined) return undefined;
  const gap = at(gapS, y)!;
  const rate = at(rateS, y)!;
  if (!(rate > 0)) return undefined;
  return { year: y, gap: r1(gap), rate: r1(rate), shortfallPct: r1((gap / rate) * 100) };
}

export function povertyDetail(series: Partial<Record<PdId, YearValue[]>>, thisYear: number, historySaved = true): PovertyDetail {
  const out: PovertyDetail = { sources: PD_SOURCES, method: PD_METHOD };
  const nat = surveys(series.poverty_national, thisYear);
  if (nat[0]) out.national = { year: nat[0].year, value: r1(nat[0].value), ...(nat[1] ? { previous: { year: nat[1].year, value: r1(nat[1].value) } } : {}) };
  else out.nationalMissing = historySaved ? 'The World Bank publishes no poverty rate at the national line for this country in the last 15 years' : 'No saved World Bank history for this country yet (Data health > World Bank)';
  const dl = depth(series.poverty_gap_lowest, series.poverty_lowest, thisYear);
  if (dl) out.depthLowest = dl;
  const dm = depth(series.poverty_gap_lower_middle, series.poverty_lower_middle, thisYear);
  if (dm) out.depthLowerMiddle = dm;
  const rel = surveys(series.relative_poverty, thisYear)[0];
  if (rel) out.relative = { year: rel.year, value: r1(rel.value) };
  const mean = surveys(series.survey_mean, thisYear)[0];
  if (mean) {
    const b40 = at(series.bottom40_mean, mean.year);
    out.means = { year: mean.year, all: r2(mean.value), ...(b40 !== undefined ? { bottom40: r2(b40), ...(mean.value > 0 ? { bottom40ShareOfMean: r1((b40 / mean.value) * 100) } : {}) } : {}) };
  }
  const gy = commonYear([series.bottom40_growth, series.survey_mean_growth], thisYear);
  if (gy !== undefined) {
    const b = at(series.bottom40_growth, gy)!;
    const a = at(series.survey_mean_growth, gy)!;
    out.sharedProsperity = { year: gy, all: r2(a), bottom40: r2(b), premium: r2(b - a) };
  }
  const ty = commonYear([series.income_share_top10, series.income_share_bottom10], thisYear);
  if (ty !== undefined) {
    const top = at(series.income_share_top10, ty)!;
    const bot = at(series.income_share_bottom10, ty)!;
    out.tenths = { year: ty, bottom10: r1(bot), top10: r1(top), ...(bot > 0 ? { ratio: r1(top / bot) } : {}) };
  }
  const years = [out.national?.year, out.depthLowest?.year, out.relative?.year, out.means?.year, out.sharedProsperity?.year, out.tenths?.year].filter((y): y is number => y !== undefined);
  if (years.length) out.newestSurvey = Math.max(...years);
  else out.anyMissing = historySaved ? 'No household survey for this country in the last 15 years in the World Bank Poverty and Inequality Platform' : 'No saved World Bank history for this country yet (Data health > World Bank)';
  return out;
}

export const surveyIsOld = (year: number, thisYear: number) => thisYear - year > GINI_OLD_YEARS;

/** One English sentence for Explain in chat. */
export function pdSentence(d: PovertyDetail, country: string): string {
  if (d.newestSurvey === undefined) return `${country}: poverty detail Missing (${d.anyMissing}).`;
  const parts: string[] = [];
  if (d.national) parts.push(`${d.national.value}% of people were below the national poverty line in ${d.national.year}${d.national.previous ? ` (${d.national.previous.value}% in ${d.national.previous.year})` : ''}`);
  if (d.depthLowest) parts.push(`the average person below the lowest international line lived ${d.depthLowest.shortfallPct}% short of it (${d.depthLowest.year})`);
  if (d.relative) parts.push(`${d.relative.value}% lived on less than half the median income (${d.relative.year})`);
  if (d.sharedProsperity) parts.push(`income of the poorest 40% grew ${d.sharedProsperity.bottom40}% a year against ${d.sharedProsperity.all}% for everyone (survey ending ${d.sharedProsperity.year})`);
  if (d.tenths?.ratio !== undefined) parts.push(`the richest tenth had ${d.tenths.ratio} times the income share of the poorest tenth (${d.tenths.year})`);
  return `In ${country}, ${parts.join('; ')}.`;
}
