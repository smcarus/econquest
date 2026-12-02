import React, { useEffect, useState } from 'react';
import { HeartPulse } from 'lucide-react';
import { ValidationBadge } from './ValidationBadge';
import { HE_ITEMS, type HeGroup, type HealthEducation, type HeFigure } from '../utils/healthEducation';
import { explainInChat } from '../utils/explainHandoff';
import { useT, useTx } from '../i18n/useLang';
import { PANELS } from '../i18n/messages/panels';

/**
 * Country Research > Charts and tools > Health, education and basic services (PP3,
 * src/utils/healthEducation.ts): the latest World Bank figure for each, against about ten years
 * earlier, with whether that is better or worse for people. Saved World Bank history only.
 */

type Reply = HealthEducation & { iso3: string; sentence: string };

const GROUPS: HeGroup[] = ['health', 'education', 'services'];
/** Items whose unit is plain %, shown after the number. */
const PCT_UNIT = new Set(['stunting', 'measles_vaccination', 'primary_completion', 'lower_secondary_completion', 'out_of_school_primary', 'learning_poverty', 'adult_literacy', 'electricity_access', 'basic_water', 'basic_sanitation']);

export const HealthEducationPanel: React.FC<{ iso3: string; countryName: string }> = ({ iso3, countryName }) => {
  const [reply, setReply] = useState<Reply | null>(null);
  const [error, setError] = useState<string | null>(null);
  const t = useT(PANELS);
  const tx = useTx();

  useEffect(() => {
    let live = true;
    setReply(null);
    setError(null);
    fetch(`/api/health-education/${encodeURIComponent(iso3)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((b: Reply) => live && setReply(b))
      .catch((e: Error) => live && setError(e.message));
    return () => {
      live = false;
    };
  }, [iso3]);

  const label = (id: string) => t(`he_${id}` as 'he_title');
  const digits = (id: string) => HE_ITEMS.find((i) => i.id === id)?.digits ?? 1;
  const show = (id: string, v: number) => (PCT_UNIT.has(id) ? `${v.toFixed(digits(id))}%` : `${v.toFixed(digits(id))} ${t(`he_u_${id}` as 'he_title')}`);
  const change = (f: HeFigure) => {
    if (f.change === undefined || !f.earlier) return <span className="text-slate-500 dark:text-slate-400">{t('he_noEarlier')}</span>;
    const sign = f.change > 0 ? '+' : '';
    const word = f.direction === 'better' ? t('he_better') : f.direction === 'worse' ? t('he_worse') : f.direction === 'same' ? t('he_same') : '';
    const cls = f.direction === 'better' ? 'text-emerald-700 dark:text-emerald-400' : f.direction === 'worse' ? 'text-red-700 dark:text-red-400' : '';
    return (
      <span className={cls} data-he-direction={f.direction ?? 'none'}>
        {sign}
        {f.change.toFixed(digits(f.id))}
        {word ? ` (${word})` : ''}
      </span>
    );
  };

  return (
    <section className="ui-panel" data-health-education="true">
      <header className="ui-panel-header">
        <h2 className="ui-section-title flex items-center gap-2">
          <HeartPulse className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          {t('he_title', { country: countryName })}
          <ValidationBadge id="health_education" />
          {reply && reply.figures.length > 0 && (
            <button
              type="button"
              className="ui-btn ml-auto text-xs"
              data-explain-panel="true"
              onClick={() =>
                explainInChat({
                  kind: 'panel',
                  label: `Health, education and basic services, ${countryName}`,
                  value: reply.sentence,
                  source: reply.sources,
                  asOf: String(Math.max(...reply.figures.map((f) => f.latest.year))),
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
        <p className="ui-label">{t('he_intro')}</p>
      </header>
      <div className="p-4 space-y-3">
        {!reply && !error && <p className="ui-body">{t('c_loading')}</p>}
        {error && <p className="text-sm text-amber-700 dark:text-amber-400">{t('c_couldNotRead', { what: t('he_what'), error })}</p>}
        {reply && !reply.figures.length && (
          <p className="text-sm text-amber-700 dark:text-amber-400" data-missing="true">
            {t('c_missingReason', { reason: tx(reply.allMissing || '') })}
          </p>
        )}
        {reply &&
          reply.figures.length > 0 &&
          GROUPS.map((g) => {
            const rows = reply.figures.filter((f) => f.group === g);
            if (!rows.length) return null;
            return (
              <div key={g} className="overflow-x-auto" data-he-group={g}>
                <h3 className="ui-label">{t(`he_${g}` as 'he_health')}</h3>
                <table className="text-xs w-full">
                  <thead>
                    <tr className="text-slate-500 dark:text-slate-400">
                      <th scope="col" className="text-left font-normal" />
                      <th scope="col" className="text-right font-normal px-2">{t('he_colLatest')}</th>
                      <th scope="col" className="text-right font-normal px-2">{t('he_colEarlier')}</th>
                      <th scope="col" className="text-right font-normal px-2">{t('he_colChange')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((f) => (
                      <tr key={f.id} data-he-row={f.id}>
                        <th scope="row" className="text-left font-normal pr-3 py-0.5">{label(f.id)}</th>
                        <td className="text-right tabular-nums px-2">
                          {show(f.id, f.latest.value)} ({f.latest.year})
                        </td>
                        <td className="text-right tabular-nums px-2">{f.earlier ? `${show(f.id, f.earlier.value)} (${f.earlier.year})` : ''}</td>
                        <td className="text-right tabular-nums px-2">{change(f)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          })}
        {reply && reply.figures.length > 0 && reply.missing.length > 0 && (
          <p className="text-xs text-amber-700 dark:text-amber-400" data-he-missing="true">
            {t('he_missingList', { list: reply.missing.map(label).join(', ') })}
          </p>
        )}
        {reply && (
          <>
            <p className="text-xs text-slate-500 dark:text-slate-400">{t('he_spendingNote')}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t('he_methodText')} {t('c_sources', { sources: tx(reply.sources) })}
            </p>
          </>
        )}
      </div>
    </section>
  );
};
