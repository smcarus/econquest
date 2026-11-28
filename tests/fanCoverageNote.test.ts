import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fanCoverageSentence, noteFromLocal, noteFromSummary } from '../src/utils/fanCoverageNote';

test('the published coverage run is read from its own summary line (Wolfers lens W4)', () => {
  const rec = JSON.parse(fs.readFileSync('docs/validation/recorded-verdicts.json', 'utf8'));
  const row = rec.verdicts.find((v: { id: string }) => v.id === 'debt_fan_coverage');
  const n = noteFromSummary(row);
  assert.ok(n);
  assert.deepEqual(n!.byH.map((b) => [b.h, b.coverage]), [[1, 0.66], [2, 0.64], [3, 0.6], [4, 0.55], [5, 0.48]]);
  assert.equal(n!.misses, 'above');
  assert.equal(n!.from, 'published');
  assert.match(fanCoverageSentence(n!), /about 80% of outcomes would fall inside it.*held 66% at 1 year, 64% at 2 years.*48% at 5 years\. Most misses were above the band/);
});

test('a summary without coverage figures gives no note; nothing is made up', () => {
  assert.equal(noteFromSummary({ ranAt: '2026-11-07', summary: 'Too few cases.' }), null);
  assert.equal(noteFromSummary(undefined), null);
  assert.equal(noteFromLocal(undefined), null);
  assert.equal(noteFromLocal({ ranAt: 'x', coverage: [] }), null);
});

test("this computer's run is preferred and says where misses fell", () => {
  const n = noteFromLocal({ ranAt: '2026-12-01T00:00Z', coverage: [{ h: 1, cases: 100, coverage: 0.7, below: 0.05, above: 0.25 }, { h: 2, cases: 0, coverage: NaN, below: 0, above: 0 }] });
  assert.ok(n);
  assert.deepEqual(n!.byH, [{ h: 1, coverage: 0.7, cases: 100 }]);
  assert.equal(n!.misses, 'above');
  assert.equal(n!.from, 'this_computer');
  const even = noteFromLocal({ ranAt: 'x', coverage: [{ h: 1, cases: 10, coverage: 0.8, below: 0.1, above: 0.1 }] });
  assert.equal(even!.misses, undefined);
});
