/**
 * Full official history for each country: every year the World Bank and the IMF World Economic
 * Outlook publish for the figures the app shows. The snapshot keeps only the newest value (that is
 * what every screen displays); this file keeps the whole run so the History tab, charts and
 * downloads work from disk, also offline.
 *
 * Saved per country in data/history/<ISO3>.json by the server (see fetchOfficialHistory in
 * server.ts). Only real observations are kept: a year the source left blank stays out, nothing is
 * filled in or smoothed. IMF years after the newest complete year are IMF projections and say so.
 *
 * Browser-safe (no fs): parsing and the series shape only.
 */
import type { Series, SeriesMissing, SeriesPoint } from './seriesHistory';

export type OfficialSource = 'wb' | 'imf';

export interface OfficialFigure {
  /** Series id. The first eight match the archive figures (src/utils/seriesHistory.ts ARCHIVE_FIGURES). */
  id: string;
  source: OfficialSource;
  /** World Bank indicator code or IMF DataMapper indicator. */
  code: string;
  label: string;
  unit: string;
  /** Turns the published number into the one the app shows. */
  transform?: (v: number) => number;
  about?: string;
  /** Overrides the source name (e.g. IMF Fiscal Monitor series served through the same DataMapper). */
  sourceName?: string;
  /**
   * World Bank database other than World Development Indicators, e.g. 40 = Population estimates and
   * projections (UN World Population Prospects, to 2050). Asked with `source=` and years to `toYear`.
   */
  wbSource?: number;
  /** Last year asked for (projections); default next year. */
  toYear?: number;
  /** Note put on every point from the current year on, e.g. "UN projection" (years ahead are projections). */
  projectionNote?: string;
}

/**
 * US dollars to US dollar billions, kept to the nearest thousand dollars. Rounding to $10 million
 * (two decimals) turned a small island's $4 million of debt service into 0 and distorted every ratio
 * built on it (debt service to exports, effective interest rate).
 */
export const usdBn = (v: number) => Number((v / 1e9).toFixed(6));

/** WGI political stability estimate (-2.5 to +2.5) to the 0-100 rank the snapshot shows. */
export const stabilityPercentile = (v: number) => Number(Math.max(2, Math.min(98, ((v + 2.5) / 5) * 100)).toFixed(1));

