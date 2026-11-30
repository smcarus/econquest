import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { EVAL_FEED_MAX_DAYS, loadEvalFeedCopy, pullEvaluationData } from '../src/utils/forecastEvalRun';

const offline = async () => {
  throw new Error('HTTP 504');
};

test('OECD feed down: the saved copy of the series is used, and the problems line names its day', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'evalfeeds-'));
  const file = path.join(dir, 'eval-feeds.json');
  const read = '2026-11-25T06:00:00.000Z';
  fs.writeFileSync(
    file,
    JSON.stringify({
      savedAt: read,
      qna: { FRA: { qoq: [{ period: '2026-Q1', value: 0.3 }, { period: '2026-Q2', value: 0.4 }] } },
      qnaAt: read,
      hist: { policyMonthly: null, cli: null, cpi: null, at: {} },
    }),
  );
  const problems: string[] = [];
  const { data } = await pullEvaluationData(offline, problems, new Date('2026-11-30T15:00:00Z'), file);
  const fra = data.find((c) => c.iso3 === 'FRA');
  assert.deepEqual(fra?.gdpQoq, [{ date: '2026-Q1', value: 0.3 }, { date: '2026-Q2', value: 0.4 }]);
  assert.ok(problems.some((p) => /OECD quarterly GDP did not answer \(HTTP 504\)/.test(p)));
  assert.ok(problems.some((p) => p === 'OECD quarterly GDP: used the saved copy read on 2026-11-25, since the feed did not answer'));
  // The copy is kept as it was: nothing new was read.
  assert.equal(loadEvalFeedCopy(file)!.qnaAt, read);
});

test('a saved copy older than the limit is not used', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'evalfeeds-'));
  const file = path.join(dir, 'eval-feeds.json');
  const old = new Date(Date.parse('2026-11-30T15:00:00Z') - (EVAL_FEED_MAX_DAYS + 1) * 86_400_000).toISOString();
  fs.writeFileSync(file, JSON.stringify({ savedAt: old, qna: { FRA: { qoq: [{ period: '2026-Q1', value: 0.3 }] } }, qnaAt: old, hist: null }));
  const problems: string[] = [];
  const { data } = await pullEvaluationData(offline, problems, new Date('2026-11-30T15:00:00Z'), file);
  assert.equal(data.find((c) => c.iso3 === 'FRA')?.gdpQoq, undefined);
  assert.ok(!problems.some((p) => /saved copy/.test(p)));
});

test('no saved copy yet: the app\'s own saved model history fills the monthly series', async () => {
  const problems: string[] = [];
  const app = { pulledAt: '2026-11-28T05:30:00.000Z', policyMonthly: null, cli: null, cpi: null, problems: [] };
  await pullEvaluationData(offline, problems, new Date('2026-11-30T15:00:00Z'), undefined, { ...app, cpi: {} as never });
  assert.ok(problems.some((p) => p === "OECD consumer prices: used the app's saved copy read on 2026-11-28, since the feed did not answer"));
  assert.ok(!problems.some((p) => /OECD leading indicator: used/.test(p)), 'a series the app never saved is not filled');
});

test("no saved copy yet: the app's saved quarterly GDP fills in", async () => {
  const problems: string[] = [];
  const { data } = await pullEvaluationData(offline, problems, new Date('2026-11-30T15:00:00Z'), undefined, null, { pulledAt: '2026-11-29T05:30:00.000Z', series: { DEU: { qoq: [{ period: '2026-Q2', value: -0.1 }] } } as never });
  assert.deepEqual(data.find((c) => c.iso3 === 'DEU')?.gdpQoq, [{ date: '2026-Q2', value: -0.1 }]);
  assert.ok(problems.includes("OECD quarterly GDP: used the app's saved copy read on 2026-11-29, since the feed did not answer"));
});
