import React, { useEffect, useState } from 'react';
import { Scale } from 'lucide-react';
import { ValidationBadge } from './ValidationBadge';
import { surveyIsOld, type PovertyDetail } from '../utils/povertyDetail';
import { explainInChat } from '../utils/explainHandoff';
import { useT, useTx } from '../i18n/useLang';
import { PANELS } from '../i18n/messages/panels';

/**
 * Country Research > Charts and tools > Poverty detail (PP2, src/utils/povertyDetail.ts): poverty at
 * the national line, how far below the international lines poor people live, relative poverty,
 * average daily income of everyone and of the poorest 40%, whether the poorest 40% are catching up,
 * and the richest and poorest tenth. World Bank Poverty and Inequality Platform figures from the
 * saved history; household surveys, so each line names its survey year.
 */

type Reply = PovertyDetail & { iso3: string; sentence: string };

export const PovertyDetailPanel: React.FC<{ iso3: string; countryName: string }> = ({ iso3, countryName }) => {
  const [reply, setReply] = useState<Reply | null>(null);
  const [error, setError] = useState<string | null>(null);
  const t = useT(PANELS);
  const tx = useTx();
  const thisYear = new Date().getUTCFullYear();

  useEffect(() => {
    let live = true;
    setReply(null);
    setError(null);
    fetch(`/api/poverty-detail/${encodeURIComponent(iso3)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((b: Reply) => live && setReply(b))
      .catch((e: Error) => live && setError(e.message));
    return () => {
      live = false;
    };
  }, [iso3]);

  const missing = <span className="text-amber-700 dark:text-amber-400">{t('pd_noFigure')}</span>;
  const yr = (y: number) => (surveyIsOld(y, thisYear) ? t('pd_surveyOld', { year: String(y), age: String(thisYear - y) }) : t('pd_survey', { year: String(y) }));

  return (
    <section className="ui-panel" data-poverty-detail="true">
      <header className="ui-panel-header">
        <h2 className="ui-section-title flex items-center gap-2">
          <Scale className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          {t('pd_title', { country: countryName })}
          <ValidationBadge id="poverty_detail" />
          {reply?.newestSurvey !== undefined && (
            <button
              type="button"
              className="ui-btn ml-auto text-xs"
              data-explain-panel="true"
              onClick={() =>
                explainInChat({
                  kind: 'panel',
                  label: `Poverty detail, ${countryName}`,
                  value: reply.sentence,
                  source: reply.sources,
                  asOf: String(reply.newestSurvey),
                  iso3,
                  countryName,
                  detail: [reply.method],
                })
              }
            >
              {t('c_explain')}
            </button>
          )}
        </h2>
        <p className="ui-label">{t('pd_intro')}</p>
      </header>
      <div className="p-4 space-y-3">
        {!reply && !error && <p className="ui-body">{t('c_loading')}</p>}
        {error && <p className="text-sm text-amber-700 dark:text-amber-400">{t('c_couldNotRead', { what: t('pd_what'), error })}</p>}
        {reply && reply.newestSurvey === undefined && (
          <p className="text-sm text-amber-700 dark:text-amber-400" data-missing="true">
            {t('c_missingReason', { reason: tx(reply.anyMissing || '') })}
          </p>
        )}
        {reply && reply.newestSurvey !== undefined && (
          <ul className="text-xs space-y-1.5" data-pd-lines="true">
            <li data-pd="national">
              <span className="font-medium">{t('pd_national')}:</span>{' '}
              {reply.national ? (
                <>
                  {t('pd_pctPeople', { v: reply.national.value.toFixed(1) })} ({yr(reply.national.year)})
                  {reply.national.previous && <> {t('pd_previous', { v: reply.national.previous.value.toFixed(1), year: String(reply.national.previous.year) })}</>}
                </>
              ) : (
                <span className="text-amber-700 dark:text-amber-400">{t('c_missingReason', { reason: tx(reply.nationalMissing || '') })}</span>
              )}
              <div className="text-slate-500 dark:text-slate-400">{t('pd_nationalNote')}</div>
            </li>
            <li data-pd="depth">
              <span className="font-medium">{t('pd_depth')}:</span>{' '}
              {reply.depthLowest ? <>{t('pd_depthLowest', { pct: reply.depthLowest.shortfallPct.toFixed(1), rate: reply.depthLowest.rate.toFixed(1) })} ({yr(reply.depthLowest.year)})</> : missing}
              {reply.depthLowerMiddle && <div>{t('pd_depthLowerMiddle', { pct: reply.depthLowerMiddle.shortfallPct.toFixed(1), rate: reply.depthLowerMiddle.rate.toFixed(1) })} ({yr(reply.depthLowerMiddle.year)})</div>}
              <div className="text-slate-500 dark:text-slate-400">{t('pd_depthNote')}</div>
            </li>
            <li data-pd="relative">
              <span className="font-medium">{t('pd_relative')}:</span> {reply.relative ? <>{t('pd_pctPeople', { v: reply.relative.value.toFixed(1) })} ({yr(reply.relative.year)})</> : missing}
            </li>
            <li data-pd="means">
              <span className="font-medium">{t('pd_means')}:</span>{' '}
              {reply.means ? (
                <>
                  {t('pd_meanAll', { v: reply.means.all.toFixed(2) })}
                  {reply.means.bottom40 !== undefined && <>; {t('pd_meanBottom40', { v: reply.means.bottom40.toFixed(2), share: String(reply.means.bottom40ShareOfMean ?? '') })}</>} ({yr(reply.means.year)})
                </>
              ) : (
                missing
              )}
              <div className="text-slate-500 dark:text-slate-400">{t('pd_meansNote')}</div>
            </li>
            <li data-pd="shared">
              <span className="font-medium">{t('pd_shared')}:</span>{' '}
              {reply.sharedProsperity ? (
                <>
                  {t('pd_sharedValues', { b40: reply.sharedProsperity.bottom40.toFixed(2), all: reply.sharedProsperity.all.toFixed(2), year: String(reply.sharedProsperity.year) })}{' '}
                  {reply.sharedProsperity.premium > 0 ? t('pd_catchingUp') : reply.sharedProsperity.premium < 0 ? t('pd_fallingBehind') : t('pd_sameGrowth')}
                </>
              ) : (
                missing
              )}
            </li>
            <li data-pd="tenths">
              <span className="font-medium">{t('pd_tenths')}:</span>{' '}
              {reply.tenths ? (
                <>
                  {t('pd_tenthsValues', { bottom: reply.tenths.bottom10.toFixed(1), top: reply.tenths.top10.toFixed(1) })}
                  {reply.tenths.ratio !== undefined && <> {t('pd_tenthsRatio', { ratio: reply.tenths.ratio.toFixed(1) })}</>} ({yr(reply.tenths.year)})
                </>
              ) : (
                missing
              )}
              <div className="text-slate-500 dark:text-slate-400">{t('pd_tenthsNote')}</div>
            </li>
          </ul>
        )}
        {reply && (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t('pd_methodText')} {t('c_sources', { sources: tx(reply.sources) })}
          </p>
        )}
      </div>
    </section>
  );
};
