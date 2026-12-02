import React from 'react';
import { Landmark } from 'lucide-react';
import type { OpenDataSnapshot } from '../types/council';
import { capacityRows } from '../utils/stateCapacity';
import { useT, useTx } from '../i18n/useLang';
import { PANELS } from '../i18n/messages/panels';

/**
 * Country Research > Charts and tools > Can it be carried out (src/utils/stateCapacity.ts): tax
 * revenue beside the income-group figure, the tax mix, budget execution and informal employment,
 * from the country's saved snapshot. Every row is a live figure with its source or Missing with the
 * reason. No AI and no estimate.
 */
export const CapacityPanel: React.FC<{ countryName: string; snapshot?: OpenDataSnapshot | null }> = ({ countryName, snapshot }) => {
  const t = useT(PANELS);
  const tx = useTx();
  const rows = snapshot ? capacityRows(snapshot) : [];
  return (
    <section className="ui-panel" data-capacity="true">
      <header className="ui-panel-header">
        <h2 className="ui-section-title flex items-center gap-2">
          <Landmark className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          {t('cc_title', { country: countryName })}
        </h2>
        <p className="ui-label">{t('cc_intro')}</p>
      </header>
      <div className="p-4">
        {!rows.length ? (
          <p className="ui-body" data-missing="true">{t('cc_none')}</p>
        ) : (
          <dl className="divide-y divide-slate-100 dark:divide-slate-800">
            {rows.map((r) => (
              <div key={r.id} className="py-2 grid gap-1 sm:grid-cols-[minmax(0,16rem)_minmax(0,1fr)]" data-capacity-row={r.id} data-missing={r.value === null ? 'true' : undefined}>
                <dt className="text-sm font-medium">{tx(r.label)}</dt>
                <dd className="text-sm">
                  {r.value !== null ? (
                    <>
                      <span className="font-semibold [font-variant-numeric:tabular-nums]">{r.value}</span>
                      <span className="text-xs text-slate-500 dark:text-slate-400"> · {r.source}</span>
                      <p className="text-xs text-slate-600 dark:text-slate-300">{tx(r.note)}</p>
                    </>
                  ) : (
                    <p className="text-xs text-amber-700 dark:text-amber-400">{tx(r.note)}</p>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </section>
  );
};
