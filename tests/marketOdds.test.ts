import { test } from 'node:test';
import assert from 'node:assert/strict';
import { marketsToCheck, mergeOdds, oddsSentence, parseEventsList, parseSettled, polymarketMarketsUrl, scoreOdds, EMPTY_ODDS, MIN_SCORED } from '../src/utils/marketOdds';

const events = [
  { id: 'e1', title: 'Fed cut in March?', markets: [{ id: 101, question: 'Fed cut in March?', outcomes: '["Yes","No"]', outcomePrices: '["0.3","0.7"]', endDate: '2026-03-20T00:00:00Z' }] },
  { id: 'e2', title: 'x', markets: [{ id: 102, outcomePrices: '["oops"]' }, { id: 103, closed: true, outcomePrices: '["1","0"]' }] },
];

test('the events list gives one snapshot per open market with a price (Wolfers lens W2)', () => {
  const s = parseEventsList(events, '2026-03-01');
  assert.deepEqual(s, [{ day: '2026-03-01', marketId: '101', eventId: 'e1', question: 'Fed cut in March?', outcome: 'Yes', p: 0.3, endDate: '2026-03-20' }]);
  assert.deepEqual(parseEventsList({}, 'd'), []);
});

test('settled only when closed with the first price at an end; settlements are never replaced', () => {
  const st = parseSettled([{ id: 101, closed: true, outcomePrices: '["0.995","0.005"]' }, { id: 102, closed: true, outcomePrices: '["0.5","0.5"]' }, { id: 103, closed: false, outcomePrices: '["1","0"]' }], '2026-03-21');
  assert.deepEqual(st, { '101': { happened: true, seen: '2026-03-21' } });
  const f1 = mergeOdds(null, parseEventsList(events, '2026-03-01'), {}, 'now');
  const f2 = mergeOdds(f1, parseEventsList(events, '2026-03-01'), st, 'now');
  assert.equal(f2.snapshots.length, 1, 'one per market per day');
  const f3 = mergeOdds(f2, [], { '101': { happened: false, seen: '2026-04-01' } }, 'now');
  assert.equal(f3.settled['101'].happened, true);
  assert.deepEqual(marketsToCheck(f1, '2026-03-10'), [], 'not asked before its end date');
  assert.deepEqual(marketsToCheck(f1, '2026-03-21'), ['101']);
  assert.match(polymarketMarketsUrl(['1', '2']), /markets\?id=1&id=2$/);
});

test('scored on the price from at least a week before it settled, with a calibration table', () => {
  const file = {
    ...EMPTY_ODDS,
    snapshots: [
      { day: '2026-03-01', marketId: '1', eventId: 'e', question: 'q', outcome: 'Yes', p: 0.3 },
      { day: '2026-03-18', marketId: '1', eventId: 'e', question: 'q', outcome: 'Yes', p: 0.95 },
      { day: '2026-03-01', marketId: '2', eventId: 'e', question: 'q2', outcome: 'Yes', p: 0.8 },
      { day: '2026-03-19', marketId: '3', eventId: 'e', question: 'q3', outcome: 'Yes', p: 0.5 },
    ],
    settled: { '1': { happened: true, seen: '2026-03-21' }, '2': { happened: false, seen: '2026-03-21' }, '3': { happened: true, seen: '2026-03-21' } },
  };
  const s = scoreOdds(file);
  assert.equal(s.scored, 2, 'market 3 has no price a week before');
  const m1 = s.recent.find((m) => m.marketId === '1')!;
  assert.equal(m1.p, 0.3, 'the late 95% price is not used');
  assert.equal(m1.brier, 0.49);
  assert.equal(s.brier, (0.49 + 0.64) / 2);
  assert.deepEqual(s.bands.map((b) => [b.from, b.n, b.share]), [[0.3, 1, 1], [0.8, 1, 0]]);
  assert.ok(s.tooFew && MIN_SCORED > 2);
  assert.match(oddsSentence(s), /Brier score 0.565 against 0.25 for a flat 50%.*Too few/);
  assert.match(oddsSentence(scoreOdds(EMPTY_ODDS)), /No Polymarket odds saved yet/);
});
