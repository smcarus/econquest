import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { MENU } from '../src/i18n/messages/menu';

test('accountability: the neutrality, correction log and advisory board pages exist and Governance links them', () => {
  for (const f of ['docs/NEUTRALITY.md', 'docs/CORRECTIONS.md', 'docs/ADVISORY_BOARD.md']) assert.ok(existsSync(f), f);
  const gov = readFileSync('GOVERNANCE.md', 'utf8');
  for (const f of ['docs/NEUTRALITY.md', 'docs/CORRECTIONS.md', 'docs/ADVISORY_BOARD.md']) assert.ok(gov.includes(f), f);
  assert.match(readFileSync('docs/CORRECTIONS.md', 'utf8'), /\| Date found \| What was wrong \| What changed \| Release \|/);
});

test('accountability: About says who builds it, who pays, that it is neutral and how errors are fixed', () => {
  for (const k of ['ab_behind', 'ab_whoBuilds', 'ab_whoFunds', 'ab_neutral', 'ab_errors', 'ab_lnNeutral', 'ab_lnCorrections', 'ab_lnGovernance', 'ab_lnBoard']) assert.ok(k in MENU.en, k);
  const about = readFileSync('src/components/AboutDialog.tsx', 'utf8');
  for (const p of ['docs/NEUTRALITY.md', 'docs/CORRECTIONS.md', 'GOVERNANCE.md', 'docs/ADVISORY_BOARD.md']) assert.ok(about.includes(p), p);
});
