/**
 * Markets and trading switch (Menu > Settings > On and off switches). Policy offices can
 * read trade ideas and prediction markets beside policy work as speculation, so an administrator
 * can turn the trading screens off for everyone; MARKETS_LOCK=on in .env keeps them off.
 *
 * Off hides, and never deletes: the run of the full council with its trade verdict, the Markets &
 * signals section, My holdings, the trading report tabs and templates, the surprise index card and
 * the trader tools on the Tools page. Track records, including the scored Polymarket and Kalshi
 * prices in Models & validation, stay: they are evidence, not trade ideas.
 *
 * Browser-safe, pure.
 */
import type { ReportTemplate } from '../data/navigation';

/** Research sections (shared names and one country's old tab id) hidden when the switch is off. */
export const MARKET_SECTIONS: readonly string[] = ['markets', 'macro'];

/** Tools page entries hidden when off (src/data/toolsCatalog.ts ids). */
export const MARKET_TOOL_IDS: readonly string[] = ['marketedge', 'divergences', 'country_marketedge', 'surprises', 'book', 'holdings_signals'];

/** Tools page groups hidden when off. */
export const MARKET_TOOL_CATEGORIES: readonly string[] = ['portfolio'];

/** Hidden-desk groups on the Tools page hidden when off (by title). */
export const MARKET_HIDDEN_GROUPS: readonly string[] = ['Markets and trading', 'Portfolio'];

/** One country's Charts and tools tools hidden when off (src/utils/countryTools.ts anchors). */
export const MARKET_COUNTRY_TOOLS: readonly string[] = ['tool-surprises'];

/** Reports tabs hidden when off (src/components/WorkspacePage.tsx ids). */
export const MARKET_REPORT_TABS: readonly string[] = ['signoff', 'council'];

/** Desks inside a remaining Reports tab hidden when off. */
export const MARKET_DESKS: readonly string[] = ['ic_pitchbook_dossier_exporter', 'persona_guided_playbook_cockpit'];

/** Memo templates hidden when off: the ones written for investors and clients. */
export const MARKET_TEMPLATES: readonly ReportTemplate[] = ['ic', 'client', 'book', 'client_review'];

/** Keeps the items whose id is not on the hidden list while markets are off. */
export function withoutMarkets<T>(items: readonly T[], marketsOn: boolean, hidden: readonly string[], id: (x: T) => string): T[] {
  return marketsOn ? [...items] : items.filter((x) => !hidden.includes(id(x)));
}