export const OFFICIAL_FIGURES: OfficialFigure[] = [
  { id: 'debt_gdp', source: 'imf', code: 'GGXWDG_NGDP', label: 'Government debt', unit: '% of GDP' },
  // IMF Fiscal Monitor series on DataMapper: the WEO codes GGXONLB_NGDP / GGXCNL_NGDP answer empty there.
  { id: 'primary_balance', source: 'imf', code: 'GGXONLB_G01_GDP_PT', label: 'Primary balance', unit: '% of GDP', sourceName: 'IMF Fiscal Monitor', about: 'IMF Fiscal Monitor: general government primary net lending/borrowing.' },
  { id: 'overall_balance', source: 'imf', code: 'GGXCNL_G01_GDP_PT', label: 'Overall fiscal balance', unit: '% of GDP', sourceName: 'IMF Fiscal Monitor', about: 'IMF Fiscal Monitor: general government net lending/borrowing. Primary minus overall balance = net interest paid.' },
  { id: 'revenue', source: 'imf', code: 'GGR_G01_GDP_PT', label: 'Government revenue', unit: '% of GDP', sourceName: 'IMF Fiscal Monitor', about: 'IMF Fiscal Monitor: general government revenue.' },
  { id: 'expenditure', source: 'imf', code: 'G_X_G01_GDP_PT', label: 'Government expenditure', unit: '% of GDP', sourceName: 'IMF Fiscal Monitor', about: 'IMF Fiscal Monitor: general government total expenditure, interest included.' },
  { id: 'unemployment', source: 'imf', code: 'LUR', label: 'Unemployment rate', unit: '%', about: 'IMF WEO: unemployment rate, national definitions (they differ between countries).' },
  { id: 'current_account_imf', source: 'imf', code: 'BCA_NGDPD', label: 'Current account (IMF WEO)', unit: '% of GDP', about: 'IMF WEO: current account balance, % of GDP. Used with the government balance for the sector balances.' },
  { id: 'current_account_usd', source: 'imf', code: 'BCA', label: 'Current account, US dollars', unit: 'USD bn', about: 'IMF WEO: current account balance in billions of US dollars.' },
  { id: 'gdp_usd', source: 'imf', code: 'NGDPD', label: 'GDP, US dollars', unit: 'USD bn', about: 'IMF WEO: GDP at current prices in US dollars. Used to turn dollar debt flows into % of GDP.' },
  { id: 'gdp_growth', source: 'imf', code: 'NGDP_RPCH', label: 'Real GDP growth', unit: '%' },
  { id: 'cpi_imf', source: 'imf', code: 'PCPIPCH', label: 'Inflation (IMF WEO)', unit: '%' },
  { id: 'output_gap', source: 'imf', code: 'NGAP_NPGDP', label: 'Output gap', unit: '% of potential GDP' },
  { id: 'reserves_months', source: 'wb', code: 'FI.RES.TOTL.MO', label: 'Reserves', unit: 'months of imports' },
  { id: 'current_account', source: 'wb', code: 'BN.CAB.XOKA.GD.ZS', label: 'Current account', unit: '% of GDP' },
  { id: 'external_debt', source: 'wb', code: 'DT.DOD.DECT.GN.ZS', label: 'External debt', unit: '% of GNI' },
  {
    id: 'stability',
    source: 'wb',
    code: 'PV.EST',
    label: 'Political stability rank',
    unit: 'percentile',
    transform: stabilityPercentile,
    about: 'World Bank WGI estimate (-2.5 to +2.5) shown on a 0-100 scale, as on the country page.',
  },
  { id: 'reserves_usd', source: 'wb', code: 'FI.RES.TOTL.CD', label: 'Total reserves incl. gold', unit: 'USD bn', transform: usdBn },
  { id: 'short_term_debt_reserves', source: 'wb', code: 'DT.DOD.DSTC.IR.ZS', label: 'Short-term external debt', unit: '% of reserves' },
  { id: 'short_term_debt_usd', source: 'wb', code: 'DT.DOD.DSTC.CD', label: 'Short-term external debt, US dollars', unit: 'USD bn', transform: usdBn, about: 'World Bank IDS: external debt with original maturity of one year or less, all sectors.' },
  { id: 'external_debt_usd', source: 'wb', code: 'DT.DOD.DECT.CD', label: "External debt, US dollars", unit: 'USD bn', transform: usdBn, sourceName: 'World Bank IDS', about: "World Bank IDS: total external debt stocks, public and private, long and short term, including IMF credit, in US dollars. Low- and middle-income countries only." },
  { id: 'ext_debt_service_usd', source: 'wb', code: 'DT.TDS.DECT.CD', label: "External debt service, US dollars", unit: 'USD bn', transform: usdBn, sourceName: 'World Bank IDS', about: "World Bank IDS: principal and interest actually paid on total external debt during the year, in US dollars. Low- and middle-income countries only." },
  { id: 'ext_interest_usd', source: 'wb', code: 'DT.INT.DECT.CD', label: "Interest paid on external debt, US dollars", unit: 'USD bn', transform: usdBn, sourceName: 'World Bank IDS', about: "World Bank IDS: interest actually paid on total external debt during the year, in US dollars. Low- and middle-income countries only." },
  { id: 'bank_assets_gdp', source: 'wb', code: 'GFDD.DI.02', label: "Bank assets", unit: '% of GDP', sourceName: 'World Bank WDI', about: "World Bank Global Financial Development Database: assets of deposit money banks (claims on the domestic real sector), % of GDP. Yearly." },
  { id: 'bank_claims_gov_gdp', source: 'wb', code: 'FS.AST.CGOV.GD.ZS', label: "Bank claims on central government", unit: '% of GDP', sourceName: 'World Bank WDI', about: "World Bank, from IMF monetary statistics: loans to and securities of central government held by banks and other deposit takers, net of central government deposits where the source reports them, % of GDP. Yearly." },
  { id: 'bank_capital_assets', source: 'wb', code: 'FB.BNK.CAPA.ZS', label: "Bank capital to assets", unit: '%', sourceName: 'World Bank WDI', about: "World Bank, from IMF Financial Soundness Indicators: banks' capital and reserves as % of total assets (not risk-weighted). Yearly." },
  { id: 'bank_npl', source: 'wb', code: 'FB.AST.NPER.ZS', label: "Bank non-performing loans", unit: '% of gross loans', sourceName: 'World Bank WDI', about: "World Bank, from IMF Financial Soundness Indicators: loans 90 days or more overdue, or otherwise in doubt, as % of all bank loans. Yearly." },
  { id: 'broad_money_gdp', source: 'wb', code: 'FM.LBL.BMNY.GD.ZS', label: 'Broad money', unit: '% of GDP' },
  { id: 'terms_of_trade', source: 'wb', code: 'TT.PRI.MRCH.XD.WD', label: 'Terms of trade', unit: 'index (2015 = 100)', about: 'World Bank: net barter terms of trade, export unit values over import unit values. Used in the BEER fair value.' },
  { id: 'gdp_pc_ppp', source: 'wb', code: 'NY.GDP.PCAP.PP.KD', label: 'GDP per head, PPP', unit: 'constant 2021 international $', about: 'World Bank: GDP per head at purchasing power parity, constant prices. Used against the US as a productivity stand-in in the BEER fair value.' },
  { id: 'fdi_in_gdp', source: 'wb', code: 'BX.KLT.DINV.WD.GD.ZS', label: 'Foreign direct investment, net inflows', unit: '% of GDP', sourceName: 'World Bank WDI', about: 'World Bank: direct investment into the country by foreigners (lasting interest, 10% or more of voting stock), net of disinvestment, as % of GDP. Yearly.' },
  { id: 'fdi_out_gdp', source: 'wb', code: 'BM.KLT.DINV.WD.GD.ZS', label: 'Foreign direct investment, net outflows', unit: '% of GDP', sourceName: 'World Bank WDI', about: 'World Bank: direct investment abroad by residents, net of disinvestment, as % of GDP. Yearly.' },
  { id: 'fdi_net_usd', source: 'wb', code: 'BN.KLT.DINV.CD', label: 'Direct investment, net (balance of payments)', unit: 'USD bn', transform: usdBn, sourceName: 'World Bank WDI', about: 'World Bank: net direct investment in the balance of payments. World Bank BoP sign convention (BPM6): net = what residents invest abroad minus what foreigners invest in the country, so a negative number means more came in than went out.' },
  { id: 'portfolio_net_usd', source: 'wb', code: 'BN.KLT.PTXL.CD', label: 'Portfolio investment, net (balance of payments)', unit: 'USD bn', transform: usdBn, sourceName: 'World Bank WDI', about: 'World Bank: net cross-border flows in debt and equity securities other than direct investment and reserves. World Bank BoP sign convention (BPM6): net = what residents invest abroad minus what foreigners invest in the country, so a negative number means more came in than went out.' },
  { id: 'financial_account_usd', source: 'wb', code: 'BN.FIN.TOTL.CD', label: 'Net financial account (balance of payments)', unit: 'USD bn', transform: usdBn, sourceName: 'World Bank WDI', about: 'World Bank: net acquisition of foreign financial assets minus net incurrence of liabilities, all categories. World Bank BoP sign convention (BPM6): net = what residents invest abroad minus what foreigners invest in the country, so a negative number means more came in than went out.' },
  { id: 'exports_usd', source: 'wb', code: 'NE.EXP.GNFS.CD', label: 'Exports of goods and services', unit: 'USD bn', transform: usdBn },
  { id: 'cpi_index', source: 'wb', code: 'FP.CPI.TOTL', label: 'Consumer price index', unit: 'index (2010 = 100)', sourceName: 'World Bank WDI', about: 'World Bank: consumer price index, yearly average, 2010 = 100. Used to turn nominal amounts into real ones (Unit converters).' },
  { id: 'population', source: 'wb', code: 'SP.POP.TOTL', label: 'Population', unit: 'million people', transform: (v) => Number((v / 1e6).toFixed(3)), sourceName: 'World Bank WDI', about: 'World Bank: total population, mid-year. Used for per-head amounts (Unit converters).' },
  { id: 'fx_lcu_usd', source: 'wb', code: 'PA.NUS.FCRF', label: 'Official exchange rate', unit: 'local currency per US$, yearly average', sourceName: 'World Bank WDI', about: 'World Bank: official exchange rate, local currency units per US dollar, average of the year (IMF IFS). Used to turn local currency into US dollars (Unit converters).' },
  { id: 'ppp_factor', source: 'wb', code: 'PA.NUS.PPP', label: 'PPP conversion factor, GDP', unit: 'local currency per international $', sourceName: 'World Bank ICP', about: 'World Bank International Comparison Program: PPP conversion factor for GDP, local currency units per international dollar. Used for amounts at purchasing power parity (Unit converters).' },
  // G16 (src/utils/distributionTaxes.ts): inequality, central government taxes, applied tariffs.
  { id: 'gini', source: 'wb', code: 'SI.POV.GINI', label: 'Inequality (Gini index)', unit: 'index (0 = equal, 100 = one person has all)', sourceName: 'World Bank WDI', about: 'World Bank Poverty and Inequality Platform: Gini index from household surveys, only in the years a survey was run. Some countries survey income and others consumption; a consumption Gini usually reads lower, so the two are not directly comparable.' },
  { id: 'tax_revenue', source: 'wb', code: 'GC.TAX.TOTL.GD.ZS', label: 'Tax revenue, central government', unit: '% of GDP', sourceName: 'World Bank WDI', about: 'World Bank (IMF Government Finance Statistics): taxes collected by the central government, as % of GDP. Central government only, so lower than the IMF general government revenue, which adds states, local government and social security.' },
  { id: 'tax_income', source: 'wb', code: 'GC.TAX.YPKG.RV.ZS', label: 'Taxes on income and profits', unit: '% of revenue', sourceName: 'World Bank WDI', about: 'World Bank (IMF Government Finance Statistics): taxes on income, profits and capital gains, as % of central government revenue.' },
  { id: 'tax_goods', source: 'wb', code: 'GC.TAX.GSRV.RV.ZS', label: 'Taxes on goods and services', unit: '% of revenue', sourceName: 'World Bank WDI', about: 'World Bank (IMF Government Finance Statistics): taxes on goods and services (VAT, sales and excise taxes), as % of central government revenue.' },
  { id: 'tax_trade', source: 'wb', code: 'GC.TAX.INTT.RV.ZS', label: 'Taxes on trade', unit: '% of revenue', sourceName: 'World Bank WDI', about: 'World Bank (IMF Government Finance Statistics): taxes on international trade (import duties, export duties and similar), as % of central government revenue.' },
  { id: 'tariff_weighted', source: 'wb', code: 'TM.TAX.MRCH.WM.AR.ZS', label: 'Applied tariff, weighted mean', unit: '%', sourceName: 'World Bank WDI', about: 'World Bank (WITS/TRAINS): applied tariff rate on all products, averaged with each product weighted by its share of imports. Yearly, so tariff changes made since the latest year are not in it.' },
  { id: 'tariff_simple', source: 'wb', code: 'TM.TAX.MRCH.SM.AR.ZS', label: 'Applied tariff, simple mean', unit: '%', sourceName: 'World Bank WDI', about: 'World Bank (WITS/TRAINS): applied tariff rate on all products, plain average over product lines. Yearly, so tariff changes made since the latest year are not in it.' },
  // G17 (src/utils/peopleLiving.ts): poverty, remittances, labour force, youth unemployment, age dependency.
  { id: 'poverty_lowest', source: 'wb', code: 'SI.POV.DDAY', label: 'Poverty rate, lowest international line', unit: '% of people', sourceName: 'World Bank WDI', about: 'World Bank Poverty and Inequality Platform: share of people living below the lowest international poverty line (the World Bank names the dollar amount a day at purchasing power parity), from household surveys, only in survey years.' },
  { id: 'poverty_lower_middle', source: 'wb', code: 'SI.POV.LMIC', label: 'Poverty rate, lower-middle-income line', unit: '% of people', sourceName: 'World Bank WDI', about: 'World Bank Poverty and Inequality Platform: share of people living below the higher poverty line typical of lower-middle-income countries, from household surveys, only in survey years.' },
  { id: 'poverty_upper_middle', source: 'wb', code: 'SI.POV.UMIC', label: 'Poverty rate, upper-middle-income line', unit: '% of people', sourceName: 'World Bank WDI', about: 'World Bank Poverty and Inequality Platform: share of people living below the poverty line typical of upper-middle-income countries, from household surveys, only in survey years.' },
  { id: 'income_share_q1', source: 'wb', code: 'SI.DST.FRST.20', label: "Income share, poorest fifth", unit: '% of income', sourceName: 'World Bank WDI', about: "World Bank Poverty and Inequality Platform: share of total income or consumption that goes to the poorest fifth of people, from household surveys, only in survey years. The five shares add up to 100." },
  { id: 'income_share_q2', source: 'wb', code: 'SI.DST.02ND.20', label: "Income share, second fifth", unit: '% of income', sourceName: 'World Bank WDI', about: "World Bank Poverty and Inequality Platform: share of total income or consumption that goes to the second fifth of people, from household surveys, only in survey years. The five shares add up to 100." },
  { id: 'income_share_q3', source: 'wb', code: 'SI.DST.03RD.20', label: "Income share, middle fifth", unit: '% of income', sourceName: 'World Bank WDI', about: "World Bank Poverty and Inequality Platform: share of total income or consumption that goes to the middle fifth of people, from household surveys, only in survey years. The five shares add up to 100." },
  { id: 'income_share_q4', source: 'wb', code: 'SI.DST.04TH.20', label: "Income share, fourth fifth", unit: '% of income', sourceName: 'World Bank WDI', about: "World Bank Poverty and Inequality Platform: share of total income or consumption that goes to the fourth fifth of people, from household surveys, only in survey years. The five shares add up to 100." },
  { id: 'income_share_q5', source: 'wb', code: 'SI.DST.05TH.20', label: "Income share, richest fifth", unit: '% of income', sourceName: 'World Bank WDI', about: "World Bank Poverty and Inequality Platform: share of total income or consumption that goes to the richest fifth of people, from household surveys, only in survey years. The five shares add up to 100." },
  { id: 'remittances', source: 'wb', code: 'BX.TRF.PWKR.DT.GD.ZS', label: 'Remittances received', unit: '% of GDP', sourceName: 'World Bank WDI', about: 'World Bank (IMF balance of payments): personal remittances received, money sent home by people working abroad, as % of GDP. Money sent outside banks is often not counted.' },
  { id: 'labour_participation', source: 'wb', code: 'SL.TLF.CACT.ZS', label: 'Labour force participation', unit: '% of people aged 15 and over', sourceName: 'World Bank WDI (ILO)', about: 'International Labour Organization modelled estimate: people aged 15 and over who work or are looking for work, as % of everyone aged 15 and over. Years and countries without a labour survey are filled by the ILO model.' },
  { id: 'youth_unemployment', source: 'wb', code: 'SL.UEM.1524.ZS', label: 'Youth unemployment', unit: '% of workers aged 15-24', sourceName: 'World Bank WDI (ILO)', about: 'International Labour Organization modelled estimate: unemployed people aged 15-24 as % of the labour force of that age. Years and countries without a labour survey are filled by the ILO model.' },
  { id: 'age_dependency', source: 'wb', code: 'SP.POP.DPND', label: 'Age dependency ratio', unit: 'per 100 people aged 15-64', sourceName: 'World Bank WDI', about: 'World Bank (UN population estimates): people younger than 15 or older than 64 for every 100 people aged 15-64. Higher means fewer people of working age for each child or older person.' },
  // PP2 (src/utils/povertyDetail.ts): national poverty line, depth of poverty, relative poverty, survey means, shared prosperity, top and bottom tenth.
  { id: 'poverty_national', source: 'wb', code: 'SI.POV.NAHC', label: "Poverty rate, national poverty line", unit: "% of people", sourceName: 'World Bank WDI (Poverty and Inequality Platform)', about: "World Bank Poverty and Inequality Platform: share of people living below the country's own national poverty line(s), the figure the government uses. Lines differ between countries, so rates cannot be compared across countries; use the international lines for that. Survey years only." },
  { id: 'poverty_gap_lowest', source: 'wb', code: 'SI.POV.GAPS', label: "Poverty gap, lowest international line", unit: "% of the line", sourceName: 'World Bank WDI (Poverty and Inequality Platform)', about: "World Bank Poverty and Inequality Platform: average shortfall below the lowest international poverty line across all people, counting people above the line as zero, as % of the line. Shows how deep poverty is as well as how common. Survey years only." },
  { id: 'poverty_gap_lower_middle', source: 'wb', code: 'SI.POV.LMIC.GP', label: "Poverty gap, lower-middle-income line", unit: "% of the line", sourceName: 'World Bank WDI (Poverty and Inequality Platform)', about: "World Bank Poverty and Inequality Platform: average shortfall below the lower-middle-income poverty line across all people, counting people above the line as zero, as % of the line. Survey years only." },
  { id: 'relative_poverty', source: 'wb', code: 'SI.DST.50MD', label: "People below half the median income", unit: "% of people", sourceName: 'World Bank WDI (Poverty and Inequality Platform)', about: "World Bank Poverty and Inequality Platform: share of people living in households whose income or consumption per person is less than half the country's median. A relative measure: it falls only if the poorest gain on the middle. Survey years only." },
  { id: 'survey_mean', source: 'wb', code: 'SI.SPR.PCAP', label: "Average daily income or consumption per person", unit: "2021 PPP dollars a day", sourceName: 'World Bank WDI (Poverty and Inequality Platform)', about: "World Bank Poverty and Inequality Platform: average income or consumption per person per day in the household survey, in 2021 purchasing power parity dollars. Usually lower than GDP per person, which also counts firms and government. Survey years only." },
  { id: 'bottom40_mean', source: 'wb', code: 'SI.SPR.PC40', label: "Average daily income or consumption, poorest 40%", unit: "2021 PPP dollars a day", sourceName: 'World Bank WDI (Poverty and Inequality Platform)', about: "World Bank Poverty and Inequality Platform: average income or consumption per person per day of the poorest 40% of people in the household survey, in 2021 purchasing power parity dollars. Survey years only." },
  { id: 'survey_mean_growth', source: 'wb', code: 'SI.SPR.PCAP.ZG', label: "Growth of average income or consumption, all people", unit: "% a year", sourceName: 'World Bank WDI (Poverty and Inequality Platform)', about: "World Bank Poverty and Inequality Platform: yearly growth of average real income or consumption per person between two household surveys about five years apart. Shown at the year of the later survey." },
  { id: 'bottom40_growth', source: 'wb', code: 'SI.SPR.PC40.ZG', label: "Growth of average income or consumption, poorest 40%", unit: "% a year", sourceName: 'World Bank WDI (Poverty and Inequality Platform)', about: "World Bank Poverty and Inequality Platform: yearly growth of average real income or consumption per person of the poorest 40% between two household surveys about five years apart. When it beats growth for all people, the poorest are catching up (the World Bank calls the difference the shared prosperity premium)." },
  { id: 'income_share_bottom10', source: 'wb', code: 'SI.DST.FRST.10', label: "Income share, poorest tenth", unit: "% of income", sourceName: 'World Bank WDI (Poverty and Inequality Platform)', about: "World Bank Poverty and Inequality Platform: share of total income or consumption that goes to the poorest 10% of people. Survey years only." },
  { id: 'income_share_top10', source: 'wb', code: 'SI.DST.10TH.10', label: "Income share, richest tenth", unit: "% of income", sourceName: 'World Bank WDI (Poverty and Inequality Platform)', about: "World Bank Poverty and Inequality Platform: share of total income or consumption that goes to the richest 10% of people. Household surveys miss most top incomes, so this is usually lower than tax-based estimates. Survey years only." },
  // PP3 (src/utils/healthEducation.ts): health, education and basic services, all through the World Bank's WDI copies.
  { id: 'life_expectancy', source: 'wb', code: 'SP.DYN.LE00.IN', label: "Life expectancy at birth", unit: "years", sourceName: "World Bank WDI (UN WPP)", about: "World Bank (UN World Population Prospects): years a newborn would live if the death rates of that year stayed the same through life." },
  { id: 'child_mortality', source: 'wb', code: 'SH.DYN.MORT', label: "Child deaths before age 5", unit: "per 1,000 live births", sourceName: "World Bank WDI (UN IGME)", about: "World Bank (UN Inter-agency Group for Child Mortality Estimation): children who die before their fifth birthday, per 1,000 born alive." },
  { id: 'maternal_mortality', source: 'wb', code: 'SH.STA.MMRT', label: "Mothers dying in pregnancy or childbirth", unit: "per 100,000 live births", sourceName: "World Bank WDI (UN MMEIG)", about: "World Bank (UN Maternal Mortality Estimation Inter-agency Group): women who die from pregnancy or childbirth, per 100,000 live births. Modelled estimate." },
  { id: 'stunting', source: 'wb', code: 'SH.STA.STNT.ZS', label: "Children under 5 who are stunted", unit: "% of children under 5", sourceName: "World Bank WDI (UNICEF, WHO, World Bank JME)", about: "World Bank (UNICEF, WHO and World Bank Joint Child Malnutrition Estimates): children under 5 who are too short for their age, a sign of long-term undernutrition. From surveys, so not every year." },
  { id: 'measles_vaccination', source: 'wb', code: 'SH.IMM.MEAS', label: "Children vaccinated against measles", unit: "% of children aged 12-23 months", sourceName: "World Bank WDI (WHO, UNICEF)", about: "World Bank (WHO and UNICEF estimates of national immunization coverage): children aged 12-23 months who had a measles vaccine. A common marker of whether basic health services reach families." },
  { id: 'uhc_coverage', source: 'wb', code: 'SH.UHC.SRVS.CV.XD', label: "Universal health coverage index", unit: "index, 0-100", sourceName: "World Bank WDI (WHO)", about: "World Bank (WHO): coverage of essential health services, from 0 to 100, built from 14 measures such as vaccination, family planning, treatment of HIV and TB, hypertension and access to hospitals." },
  { id: 'health_spending_gdp', source: 'wb', code: 'SH.XPD.CHEX.GD.ZS', label: "Health spending", unit: "% of GDP", sourceName: "World Bank WDI (WHO)", about: "World Bank (WHO Global Health Expenditure Database): current spending on health by government, households, insurers and donors, as % of GDP." },
  { id: 'out_of_pocket', source: 'wb', code: 'SH.XPD.OOPC.CH.ZS', label: "Health spending paid by households directly", unit: "% of health spending", sourceName: "World Bank WDI (WHO)", about: "World Bank (WHO Global Health Expenditure Database): the share of health spending that households pay themselves at the point of care, without insurance. High shares push families into poverty when someone falls ill." },
  { id: 'primary_completion', source: 'wb', code: 'SE.PRM.CMPT.ZS', label: "Primary school completion", unit: "% of the relevant age group", sourceName: "World Bank WDI (UNESCO UIS)", about: "World Bank (UNESCO Institute for Statistics): new entrants to the last grade of primary school as % of children of that age. Can be over 100 when older children catch up." },
  { id: 'lower_secondary_completion', source: 'wb', code: 'SE.SEC.CMPT.LO.ZS', label: "Lower secondary school completion", unit: "% of the relevant age group", sourceName: "World Bank WDI (UNESCO UIS)", about: "World Bank (UNESCO Institute for Statistics): new entrants to the last grade of lower secondary school as % of children of that age." },
  { id: 'out_of_school_primary', source: 'wb', code: 'SE.PRM.UNER.ZS', label: "Children out of primary school", unit: "% of primary school age", sourceName: "World Bank WDI (UNESCO UIS)", about: "World Bank (UNESCO Institute for Statistics): children of primary school age who are not in primary or secondary school." },
  { id: 'learning_poverty', source: 'wb', code: 'SE.LPV.PRIM', label: "Learning poverty", unit: "% of children at the end of primary age", sourceName: "World Bank WDI (World Bank, UNESCO UIS)", about: "World Bank and UNESCO Institute for Statistics: children at the end of primary school age who cannot read and understand a simple text, counting children out of school as not reading. From learning assessments, so only some years." },
  { id: 'adult_literacy', source: 'wb', code: 'SE.ADT.LITR.ZS', label: "Adult literacy", unit: "% of people aged 15 and over", sourceName: "World Bank WDI (UNESCO UIS)", about: "World Bank (UNESCO Institute for Statistics): people aged 15 and over who can read and write a short simple statement about their everyday life. From censuses and surveys, so not every year." },
  { id: 'education_spending_gdp', source: 'wb', code: 'SE.XPD.TOTL.GD.ZS', label: "Government spending on education", unit: "% of GDP", sourceName: "World Bank WDI (UNESCO UIS)", about: "World Bank (UNESCO Institute for Statistics): general government spending on education, including transfers to private schools, as % of GDP." },
  { id: 'electricity_access', source: 'wb', code: 'EG.ELC.ACCS.ZS', label: "People with electricity", unit: "% of people", sourceName: "World Bank WDI (SDG 7 tracking)", about: "World Bank (SDG 7 tracking: IEA, IRENA, UN, WHO, World Bank): share of people with access to electricity at home." },
  { id: 'basic_water', source: 'wb', code: 'SH.H2O.BASW.ZS', label: "People with basic drinking water", unit: "% of people", sourceName: "World Bank WDI (WHO/UNICEF JMP)", about: "World Bank (WHO/UNICEF Joint Monitoring Programme): people using at least a basic drinking water source, one that is protected and takes no more than 30 minutes for a round trip." },
  { id: 'basic_sanitation', source: 'wb', code: 'SH.STA.BASS.ZS', label: "People with a basic toilet", unit: "% of people", sourceName: "World Bank WDI (WHO/UNICEF JMP)", about: "World Bank (WHO/UNICEF Joint Monitoring Programme): people using at least a basic sanitation facility, a toilet or latrine not shared with other households." },
  // PP1 (src/utils/populationOutlook.ts): World Bank Population estimates and projections (database 40,
  // UN World Population Prospects, medium variant) to 2050. Years from the current one on are projections.
  { id: 'pop_un', source: 'wb', code: 'SP.POP.TOTL', wbSource: 40, toYear: 2050, projectionNote: 'UN projection', label: 'Population, estimates and projections', unit: 'million people', transform: (v) => Number((v / 1e6).toFixed(3)), sourceName: 'World Bank Population estimates and projections (UN WPP)', about: 'World Bank Population estimates and projections (from the UN World Population Prospects): total population, mid-year, to 2050. Years from this one on are UN projections (medium variant), not counts.' },
  { id: 'pop_young_share', source: 'wb', code: 'SP.POP.0014.TO.ZS', wbSource: 40, toYear: 2050, projectionNote: 'UN projection', label: 'Children under 15', unit: '% of people', sourceName: 'World Bank Population estimates and projections (UN WPP)', about: 'World Bank Population estimates and projections (UN WPP): people aged 0-14 as % of the population, to 2050.' },
  { id: 'pop_working_share', source: 'wb', code: 'SP.POP.1564.TO.ZS', wbSource: 40, toYear: 2050, projectionNote: 'UN projection', label: 'People of working age (15-64)', unit: '% of people', sourceName: 'World Bank Population estimates and projections (UN WPP)', about: 'World Bank Population estimates and projections (UN WPP): people aged 15-64 as % of the population, to 2050. While this share rises, there are more people of working age for each child and older person.' },
  { id: 'pop_old_share', source: 'wb', code: 'SP.POP.65UP.TO.ZS', wbSource: 40, toYear: 2050, projectionNote: 'UN projection', label: 'People aged 65 and over', unit: '% of people', sourceName: 'World Bank Population estimates and projections (UN WPP)', about: 'World Bank Population estimates and projections (UN WPP): people aged 65 and over as % of the population, to 2050. Drives pension and health spending.' },
  { id: 'fertility', source: 'wb', code: 'SP.DYN.TFRT.IN', wbSource: 40, toYear: 2050, projectionNote: 'UN projection', label: 'Fertility rate', unit: 'births per woman', sourceName: 'World Bank Population estimates and projections (UN WPP)', about: 'World Bank Population estimates and projections (UN WPP): births a woman would have over her life at the birth rates of that year, to 2050. About 2.1 keeps a population the same size over time, before migration.' },
  { id: 'urban_share', source: 'wb', code: 'SP.URB.TOTL.IN.ZS', wbSource: 40, toYear: 2050, projectionNote: 'UN projection', label: 'People living in towns and cities', unit: '% of people', sourceName: 'World Bank Population estimates and projections (UN WPP)', about: 'World Bank Population estimates and projections (UN World Urbanization Prospects): people living in urban areas as % of the population. Each country uses its own definition of urban.' },
  { id: 'net_migration', source: 'wb', code: 'SM.POP.NETM', wbSource: 40, toYear: 2050, projectionNote: 'UN projection', label: 'Net migration', unit: 'thousand people a year', transform: (v) => Number((v / 1e3).toFixed(3)), sourceName: 'World Bank Population estimates and projections (UN WPP)', about: 'World Bank Population estimates and projections (UN WPP): people moving into the country less people leaving, in the year. Negative means more people leave than arrive. Refugee flows are included.' },
  // PA1 (src/utils/remittances.ts): remittances in US dollars beside the other money coming in, and the cost of sending.
  { id: 'remittances_usd', source: 'wb', code: 'BX.TRF.PWKR.CD.DT', label: 'Remittances received, US dollars', unit: 'USD bn', transform: usdBn, sourceName: 'World Bank WDI', about: 'World Bank (IMF balance of payments): personal remittances received, money sent home by people working abroad, in current US dollars. Money sent outside banks is often not counted.' },
  { id: 'remittances_paid_usd', source: 'wb', code: 'BM.TRF.PWKR.CD.DT', label: 'Remittances paid, US dollars', unit: 'USD bn', transform: usdBn, sourceName: 'World Bank WDI', about: 'World Bank (IMF balance of payments): personal remittances sent abroad from the country by people working there, in current US dollars.' },
  { id: 'fdi_in_usd', source: 'wb', code: 'BX.KLT.DINV.CD.WD', label: 'Foreign direct investment, net inflows, US dollars', unit: 'USD bn', transform: usdBn, sourceName: 'World Bank WDI', about: 'World Bank (IMF balance of payments): direct investment into the country by foreigners, net of disinvestment, in current US dollars. Can be negative when foreigners take more out than they put in.' },
  { id: 'aid_usd', source: 'wb', code: 'DT.ODA.ODAT.CD', label: 'Net development aid received, US dollars', unit: 'USD bn', transform: usdBn, sourceName: 'World Bank WDI (OECD DAC)', about: 'World Bank (from OECD Development Assistance Committee figures): net official development assistance and official aid received, grants and soft loans less repayments, in current US dollars. Countries that do not receive aid have no figure.' },
  { id: 'remittance_cost', source: 'wb', code: 'SI.RMT.COST.IB.ZS', label: 'Cost of sending money to the country', unit: '% of the amount sent', sourceName: 'World Bank WDI (Remittance Prices Worldwide)', about: 'World Bank Remittance Prices Worldwide: average total cost of sending the equivalent of US$200 to the country, as % of the amount sent, across the sending countries and firms the World Bank surveys. The UN goal (SDG 10.c) is below 3% by 2030.' },
  // PA5 (src/utils/financialInclusion.ts): who has an account, branches and cash machines, private credit.
  { id: 'account_all', source: 'wb', code: 'FX.OWN.TOTL.ZS', label: "Account ownership, adults", unit: "% of people aged 15 and over", sourceName: 'World Bank Global Findex', about: "World Bank Global Findex: adults (15 and over) with an account at a bank or other financial institution, or with a mobile money service. Survey years only (about every three years)." },
  { id: 'account_women', source: 'wb', code: 'FX.OWN.TOTL.FE.ZS', label: "Account ownership, women", unit: "% of women aged 15 and over", sourceName: 'World Bank Global Findex', about: "World Bank Global Findex: women aged 15 and over with an account at a financial institution or a mobile money service. Survey years only." },
  { id: 'account_men', source: 'wb', code: 'FX.OWN.TOTL.MA.ZS', label: "Account ownership, men", unit: "% of men aged 15 and over", sourceName: 'World Bank Global Findex', about: "World Bank Global Findex: men aged 15 and over with an account at a financial institution or a mobile money service. Survey years only." },
  { id: 'account_poorest40', source: 'wb', code: 'FX.OWN.TOTL.40.ZS', label: "Account ownership, poorest 40%", unit: "% of adults in the poorest 40% of households", sourceName: 'World Bank Global Findex', about: "World Bank Global Findex: adults in the poorest 40% of households (by income within the country) with an account. Survey years only." },
  { id: 'account_richest60', source: 'wb', code: 'FX.OWN.TOTL.60.ZS', label: "Account ownership, richest 60%", unit: "% of adults in the richest 60% of households", sourceName: 'World Bank Global Findex', about: "World Bank Global Findex: adults in the richest 60% of households (by income within the country) with an account. Survey years only." },
  { id: 'bank_branches', source: 'wb', code: 'FB.CBK.BRCH.P5', label: "Bank branches", unit: "per 100,000 adults", sourceName: 'World Bank WDI (IMF)', about: "World Bank (IMF Financial Access Survey): branches of commercial banks for every 100,000 adults." },
  { id: 'atms', source: 'wb', code: 'FB.ATM.TOTL.P5', label: "Cash machines (ATMs)", unit: "per 100,000 adults", sourceName: 'World Bank WDI (IMF)', about: "World Bank (IMF Financial Access Survey): automated teller machines for every 100,000 adults." },
  { id: 'private_credit_wb', source: 'wb', code: 'FS.AST.PRVT.GD.ZS', label: "Credit to the private sector, financial institutions", unit: "% of GDP", sourceName: 'World Bank WDI (IMF)', about: "World Bank (IMF International Financial Statistics): loans, securities and other credit from banks and other financial institutions to households and firms, as % of GDP. Covers more countries than the BIS credit series; lenders abroad are not included." },
  // PA4 (src/utils/aidReceived.ts): aid received, World Bank republication of OECD DAC figures.
  { id: 'aid_gni', source: 'wb', code: 'DT.ODA.ODAT.GN.ZS', label: 'Net development aid received, % of GNI', unit: '% of gross national income', sourceName: 'World Bank WDI (OECD DAC)', about: 'World Bank (from OECD DAC figures): net official development assistance received as % of gross national income.' },
  { id: 'aid_per_person', source: 'wb', code: 'DT.ODA.ODAT.PC.ZS', label: 'Net development aid received per person', unit: 'current US$ per person', sourceName: 'World Bank WDI (OECD DAC)', about: 'World Bank (from OECD DAC figures): net official development assistance received divided by the population, in current US dollars.' },
  { id: 'aid_gov_expense', source: 'wb', code: 'DT.ODA.ODAT.XP.ZS', label: 'Net development aid received, % of government spending', unit: '% of central government expense', sourceName: 'World Bank WDI (OECD DAC)', about: 'World Bank (from OECD DAC and IMF government finance figures): net official development assistance received as % of central government expense.' },
  { id: 'aid_imports', source: 'wb', code: 'DT.ODA.ODAT.MP.ZS', label: 'Net development aid received, % of imports', unit: '% of imports of goods, services and primary income', sourceName: 'World Bank WDI (OECD DAC)', about: 'World Bank (from OECD DAC and IMF balance of payments figures): net official development assistance received as % of imports of goods, services and primary income.' },
  { id: 'aid_investment', source: 'wb', code: 'DT.ODA.ODAT.GI.ZS', label: 'Net development aid received, % of investment', unit: '% of gross capital formation', sourceName: 'World Bank WDI (OECD DAC)', about: 'World Bank (from OECD DAC figures): net official development assistance received as % of gross capital formation (investment in buildings, machinery and stocks).' },
  { id: 'aid_from_usa', source: 'wb', code: 'DC.DAC.USAL.CD', label: 'Net bilateral aid from the United States', unit: 'USD bn', transform: usdBn, sourceName: 'World Bank WDI (OECD DAC)', about: 'World Bank (from OECD DAC figures): net bilateral aid received from the United States, current US dollars.' },
  { id: 'aid_from_deu', source: 'wb', code: 'DC.DAC.DEUL.CD', label: 'Net bilateral aid from Germany', unit: 'USD bn', transform: usdBn, sourceName: 'World Bank WDI (OECD DAC)', about: 'World Bank (from OECD DAC figures): net bilateral aid received from Germany, current US dollars.' },
  { id: 'aid_from_gbr', source: 'wb', code: 'DC.DAC.GBRL.CD', label: 'Net bilateral aid from the United Kingdom', unit: 'USD bn', transform: usdBn, sourceName: 'World Bank WDI (OECD DAC)', about: 'World Bank (from OECD DAC figures): net bilateral aid received from the United Kingdom, current US dollars.' },
  { id: 'aid_from_fra', source: 'wb', code: 'DC.DAC.FRAL.CD', label: 'Net bilateral aid from France', unit: 'USD bn', transform: usdBn, sourceName: 'World Bank WDI (OECD DAC)', about: 'World Bank (from OECD DAC figures): net bilateral aid received from France, current US dollars.' },
  { id: 'aid_from_jpn', source: 'wb', code: 'DC.DAC.JPNL.CD', label: 'Net bilateral aid from Japan', unit: 'USD bn', transform: usdBn, sourceName: 'World Bank WDI (OECD DAC)', about: 'World Bank (from OECD DAC figures): net bilateral aid received from Japan, current US dollars.' },
  { id: 'aid_from_eu', source: 'wb', code: 'DC.DAC.CECL.CD', label: 'Net aid from EU institutions', unit: 'USD bn', transform: usdBn, sourceName: 'World Bank WDI (OECD DAC)', about: 'World Bank (from OECD DAC figures): net aid received from the institutions of the European Union, current US dollars.' },
  // R3 (src/utils/budgetCredibility.ts): spending against the approved budget, from PEFA assessments (UN goal 16.6.1).
  { id: 'budget_outturn', source: 'wb', code: 'GF.XPD.BUDG.ZS', label: 'Spending against the approved budget', unit: '% of the original approved budget', sourceName: 'World Bank WDI (PEFA)', about: 'World Bank (from PEFA assessments, UN goal 16.6.1): primary government spending in the year as % of the budget first approved for it; interest and spending paid for by outside project loans and grants are left out. 100 means the government spent exactly what was approved. Only years covered by a PEFA assessment.' },
  // PA2 (src/utils/foodPrices.ts): food security, World Bank republication of FAO figures.
  { id: 'undernourishment', source: 'wb', code: 'SN.ITK.DEFC.ZS', label: "Undernourishment", unit: "% of population", sourceName: 'World Bank WDI (FAO)', about: "World Bank (from FAO): share of the population whose usual food intake does not give the energy needed for a normal, active life. Three-year averages." },
  { id: 'food_insecurity', source: 'wb', code: 'SN.ITK.MSFI.ZS', label: "Moderate or severe food insecurity", unit: "% of population", sourceName: 'World Bank WDI (FAO)', about: "World Bank (from FAO, Food Insecurity Experience Scale survey): share of the population who had to cut the quality or amount of food they eat, or went without, during the year. Three-year averages." },
  { id: 'food_insecurity_severe', source: 'wb', code: 'SN.ITK.SVFI.ZS', label: "Severe food insecurity", unit: "% of population", sourceName: 'World Bank WDI (FAO)', about: "World Bank (from FAO, Food Insecurity Experience Scale survey): share of the population who ran out of food or went a day or more without eating. Three-year averages." },
  // PA3 (src/utils/commodityTerms.ts): goods trade in US dollars, to turn commodity shares into % of GDP.
  { id: 'merch_exports_usd', source: 'wb', code: 'TX.VAL.MRCH.CD.WT', label: 'Goods exports, US dollars', unit: 'USD bn', transform: usdBn, sourceName: 'World Bank WDI (WTO)', about: 'World Bank (World Trade Organization): merchandise exports, goods only, in current US dollars.' },
  { id: 'merch_imports_usd', source: 'wb', code: 'TM.VAL.MRCH.CD.WT', label: 'Goods imports, US dollars', unit: 'USD bn', transform: usdBn, sourceName: 'World Bank WDI (WTO)', about: 'World Bank (World Trade Organization): merchandise imports, goods only, in current US dollars.' },
  // G19 (src/utils/debtStructure.ts).
  { id: 'interest_revenue', source: 'wb', code: 'GC.XPN.INTP.RV.ZS', label: 'Interest payments, central government', unit: '% of revenue', sourceName: 'World Bank WDI', about: 'World Bank (IMF Government Finance Statistics): interest the central government pays on its debt, as % of its revenue. Central government only; states and local government are not included.' },
  // G18 (src/utils/tradeMix.ts): goods trade by group and net energy imports.
  { id: 'export_fuel', source: 'wb', code: 'TX.VAL.FUEL.ZS.UN', label: 'Fuel exports', unit: '% of goods exports', sourceName: 'World Bank WDI', about: 'World Bank (from UN Comtrade, by SITC group): fuels (oil, gas, coal and refined products) as % of merchandise exports. Goods only, yearly.' },
  { id: 'export_ores_metals', source: 'wb', code: 'TX.VAL.MMTL.ZS.UN', label: 'Ores and metals exports', unit: '% of goods exports', sourceName: 'World Bank WDI', about: 'World Bank (from UN Comtrade, by SITC group): ores and metals as % of merchandise exports. Goods only, yearly.' },
  { id: 'export_food', source: 'wb', code: 'TX.VAL.FOOD.ZS.UN', label: 'Food exports', unit: '% of goods exports', sourceName: 'World Bank WDI', about: 'World Bank (from UN Comtrade, by SITC group): food as % of merchandise exports. Goods only, yearly.' },
  { id: 'export_manuf', source: 'wb', code: 'TX.VAL.MANF.ZS.UN', label: 'Manufactures exports', unit: '% of goods exports', sourceName: 'World Bank WDI', about: 'World Bank (from UN Comtrade, by SITC group): manufactured goods as % of merchandise exports. Goods only, yearly.' },
  { id: 'import_fuel', source: 'wb', code: 'TM.VAL.FUEL.ZS.UN', label: 'Fuel imports', unit: '% of goods imports', sourceName: 'World Bank WDI', about: 'World Bank (from UN Comtrade, by SITC group): fuels (oil, gas, coal and refined products) as % of merchandise imports. Goods only, yearly.' },
  { id: 'import_ores_metals', source: 'wb', code: 'TM.VAL.MMTL.ZS.UN', label: 'Ores and metals imports', unit: '% of goods imports', sourceName: 'World Bank WDI', about: 'World Bank (from UN Comtrade, by SITC group): ores and metals as % of merchandise imports. Goods only, yearly.' },
  { id: 'import_food', source: 'wb', code: 'TM.VAL.FOOD.ZS.UN', label: 'Food imports', unit: '% of goods imports', sourceName: 'World Bank WDI', about: 'World Bank (from UN Comtrade, by SITC group): food as % of merchandise imports. Goods only, yearly.' },
  { id: 'import_manuf', source: 'wb', code: 'TM.VAL.MANF.ZS.UN', label: 'Manufactures imports', unit: '% of goods imports', sourceName: 'World Bank WDI', about: 'World Bank (from UN Comtrade, by SITC group): manufactured goods as % of merchandise imports. Goods only, yearly.' },
  { id: 'net_energy_imports', source: 'wb', code: 'EG.IMP.CONS.ZS', label: 'Net energy imports', unit: '% of energy use', sourceName: 'World Bank WDI', about: 'World Bank (IEA energy balances): energy use minus energy production, as % of energy use. Negative means the country produces more energy than it uses. Some countries have no recent year.' },
  // G20 (src/utils/climateEnergy.ts): emissions per person and the renewable share.
  { id: 'ghg_per_head', source: 'wb', code: 'EN.GHG.ALL.PC.CE.AR5', label: 'Greenhouse gas emissions per person', unit: 'tonnes CO2 equivalent', sourceName: 'World Bank WDI (EDGAR)', about: 'World Bank (from the EU EDGAR database): all greenhouse gases (carbon dioxide, methane, nitrous oxide and fluorinated gases), excluding land use and forests, in tonnes of CO2 equivalent per person.' },
  { id: 'renewable_share', source: 'wb', code: 'EG.FEC.RNEW.ZS', label: 'Renewable share of energy use', unit: '% of final energy consumption', sourceName: 'World Bank WDI', about: 'World Bank (UN Sustainable Development Goal 7 tracking): renewable energy, including hydro, wind, solar and traditional wood and biomass, as % of final energy consumption.' },
  { id: 'wgi_voice', source: 'wb', code: 'VA.EST', label: 'Voice and accountability', unit: 'WGI estimate (world mean 0, sd 1)', sourceName: 'World Bank WGI', about: 'World Bank Worldwide Governance Indicators: voice and accountability, estimate on a scale where the world average is 0 and one standard deviation is 1 (about -2.5 to +2.5). Used in the country risk scorecard.' },
  { id: 'wgi_stability', source: 'wb', code: 'PV.EST', label: 'Political stability and absence of violence', unit: 'WGI estimate (world mean 0, sd 1)', sourceName: 'World Bank WGI', about: 'World Bank Worldwide Governance Indicators: political stability and absence of violence or terrorism, estimate on a scale where the world average is 0 and one standard deviation is 1 (about -2.5 to +2.5). Used in the country risk scorecard.' },
  { id: 'wgi_effectiveness', source: 'wb', code: 'GE.EST', label: 'Government effectiveness', unit: 'WGI estimate (world mean 0, sd 1)', sourceName: 'World Bank WGI', about: 'World Bank Worldwide Governance Indicators: government effectiveness, estimate on a scale where the world average is 0 and one standard deviation is 1 (about -2.5 to +2.5). Used in the country risk scorecard.' },
  { id: 'wgi_regulatory', source: 'wb', code: 'RQ.EST', label: 'Regulatory quality', unit: 'WGI estimate (world mean 0, sd 1)', sourceName: 'World Bank WGI', about: 'World Bank Worldwide Governance Indicators: regulatory quality, estimate on a scale where the world average is 0 and one standard deviation is 1 (about -2.5 to +2.5). Used in the country risk scorecard.' },
  { id: 'wgi_rule_of_law', source: 'wb', code: 'RL.EST', label: 'Rule of law', unit: 'WGI estimate (world mean 0, sd 1)', sourceName: 'World Bank WGI', about: 'World Bank Worldwide Governance Indicators: rule of law, estimate on a scale where the world average is 0 and one standard deviation is 1 (about -2.5 to +2.5). Used in the country risk scorecard.' },
  { id: 'wgi_corruption', source: 'wb', code: 'CC.EST', label: 'Control of corruption', unit: 'WGI estimate (world mean 0, sd 1)', sourceName: 'World Bank WGI', about: 'World Bank Worldwide Governance Indicators: control of corruption, estimate on a scale where the world average is 0 and one standard deviation is 1 (about -2.5 to +2.5). Used in the country risk scorecard.' },
];

