/**
 * Displacement (PP4, people and living-standards data, Sam's pick of 1 December 2026): refugees and
 * asylum seekers the country hosts, its own people displaced inside the country, and its people who
 * have fled abroad, from the UNHCR Refugee Population Statistics Database (CC BY 4.0, read
 * 1 December 2026; the terms ask that the UNHCR terms page be linked when the data is shared).
 *
 * Two requests per country to api.unhcr.org/population/v1/population/ with ISO codes: by country of
 * asylum (refugees and asylum seekers hosted, internally displaced people, refugees who returned) and
 * by country of origin (the country's refugees and asylum seekers abroad). Yearly, end of year.
 * Nothing built in: a country UNHCR does not report is Missing with the reason. Browser-safe, pure.
 */

export const UNHCR_BASE = 'https://api.unhcr.org/population/v1/population/';
export const UNHCR_TERMS_URL = 'https://www.unhcr.org/terms-use-datasets';
export const UNHCR_SOURCES = 'UNHCR Refugee Population Statistics Database (www.unhcr.org/refugee-statistics), CC BY 4.0; terms: https://www.unhcr.org/terms-use-datasets';
export const UNHCR_YEARS = 15;

export const DISPLACEMENT_METHOD =
  'End-of-year counts reported to UNHCR. Hosted: refugees and asylum seekers living in the country, whatever their origin. Displaced inside the country: internally displaced people UNHCR protects or assists (mostly from conflict; people displaced by disasters are often not counted). Abroad: refugees and asylum seekers from the country living in other countries. Per 1,000 residents uses the World Bank population of the same year. A description, not a forecast.';

export type UnhcrSide = 'asylum' | 'origin';

export interface UnhcrYear {
  year: number;
  refugees?: number;
  asylumSeekers?: number;
  idps?: number;
  returnedRefugees?: number;
  stateless?: number;
}

/** The API address for one side (asylum = hosted in the country, origin = from the country). */
export function unhcrUrl(iso3: string, side: UnhcrSide, thisYear: number): string {
  const q = new URLSearchParams({ limit: '100', yearFrom: String(thisYear - UNHCR_YEARS), yearTo: String(thisYear), cf_type: 'ISO', [side === 'asylum' ? 'coa' : 'coo']: iso3 });
  return `${UNHCR_BASE}?${q.toString()}`;
}

/** UNHCR sends numbers, numeric strings, "0" or "-" (not reported). "-" is not a zero. */
function num(v: unknown): number | undefined {
  if (typeof v === 'number') return Number.isFinite(v) && v >= 0 ? v : undefined;
  if (typeof v === 'string' && /^\d+(\.\d+)?$/.test(v.trim())) return Number(v);
  return undefined;
}

/** Rows of one reply, one per year; null when the reply is not the UNHCR shape. */
export function parseUnhcr(body: unknown): UnhcrYear[] | null {
  const items = (body as { items?: unknown })?.items;
  if (!Array.isArray(items)) return null;
  const out: UnhcrYear[] = [];
  for (const it of items as Array<Record<string, unknown>>) {
    const year = Number(it?.year);
    if (!Number.isInteger(year)) continue;
    const row: UnhcrYear = { year };
    const set = (k: keyof Omit<UnhcrYear, 'year'>, v: unknown) => {
      const n = num(v);
      if (n !== undefined) row[k] = n;
    };
    set('refugees', it.refugees);
    set('asylumSeekers', it.asylum_seekers);
    set('idps', it.idps);
    set('returnedRefugees', it.returned_refugees);
    set('stateless', it.stateless);
    out.push(row);
  }
  return out.sort((a, b) => a.year - b.year);
}

export interface DisplacementCount {
  year: number;
  value: number;
  /** Per 1,000 residents, when the World Bank population of that year is saved. */
  per1000?: number;
  /** Same figure about five years earlier (4 to 6 years). */
  earlier?: { year: number; value: number };
}

