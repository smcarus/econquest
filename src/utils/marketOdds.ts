/**
 * Prediction-market calibration (Wolfers lens W2, Sam 2026-11-28): how well the crowd odds the app
 * shows have turned out. Once a day the app saves the price of every open Polymarket contract on its
 * events list (the same Gamma API list the country snapshot reads), and later checks which have
 * settled. Kept on this computer only (data/local/validation/market-odds.json): Polymarket's terms
 * give a personal licence.
 *
 *   Which price    for each settled contract, the last price saved at least SCORE_LEAD_DAYS before
 *                  the day it settled, so the score is of a forecast, not of a price that already
 *                  knew the answer. A contract with no such price is not scored.
 *   Score          Brier score of that price for the contract's first outcome (usually "Yes"), and
 *                  a calibration table: in each 10-point price band, the average price against the
 *                  share that happened. Baseline: a flat 50% (Brier 0.25). Under MIN_SCORED
 *                  contracts the summary says too few to lean on.
 *   Settled        Gamma reports the contract closed, with the first outcome's price at 0.99 or
 *                  more (happened) or 0.01 or less (did not). Anything else is still open.
 *
 * Browser-safe, pure.
 */

export const SCORE_LEAD_DAYS = 7;
export const MIN_SCORED = 30;
export const KEEP_SNAPSHOTS = 40_000;
export const POLYMARKET_EVENTS_URL = 'https://gamma-api.polymarket.com/events?limit=100&active=true&closed=false';
/** Gamma markets by id, a few at a time (repeated id parameters). */
export const polymarketMarketsUrl = (ids: string[]) => `https://gamma-api.polymarket.com/markets?${ids.map((i) => `id=${encodeURIComponent(i)}`).join('&')}`;

export interface OddsSnapshot {
  day: string;
  marketId: string;
  eventId: string;
  question: string;
  outcome: string;
  /** Price of the first outcome, 0-1. */
  p: number;
  endDate?: string;
}

export interface Settlement {
  happened: boolean;
  /** First day the app saw it settled. */
  seen: string;
}

export interface MarketOddsFile {
  version: 1;
  snapshots: OddsSnapshot[];
  settled: Record<string, Settlement>;
  pulledAt?: string;
  problems?: string[];
}

export const EMPTY_ODDS: MarketOddsFile = { version: 1, snapshots: [], settled: {} };

const arr = (v: unknown): unknown[] | null => {
  if (Array.isArray(v)) return v;
  if (typeof v === 'string') {
    try {
      const x = JSON.parse(v);
      return Array.isArray(x) ? x : null;
    } catch {
      return null;
    }
  }
  return null;
};

/** One snapshot per open market on the Gamma events list. */
export function parseEventsList(json: unknown, day: string): OddsSnapshot[] {
  if (!Array.isArray(json)) return [];
  const out: OddsSnapshot[] = [];
  for (const ev of json as Array<Record<string, unknown>>) {
    const markets = Array.isArray(ev?.markets) ? (ev.markets as Array<Record<string, unknown>>) : [];
    for (const m of markets) {
      if (m?.closed === true) continue;
      const prices = arr(m?.outcomePrices);
      const outcomes = arr(m?.outcomes);
      const p = Number(prices?.[0]);
      const id = m?.id;
      if (id === undefined || id === null || !Number.isFinite(p) || p < 0 || p > 1) continue;
      out.push({
        day,
        marketId: String(id),
        eventId: String(ev?.id ?? ''),
        question: String(m?.question || ev?.title || '').trim().slice(0, 300),
        outcome: String(outcomes?.[0] ?? 'Yes'),
        p: Number(p.toFixed(4)),
        ...(typeof m?.endDate === 'string' ? { endDate: m.endDate.slice(0, 10) } : {}),
      });
    }
  }
  return out;
}

/** Settled markets from a Gamma markets reply. */
export function parseSettled(json: unknown, day: string): Record<string, Settlement> {
  const out: Record<string, Settlement> = {};
  if (!Array.isArray(json)) return out;
  for (const m of json as Array<Record<string, unknown>>) {
    if (m?.closed !== true || m?.id === undefined) continue;
    const p = Number(arr(m.outcomePrices)?.[0]);
    if (!Number.isFinite(p)) continue;
    if (p >= 0.99) out[String(m.id)] = { happened: true, seen: day };
    else if (p <= 0.01) out[String(m.id)] = { happened: false, seen: day };
  }
  return out;
}

