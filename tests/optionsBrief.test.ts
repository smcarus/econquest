import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import type { PolicyReview, ReviewFrame } from '../src/utils/policyReview';
import type { Diagnosis } from '../src/utils/reviewDiagnosis';
import type { OptionsStep, PolicyOption } from '../src/utils/reviewOptions';
import type { EvidenceStep } from '../src/utils/reviewEvidence';
import { OPTIONS_TEXT, canMakeOptionsBrief, optionsBrief, optionsBriefLines, optionsBriefPdf, optionsBriefFileName, MAX_OPTIONS } from '../src/utils/optionsBrief';
import { BRIEF_LANGS } from '../src/utils/plainBrief';
import { EXPORT_NOTICE } from '../src/utils/disclaimer';
import { REPORTS } from '../src/i18n/messages/reports';
const frame: ReviewFrame = { iso3: 'BRA', problem: 'Inflation is above target and growth is slowing.', goal: { indicator: 'Inflation', direction: 'lower', target: '3%', by: '2027-12' }, constraints: [], asOf: '2026-11-01', audience: 'Monetary policy committee' };
const fig = (ref: number, label: string, value: number | null, unit = '%') => ({ ref, field: `f${ref}`, group: 'g', label, unit, value, status: value === null ? ('Missing' as const) : ('Live' as const), period: value === null ? '' : '2026', source: value === null ? '' : 'IMF WEO', reason: value === null ? 'IMF did not answer' : '' });
const d: Diagnosis = {
  iso3: 'BRA',
  asOf: '2026-11-01',
  pullDate: '2026-10-30',
  pulledAt: '',
  incomplete: false,
  figures: [fig(1, 'Inflation (IMF WEO)', 4.4), fig(2, 'Policy rate', null), fig(3, 'Fiscal multiplier, first year, low end', 0.2, 'ratio'), fig(4, 'Fiscal multiplier, first year, high end', 0.5, 'ratio'), fig(5, 'Unemployment', 7)],
  readings: [],
  coverage: '',
};
const opt = (rank: number, title: string, refs: number[]): PolicyOption => ({ rank, title, lever: 'fiscal', how: 'Cut spending slowly.', effect: 'Lower inflation.', timeToEffect: 'a year', tradeoffs: 'Slower growth.', whoBears: 'Public workers.', mustBeTrue: 'x', risks: 'Recession.', refs, views: {}, fromUser: false });
const o: OptionsStep = { templateVersion: 'v', model: 'm', temperature: 0, promptHash: 'p', options: [opt(1, 'Hold rates', [1]), opt(2, 'Fiscal tightening', [1, 3])], ranking: '', gaps: [], userOptions: [], removed: [] };
const rec = (content: unknown) => ({ content, savedAt: '2026-11-01T00:00:00Z', hash: 'h'.repeat(64) });
const review = (opts = o, withEvidence = true): Pick<PolicyReview, 'title' | 'steps'> => ({
  title: 'BRA: lower Inflation to 3% (as of 2026-11-01)',
  steps: { frame: rec(frame), diagnose: rec(d), options: rec(opts), ...(withEvidence ? { evidence: rec({ researchOnly: true } as EvidenceStep) } : {}) },
});

test('options brief: every option with the same rows, alphabetical, no rank, no chosen option, no reasoning', () => {
  const b = optionsBrief(review(), 'en');
  assert.deepEqual(b.options.map((x) => x.title), ['Fiscal tightening', 'Hold rates'], 'alphabetical, not by rank');
  const text = optionsBriefLines(b).map((l) => l.text);
  assert.ok(text.includes(OPTIONS_TEXT.en.neutral + ' ' + 'Research, not validated advice: the signals behind these options have not all passed a pre-registered test.'));
  for (const s of ['Option 1: Fiscal tightening', 'Option 2: Hold rates', 'Trade-offs: Slower growth.', 'Who bears the cost: Public workers.', 'Figures it rests on: [1] [3]', 'Figures it rests on: [1]', 'Sources:', EXPORT_NOTICE]) assert.ok(text.includes(s), s);
  for (const banned of ['ranked', 'What is proposed', "principal's own words", 'recommended option']) assert.ok(!text.some((t) => t.includes(banned)), banned);
  assert.ok(!text.some((t) => t.includes('Unemployment')), 'figures no option rests on stay off');
  assert.deepEqual(optionsBrief(review(), 'en'), b, 'same review, same brief');
});

test('options brief: works before the evidence and memo steps, and keeps to four options', () => {
  assert.equal(canMakeOptionsBrief(review()), true);
  assert.equal(canMakeOptionsBrief({ steps: { frame: rec(frame), diagnose: rec(d) } } as Pick<PolicyReview, 'steps'>), false);
  assert.equal(optionsBrief(review(o, false), 'en').researchOnly, true);
  const many = { ...o, options: ['E', 'D', 'C', 'B', 'A', 'F'].map((t, i) => opt(i + 1, t, [])) };
  const b = optionsBrief(review(many), 'en');
  assert.equal(b.options.length, MAX_OPTIONS);
  assert.deepEqual(b.options.map((x) => x.title), ['A', 'B', 'C', 'D']);
  assert.equal(b.more, 2);
  const text = optionsBriefLines(b).map((l) => l.text);
  assert.ok(text.includes('2 more options are in the full review.'));
  assert.ok(text.includes('Figures it rests on: none cited'));
});

test('options brief: every language has every fixed text; the button has its wording', () => {
  const keys = Object.keys(OPTIONS_TEXT.en).sort();
  for (const l of BRIEF_LANGS) assert.deepEqual(Object.keys(OPTIONS_TEXT[l]).sort(), keys, l);
  assert.ok(optionsBriefLines(optionsBrief(review(), 'es')).some((l) => l.text.startsWith('Nota de opciones:')));
  assert.ok('pr_optionsBrief' in REPORTS.en && 'pr_optionsBriefTitle' in REPORTS.en);
  assert.equal(optionsBriefFileName('BRA: lower inflation', 'fr'), 'options-brief-BRA-lower-inflation-fr.pdf');
});

test('options brief: one A4 page PDF', async () => {
  const pdf = await optionsBriefPdf(review(), 'pt');
  assert.equal(pdf.pages, 1);
  assert.ok(pdf.bytes.byteLength > 1000);
});
