import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clientSafeStatus, licenceForSource, licenceLabelForSource, licenceRowsForSource } from '../src/utils/licenceLookup.ts';
import { DATA_LICENCES } from '../src/data/dataLicences.ts';
import { figureRows, FIGURES_HEADER } from '../src/utils/csvExport.ts';

const ids = (s: string) => licenceRowsForSource(s).map((r) => r.id);

test('source text maps to the register rows it names', () => {
  assert.deepEqual(ids('IMF WEO, 2025'), ['imf']);
  assert.deepEqual(ids('official, IMF Balance of Payments, 2026 Q2'), ['imf']);
  assert.deepEqual(ids('BIS, 2026-10-27 (Central Bank of Brazil)'), ['bis']);
  assert.deepEqual(ids('official, OECD via FRED, Sep 2026 avg'), ['fred']);
  assert.deepEqual(ids('OECD CLI via DBnomics, Aug 2026'), ['oecd']);
  assert.deepEqual(ids('J.P. Morgan EMBI Global via BCRP, Sep 2026'), ['bcrp']);
  assert.deepEqual(ids('official, ECB reference rates'), ['ecb']);
  assert.deepEqual(ids('Banco Central de Reserva del Perú, interbank rate (sell), PD04638PD'), ['bcrp']);
  assert.deepEqual(ids('US Treasury TIC, Aug 2026'), ['tic']);
  assert.deepEqual(ids('your holdings'), ['own']);
  assert.deepEqual(ids('Your connector: Desk CSV'), ['own']);
  assert.deepEqual(ids('official, UN Comtrade 2024 by HS chapter'), ['comtrade']);
});

test('a figure built from several sources takes the strictest class', () => {
  const lic = licenceForSource('model: IMF reserves over World Bank imports');
  assert.ok(lic);
  assert.equal(lic.status, 'permission');
  assert.deepEqual(lic.rows.map((r) => r.id), ['worldbank', 'imf']);
  assert.equal(licenceForSource('World Bank, 2024')?.status, 'open');
  assert.equal(licenceForSource('CFTC, week to 2026-10-28')?.status, 'open');
});

test('a source the register does not name is reported as such, never guessed', () => {
  assert.equal(licenceForSource('model, from figures above'), null);
  assert.equal(licenceForSource(''), null);
  assert.equal(licenceLabelForSource('estimate'), 'Not in the licence register');
});

test('only open and conditional sources count as client-safe', () => {
  assert.equal(clientSafeStatus('open'), true);
  assert.equal(clientSafeStatus('conditions'), true);
  assert.equal(clientSafeStatus('permission'), false);
  assert.equal(clientSafeStatus('not_verified'), false);
});

test('every register row except the paid-data catch-all is reachable from some source text', () => {
  const samples: Record<string, string> = {
    worldbank: 'World Bank, 2024', pinksheet: 'pink_sheet', wb_projects: 'World Bank Projects & Operations (search.worldbank.org API)', wb_mfmod: 'World Bank MFMod model, run on this computer with ModelFlow', philly_spf: 'Philadelphia Fed Survey of Professional Forecasters (median)', dose: 'DOSE global dataset of reported subnational economic output', gdl: 'Global Data Lab subnational HDI (your file)', unhcr: 'UNHCR Refugee Population Statistics Database', imf: 'IMF WEO', comtrade: 'UN Comtrade', wits: 'WITS',
    bis: 'BIS', ecb: 'ECB', erapi: 'ExchangeRate-API', nyfed: 'NY Fed', nasa_power: 'NASA POWER (Prediction Of Worldwide Energy Resources), monthly, at the capital', wb_cckp: 'World Bank Climate Change Knowledge Portal, CRU TS country average, monthly, CRU TS 4.10', fred: 'FRED', fed_h10: 'Federal Reserve Board H.10 exchange rates (monthly average, via FRED), EXBZUS', oecd: 'OECD via DBnomics',
    eurostat: 'Eurostat HICP', ons: 'ONS retail sales volume, Great Britain (J5EK)', cftc: 'CFTC', tic: 'TIC', us_fiscal_data: 'US Treasury Fiscal Data (Treasury Securities Auctions Data)', ust_curve: 'U.S. Department of the Treasury, Daily Treasury Par Yield Curve Rates', bls: 'U.S. Bureau of Labor Statistics, CPI-U', eia: 'EIA', gdelt: 'GDELT', ucdp: 'UCDP/PRIO Armed Conflict Dataset 26.1', polymarket: 'Polymarket',
    kalshi: 'Kalshi', bcrp: 'BCRP', trm_colombia: 'TRM (Superintendencia Financiera de Colombia), datos.gov.co', bcra: 'Banco Central de la República Argentina, official quote', imf_portwatch: 'IMF PortWatch (portwatch.imf.org), Suez Canal', boc_boe: 'BoC-BoE Sovereign Default Database, 2026 edition', bcb: 'BCB SGS 13522', tesouro: 'Tesouro Direto', evds: 'EVDS', banxico: 'Banxico INPC', acled: 'ACLED conflict events', own: 'your own CDS data', own_tradingeconomics: 'Your subscription: Trading Economics, series GHGDPYY', own_eodhd: 'Your subscription: EODHD, series GSPC.INDX', ofac: 'OFAC SDN', gpr: 'Caldara and Iacoviello Geopolitical Risk index', chinn_ito: 'Chinn-Ito financial openness index (KAOPEN), Chinn and Ito (2006), kaopen_2023.xls', unsc: 'UN Security Council Consolidated List',
    aiddata: 'AidData, Global Chinese Development Finance Dataset', dpi: 'Database of Political Institutions 2020 (DPI2020), Inter-American Development Bank', imf_fiscal_rules: '"Fiscal Rules Dataset: 1985-2024", International Monetary Fund, Washington, DC (2025)', irr: 'Ilzetzki, Reinhart and Rogoff exchange rate arrangement classification', imf_investor_base: 'IMF, Sovereign Debt Investor Base for Emerging Markets and Developing Economies (Arslanalp and Tsuda)', imf_lic_dsa: 'IMF, List of IMF/WBG LIC DSAs', dssi_cf: 'Paris Club, Common Framework', owid_energy: 'Our World in Data energy file, from the Energy Institute Statistical Review of World Energy', pwt: 'Penn World Table (PWT 11.0), Groningen Growth and Development Centre, CC BY 4.0', ilostat: 'ILOSTAT (International Labour Organization), average monthly earnings',
    emdat: 'EM-DAT, CRED / UCLouvain, Brussels, Belgium, www.emdat.be (from your file)', fao_cpi: 'FAOSTAT Consumer Price Indices (FAO, from your file)', ibtracs: 'IBTrACS v04r01, NOAA National Centers for Environmental Information (doi:10.25921/82ty-9e16)',
  };
  for (const row of DATA_LICENCES) {
    assert.ok(samples[row.id], `no sample for register row ${row.id}`);
    assert.ok(ids(samples[row.id]).includes(row.id), `${row.id} not matched by "${samples[row.id]}"`);
  }
});

test('figure downloads carry a licence column; missing figures leave it empty', () => {
  const rows = figureRows({ iso3: 'BRA', countryName: 'Brazil', liveFields: {}, fetchedAt: '2026-11-06T00:00:00Z' } as never);
  const col = FIGURES_HEADER.indexOf('licence');
  assert.equal(col, FIGURES_HEADER.length - 1);
  for (const r of rows) {
    assert.equal(r.length, FIGURES_HEADER.length);
    assert.equal(r[col], '');
  }
});
