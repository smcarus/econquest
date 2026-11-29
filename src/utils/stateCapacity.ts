/**
 * Can it be carried out (policy-audience fix 6): the figures a public finance economist asks for
 * before a fiscal measure, beside the macro numbers. How much tax the state collects and how that
 * compares with countries at the same income level, what the tax is levied on, whether the
 * government spends the budget it approves, and how much of the workforce is informal (and so hard
 * to tax or reach with transfers). All from free official sources:
 *
 * - Tax revenue, central government, % of GDP (World Bank WDI GC.TAX.TOTL.GD.ZS), and the World
 *   Bank's own published figure for the country's income group (LIC, LMC, UMC or HIC). The app does
 *   not compute a peer median; it reads the aggregate the World Bank publishes.
 * - Tax split by type (GC.TAX.YPKG.RV.ZS, GC.TAX.GSRV.RV.ZS, GC.TAX.INTT.RV.ZS), already read.
 * - Budget execution (GF.XPD.BUDG.ZS, PEFA PI-1): primary spending as % of the approved budget.
 * - Informal employment, % of total employment (ILOSTAT SDG 8.3.1, CC BY 4.0).
 * - Revenue and spending by level of government (IMF GFS): Missing until the row imf_gov_levels is
 *   checked on the maintainer's computer.
 * - Tax administration (IMF ISORA): Missing until its terms of use are confirmed.
 *
 * A description, not a model: no tax effort or tax gap is estimated. Browser-safe, pure.
 */
import type { OpenDataSnapshot } from '../types/council';

export const BUDGET_EXEC_CODE = 'GF.XPD.BUDG.ZS';
export const TAX_GDP_CODE = 'GC.TAX.TOTL.GD.ZS';
export const INCOME_GROUPS: Record<string, string> = { LIC: 'Low income', LMC: 'Lower middle income', UMC: 'Upper middle income', HIC: 'High income' };

/** ILOSTAT: informal employment as a share of total employment (SDG 8.3.1); ILO_INFORMAL_ID in .env overrides. */
export const ILO_INFORMAL_ID = 'SDG_0831_SEX_ECO_RT_A';
export const ILO_INFORMAL_ENV = 'ILO_INFORMAL_ID';

export function iloInformalUrl(iso3: string, fromYear: number, id = ILO_INFORMAL_ID): string {
  return `https://rplumber.ilo.org/data/indicator?id=${id}&ref_area=${iso3}&sex=SEX_T&timefrom=${fromYear}&type=code&format=.csv`;
}

const splitCsv = (line: string): string[] => {
  const out: string[] = [];
  let cur = '';
  let q = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (q) {
      if (ch === '"' && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else if (ch === '"') q = false;
      else cur += ch;
    } else if (ch === '"') q = true;
    else if (ch === ',') {
      out.push(cur);
      cur = '';
    } else cur += ch;
  }
  out.push(cur);
  return out;
};

/** The latest year's informal share for one country: both sexes, all sectors; undefined when the file has none. */
export function parseIloInformal(text: string, iso3: string): { value: number; year: string } | undefined {
  const lines = text.replace(/^﻿/, '').split('\n');
  const h = splitCsv(lines[0] || '').map((x) => x.trim().replace(/\./g, '_').toLowerCase());
  const at = (n: string) => h.indexOf(n);
  const c = { area: at('ref_area'), sex: at('sex'), cl: at('classif1'), time: at('time'), v: at('obs_value') };
  if (c.area < 0 || c.time < 0 || c.v < 0) return undefined;
  let best: { value: number; year: string; rank: number } | undefined;
  for (const raw of lines.slice(1)) {
    if (!raw.trim()) continue;
    const r = splitCsv(raw.replace(/\r$/, ''));
    if (r[c.area] !== iso3) continue;
    if (c.sex >= 0 && r[c.sex] && r[c.sex] !== 'SEX_T') continue;
    const cl = c.cl >= 0 ? r[c.cl] || '' : '';
    const rank = !cl || cl === 'ECO_SECTOR_TOTAL' || cl === 'ECO_AGGREGATE_TOTAL' ? 0 : /_TOTAL$/.test(cl) ? 1 : -1;
    if (rank < 0) continue;
    const year = r[c.time];
    const v = Number(r[c.v]);
    if (!/^\d{4}$/.test(year || '') || r[c.v] === '' || !Number.isFinite(v) || v < 0 || v > 100) continue;
    if (!best || year > best.year || (year === best.year && rank < best.rank)) best = { value: v, year, rank };
  }
  return best ? { value: Number(best.value.toFixed(1)), year: best.year } : undefined;
}

