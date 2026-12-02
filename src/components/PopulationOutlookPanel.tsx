import React, { useEffect, useState } from 'react';
import { Users } from 'lucide-react';
import { ValidationBadge } from './ValidationBadge';
import type { NowAndLater, PopulationOutlook } from '../utils/populationOutlook';
import { explainInChat } from '../utils/explainHandoff';
import { useT, useTx } from '../i18n/useLang';
import { PANELS } from '../i18n/messages/panels';

/**
 * Country Research > Charts and tools > Population outlook (PP1, src/utils/populationOutlook.ts):
 * population now, in 2030 and in 2050, the age mix, fertility, the urban share and net migration,
 * from the World Bank Population estimates and projections (UN World Population Prospects). Years
 * from this one on are UN projections and the panel says so.
 */

type Reply = PopulationOutlook & { iso3: string; sentence: string };

export const PopulationOutlookPanel: React.FC<{ iso3: string; countryName: string }> = ({ iso3, countryName }) => {
  const [reply, setReply] = useState<Reply | null>(null);
  const [error, setError] = useState<string | null>(null);
  const t = useT(PANELS);
  const tx = useTx();

  useEffect(() => {
    let live = true;
    setReply(null);
    setError(null);
    fetch(`/api/population-outlook/${encodeURIComponent(iso3)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((b: Reply) => live && setReply(b))
      .catch((e: Error) => live && setError(e.message));
    return () => {
      live = false;
    };
  }, [iso3]);

  const missing = <span className="text-amber-700 dark:text-amber-400">{t('po_noFigure')}</span>;
  const cell = (f: { value: number } | undefined, fmt: (v: number) => string) => (f ? fmt(f.value) : missing);
  const pct = (v: number) => `${v.toFixed(1)}%`;
  const millions = (v: number) => t('po_millions', { v: v >= 10 ? v.toFixed(1) : v.toFixed(2) });
  const row = (label: string, f: NowAndLater | undefined, fmt: (v: number) => string, key: string) => (
    <tr key={key} data-po-row={key}>
      <th scope="row" className="text-left font-normal pr-3 py-0.5">{label}</th>
      <td className="text-right tabular-nums px-2">{f ? fmt(f.now.value) : missing}</td>
      <td className="text-right tabular-nums px-2">{cell(f?.y2030, fmt)}</td>
      <td className="text-right tabular-nums px-2">{cell(f?.y2050, fmt)}</td>
    </tr>
  );

  return (
    <section className="ui-panel" data-population-outlook="true">
      <header className="ui-panel-header">
        <h2 className="ui-section-title flex items-center gap-2">
          <Users className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          {t('po_title', { country: countryName })}
          <ValidationBadge id="population_outlook" />
          {reply?.population && (
            <button
              type="button"
              className="ui-btn ml-auto text-xs"
              data-explain-panel="true"
              onClick={() =>
                explainInChat({
                  kind: 'panel',
                  label: `Population outlook, ${countryName}`,
                  value: reply.sentence,
                  source: reply.sources,
                  asOf: String(reply.population!.now.year),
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
        <p className="ui-label">{t('po_intro')}</p>
      </header>
      <div className="p-4 space-y-3">
        {!reply && !error && <p className="ui-body">{t('c_loading')}</p>}
        {error && <p className="text-sm text-amber-700 dark:text-amber-400">{t('c_couldNotRead', { what: t('po_what'), error })}</p>}
        {reply && !reply.population && (
          <p className="text-sm text-amber-700 dark:text-amber-400" data-missing="true">
            {t('c_missingReason', { reason: tx(reply.populationMissing || '') })}
          </p>
        )}
        {reply?.population && (
          <>
            <div className="overflow-x-auto">
              <table className="text-xs w-full" data-po-table="true">
                <thead>
                  <tr className="text-slate-500 dark:text-slate-400">
                    <th scope="col" className="text-left font-normal" />
                    <th scope="col" className="text-right font-normal px-2">{String(reply.population.now.year)}</th>
                    <th scope="col" className="text-right font-normal px-2">{t('po_projected', { year: '2030' })}</th>
                    <th scope="col" className="text-right font-normal px-2">{t('po_projected', { year: '2050' })}</th>
                  </tr>
                </thead>
                <tbody>
                  {row(t('po_population'), reply.population, millions, 'population')}
                  {row(t('po_young'), reply.young, pct, 'young')}
                  {row(t('po_working'), reply.working, pct, 'working')}
                  {row(t('po_old'), reply.old, pct, 'old')}
                  {row(t('po_fertility'), reply.fertility, (v) => v.toFixed(2), 'fertility')}
                  {row(t('po_urban'), reply.urban, pct, 'urban')}
                </tbody>
              </table>
            </div>
            <ul className="text-xs list-disc pl-5 space-y-0.5" data-po-notes="true">
              {reply.population.change2050Pct !== undefined && (
                <li>{reply.population.change2050Pct >= 0 ? t('po_growBy', { pct: reply.population.change2050Pct.toFixed(1) }) : t('po_shrinkBy', { pct: (-reply.population.change2050Pct).toFixed(1) })}</li>
              )}
              {reply.working && (
                <li data-po-window={reply.working.trend}>
                  {reply.working.trend === 'falling'
                    ? t('po_windowPast', { peak: reply.working.peak.value.toFixed(1), year: String(reply.working.peak.year) })
                    : reply.working.trend === 'peaks-2050'
                      ? t('po_windowOpen2050')
                      : t('po_windowAhead', { peak: reply.working.peak.value.toFixed(1), year: String(reply.working.peak.year) })}
                </li>
              )}
              {reply.old && (reply.old.agedAlready ? <li>{t('po_agedAlready')}</li> : reply.old.agedYear ? <li>{t('po_agedYear', { year: String(reply.old.agedYear) })}</li> : <li>{t('po_agedNot')}</li>)}
              {reply.fertility &&
                (reply.fertility.belowAlready ? (
                  <li>{t('po_fertBelow')}</li>
                ) : reply.fertility.belowReplacementYear ? (
                  <li>{t('po_fertBelowYear', { year: String(reply.fertility.belowReplacementYear) })}</li>
                ) : (
                  <li>{t('po_fertAbove')}</li>
                ))}
              <li>
                {t('po_migration')}:{' '}
                {reply.netMigration
                  ? t('po_migrationValue', { v: reply.netMigration.value.toFixed(1), year: String(reply.netMigration.year) }) +
                    (reply.netMigration.avg5 !== undefined ? ` ${t('po_migrationAvg', { v: reply.netMigration.avg5.toFixed(1) })}` : '')
                  : missing}
              </li>
            </ul>
            <p className="text-xs text-slate-500 dark:text-slate-400">{t('po_projectionNote')}</p>
          </>
        )}
        {reply && (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t('po_methodText')} {t('c_sources', { sources: tx(reply.sources) })}
          </p>
        )}
      </div>
    </section>
  );
};
