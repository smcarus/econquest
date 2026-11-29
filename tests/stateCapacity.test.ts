import { test } from 'node:test';
import assert from 'node:assert/strict';
import { capacityRows, incomeGroupFromWb, iloInformalUrl, parseIloInformal } from '../src/utils/stateCapacity';
import { COUNTRY_TOOL_GROUPS } from '../src/utils/countryTools';
import { READY_TOOLS } from '../src/data/toolsCatalog';
import { figureCitation } from '../src/utils/figureCitations';
import type { OpenDataSnapshot } from '../src/types/council';

const CSV = [
  'ref_area,source,indicator,sex,classif1,time,obs_value',
  'KEN,X,SDG_0831_SEX_ECO_RT_A,SEX_T,ECO_AGGREGATE_TOTAL,2019,83.1',
  'KEN,X,SDG_0831_SEX_ECO_RT_A,SEX_T,ECO_AGGREGATE_TOTAL,2022,"84.56"',
  'KEN,X,SDG_0831_SEX_ECO_RT_A,SEX_T,ECO_AGGREGATE_AGR,2023,97.0',
  'KEN,X,SDG_0831_SEX_ECO_RT_A,SEX_F,ECO_AGGREGATE_TOTAL,2023,90.0',
  'UGA,X,SDG_0831_SEX_ECO_RT_A,SEX_T,ECO_AGGREGATE_TOTAL,2023,91.0',
].join('\n');

test('ILOSTAT informal: latest total, both sexes, own country only', () => {
  assert.deepEqual(parseIloInformal(CSV, 'KEN'), { value: 84.6, year: '2022' });
  assert.equal(parseIloInformal(CSV, 'GHA'), undefined);
  assert.equal(parseIloInformal('nonsense', 'KEN'), undefined);
  assert.match(iloInformalUrl('KEN', 2014), /id=SDG_0831_SEX_ECO_RT_A&ref_area=KEN&sex=SEX_T&timefrom=2014/);
});

test('income group from the World Bank country reply', () => {
  assert.equal(incomeGroupFromWb([{}, [{ incomeLevel: { id: 'LMC' } }]]), 'LMC');
  assert.equal(incomeGroupFromWb([{}, [{ incomeLevel: { id: 'INX' } }]]), undefined);
  assert.equal(incomeGroupFromWb({ message: 'x' }), undefined);
});

test('rows: live figures with sources, gap to the income group, Missing with reasons, never a made-up figure', () => {
  const snap = {
    worldBankIndicators: { taxRevenuePctGdp: 14.2, taxRevenuePeerPctGdp: 12.0, incomeGroup: 'LMC', budgetExecutionPct: 87.5, informalEmploymentPct: 84.6, taxTradePctRevenue: 9 },
    liveFields: {
      'wb.taxRevenuePctGdp': 'World Bank, 2022',
      'wb.taxRevenuePeerPctGdp': 'World Bank, Lower middle income aggregate, 2022',
      'wb.budgetExecutionPct': 'World Bank (PEFA PI-1), 2021',
      'wb.informalEmploymentPct': 'ILOSTAT (SDG 8.3.1), 2022',
      'wb.taxTradePctRevenue': 'AI estimate',
    },
  } as unknown as OpenDataSnapshot;
  const rows = Object.fromEntries(capacityRows(snap).map((r) => [r.id, r]));
  assert.equal(rows.tax_gdp.value, '14.2% of GDP (2022)');
  assert.equal(rows.tax_peer.label, 'Same figure, Lower middle income countries');
  assert.match(rows.tax_peer.note, /^2\.2 points above/);
  assert.equal(rows.budget_exec.value, '87.5% (2021)');
  assert.equal(rows.informal.source, 'ILOSTAT (SDG 8.3.1), 2022');
  // An AI-tagged figure is never shown.
  assert.equal(rows.tax_trade.value, null);
  assert.match(rows.tax_trade.note, /^Missing/);
  assert.equal(rows.gov_levels.value, null);
  assert.match(rows.gov_levels.note, /imf_gov_levels/);
  assert.match(rows.tax_admin.note, /ISORA/);
  assert.equal(rows.tax_income.value, null);
});

test('rows: empty snapshot gives all Missing', () => {
  const rows = capacityRows({ worldBankIndicators: {}, liveFields: {} } as unknown as OpenDataSnapshot);
  assert.equal(rows.length, 9);
  assert.ok(rows.every((r) => r.value === null && /^Missing/.test(r.note)));
});

test('the tool is in the Debt and budget menu and the Tools catalogue, and its figures cite a series', () => {
  assert.ok(COUNTRY_TOOL_GROUPS.find((g) => g.id === 'debt')!.tools.some((t) => t.id === 'tool-capacity'));
  assert.ok(READY_TOOLS.some((t) => t.target?.anchor === 'tool-capacity'));
  assert.equal(figureCitation({ field: 'wb.budgetExecutionPct', label: 'Budget execution', source: 'World Bank (PEFA PI-1), 2021' }).code, 'GF.XPD.BUDG.ZS');
});

test('with Markets and trading off, a country opens on four History charts that exist', async () => {
  const { KEY_CHARTS } = await import('../src/utils/countryTools');
  const { ARCHIVE_FIGURES } = await import('../src/utils/seriesHistory');
  const { RESEARCH } = await import('../src/i18n/messages/research');
  assert.equal(KEY_CHARTS.length, 4);
  for (const c of KEY_CHARTS) {
    assert.ok(ARCHIVE_FIGURES.some((f) => f.id === c.series), c.series);
    assert.ok(c.label in RESEARCH.en, c.label);
  }
});