export interface OfficialRun {
  /** Oldest first. Dates are years (YYYY). */
  points: SeriesPoint[];
}

export interface OfficialHistoryFile {
  iso3: string;
  /** When the last download finished (ISO). */
  pulledAt: string;
  /** Series id -> observations. */
  series: Record<string, OfficialRun>;
  /** Figure ids the last download asked for, so a figure added later triggers one new download. */
  asked?: string[];
  /** Series id -> why it did not come back this time (a later download tries again). */
  failed?: Record<string, string>;
  /** Series id -> values the source changed between downloads, oldest first (see historyRevisions). */
  revisions?: Record<string, HistoryRevision[]>;
}

/**
 * A value the source changed between two downloads: the year, what it was and what it is now.
 * IMF years from the current one on are projections, revised at every WEO; they are marked so a
 * screen can tell a revised outturn from a revised forecast. A year the source dropped has no `to`.
 */
export interface HistoryRevision {
  date: string;
  from: number;
  to?: number;
  /** When the new value was first downloaded, and when the old one was. */
  seenAt: string;
  prevPulledAt: string;
  projection?: boolean;
}

/** Revisions kept per series (each WEO revises several years; this is decades of them). */
export const KEEP_REVISIONS = 300;

/** Changes this small are rounding, not revisions. */
const REVISION_TOL = 0.0005;

