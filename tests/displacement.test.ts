import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseUnhcr, unhcrUrl, displacementProfile, displacementSentence, UNHCR_TERMS_URL } from '../src/utils/displacement.ts';
import { checkConnections } from '../src/utils/connectionCheck.ts';
import { PANELS } from '../src/i18n/messages/panels.ts';

// Shapes as UNHCR sent them on 1 December 2026 (numbers, numeric strings, "0" and "-").
const asylumReply = {
  page: 1,
  items: [
    { year: 2019, coa_iso: 'SDN', refugees: 1055489, asylum_seekers: 16000, returned_refugees: '0', idps: 1864195, stateless: '-' },
    { year: 2023, coa_iso: 'SDN', refugees: 922474, asylum_seekers: 39510, returned_refugees: 397061, idps: 9052822, stateless: '0' },
    { year: 2024, coa_iso: 'SDN', refugees: 793395, asylum_seekers: 44593, returned_refugees: 306567, idps: 11559970, stateless: '0' },
  ],
};
const originReply = { items: [{ year: 2024, coo_iso: 'SDN', refugees: '2100000', asylum_seekers: 150000, idps: '0' }] };

test('the address asks by ISO code for the last 15 years, asylum and origin sides', () => {
  assert.equal(unhcrUrl('KEN', 'asylum', 2026), 'https://api.unhcr.org/population/v1/population/?limit=100&yearFrom=2011&yearTo=2026&cf_type=ISO&coa=KEN');
  assert.match(unhcrUrl('KEN', 'origin', 2026), /&coo=KEN$/);
});

test('"-" is not reported, "0" is zero, numeric strings are numbers; other shapes are refused', () => {
  const rows = parseUnhcr(asylumReply)!;
  assert.equal(rows[0].stateless, undefined);
  assert.equal(rows[1].stateless, 0);
  assert.equal(parseUnhcr(originReply)![0].refugees, 2100000);
  assert.equal(parseUnhcr({ error: 'x' }), null);
});

test('hosted, displaced inside and abroad, per 1,000 residents, five years earlier', () => {
  const d = displacementProfile({ pulledAt: '2026-12-01T00:00:00Z', asylum: parseUnhcr(asylumReply)!, origin: parseUnhcr(originReply)! }, { 2024: 50.448 });
  assert.deepEqual(d.hosted, { year: 2024, value: 837988, per1000: 16.6, earlier: { year: 2019, value: 1071489 } });
  assert.equal(d.idps?.value, 11559970);
  assert.equal(d.idps?.per1000, 229.1);
  assert.deepEqual(d.abroad, { year: 2024, value: 2250000, per1000: 44.6 });
  assert.deepEqual(d.returned, { year: 2024, value: 306567 });
  assert.equal(d.latestYear, 2024);
  assert.equal(d.termsUrl, UNHCR_TERMS_URL);
  assert.equal(
    displacementSentence(d, 'Sudan'),
    'In Sudan, the country hosted 837,988 refugees and asylum seekers at the end of 2024 (16.6 per 1,000 residents); 11,559,970 people were displaced inside the country (2024); 2,250,000 of its people were refugees or asylum seekers abroad (2024). Source: UNHCR (CC BY 4.0).',
  );
});

test('Missing with the reason, never a number', () => {
  assert.match(displacementProfile(null).missing!, /not downloaded yet/);
  const empty = displacementProfile({ pulledAt: 'x', asylum: [], origin: [] });
  assert.match(empty.missing!, /reports no refugees/);
  assert.equal(empty.hosted, undefined);
  assert.match(displacementSentence(empty, 'X'), /Missing/);
});

test('Data health rows: World Bank population, health and education, UNHCR', async () => {
  const fetchFn = (async (url: string) => {
    const body = url.includes('unhcr')
      ? asylumReply
      : url.includes('SP.POP.1564')
        ? [{}, [{ date: '2050', value: 67.2 }]]
        : [{}, [{ date: '2023', value: 14.1 }]];
    return new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json' } });
  }) as typeof fetch;
  const rep = await checkConnections({ env: {}, only: ['wb_population', 'wb_health_education', 'unhcr'], fetchFn } as never);
  const row = (id: string) => rep.results.find((r) => r.id === id)!;
  assert.equal(row('wb_population').state, 'connected');
  assert.match(row('wb_population').sample!, /67\.2% in 2050/);
  assert.match(row('wb_health_education').sample!, /14\.1 per 1,000/);
  assert.match(row('unhcr').sample!, /hosted 793,395 refugees at the end of 2024/);
});

test('wiring: route, feed file, panel on the country page with the UNHCR terms link, panel text', () => {
  const routes = readFileSync('src/server/routes/analysis.ts', 'utf8');
  assert.match(routes, /app\.get\('\/api\/displacement\/:iso3'/);
  assert.match(readFileSync('src/server/feeds/unhcr.ts', 'utf8'), /'live', 'unhcr\.json'/);
  assert.match(readFileSync('src/components/CountryPage.tsx', 'utf8'), /<DisplacementPanel key=\{`dp-\$\{run\.iso3\}`\}/);
  const panel = readFileSync('src/components/DisplacementPanel.tsx', 'utf8');
  assert.match(panel, /href=\{reply\.termsUrl\}/);
  const keys = new Set([...panel.matchAll(/'(dp_[a-zA-Z0-9]+)'/g)].map((m) => m[1]));
  assert.ok(keys.size >= 15, String(keys.size));
  for (const k of keys) assert.ok(k in PANELS.en, k);
});
