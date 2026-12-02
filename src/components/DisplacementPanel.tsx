import React, { useEffect, useState } from 'react';
import { Tent } from 'lucide-react';
import { ValidationBadge } from './ValidationBadge';
import type { Displacement, DisplacementCount } from '../utils/displacement';
import { explainInChat } from '../utils/explainHandoff';
import { useT, useTx } from '../i18n/useLang';
import { PANELS } from '../i18n/messages/panels';

/**
 * Country Research > Charts and tools > Displacement (PP4, src/utils/displacement.ts): refugees and
 * asylum seekers the country hosts, people displaced inside it and its people abroad, from UNHCR
 * (CC BY 4.0, with a link to the UNHCR terms as they ask).
 */

type Reply = Displacement & { iso3: string; sentence: string };

const fmt = (n: number) => n.toLocaleString();

export const DisplacementPanel: React.FC<{ iso3: string; countryName: string }> = ({ iso3, countryName }) => {
  const [reply, setReply] = useState<Reply | null>(null);
  const [error, setError] = useState<string | null>(null);
  const t = useT(PANELS);
  const tx = useTx();

  useEffect(() => {
    let live = true;
    setReply(null);
    setError(null);
    fetch(`/api/displacement/${encodeURIComponent(iso3)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((b: Reply) => live && setReply(b))
      .catch((e: Error) => live && setError(e.message));
    return () => {
      live = false;
    };
  }, [iso3]);

  const line = (key: 'dp_hosted' | 'dp_idps' | 'dp_abroad', c: DisplacementCount | undefined, note: 'dp_hostedNote' | 'dp_idpsNote' | 'dp_abroadNote') => (
    <li data-dp={key}>
      <span className="font-medium">{t(key)}:</span>{' '}
      {c ? (
        <>
          {t('dp_people', { n: fmt(c.value), year: String(c.year) })}
          {c.per1000 !== undefined && <> {t('dp_per1000', { v: c.per1000.toFixed(1) })}</>}
          {c.earlier && <> {t('dp_earlier', { n: fmt(c.earlier.value), year: String(c.earlier.year) })}</>}
        </>
      ) : (
        <span className="text-amber-700 dark:text-amber-400">{t('dp_noFigure')}</span>
      )}
      <div className="text-slate-500 dark:text-slate-400">{t(note)}</div>
    </li>
  );

  return (
    <section className="ui-panel" data-displacement="true">
      <header className="ui-panel-header">
        <h2 className="ui-section-title flex items-center gap-2">
          <Tent className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          {t('dp_title', { country: countryName })}
          <ValidationBadge id="displacement" />
          {reply?.latestYear !== undefined && (
            <button
              type="button"
              className="ui-btn ml-auto text-xs"
              data-explain-panel="true"
              onClick={() =>
                explainInChat({
                  kind: 'panel',
                  label: `Displacement, ${countryName}`,
                  value: reply.sentence,
                  source: reply.sources,
                  asOf: String(reply.latestYear),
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
        <p className="ui-label">{t('dp_intro')}</p>
      </header>
      <div className="p-4 space-y-3">
        {!reply && !error && <p className="ui-body">{t('c_loading')}</p>}
        {error && <p className="text-sm text-amber-700 dark:text-amber-400">{t('c_couldNotRead', { what: t('dp_what'), error })}</p>}
        {reply && reply.latestYear === undefined && (
          <p className="text-sm text-amber-700 dark:text-amber-400" data-missing="true">
            {t('c_missingReason', { reason: tx(reply.missing || '') })}
          </p>
        )}
        {reply && reply.latestYear !== undefined && (
          <ul className="text-xs space-y-1.5" data-dp-lines="true">
            {line('dp_hosted', reply.hosted, 'dp_hostedNote')}
            {line('dp_idps', reply.idps, 'dp_idpsNote')}
            {line('dp_abroad', reply.abroad, 'dp_abroadNote')}
            {reply.returned && reply.returned.value > 0 && <li>{t('dp_returned', { n: fmt(reply.returned.value), year: String(reply.returned.year) })}</li>}
            {reply.stateless && reply.stateless.value > 0 && <li>{t('dp_stateless', { n: fmt(reply.stateless.value), year: String(reply.stateless.year) })}</li>}
          </ul>
        )}
        {reply && (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t('dp_methodText')} {t('c_sources', { sources: tx(reply.sources) })}{' '}
            <a href={reply.termsUrl} target="_blank" rel="noopener noreferrer" className="underline">
              {t('dp_terms')}
            </a>
          </p>
        )}
      </div>
    </section>
  );
};
