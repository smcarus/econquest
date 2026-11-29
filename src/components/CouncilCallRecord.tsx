/**
 * Menu > Models & validation > Track record > Council call record (Wolfers lens W1): every full
 * council report a model wrote, with its stated chance that the currency is weaker against the US
 * dollar in 91 days, scored once the 91 days are up. See src/utils/councilCalls.ts.
 * Loaded only when the track record is opened.
 */
import React, { useEffect, useState } from 'react';
import type { CallScore, CouncilRecordSummary } from '../utils/councilCalls';

interface Row {
  at: string;
  iso3: string;
  countryName: string;
  currency: string;
  verdict: string;
  model: string;
  weakerProb?: number | null;
  score: CallScore;
}

interface Reply {
  rows: Row[];
  summary: CouncilRecordSummary;
  sentence: string;
  chainOk: boolean;
  badLines: number;
}

const pct = (v: number) => `${Math.round(v * 100)}%`;

function result(s: CallScore): { text: string; cls: string } {
  if (s.status === 'open') return { text: `Open until ${s.due}`, cls: 'text-slate-500 dark:text-slate-400' };
  if (s.status === 'missing') return { text: `Missing: ${s.reason}`, cls: 'text-amber-700 dark:text-amber-300' };
  const moved = `${s.weaker ? 'weaker' : 'not weaker'} (${s.changePct > 0 ? '+' : ''}${s.changePct.toFixed(1)}% units per USD)`;
  if (!s.stated) return { text: `${moved}; no chance stated, nothing to score`, cls: 'text-slate-500 dark:text-slate-400' };
  const better = s.stated.brier < s.baseBrier;
  return { text: `${moved}; Brier ${s.stated.brier} against ${s.baseBrier} for the base rate (${pct(s.baseRate)} weaker in the past five years)`, cls: better ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400' };
}

export function CouncilCallRecord() {
  const [data, setData] = useState<Reply | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    fetch('/api/council/track-record')
      .then(async (r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((j) => live && setData(j))
      .catch((e) => live && setError(`Could not load the council call record (${e?.message || e}).`));
    return () => {
      live = false;
    };
  }, []);
  return (
    <section data-council-call-record className="space-y-2 pt-3 border-t border-slate-200 dark:border-slate-800">
      <h3 className="ui-section-title">Council call record</h3>
      <p className="text-xs text-slate-500 dark:text-slate-400">
        Each full council report a model writes states its chance that the country&apos;s currency is weaker against the US dollar 91 days later. That chance is written down when the report is written and scored when the 91 days are up, against how often the currency weakened in the five years before (Brier score, lower is better).
      </p>
      {error && <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>}
      {data && (
        <p className="text-xs text-slate-600 dark:text-slate-300" data-council-record-summary>
          {data.sentence}
        </p>
      )}
      {data && !data.chainOk && <p className="text-xs text-rose-600 dark:text-rose-400">The record file has been changed since it was written: the hash chain does not match{data.badLines ? ` (${data.badLines} unreadable lines)` : ''}.</p>}
      {data && data.rows.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="text-left text-slate-500 dark:text-slate-400">
              <tr>
                <th className="py-1 pr-2 font-normal">Report</th>
                <th className="py-1 pr-2 font-normal">Chance weaker</th>
                <th className="py-1 font-normal">Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {data.rows.map((r) => {
                const res = result(r.score);
                return (
                  <tr key={`${r.iso3}-${r.at}`} data-council-call={r.score.status}>
                    <td className="py-1 pr-2 align-top">
                      <span className="block">
                        {r.countryName} ({r.currency}), {r.at.slice(0, 10)}
                      </span>
                      <span className="block text-slate-400 dark:text-slate-500">{r.model}</span>
                    </td>
                    <td className="py-1 pr-2 align-top whitespace-nowrap">{typeof r.weakerProb === 'number' ? pct(r.weakerProb) : 'Missing'}</td>
                    <td className={`py-1 align-top ${res.cls}`}>{res.text}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <p className="text-xs text-slate-500 dark:text-slate-400">
        Kept in data/local/validation/council-calls.jsonl, one line per country per day, each chained by hash to the one before. Scores are worked out from the saved exchange rates each time this opens, so no line is ever edited. This is the app&apos;s own record, not a pre-registered test.
      </p>
    </section>
  );
}
