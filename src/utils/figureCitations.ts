/**
 * A citation for one figure that a staffer could defend in a hearing: who published it, the
 * series code where the publisher gives one, the period, a link to the publisher's page for that
 * series, the day the app read it, and the licence class. Used by the one-page policy brief and
 * the policy memo, as numbered notes at the foot (src/utils/plainBrief.ts, src/utils/reviewMemo.ts).
 *
 * Series codes are listed here only where the app reads that exact code (World Bank WDI and WGI,
 * IMF World Economic Outlook). Figures whose source changes by country (policy rate, 10-year yield,
 * exchange rate) cite the source text the figure carries and its publisher's page; they have no
 * single code. A part of the citation that is not known is left out, never guessed.
 *
 * Browser-safe, pure.
 */
import { sourceUrl } from './citations';
import { licenceLabelForSource } from './licenceLookup';

export interface FigureSeries {
  /** The publisher's own code for the series. */
  code: string;
  /** Which database the code belongs to; sets the link. */
  dataset: 'wdi' | 'weo';
  /** What the app does to the published number, when it changes it. */
  note?: string;
}

/** Live-field key (src/utils/csvExport.ts FIGURE_LIST) to the series the app reads for it. */
export const FIGURE_SERIES: Record<string, FigureSeries> = {
  'imf.debtToGdpPct': { code: 'GGXWDG_NGDP', dataset: 'weo' },
  'imf.debtToGdpForecast2027Pct': { code: 'GGXWDG_NGDP', dataset: 'weo', note: 'IMF projection for 2027' },
  'imf.primaryFiscalBalancePct': { code: 'GGXONLB_NGDP', dataset: 'weo' },
  'imf.realGdpGrowthPct': { code: 'NGDP_RPCH', dataset: 'weo' },
  'imf.cpiInflationPct': { code: 'PCPIPCH', dataset: 'weo' },
  'wb.fxReservesMonthsImport': { code: 'FI.RES.TOTL.MO', dataset: 'wdi' },
  'wb.currentAccountPctGdp': { code: 'BN.CAB.XOKA.GD.ZS', dataset: 'wdi' },
  'wb.externalDebtPctGni': { code: 'DT.DOD.DECT.GN.ZS', dataset: 'wdi' },
  'wb.politicalStabilityPercentile': { code: 'PV.EST', dataset: 'wdi', note: 'the published estimate (-2.5 to 2.5) rescaled by the app to 0-100; not the published percentile rank' },
  'wb.giniIndex': { code: 'SI.POV.GINI', dataset: 'wdi' },
  'wb.taxRevenuePctGdp': { code: 'GC.TAX.TOTL.GD.ZS', dataset: 'wdi' },
  'wb.taxRevenuePeerPctGdp': { code: 'GC.TAX.TOTL.GD.ZS', dataset: 'wdi', note: "the World Bank's published aggregate for the country's income group" },
  'wb.budgetExecutionPct': { code: 'GF.XPD.BUDG.ZS', dataset: 'wdi' },
  'wb.taxIncomePctRevenue': { code: 'GC.TAX.YPKG.RV.ZS', dataset: 'wdi' },
  'wb.taxGoodsPctRevenue': { code: 'GC.TAX.GSRV.RV.ZS', dataset: 'wdi' },
  'wb.taxTradePctRevenue': { code: 'GC.TAX.INTT.RV.ZS', dataset: 'wdi' },
  'wb.tariffWeightedPct': { code: 'TM.TAX.MRCH.WM.AR.ZS', dataset: 'wdi' },
  'wb.tariffSimplePct': { code: 'TM.TAX.MRCH.SM.AR.ZS', dataset: 'wdi' },
  'wb.povertyLowestPct': { code: 'SI.POV.DDAY', dataset: 'wdi' },
  'wb.povertyLowerMiddlePct': { code: 'SI.POV.LMIC', dataset: 'wdi' },
  'wb.povertyUpperMiddlePct': { code: 'SI.POV.UMIC', dataset: 'wdi' },
  'wb.remittancesPctGdp': { code: 'BX.TRF.PWKR.DT.GD.ZS', dataset: 'wdi' },
  'wb.labourParticipationPct': { code: 'SL.TLF.CACT.ZS', dataset: 'wdi' },
  'wb.youthUnemploymentPct': { code: 'SL.UEM.1524.ZS', dataset: 'wdi' },
  'wb.ageDependencyRatio': { code: 'SP.POP.DPND', dataset: 'wdi' },
  'wb.interestPctRevenue': { code: 'GC.XPN.INTP.RV.ZS', dataset: 'wdi' },
  'wb.exportFuelPct': { code: 'TX.VAL.FUEL.ZS.UN', dataset: 'wdi' },
  'wb.exportOresMetalsPct': { code: 'TX.VAL.MMTL.ZS.UN', dataset: 'wdi' },
  'wb.exportFoodPct': { code: 'TX.VAL.FOOD.ZS.UN', dataset: 'wdi' },
  'wb.exportManufPct': { code: 'TX.VAL.MANF.ZS.UN', dataset: 'wdi' },
  'wb.importFuelPct': { code: 'TM.VAL.FUEL.ZS.UN', dataset: 'wdi' },
  'wb.importOresMetalsPct': { code: 'TM.VAL.MMTL.ZS.UN', dataset: 'wdi' },
  'wb.importFoodPct': { code: 'TM.VAL.FOOD.ZS.UN', dataset: 'wdi' },
  'wb.importManufPct': { code: 'TM.VAL.MANF.ZS.UN', dataset: 'wdi' },
  'wb.ghgPerHeadT': { code: 'EN.GHG.ALL.PC.CE.AR5', dataset: 'wdi' },
  'wb.renewableSharePct': { code: 'EG.FEC.RNEW.ZS', dataset: 'wdi' },
  'wb.netEnergyImportsPct': { code: 'EG.IMP.CONS.ZS', dataset: 'wdi' },
};

