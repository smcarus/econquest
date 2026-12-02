import test from 'node:test';
import assert from 'node:assert/strict';
import { economistBrief, LIC_DEBT_MEANING } from '../src/utils/countryNotes.ts';
import { dsaGapNote, DSA_GAP_WHY } from '../src/utils/debtSustainability.ts';
import { buildBaselineOpenData } from '../src/data/presetsAndBaselines.ts';
import { markLive } from './helpers/live.ts';

function brief(iso3: string, debt: number, interestRev?: number) {
  const openData = buildBaselineOpenData(iso3);
  openData.dataStatus = { verifiedLiveSources: [], checkedAt: '2026-12-01T00:00:00Z' } as never;
  openData.imfIndicators.debtToGdpPct = debt;
  const live = ['imf.debtToGdpPct'];
  if (interestRev !== undefined) {
    (openData.worldBankIndicators as unknown as Record<string, number>).interestPctRevenue = interestRev;
    live.push('wb.interestPctRevenue');
  }
  markLive(openData, live);
  return economistBrief({ iso3, countryName: openData.countryName, openData } as never, new Date('2026-12-02T00:00:00Z')).judgements.join('\n');
}

test('a country with a low-income DSA is judged on that framework, with interest against revenue', () => {
  const gha = brief('GHA', 48.8, 21.6);
  assert.doesNotMatch(gha, /70% level at which the IMF looks more closely at emerging/);
  assert.match(gha, /The IMF and World Bank rate the risk of external debt distress moderate \(low-income country DSA published 2026-08-04\); interest takes 21\.6% of government revenue/);
  assert.ok(gha.includes(LIC_DEBT_MEANING));
});

test('an emerging economy keeps the 70% market-access level', () => {
  assert.match(brief('BRA', 93.3), /above the 70% level at which the IMF looks more closely at emerging economies' debt/);
});

const path = (id: string, end: number) => ({ id, label: id, about: '', path: [{ year: '2025', debt: 48.8 }, { year: '2030', debt: end }], end });

test('the debt chart explains a wide gap between the baseline and the IMF path', () => {
  const note = dsaGapNote({ scenarios: [path('imf', 48.1), path('baseline', 36.0)] } as never);
  assert.deepEqual(note, { fact: "The IMF's own path ends at 48.1% by 2030, 12.1 pts higher than the baseline.", why: DSA_GAP_WHY });
  assert.equal(dsaGapNote({ scenarios: [path('imf', 37.5), path('baseline', 36.0)] } as never), undefined);
  assert.match(dsaGapNote({ scenarios: [path('imf', 30), path('baseline', 36.0)] } as never)!.fact, /6\.0 pts lower/);
});

test('the new lines have Spanish, French and Portuguese', async () => {
  const { attachLanguage, translateText } = await import('../src/i18n/lang');
  const fact = dsaGapNote({ scenarios: [path('imf', 48.1), path('baseline', 36.0)] } as never)!.fact;
  for (const [lang, mod] of [['es', '../src/i18n/es'], ['fr', '../src/i18n/fr'], ['pt', '../src/i18n/pt']] as const) {
    const m = await import(mod);
    const key = lang.toUpperCase();
    attachLanguage(lang, m[key], m[`${key}_TEXT`]);
    for (const s of [LIC_DEBT_MEANING, DSA_GAP_WHY, fact]) assert.notEqual(translateText(s, lang), s, `${lang}: ${s}`);
    assert.match(translateText(fact, lang), /48\.1%/);
  }
});
