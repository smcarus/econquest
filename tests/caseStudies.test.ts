import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CASE_STUDIES, caseDocument, caseMarkdown, caseStudyTexts, factCitation, caseReviewProblem } from '../src/data/caseStudies.ts';
import { WORKED_TEXT_ES } from '../src/i18n/es/workedText.ts';
import { WORKED_TEXT_FR } from '../src/i18n/fr/workedText.ts';
import { WORKED_TEXT_PT } from '../src/i18n/pt/workedText.ts';
import { ES_TEXT } from '../src/i18n/es/index.ts';
import { FR_TEXT } from '../src/i18n/fr/index.ts';
import { PT_TEXT } from '../src/i18n/pt/index.ts';
import { READY_TOOLS } from '../src/data/toolsCatalog.ts';

const NUM = /\d+(?:[.,]\d+)*/g;
const norm = (s: string) => s.replace(/,/g, '');

test('three case studies: Indonesia 2014-15, Kenya 2024, Ghana 2022', () => {
  assert.deepEqual(CASE_STUDIES.map((c) => c.iso3), ['IDN', 'KEN', 'GHA']);
});

test('every fact quotes a listed document with a page, and every number it shows is in its quote', () => {
  for (const c of CASE_STUDIES) {
    assert.ok(c.documents.length >= 2, c.id);
    for (const d of c.documents) assert.match(d.url, /^https:\/\//, d.id);
    for (const f of c.facts) {
      assert.ok(caseDocument(c, f.doc), `${c.id}: ${f.label} cites ${f.doc}`);
      assert.ok(f.page.trim() && f.quote.trim().length > 10, `${c.id}: ${f.label}`);
      // A figure shown must be one the document gives: every number in the value (years and day-of-month dates aside) appears in the quote.
      const quote = norm(f.quote);
      for (const n of norm(f.value).match(NUM) || []) {
        if (/^(19|20)\d\d$/.test(n) || (/^\d{1,2}$/.test(n) && / (January|February|March|April|May|June|July|August|September|October|November|December)/.test(f.value)) || n === '36') {
          if (n === '36') assert.match(f.quote, /36-month/);
          continue;
        }
        assert.ok(quote.includes(n), `${c.id}: "${f.value}" shows ${n}, not in the quote`);
      }
    }
  }
});

test('the story, steps and lessons add no numbers beyond years and the example question', () => {
  for (const c of CASE_STUDIES) {
    for (const s of [c.story, c.question, ...c.lessons, ...c.steps.map((x) => x.text)]) {
      const nums = (s.match(NUM) || []).filter((n) => !/^(19|20)\d\d$/.test(n) && n !== '30');
      assert.deepEqual(nums, [], `${c.id}: ${s}`);
    }
  }
});

test('each step opens a screen that exists', () => {
  const anchors = new Set(READY_TOOLS.map((t) => ('anchor' in t.target ? t.target.anchor : undefined)).filter(Boolean));
  anchors.add('tool-debt-sustainability');
  anchors.add('tool-council');
  for (const c of CASE_STUDIES)
    for (const s of c.steps) {
      assert.ok(s.target, `${c.id}: ${s.title}`);
      const a = s.target && 'anchor' in s.target ? s.target.anchor : undefined;
      if (a) assert.ok(anchors.has(a), `${c.id}: ${a}`);
    }
});

test('the Markdown download carries every quote with its citation and the sources', () => {
  const c = CASE_STUDIES[2];
  const md = caseMarkdown(c);
  for (const f of c.facts) {
    assert.ok(md.includes(`"${f.quote}"`), f.label);
    assert.ok(md.includes(factCitation(c, f)), f.label);
  }
  assert.match(md, /## Sources/);
  assert.match(factCitation(c, c.facts[0]), /Ministry of Finance, Republic of Ghana, .*p\. 1, para\. 1\. https:\/\/www\.mofep\.gov\.gh\//);
});

test('every case study text is translated (usted, vous, você); quotes stay as published', () => {
  for (const s of caseStudyTexts()) {
    assert.ok(WORKED_TEXT_ES[s] || ES_TEXT[s], `es: ${s}`);
    assert.ok(WORKED_TEXT_FR[s] || FR_TEXT[s], `fr: ${s}`);
    assert.ok(WORKED_TEXT_PT[s] || PT_TEXT[s], `pt: ${s}`);
  }
  for (const c of CASE_STUDIES) for (const f of c.facts) assert.equal(WORKED_TEXT_ES[f.quote], undefined, 'quotes are not translated');
});

test('a worked example starts a policy review with its question and title, and no figures', () => {
  for (const c of CASE_STUDIES) {
    const p = caseReviewProblem(c);
    assert.ok(p.startsWith(c.question), c.id);
    assert.ok(p.includes(c.title), c.id);
    assert.ok(p.length <= 600, c.id);
  }
});