/** Adds today's snapshots (one per market per day; earlier days kept) and new settlements (never replaced). */
export function mergeOdds(cur: MarketOddsFile | null, fresh: OddsSnapshot[], settled: Record<string, Settlement>, now: string, problems: string[] = []): MarketOddsFile {
  const base = cur ?? EMPTY_ODDS;
  const have = new Set(base.snapshots.map((s) => `${s.marketId}|${s.day}`));
  const snapshots = [...base.snapshots, ...fresh.filter((s) => !have.has(`${s.marketId}|${s.day}`))].slice(-KEEP_SNAPSHOTS);
  return { version: 1, snapshots, settled: { ...settled, ...base.settled }, pulledAt: now, problems };
}

/** Markets saved before, not settled yet, whose end date has passed (or have none): the ones to ask about. */
export function marketsToCheck(file: MarketOddsFile, today: string, max = 200): string[] {
  const last = new Map<string, OddsSnapshot>();
  for (const s of file.snapshots) last.set(s.marketId, s);
  return [...last.values()]
    .filter((s) => !file.settled[s.marketId] && (!s.endDate || s.endDate <= today))
    .map((s) => s.marketId)
    .slice(0, max);
}

const addDays = (d: string, n: number) => new Date(Date.parse(`${d}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
const r4 = (v: number) => Number(v.toFixed(4));

export interface ScoredMarket {
  marketId: string;
  question: string;
  outcome: string;
  p: number;
  priceDay: string;
  happened: boolean;
  brier: number;
}

export interface CalibrationBand {
  from: number;
  to: number;
  n: number;
  meanP: number;
  share: number;
}

export interface OddsSummary {
  saved: number;
  markets: number;
  settled: number;
  scored: number;
  brier: number | null;
  /** A flat 50% scores 0.25. */
  flatBrier: 0.25;
  bands: CalibrationBand[];
  tooFew: boolean;
  recent: ScoredMarket[];
}

export function scoreOdds(file: MarketOddsFile): OddsSummary {
  const byMarket = new Map<string, OddsSnapshot[]>();
  for (const s of file.snapshots) byMarket.set(s.marketId, [...(byMarket.get(s.marketId) || []), s]);
  const scored: ScoredMarket[] = [];
  for (const [id, set] of Object.entries(file.settled)) {
    const snaps = (byMarket.get(id) || []).filter((s) => s.day <= addDays(set.seen, -SCORE_LEAD_DAYS)).sort((a, b) => a.day.localeCompare(b.day));
    const s = snaps[snaps.length - 1];
    if (!s) continue;
    scored.push({ marketId: id, question: s.question, outcome: s.outcome, p: s.p, priceDay: s.day, happened: set.happened, brier: r4((s.p - (set.happened ? 1 : 0)) ** 2) });
  }
  const bands: CalibrationBand[] = [];
  for (let k = 0; k < 10; k++) {
    const lo = k / 10;
    const hi = (k + 1) / 10;
    const inBand = scored.filter((m) => m.p >= lo && (k === 9 ? m.p <= hi : m.p < hi));
    if (!inBand.length) continue;
    bands.push({ from: lo, to: hi, n: inBand.length, meanP: r4(inBand.reduce((a, m) => a + m.p, 0) / inBand.length), share: r4(inBand.filter((m) => m.happened).length / inBand.length) });
  }
  return {
    saved: file.snapshots.length,
    markets: byMarket.size,
    settled: Object.keys(file.settled).length,
    scored: scored.length,
    brier: scored.length ? r4(scored.reduce((a, m) => a + m.brier, 0) / scored.length) : null,
    flatBrier: 0.25,
    bands,
    tooFew: scored.length < MIN_SCORED,
    recent: scored.sort((a, b) => b.priceDay.localeCompare(a.priceDay)).slice(0, 20),
  };
}

export function oddsSentence(s: OddsSummary): string {
  if (!s.saved) return 'No Polymarket odds saved yet: the daily run saves them from now on and scores each contract once it settles.';
  const head = `${s.saved} daily prices saved for ${s.markets} contracts; ${s.settled} settled, ${s.scored} scored on a price from at least ${SCORE_LEAD_DAYS} days before.`;
  if (!s.scored) return `${head} Nothing can be said about calibration yet.`;
  return `${head} Brier score ${s.brier} against 0.25 for a flat 50% (lower is better).${s.tooFew ? ` Too few scored contracts to lean on (fewer than ${MIN_SCORED}).` : ''}`;
}
