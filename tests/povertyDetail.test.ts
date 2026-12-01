import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { povertyDetail, pdSentence, surveyIsOld, PD_IDS } from '../src/utils/povertyDetail.ts';
import { OFFICIAL_FIGURES } from '../src/utils/officialHistory.ts';
import { PANELS } from '../src/i18n/messages/panels.ts';

const pts = (o: Record<number, number>) => Object.entries(o).map(([y, value]) => ({ year: Number(y), value }));

const series = {
  poverty_national: pts({ 2015: 36.1, 2021: 38.6, 2026: 30 }),
  poverty_lowest: pts({ 2015: 40, 2021: 37.5 }),
  poverty_gap_lowest: pts({ 2015: 14, 2021: 12 }),
  poverty_lower_middle: pts({ 2021: 60 }),
  poverty_gap_lower_middle: pts({ 2021: 24.9 }),
  relative_poverty: pts({ 2021: 18.24 }),
  survey_mean: pts({ 2021: 5.876 }),
  bottom40_mean: pts({ 2021: 1.9 }),
  survey_mean_growth: pts({ 2021: 0.5 }),
  bottom40_growth: pts({ 2021: 1.25 }),
  income_share_bottom10: pts({ 2021: 2.5, 2015: 2 }),
  income_share_top10: pts({ 2021: 31.6 }),
};

test('latest survey before the year, depth from gap over rate of the same survey, shared prosperity, tenths', () => {
  const d = povertyDetail(series, 2026);
  assert.deepEqual(d.national, { year: 2021, value: 38.6, previous: { year: 2015, value: 36.1 } });
  assert.deepEqual(d.depthLowest, { year: 2021, gap: 12, rate: 37.5, shortfallPct: 32 });
  assert.deepEqual(d.depthLowerMiddle, { year: 2021, gap: 24.9, rate: 60, shortfallPct: 41.5 });
  assert.deepEqual(d.relative, { year: 2021, value: 18.2 });
  assert.deepEqual(d.means, { year: 2021, all: 5.88, bottom40: 1.9, bottom40ShareOfMean: 32.3 });
  assert.deepEqual(d.sharedProsperity, { year: 2021, all: 0.5, bottom40: 1.25, premium: 0.75 });
  assert.deepEqual(d.tenths, { year: 2021, bottom10: 2.5, top10: 31.6, ratio: 12.6 });
  assert.equal(d.newestSurvey, 2021);
  assert.equal(
    pdSentence(d, 'Testland'),
    'In Testland, 38.6% of people were below the national poverty line in 2021 (36.1% in 2015); the average person below the lowest international line lived 32% short of it (2021); 18.2% lived on less than half the median income (2021); income of the poorest 40% grew 1.25% a year against 0.5% for everyone (survey ending 2021); the richest tenth had 12.6 times the income share of the poorest tenth (2021).',
  );
});

test('depth needs gap and rate from the same survey; surveys older than 15 years are not used', () => {
  const d = povertyDetail({ poverty_gap_lowest: pts({ 2021: 10 }), poverty_lowest: pts({ 2019: 30 }) }, 2026);
  assert.equal(d.depthLowest, undefined);
  const old = povertyDetail({ poverty_national: pts({ 2005: 40 }) }, 2026);
  assert.equal(old.national, undefined);
  assert.equal(old.newestSurvey, undefined);
  assert.equal(surveyIsOld(2019, 2026), true);
  assert.equal(surveyIsOld(2021, 2026), false);
});

test('Missing with the reason, never a number', () => {
  const none = povertyDetail({}, 2026, false);
  assert.match(none.anyMissing!, /No saved World Bank history/);
  assert.match(none.nationalMissing!, /No saved World Bank history/);
  assert.match(povertyDetail({}, 2026, true).anyMissing!, /No household survey/);
  assert.match(pdSentence(none, 'X'), /Missing/);
});

test('saved series and wiring: World Bank PIP codes, the route, the panel and its text', () => {
  const codes: Record<string, string> = {
    poverty_national: 'SI.POV.NAHC',
    poverty_lowest: 'SI.POV.DDAY',
    poverty_lower_middle: 'SI.POV.LMIC',
    poverty_gap_lowest: 'SI.POV.GAPS',
    poverty_gap_lower_middle: 'SI.POV.LMIC.GP',
    relative_poverty: 'SI.DST.50MD',
    survey_mean: 'SI.SPR.PCAP',
    bottom40_mean: 'SI.SPR.PC40',
    survey_mean_growth: 'SI.SPR.PCAP.ZG',
    bottom40_growth: 'SI.SPR.PC40.ZG',
    income_share_bottom10: 'SI.DST.FRST.10',
    income_share_top10: 'SI.DST.10TH.10',
  };
  for (const id of PD_IDS) assert.ok(OFFICIAL_FIGURES.some((f) => f.id === id && f.code === codes[id] && f.source === 'wb' && !f.wbSource), id);
  assert.match(readFileSync('src/server/routes/analysis.ts', 'utf8'), /app\.get\('\/api\/poverty-detail\/:iso3'/);
  assert.match(readFileSync('src/components/CountryPage.tsx', 'utf8'), /<PovertyDetailPanel key=\{`pd-\$\{run\.iso3\}`\}/);
  const panel = readFileSync('src/components/PovertyDetailPanel.tsx', 'utf8');
  const keys = new Set([...panel.matchAll(/'(pd_[a-zA-Z0-9]+)'/g)].map((m) => m[1]));
  assert.ok(keys.size >= 25, String(keys.size));
  for (const k of keys) assert.ok(k in PANELS.en, k);
});