/** The publisher's page for one series. */
export function seriesUrl(s: FigureSeries): string {
  return s.dataset === 'wdi' ? `https://data.worldbank.org/indicator/${s.code}` : `https://www.imf.org/external/datamapper/${s.code}`;
}

export const CITE_LANGS = ['en', 'es', 'fr', 'pt'] as const;
export type CiteLang = (typeof CITE_LANGS)[number];

const WORDS: Record<CiteLang, { code: string; read: string; licence: string; note: string; heading: string }> = {
  en: { code: 'series', read: 'read by the app on', licence: 'licence', note: 'note', heading: 'Sources' },
  es: { code: 'serie', read: 'leída por la aplicación el', licence: 'licencia', note: 'nota', heading: 'Fuentes' },
  fr: { code: 'série', read: 'lue par l’application le', licence: 'licence', note: 'note', heading: 'Sources' },
  pt: { code: 'série', read: 'lida pelo app em', licence: 'licença', note: 'nota', heading: 'Fontes' },
};

export function sourcesHeading(lang: CiteLang): string {
  return WORDS[lang].heading;
}

export interface FigureCitationInput {
  field?: string;
  label: string;
  /** The source text the figure carries ("World Bank, 2022"). */
  source: string;
  period?: string;
  /** When the app read it, ISO; only the day is printed. */
  pulledAt?: string;
}

export interface FigureCitation {
  code?: string;
  url?: string;
  readOn?: string;
  licence?: string;
  note?: string;
  /** The whole citation as one line, without its reference number. */
  text: string;
}

const LICENCE_UNKNOWN = /unknown|not in the register|no row/i;

export function figureCitation(f: FigureCitationInput, lang: CiteLang = 'en'): FigureCitation {
  const W = WORDS[lang];
  const series = f.field ? FIGURE_SERIES[f.field] : undefined;
  const url = series ? seriesUrl(series) : sourceUrl(f.source);
  const readOn = /^\d{4}-\d{2}-\d{2}/.test(f.pulledAt ?? '') ? f.pulledAt!.slice(0, 10) : undefined;
  const lic = f.source ? licenceLabelForSource(f.source) : '';
  const licence = lic && !LICENCE_UNKNOWN.test(lic) ? lic : undefined;
  const parts = [f.source, f.period && !f.source.includes(f.period) ? f.period : '', series ? `${W.code} ${series.code}` : ''].filter(Boolean);
  let text = `${f.label}. ${parts.join(', ')}.`;
  if (url) text += ` ${url}.`;
  if (readOn) text += ` ${W.read} ${readOn}.`;
  if (licence) text += ` ${W.licence}: ${licence}.`;
  if (series?.note) text += ` ${W.note}: ${series.note}.`;
  return { ...(series ? { code: series.code } : {}), ...(url ? { url } : {}), ...(readOn ? { readOn } : {}), ...(licence ? { licence } : {}), ...(series?.note ? { note: series.note } : {}), text };
}
