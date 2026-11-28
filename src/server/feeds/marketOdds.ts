/**
 * Prediction-market calibration inputs (src/utils/marketOdds.ts). Daily step world:market_odds saves
 * today's price of every open contract on the Polymarket events list and asks Gamma which of the
 * saved contracts have settled. Kept in data/local/validation/market-odds.json (this computer only).
 * At most every 12 hours.
 */
import fs from 'fs';
import path from 'path';
import { DATA_DIR } from '../config';
import { describeNetworkError } from '../../utils/connectionCheck';
import { fetchWithTimeout } from '../http';
import { writeFileAtomic } from '../../utils/atomicWrite';
import { POLYMARKET_EVENTS_URL, marketsToCheck, mergeOdds, parseEventsList, parseSettled, polymarketMarketsUrl, type MarketOddsFile, type Settlement } from '../../utils/marketOdds';

const HOUR = 60 * 60 * 1000;
const TIMEOUT_MS = 60_000;
const BATCH = 20;
export const marketOddsPath = () => path.join(DATA_DIR, 'local', 'validation', 'market-odds.json');

export function loadMarketOdds(): MarketOddsFile | null {
  try {
    const x = JSON.parse(fs.readFileSync(marketOddsPath(), 'utf8'));
    return x?.version === 1 && Array.isArray(x.snapshots) ? { settled: {}, ...x } : null;
  } catch {
    return null;
  }
}

async function getJson(url: string, what: string, problems: string[]): Promise<unknown | null> {
  try {
    const res = await fetchWithTimeout(url, TIMEOUT_MS);
    if (!res.ok) {
      problems.push(`${what} refused (HTTP ${res.status})`);
      return null;
    }
    return await res.json();
  } catch (e) {
    problems.push(`${what}: ${describeNetworkError(e, TIMEOUT_MS)}`);
    return null;
  }
}

export async function fetchMarketOdds(opts: { force?: boolean } = {}): Promise<MarketOddsFile | null> {
  const cur = loadMarketOdds();
  if (!opts.force && cur?.pulledAt && Date.now() - Date.parse(cur.pulledAt) < 12 * HOUR) return cur;
  const now = new Date();
  const today = now.toISOString().slice(0, 10);
  const problems: string[] = [];
  const events = await getJson(POLYMARKET_EVENTS_URL, 'Polymarket events list', problems);
  const fresh = events ? parseEventsList(events, today) : [];
  if (events && !fresh.length) problems.push('Polymarket answered, but no open contract with a price could be read');
  const settled: Record<string, Settlement> = {};
  const ids = cur ? marketsToCheck(cur, today) : [];
  for (let i = 0; i < ids.length; i += BATCH) {
    const got = await getJson(polymarketMarketsUrl(ids.slice(i, i + BATCH)), 'Polymarket markets', problems);
    if (got) Object.assign(settled, parseSettled(got, today));
  }
  if (!events && !cur) return null;
  const next = mergeOdds(cur, fresh, settled, now.toISOString(), problems);
  try {
    fs.mkdirSync(path.dirname(marketOddsPath()), { recursive: true });
    writeFileAtomic(marketOddsPath(), JSON.stringify(next));
  } catch {
    // keep going; the next run tries again
  }
  return next;
}
