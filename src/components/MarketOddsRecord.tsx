/**
 * Menu > Models & validation > Track record > Prediction-market calibration (Wolfers lens W2): how
 * the Polymarket odds the app shows turned out once each contract settled. See src/utils/marketOdds.ts.
 */
import React, { useEffect, useState } from 'react';
import type { OddsSummary } from '../utils/marketOdds';

const pct = (v: number) => `${Math.round(v * 100)}%`;

export function MarketOddsRecord() {
  const [data, setData] = useState<(OddsSummary & { sentence: string }) | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    fetch('/api/market-odds/calibration')
      .then(async (r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((j) => live && setData(j))
      .catch((e) => live && setError(`Could not load the market calibration (${e?.message || e}).`));
    return () => {
      live = false;
    };
  }, []);
  return (
    <section data-market-odds-record className="space-y-2 pt-3 border-t border-slate-200 dark:border-slate-800">
      <h3 className="ui-section-title">Prediction-market calibration</h3>
      <p className="text-xs text-slate-500 dark:text-slate-400">
        If the crowd&apos;s odds are well calibrated, contracts priced near 30% should happen about 30% of the time. The daily run saves the price of every open Polymarket contract the app reads, then scores each one on its price from at least a week before it settled.
      </p>
      {error && <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>}
      {data && <p className="text-xs text-slate-600 dark:text-slate-300" data-market-odds-summary>{data.sentence}</p>}
      {data && data.bands.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-xs tabular-nums">
            <thead className="text-left text-slate-500 dark:text-slate-400">
              <tr>
                <th className="py-1 pr-2 font-normal">Price band</th>
                <th className="py-1 pr-2 font-normal">Contracts</th>
                <th className="py-1 pr-2 font-normal">Average price</th>
                <th className="py-1 font-normal">Share that happened</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {data.bands.map((b) => (
                <tr key={b.from} data-odds-band={b.from}>
                  <td className="py-1 pr-2">
                    {pct(b.from)} to {pct(b.to)}
                  </td>
                  <td className="py-1 pr-2">{b.n}</td>
                  <td className="py-1 pr-2">{pct(b.meanP)}</td>
                  <td className="py-1">{pct(b.share)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="text-xs text-slate-500 dark:text-slate-400">
        Kept in data/local/validation/market-odds.json on this computer only: Polymarket&apos;s terms give a personal licence. Market prices, not forecasts by the app.
      </p>
    </section>
  );
}
