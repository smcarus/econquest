import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { populationOutlook, popSentence, POP_IDS } from '../src/utils/populationOutlook.ts';
import { OFFICIAL_FIGURES, officialSeries, worldBankHistoryQuery, type OfficialHistoryFile } from '../src/utils/officialHistory.ts';
import { PANELS } from '../src/i18n/messages/panels.ts';

const run = (from: number, to: number, f: (y: number) => number) => Array.from({ length: to - from + 1 }, (_, i) => ({ year: from + i, value: f(from + i) }));

const series = {
  pop_un: run(2000, 2050, (y) => 30 + (y - 2000) * 0.8),
  // rises to 2040, falls after
  pop_working_share: run(2000, 2050, (y) => 55 + 10 - Math.abs(2040 - y) * 0.25),
  pop_young_share: run(2000, 2050, (y) => 45 - (y - 2000) * 0.3),
  pop_old_share: run(2000, 2050, (y) => 3 + (y - 2000) * 0.25),
  fertility: run(2000, 2050, (y) => 5 - (y - 2000) * 0.06),
  urban_share: run(2000, 2050, (y) => 20 + (y - 2000) * 0.5),
  net_migration: run(2000, 2050, (y) => (y < 2024 ? -10 - (y - 2019) : -5)),
};

test('latest year before this one, UN projections for 2030 and 2050, peak and crossing years', () => {
  const o = populationOutlook(series, 2026);
  assert.deepEqual(o.population, { now: { year: 2025, value: 50 }, y2030: { year: 2030, value: 54 }, y2050: { year: 2050, value: 70 }, change2050Pct: 40 });
  assert.equal(o.working?.trend, 'rising');
  assert.deepEqual(o.working?.peak, { year: 2040, value: 65 });
  assert.equal(o.old?.agedYear, 2044); // 3 + 44 * 0.25 = 14
  assert.equal(o.fertility?.now.value, 3.5);
  assert.equal(o.fertility?.belowReplacementYear, 2049); // 5 - 49 * 0.06 = 2.06
  assert.equal(o.urban?.y2050?.value, 45);
  assert.deepEqual(o.netMigration, { year: 2025, value: -5, avg5: -9.8 });
  assert.match(popSentence(o, 'Testland'), /^Testland had about 50 million people in 2025; the UN projects 70 million in 2050 \(\+40%\)\. People of working age are 61\.3% of the population, projected to peak at 65% in 2040\./);
});

test('past the working-age peak, already aged, fertility already below replacement', () => {
  const o = populationOutlook(series, 2046);
  assert.equal(o.working?.trend, 'falling');
  assert.equal(o.old?.agedAlready, true);
  assert.equal(o.old?.agedYear, undefined);
  assert.equal(populationOutlook({ pop_working_share: run(2000, 2050, (y) => y) }, 2026).working?.trend, 'peaks-2050');
  assert.equal(populationOutlook({ fertility: run(2000, 2050, () => 1.6) }, 2026).fertility?.belowAlready, true);
});

test('Missing with the reason, never a number', () => {
  const none = populationOutlook({}, 2026, false);
  assert.equal(none.population, undefined);
  assert.match(none.populationMissing!, /No saved World Bank history/);
  assert.match(populationOutlook({}, 2026, true).populationMissing!, /population projections do not cover/);
  assert.match(popSentence(none, 'X'), /Missing/);
  // only future years: no "latest" figure, so nothing shown
  assert.equal(populationOutlook({ pop_un: run(2030, 2050, () => 1) }, 2026).population, undefined);
});

test('figures ask database 40 to 2050 and years ahead are marked UN projection', () => {
  const codes: Record<string, string> = { pop_un: 'SP.POP.TOTL', pop_young_share: 'SP.POP.0014.TO.ZS', pop_working_share: 'SP.POP.1564.TO.ZS', pop_old_share: 'SP.POP.65UP.TO.ZS', fertility: 'SP.DYN.TFRT.IN', urban_share: 'SP.URB.TOTL.IN.ZS', net_migration: 'SM.POP.NETM' };
  for (const id of POP_IDS) {
    const fig = OFFICIAL_FIGURES.find((f) => f.id === id);
    assert.ok(fig && fig.source === 'wb' && fig.code === codes[id] && fig.wbSource === 40 && fig.toYear === 2050, id);
    assert.equal(worldBankHistoryQuery(fig), 'format=json&per_page=200&date=1960:2050&source=40');
  }
  const wdi = OFFICIAL_FIGURES.find((f) => f.id === 'population')!;
  assert.equal(worldBankHistoryQuery(wdi, new Date('2026-12-01')), 'format=json&per_page=200&date=1960:2027');
  const fig = OFFICIAL_FIGURES.find((f) => f.id === 'pop_working_share')!;
  const file: OfficialHistoryFile = { iso3: 'KEN', pulledAt: '2026-12-01T00:00:00Z', series: { pop_working_share: { points: [{ date: '2025', value: 60.7 }, { date: '2026', value: 61.2 }, { date: '2050', value: 66.1 }] } } };
  const s = officialSeries(file, fig, new Date('2026-12-01'));
  assert.ok('points' in s);
  assert.deepEqual(s.points.map((p) => p.note), [undefined, 'UN projection', 'UN projection']);
  assert.match(s.about!, /marked "UN projection"/);
});

test('wiring: route, panel on the country page, panel text in English', () => {
  assert.match(readFileSync('src/server/routes/analysis.ts', 'utf8'), /app\.get\('\/api\/population-outlook\/:iso3'/);
  assert.match(readFileSync('src/components/CountryPage.tsx', 'utf8'), /<PopulationOutlookPanel key=\{`po-\$\{run\.iso3\}`\}/);
  const panel = readFileSync('src/components/PopulationOutlookPanel.tsx', 'utf8');
  const keys = new Set([...panel.matchAll(/'(po_[a-zA-Z0-9]+)'/g)].map((m) => m[1]));
  assert.ok(keys.size >= 25, String(keys.size));
  for (const k of keys) assert.ok(k in PANELS.en, k);
});