/**
 * Downloads saved before dollar figures kept six decimals hold them to two or three. The first new
 * download is the same number written more precisely, not a revision.
 */
function wasRounded(fig: OfficialFigure, saved: number, now: number): boolean {
  if (fig.transform !== usdBn) return false;
  return saved === Number(now.toFixed(2)) || saved === Number(now.toFixed(3)) || saved === Number(now.toFixed(4));
}

/**
 * What changed between the saved download and the new one, per series: years in both whose value
 * moved, and years the source no longer publishes. New years are not revisions.
 */
export function historyRevisions(prev: OfficialHistoryFile | null | undefined, next: Pick<OfficialHistoryFile, 'series' | 'pulledAt'>): Record<string, HistoryRevision[]> {
  const out: Record<string, HistoryRevision[]> = {};
  if (!prev?.series) return out;
  const thisYear = new Date(next.pulledAt).getUTCFullYear();
  for (const fig of OFFICIAL_FIGURES) {
    const before = prev.series[fig.id]?.points;
    const after = next.series[fig.id]?.points;
    if (!before?.length || !after?.length || before === after) continue;
    const now = new Map(after.map((p) => [p.date, p.value]));
    const list: HistoryRevision[] = [];
    for (const p of before) {
      const projection = (fig.source === 'imf' || fig.projectionNote) && Number(p.date) >= thisYear ? { projection: true } : {};
      const v = now.get(p.date);
      if (v === undefined) list.push({ date: p.date, from: p.value, seenAt: next.pulledAt, prevPulledAt: prev.pulledAt, ...projection });
      else if (Math.abs(v - p.value) > REVISION_TOL * Math.max(1, Math.abs(p.value)) && !wasRounded(fig, p.value, v)) list.push({ date: p.date, from: p.value, to: v, seenAt: next.pulledAt, prevPulledAt: prev.pulledAt, ...projection });
    }
    if (list.length) out[fig.id] = list;
  }
  return out;
}

