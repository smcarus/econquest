import test from 'node:test';
import assert from 'node:assert/strict';
import { COUNTRY_TOOL_IDS, TOOLS_FOR_GROUP, toolsForGroup } from '../src/utils/countryTools.ts';
import { economistBrief } from '../src/utils/countryNotes.ts';
import { buildBaselineOpenData } from '../src/data/presetsAndBaselines.ts';

test('every "Tools for this" link opens a real Charts and tools tool', () => {
  for (const [title, ids] of Object.entries(TOOLS_FOR_GROUP)) for (const id of ids) assert.ok(COUNTRY_TOOL_IDS.includes(id), `${title}: ${id}`);
});

test('the links are keyed by the Summary group titles', () => {
  const openData = buildBaselineOpenData('GHA');
  openData.dataStatus = { verifiedLiveSources: [], checkedAt: '2026-12-01T00:00:00Z' } as never;
  const titles = economistBrief({ iso3: 'GHA', countryName: 'Ghana', openData } as never).groups.map((g) => g.title);
  for (const title of Object.keys(TOOLS_FOR_GROUP)) assert.ok(titles.includes(title), `no Summary group called ${title}`);
});

test('Fiscal and debt leads with the debt chart', () => {
  assert.deepEqual(toolsForGroup('Fiscal and debt', { iso3: 'GHA' }).map((t) => t.id), ['tool-debt-sustainability', 'tool-gross-financing-need', 'tool-capacity']);
  assert.deepEqual(toolsForGroup('Sector balances and private debt', { iso3: 'GHA' }), []);
});
