import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applyFeatureChange, featureState, parseFeatureFile } from '../src/utils/featureSwitches';

test('feature switches: a choice in the app wins over .env; without one, .env decides', () => {
  assert.deepEqual(featureState({}, 'quests', false), { on: false, source: 'env', envOn: false });
  assert.deepEqual(featureState({}, 'quests', true), { on: true, source: 'env', envOn: true });
  assert.deepEqual(featureState({ quests: 'on' }, 'quests', false), { on: true, source: 'app', envOn: false });
  assert.deepEqual(featureState({ quests: 'off' }, 'quests', true), { on: false, source: 'app', envOn: true });
  assert.deepEqual(featureState({ quests: 'on' }, 'classes', false), { on: false, source: 'env', envOn: false });
});

test('feature switches: a broken or odd file reads as no choice', () => {
  for (const raw of [null, 'x', [], { quests: 'yes', classes: true }]) assert.deepEqual(parseFeatureFile(raw), {});
  assert.deepEqual(parseFeatureFile({ quests: 'on', classes: 'off', by: 'admin', extra: 1 }), { quests: 'on', classes: 'off', by: 'admin' });
});

test('feature switches: on and off save a choice, env removes it, anything else changes nothing', () => {
  const a = applyFeatureChange({}, { quests: 'on' }, 'admin', '2026-11-28T15:00:00Z');
  assert.deepEqual(a, { file: { quests: 'on', since: '2026-11-28T15:00:00Z', by: 'admin' }, problems: [] });
  const b = applyFeatureChange(a.file, { quests: 'env', classes: 'off' }, 'this computer', '2026-11-28T16:00:00Z');
  assert.deepEqual(b.file, { classes: 'off', since: '2026-11-28T16:00:00Z', by: 'this computer' });
  for (const body of [{}, { quests: 'maybe' }, { exam: 'on' }, null]) {
    const r = applyFeatureChange(a.file, body, 'admin', 'now');
    assert.equal(r.file, a.file);
    assert.ok(r.problems.length > 0, JSON.stringify(body));
  }
});

test('markets switch: on unless .env says off; MARKETS_LOCK fixes it at the .env value', async () => {
  const { marketsEnabled, marketsLocked } = await import('../src/utils/featureSwitches');
  assert.equal(marketsEnabled(undefined), true);
  assert.equal(marketsEnabled(''), true);
  assert.equal(marketsEnabled('on'), true);
  for (const v of ['off', 'OFF', 'false', '0', 'no', ' off ']) assert.equal(marketsEnabled(v), false, v);
  assert.equal(marketsLocked(undefined), false);
  assert.equal(marketsLocked('on'), true);
  // Locked: the app's choice is ignored, and Settings cannot change it.
  assert.deepEqual(featureState({ markets: 'on' }, 'markets', false, true), { on: false, source: 'env', envOn: false, locked: true });
  assert.deepEqual(featureState({ markets: 'off' }, 'markets', true), { on: false, source: 'app', envOn: true });
  const r = applyFeatureChange({}, { markets: 'on' }, 'admin', 'now', ['markets']);
  assert.deepEqual(r.file, {});
  assert.match(r.problems[0], /MARKETS_LOCK/);
  assert.deepEqual(applyFeatureChange({}, { markets: 'off' }, 'admin', 'now').file, { markets: 'off', since: 'now', by: 'admin' });
});

test('markets switch: off hides the trading lists, on keeps everything', async () => {
  const { withoutMarkets, MARKET_SECTIONS, MARKET_TEMPLATES } = await import('../src/utils/marketsSwitch');
  const tabs = [{ id: 'brief' }, { id: 'macro' }, { id: 'history' }, { id: 'overview' }];
  assert.deepEqual(withoutMarkets(tabs, true, MARKET_SECTIONS, (t) => t.id).map((t) => t.id), ['brief', 'macro', 'history', 'overview']);
  assert.deepEqual(withoutMarkets(tabs, false, MARKET_SECTIONS, (t) => t.id).map((t) => t.id), ['brief', 'history', 'overview']);
  const reports = ['economist', 'banker', 'official', 'book', 'client_review', 'council'] as const;
  assert.deepEqual(withoutMarkets(reports, false, MARKET_TEMPLATES, (r) => r), ['economist', 'banker', 'official', 'council']);
});

test('markets switch: every hidden Tools id exists in the catalogue', async () => {
  const { MARKET_TOOL_IDS, MARKET_HIDDEN_GROUPS, MARKET_COUNTRY_TOOLS } = await import('../src/utils/marketsSwitch');
  const { READY_BY_ID, HIDDEN_GROUPS } = await import('../src/data/toolsCatalog');
  const { COUNTRY_TOOL_IDS } = await import('../src/utils/countryTools');
  for (const id of MARKET_TOOL_IDS) assert.ok(READY_BY_ID[id], id);
  for (const t of MARKET_HIDDEN_GROUPS) assert.ok(HIDDEN_GROUPS.some((g) => g.title === t), t);
  for (const id of MARKET_COUNTRY_TOOLS) assert.ok(COUNTRY_TOOL_IDS.includes(id), id);
});