/** The saved revisions with the new ones added, newest KEEP_REVISIONS per series. */
export function mergeRevisions(prev: OfficialHistoryFile['revisions'], added: Record<string, HistoryRevision[]>): Record<string, HistoryRevision[]> | undefined {
  const out: Record<string, HistoryRevision[]> = {};
  for (const id of new Set([...Object.keys(prev || {}), ...Object.keys(added)])) {
    const list = [...(prev?.[id] || []), ...(added[id] || [])].slice(-KEEP_REVISIONS);
    if (list.length) out[id] = list;
  }
  return Object.keys(out).length ? out : undefined;
}

const fmtRev = (v: number) => String(Number(v.toFixed(3)));

/** "Revised from 87.1 on 2026-11-06" for each year whose current value the source changed (latest change). */
export function revisionNotes(revs: HistoryRevision[] | undefined): Map<string, string> {
  const m = new Map<string, string>();
  for (const r of revs || []) if (r.to !== undefined) m.set(r.date, `Revised from ${fmtRev(r.from)} on ${r.seenAt.slice(0, 10)}`);
  return m;
}

const finite = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

/** Years from the World Bank v2 JSON answer ([meta, rows]). Null when the answer is not that shape. */
export function parseWorldBankYears(body: unknown): Array<{ year: string; value: number }> | null {
  if (!Array.isArray(body)) return null;
  const rows = Array.isArray(body[1]) ? body[1] : body.length === 1 ? [] : null;
  if (!rows) return null;
  const out: Array<{ year: string; value: number }> = [];
  for (const r of rows as Array<{ date?: unknown; value?: unknown }>) {
    const year = String(r?.date ?? '');
    if (/^\d{4}$/.test(year) && finite(r?.value)) out.push({ year, value: r.value as number });
  }
  return out.sort((a, b) => (a.year < b.year ? -1 : 1));
}

