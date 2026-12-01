import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { healthEducation, heSentence, HE_IDS, HE_ITEMS } from '../src/utils/healthEducation.ts';
import { OFFICIAL_FIGURES } from '../src/utils/officialHistory.ts';
import { PANELS } from '../src/i18n/messages/panels.ts';

const pts = (o: Record<number, number>) => Object.entries(o).map(([y, value]) => ({ year: Number(y), value }));

test('latest year against the year closest to ten years earlier, better or worse for people', () => {
  const h = healthEducation(
    {
      life_expectancy: pts({ 2013: 60.04, 2014: 60.5, 2023: 63.24, 2026: 64 }),
      child_mortality: pts({ 2013: 52, 2023: 40.6 }),
      out_of_pocket: pts({ 2012: 25, 2022: 30 }),
      health_spending_gdp: pts({ 2012: 4, 2022: 4.5 }),
      learning_poverty: pts({ 2019: 52.4 }),
      electricity_access: pts({ 2014: 36, 2023: 76.5 }),
    },
    2026,
  );
  const by = (id: string) => h.figures.find((f) => f.id === id)!;
  assert.deepEqual(by('life_expectancy'), { id: 'life_expectancy', group: 'health', latest: { year: 2023, value: 63.2 }, earlier: { year: 2013, value: 60 }, change: 3.2, direction: 'better' });
  assert.equal(by('child_mortality').direction, 'better');
  assert.equal(by('out_of_pocket').direction, 'worse');
  assert.equal(by('health_spending_gdp').direction, undefined); // spending is shown, not judged
  assert.equal(by('health_spending_gdp').change, 0.5);
  assert.equal(by('learning_poverty').earlier, undefined);
  assert.equal(by('electricity_access').earlier?.year, 2014); // 9 years back, closest to ten
  assert.ok(h.missing.includes('stunting'));
  assert.equal(h.figures.length + h.missing.length, HE_ITEMS.length);
  assert.equal(
    heSentence(h, 'Testland'),
    'In Testland: life expectancy 63.2 years (2023); 40.6 of every 1,000 children die before age 5 (2023; 52 in 2013); 52.4% of 10-year-olds cannot read a simple text (2019); 76.5% have electricity (2023).',
  );
});

test('figures older than 15 years are Missing; nothing at all says why', () => {
  const h = healthEducation({ adult_literacy: pts({ 2008: 70 }) }, 2026);
  assert.ok(h.missing.includes('adult_literacy'));
  assert.equal(h.figures.length, 0);
  assert.match(h.allMissing!, /publishes none/);
  assert.match(healthEducation({}, 2026, false).allMissing!, /No saved World Bank history/);
  assert.match(heSentence(h, 'X'), /Missing/);
});

test('saved series and wiring: World Bank codes, the route, the panel and its text', () => {
  const codes: Record<string, string> = {
    life_expectancy: 'SP.DYN.LE00.IN', child_mortality: 'SH.DYN.MORT', maternal_mortality: 'SH.STA.MMRT', stunting: 'SH.STA.STNT.ZS', measles_vaccination: 'SH.IMM.MEAS', uhc_coverage: 'SH.UHC.SRVS.CV.XD', health_spending_gdp: 'SH.XPD.CHEX.GD.ZS', out_of_pocket: 'SH.XPD.OOPC.CH.ZS',
    primary_completion: 'SE.PRM.CMPT.ZS', lower_secondary_completion: 'SE.SEC.CMPT.LO.ZS', out_of_school_primary: 'SE.PRM.UNER.ZS', learning_poverty: 'SE.LPV.PRIM', adult_literacy: 'SE.ADT.LITR.ZS', education_spending_gdp: 'SE.XPD.TOTL.GD.ZS',
    electricity_access: 'EG.ELC.ACCS.ZS', basic_water: 'SH.H2O.BASW.ZS', basic_sanitation: 'SH.STA.BASS.ZS',
  };
  for (const id of HE_IDS) assert.ok(OFFICIAL_FIGURES.some((f) => f.id === id && f.code === codes[id] && f.source === 'wb'), id);
  assert.match(readFileSync('src/server/routes/analysis.ts', 'utf8'), /app\.get\('\/api\/health-education\/:iso3'/);
  assert.match(readFileSync('src/components/CountryPage.tsx', 'utf8'), /<HealthEducationPanel key=\{`he-\$\{run\.iso3\}`\}/);
  const panel = readFileSync('src/components/HealthEducationPanel.tsx', 'utf8');
  const keys = new Set([...panel.matchAll(/'(he_[a-zA-Z0-9]+)'/g)].map((m) => m[1]));
  for (const k of keys) assert.ok(k in PANELS.en, k);
  // dynamic labels: every item has a label, every non-% item a unit
  const pctUnit = /PCT_UNIT = new Set\(\[([^\]]+)\]/.exec(panel)![1];
  for (const it of HE_ITEMS) {
    assert.ok(`he_${it.id}` in PANELS.en, it.id);
    if (!pctUnit.includes(`'${it.id}'`)) assert.ok(`he_u_${it.id}` in PANELS.en, `unit ${it.id}`);
  }
  for (const g of ['health', 'education', 'services']) assert.ok(`he_${g}` in PANELS.en, g);
});