export interface Displacement {
  hosted?: DisplacementCount;
  idps?: DisplacementCount;
  abroad?: DisplacementCount;
  returned?: { year: number; value: number };
  stateless?: { year: number; value: number };
  latestYear?: number;
  missing?: string;
  pulledAt?: string;
  sources: string;
  method: string;
  termsUrl: string;
}

export interface UnhcrSaved {
  pulledAt: string;
  asylum: UnhcrYear[];
  origin: UnhcrYear[];
}

const sum = (a?: number, b?: number) => (a === undefined && b === undefined ? undefined : (a ?? 0) + (b ?? 0));

function count(rows: UnhcrYear[], pick: (r: UnhcrYear) => number | undefined, popM: (year: number) => number | undefined): DisplacementCount | undefined {
  const withV = rows.map((r) => ({ year: r.year, value: pick(r) })).filter((r): r is { year: number; value: number } => r.value !== undefined);
  const last = withV[withV.length - 1];
  if (!last) return undefined;
  const target = last.year - 5;
  const earlier = withV.filter((r) => r.year <= last.year - 4 && r.year >= last.year - 6).sort((a, b) => Math.abs(a.year - target) - Math.abs(b.year - target))[0];
  const pop = popM(last.year);
  return {
    year: last.year,
    value: last.value,
    ...(pop && pop > 0 ? { per1000: Math.round((last.value / (pop * 1e6)) * 1000 * 10) / 10 } : {}),
    ...(earlier ? { earlier } : {}),
  };
}

/**
 * The profile from the saved replies. `populationM` maps a year to the World Bank population in
 * millions (for per 1,000 residents). A zero that UNHCR reported is shown as zero.
 */
export function displacementProfile(saved: UnhcrSaved | null | undefined, populationM: Record<number, number> = {}): Displacement {
  const base: Displacement = { sources: UNHCR_SOURCES, method: DISPLACEMENT_METHOD, termsUrl: UNHCR_TERMS_URL };
  if (!saved) return { ...base, missing: 'UNHCR figures not downloaded yet (they download when this panel opens while online)' };
  const pop = (y: number) => populationM[y];
  const hosted = count(saved.asylum, (r) => sum(r.refugees, r.asylumSeekers), pop);
  const idps = count(saved.asylum, (r) => r.idps, pop);
  const abroad = count(saved.origin, (r) => sum(r.refugees, r.asylumSeekers), pop);
  const lastAsylum = saved.asylum[saved.asylum.length - 1];
  const out: Displacement = { ...base, pulledAt: saved.pulledAt };
  if (hosted) out.hosted = hosted;
  if (idps) out.idps = idps;
  if (abroad) out.abroad = abroad;
  if (lastAsylum?.returnedRefugees !== undefined) out.returned = { year: lastAsylum.year, value: lastAsylum.returnedRefugees };
  if (lastAsylum?.stateless !== undefined) out.stateless = { year: lastAsylum.year, value: lastAsylum.stateless };
  const years = [hosted?.year, idps?.year, abroad?.year].filter((y): y is number => y !== undefined);
  if (years.length) out.latestYear = Math.max(...years);
  else out.missing = 'UNHCR reports no refugees, asylum seekers or displaced people for this country in the last 15 years';
  return out;
}

const fmtN = (n: number) => n.toLocaleString('en-US');

/** One English sentence for Explain in chat. */
export function displacementSentence(d: Displacement, country: string): string {
  if (d.latestYear === undefined) return `${country}: displacement Missing (${d.missing}).`;
  const parts: string[] = [];
  if (d.hosted) parts.push(`the country hosted ${fmtN(d.hosted.value)} refugees and asylum seekers at the end of ${d.hosted.year}${d.hosted.per1000 !== undefined ? ` (${d.hosted.per1000} per 1,000 residents)` : ''}`);
  if (d.idps && d.idps.value > 0) parts.push(`${fmtN(d.idps.value)} people were displaced inside the country (${d.idps.year})`);
  if (d.abroad) parts.push(`${fmtN(d.abroad.value)} of its people were refugees or asylum seekers abroad (${d.abroad.year})`);
  return `In ${country}, ${parts.join('; ')}. Source: UNHCR (CC BY 4.0).`;
}