/** Years from the IMF DataMapper answer ({values: {CODE: {ISO3: {year: value}}}}). */
export function parseImfYears(body: unknown, code: string, iso3: string): Array<{ year: string; value: number }> | null {
  const values = (body as { values?: Record<string, Record<string, Record<string, unknown>>> })?.values;
  if (!values || typeof values !== 'object') return null;
  const run = values[code]?.[iso3];
  if (!run) return [];
  return Object.entries(run)
    .filter(([y, v]) => /^\d{4}$/.test(y) && finite(v))
    .map(([year, value]) => ({ year, value: value as number }))
    .sort((a, b) => (a.year < b.year ? -1 : 1));
}

/** The points saved for one figure: published values after the figure's transform. */
export function officialPoints(fig: OfficialFigure, years: Array<{ year: string; value: number }>): SeriesPoint[] {
  return years.map(({ year, value }) => ({ date: year, value: fig.transform ? fig.transform(value) : Number(value.toFixed(3)) }));
}

/**
 * The IMF projects ahead: years from the current one on are projections in the WEO. Each such point
 * carries the note "IMF projection" so a chart or download never passes it off as an outturn.
 */
export function markImfProjections(points: SeriesPoint[], now = new Date(), note = 'IMF projection'): SeriesPoint[] {
  const thisYear = now.getUTCFullYear();
  return points.map((p) => (Number(p.date) >= thisYear ? { ...p, note } : p));
}

