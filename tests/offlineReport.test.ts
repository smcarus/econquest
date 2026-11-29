import { test } from 'node:test';
import assert from 'node:assert/strict';
import { offlineReportHtml } from '../src/utils/offlineReport.ts';

test('offline report: one self-contained page, figures with sources, Missing with reasons, text escaped, no scripts', () => {
  const rows = [
    ['TST', 'Testland', 'imf.debtToGdpPct', 'Government debt', 61.234, '% of GDP', 'Live', '2025', 'IMF WEO <Oct 2026>', '', '2026-11-23T10:00:00Z', 'IMF terms'],
    ['TST', 'Testland', 'wb.giniIndex', 'Income inequality (Gini)', null, '0 to 100', 'Missing', '', '', 'World Bank has no survey', '2026-11-23T10:00:00Z', ''],
  ];
  const html = offlineReportHtml({ iso3: 'TST', countryName: 'Testland', rows, pulledAt: '2026-11-23T10:00:00Z', madeAt: '2026-11-23T12:00:00Z', appUrl: 'https://github.com/e-conquest/econquest' });
  assert.match(html, /^<!doctype html>/);
  assert.match(html, /61\.23/);
  assert.match(html, /IMF WEO &lt;Oct 2026&gt;/);
  assert.match(html, /World Bank has no survey/);
  assert.match(html, /1 figures with a value and source, 1 Missing/);
  assert.doesNotMatch(html, /<script|<link|src="/);
});

test('offline page: a brief first, then every figure with a full citation (series code, link, day read)', () => {
  const rows = [['TST', 'Testland', 'imf.debtToGdpPct', 'Government debt', 61.2, '% of GDP', 'Live', '2025', 'IMF WEO, 2025', '', '2026-11-23T10:00:00Z', 'IMF terms']];
  const html = offlineReportHtml({
    iso3: 'TST',
    countryName: 'Testland',
    rows,
    pulledAt: '2026-11-23T10:00:00Z',
    madeAt: '2026-11-23T12:00:00Z',
    appUrl: 'https://github.com/e-conquest/econquest',
    brief: { title: 'TST options', lines: [{ text: 'Options brief: TST', kind: 'title' }, { text: 'The options', kind: 'heading' }, { text: 'Option 1: <Hold>', kind: 'body' }, { text: 'Trade-offs: x', kind: 'bullet' }, { text: '[1] Debt. IMF WEO.', kind: 'note' }] },
  });
  assert.match(html, /<title>TST options<\/title>/);
  assert.match(html, /<section class="brief">[\s\S]*<h2>The options<\/h2>[\s\S]*Option 1: &lt;Hold&gt;[\s\S]*<ul>\s*<li>Trade-offs: x<\/li>\s*<\/ul>[\s\S]*<ul class="notes">/);
  assert.match(html, /all figures as saved/);
  assert.match(html, /\[F1\] Government debt\. IMF WEO, 2025, series GGXWDG_NGDP\. https:\/\/www\.imf\.org\/external\/datamapper\/GGXWDG_NGDP\. read by the app on 2026-11-23/);
  assert.doesNotMatch(html, /<script|<link|src="/);
});