/** The income group id from the World Bank country reply ([meta, [{ incomeLevel: { id } }]]). */
export function incomeGroupFromWb(json: unknown): string | undefined {
  const row = Array.isArray(json) && Array.isArray(json[1]) ? (json[1][0] as { incomeLevel?: { id?: unknown } } | undefined) : undefined;
  const id = String(row?.incomeLevel?.id ?? '');
  return id in INCOME_GROUPS ? id : undefined;
}

export interface CapacityRow {
  id: 'tax_gdp' | 'tax_peer' | 'tax_income' | 'tax_goods' | 'tax_trade' | 'budget_exec' | 'informal' | 'gov_levels' | 'tax_admin';
  label: string;
  /** "14.2% of GDP (2022)", or null when Missing. */
  value: string | null;
  source: string;
  /** Plain words on what it means for carrying out a measure; or why it is Missing. */
  note: string;
}

const yearOf = (tag: string | undefined) => /((?:19|20)\d{2})/.exec(tag || '')?.[1];

/** The block's rows from a snapshot. Every row is either a live figure with its source or Missing with the reason. */
export function capacityRows(snap: OpenDataSnapshot): CapacityRow[] {
  const lf = snap.liveFields || {};
  const wb = (snap.worldBankIndicators || {}) as unknown as Record<string, unknown>;
  const live = (field: string): { v: number; tag: string; year?: string } | undefined => {
    const tag = lf[`wb.${field}`];
    const v = wb[field];
    return tag && tag !== 'AI estimate' && typeof v === 'number' && Number.isFinite(v) ? { v, tag, year: yearOf(tag) } : undefined;
  };
  const row = (id: CapacityRow['id'], label: string, field: string, unit: string, note: string, missing: string): CapacityRow => {
    const x = live(field);
    return x ? { id, label, value: `${x.v}${unit}${x.year ? ` (${x.year})` : ''}`, source: x.tag, note } : { id, label, value: null, source: '', note: missing };
  };
  const group = typeof wb.incomeGroup === 'string' ? INCOME_GROUPS[wb.incomeGroup] : undefined;
  const own = live('taxRevenuePctGdp');
  const peer = live('taxRevenuePeerPctGdp');
  const gap = own && peer ? Number((own.v - peer.v).toFixed(1)) : undefined;
  return [
    row('tax_gdp', 'Tax revenue, central government', 'taxRevenuePctGdp', '% of GDP', 'How much the state collects now. A measure that needs more revenue starts from here; central government only.', 'Missing: the World Bank has no recent figure for this country.'),
    peer
      ? {
          id: 'tax_peer',
          label: `Same figure, ${group ?? 'income group'} countries`,
          value: `${peer.v}% of GDP${peer.year ? ` (${peer.year})` : ''}`,
          source: peer.tag,
          note: gap === undefined ? "The World Bank's published figure for countries at the same income level." : `${gap >= 0 ? `${gap} points above` : `${Math.abs(gap)} points below`} countries at the same income level. A description, not an estimate of what the country could collect.`,
        }
      : { id: 'tax_peer', label: 'Same figure, income group countries', value: null, source: '', note: group ? `Missing: the World Bank publishes no recent figure for ${group} countries.` : 'Missing: the income group was not read.' },
    row('tax_income', 'Taxes on income and profits', 'taxIncomePctRevenue', '% of revenue', 'Income taxes need records of who earns what; a low share often means a large informal economy.', 'Missing: no recent World Bank figure.'),
    row('tax_goods', 'Taxes on goods and services (VAT, excises)', 'taxGoodsPctRevenue', '% of revenue', 'Easier to collect, but they fall harder on poorer households, who spend more of what they earn.', 'Missing: no recent World Bank figure.'),
    row('tax_trade', 'Taxes on trade', 'taxTradePctRevenue', '% of revenue', 'A high share leaves revenue exposed to tariff cuts and swings in imports.', 'Missing: no recent World Bank figure.'),
    row('budget_exec', 'Budget execution (spending against the approved budget)', 'budgetExecutionPct', '%', 'PEFA grades it A within 5% of 100, B within 10%, C within 15%. Far from 100 means a new measure may not be spent as approved.', 'Missing: no PEFA-based World Bank figure for this country.'),
    row('informal', 'Informal employment', 'informalEmploymentPct', '% of total employment', 'Workers outside tax and social security records: hard to tax, and hard to reach with transfers that run through payrolls.', 'Missing: ILOSTAT has no recent figure for this country, or was not reached.'),
    { id: 'gov_levels', label: 'Revenue and spending by level of government', value: null, source: '', note: 'Missing: IMF Government Finance Statistics by level of government are not read yet; the check (row imf_gov_levels) runs on the maintainer\'s computer first.' },
    { id: 'tax_admin', label: 'Tax administration (staff, compliance, e-filing)', value: null, source: '', note: 'Missing: the IMF ISORA survey is not read until its terms of use are confirmed.' },
  ];
}