/** The World Bank address for one figure's full run: WDI by default, another database with `wbSource`. */
export function worldBankHistoryQuery(fig: OfficialFigure, now = new Date()): string {
  const last = fig.toYear ?? now.getUTCFullYear() + 1;
  return `format=json&per_page=200&date=1960:${last}${fig.wbSource ? `&source=${fig.wbSource}` : ''}`;
}

const SOURCE_NAME: Record<OfficialSource, string> = { wb: 'World Bank Open Data', imf: 'IMF World Economic Outlook' };

/** A saved run as a Series (annual), or Missing with the reason. */
export function officialSeries(file: OfficialHistoryFile | null | undefined, fig: OfficialFigure, now = new Date()): Series | SeriesMissing {
  if (!file) return { id: fig.id, label: fig.label, reason: 'Full history not downloaded yet' };
  const run = file.series?.[fig.id];
  if (!run?.points?.length) {
    const why = file.failed?.[fig.id];
    return { id: fig.id, label: fig.label, reason: why || `${fig.sourceName || SOURCE_NAME[fig.source]} publishes no figures for this country` };
  }
  const notes = revisionNotes(file.revisions?.[fig.id]);
  const marked = fig.source === 'imf' ? markImfProjections(run.points, now) : fig.projectionNote ? markImfProjections(run.points, now, fig.projectionNote) : run.points;
  const points = notes.size ? marked.map((p) => (notes.has(p.date) ? { ...p, revised: notes.get(p.date) } : p)) : marked;
  const projected = points.some((p) => p.note === 'IMF projection');
  const projectedOther = !!fig.projectionNote && points.some((p) => p.note === fig.projectionNote);
  return {
    id: fig.id,
    label: fig.label,
    unit: fig.unit,
    freq: 'annual',
    source: `${fig.sourceName || SOURCE_NAME[fig.source]} (${fig.code})`,
    pulledAt: file.pulledAt,
    points,
    about: [fig.about, projected ? 'Years from this one on are IMF projections, marked as such.' : '', projectedOther ? `Years from this one on are marked "${fig.projectionNote}".` : '', notes.size ? `${notes.size} year${notes.size === 1 ? '' : 's'} revised by the source since the app first downloaded ${notes.size === 1 ? 'it' : 'them'}.` : ''].filter(Boolean).join(' ') || undefined,
  };
}

/** Rough size on disk of a history file, for the offline-data estimate. */
export function historyPointCount(file: OfficialHistoryFile | null | undefined): number {
  return Object.values(file?.series || {}).reduce((n, r) => n + (r.points?.length || 0), 0);
}
