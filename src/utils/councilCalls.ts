/**
 * Council call record (Wolfers lens W1, Sam 2026-11-28): the full council's calls are written down
 * when a model writes the report and scored once their window ends, like any other forecaster.
 *
 *   What is kept   each finished council run a model wrote: the date, the country and its currency,
 *                  the verdict, the composite risk score, every agent's stance (BULLISH, BEARISH or
 *                  NEUTRAL) and confidence, and the model named in the report; only the first report
 *                  for a country on a day, so repeated runs do not count one view many times. Server only appends,
 *                  in data/local/validation/council-calls.jsonl, each line hashed over the one before
 *                  (src/utils/councilCallsStore.ts), so a line cannot be changed afterwards unseen.
 *   The question   the council's final step is asked one thing it can be scored on: the chance, 0 to
 *                  100%, that the country's currency is weaker against the US dollar 91 days later
 *                  (Sam's card, 2026-11-28). Units per US dollar on the first published day on or
 *                  after the call, against the first published day on or after the call plus 91 days
 *                  (ECB reference rates, or the central bank's own daily rate where the app keeps one).
 *   Score          the Brier score of that chance, 0 best, 1 worst. Baseline: the base rate, the
 *                  share of 91-day windows in the five years before the call in which the currency
 *                  weakened, and its Brier score on the same cases. Skill = base-rate Brier minus
 *                  council Brier (positive = better than the base rate). The agents' stances are kept
 *                  with each call for reading, not scored: they were never told what they refer to.
 *   Not claimed    a handful of scored calls is what luck gives; under MIN_SCORED the summary says
 *                  too few to lean on. A scored record says how the council's calls turned out, not
 *                  that they will. The record is the app's own: it is not a pre-registered test and
 *                  does not enter the Holm correction.
 *
 * Browser-safe, pure. Scores are worked out on read from the saved exchange rates, so a call is
 * never edited to add its outcome.
 */

export const COUNCIL_CALLS_VERSION = 1;
export const CALL_WINDOW_DAYS = 91;
export const BASE_YEARS = 5;
/** Below this many scored calls the summary says too few to lean on (the same count as the forward record's review rule). */
export const MIN_SCORED = 12;

export type Stance = 'BULLISH' | 'BEARISH' | 'NEUTRAL';

export interface CouncilCallBody {
  kind: 'council_call';
  v: number;
  /** When the report was written (ISO time). */
  at: string;
  iso3: string;
  countryName: string;
  currency: string;
  reportId: string;
  model: string;
  verdict: string;
  compositeRisk: number | null;
  agents: Array<{ id: string; name: string; stance: Stance; confidence: number | null }>;
  /** The chance the model gave that the currency is weaker against the US dollar in 91 days, when asked for one. */
  weakerProb?: number | null;
}

export interface CouncilCallLine extends CouncilCallBody {
  hash: string;
}

export interface FxPoint {
  date: string;
  value: number;
}

export type CallScore =
  | { status: 'open'; due: string }
  | { status: 'missing'; reason: string }
  | {
      status: 'scored';
      due: string;
      start: FxPoint;
      end: FxPoint;
      weaker: boolean;
      changePct: number;
      baseRate: number;
      baseBrier: number;
      stated: { p: number; brier: number; hit: boolean } | null;
    };

const DAY = 86_400_000;
export const addDays = (d: string, n: number): string => new Date(Date.parse(`${d.slice(0, 10)}T00:00:00Z`) + n * DAY).toISOString().slice(0, 10);
export const brier = (p: number, happened: boolean): number => (p - (happened ? 1 : 0)) ** 2;
const r4 = (v: number) => Number(v.toFixed(4));

/** First point on or after `date` (points oldest first). */
function onOrAfter(points: FxPoint[], date: string): FxPoint | null {
  let lo = 0;
  let hi = points.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (points[mid].date < date) lo = mid + 1;
    else hi = mid;
  }
  return points[lo] ?? null;
}

/** Share of 91-day windows starting in the BASE_YEARS before `date` (and ending before it) in which the rate rose. */
export function weakerBaseRate(points: FxPoint[], date: string): { rate: number; windows: number } | null {
  const from = addDays(date, -Math.round(BASE_YEARS * 365.25));
  let n = 0;
  let up = 0;
  for (const p of points) {
    if (p.date < from) continue;
    const endDay = addDays(p.date, CALL_WINDOW_DAYS);
    if (endDay > date.slice(0, 10)) break;
    const e = onOrAfter(points, endDay);
    if (!e || e.date > date.slice(0, 10)) break;
    n++;
    if (e.value > p.value) up++;
  }
  return n >= 250 ? { rate: up / n, windows: n } : null;
}

/** Scores one call against the currency's daily rates (units per US dollar, oldest first). */
export function scoreCall(call: CouncilCallBody, points: FxPoint[] | null, today: string): CallScore {
  const day = call.at.slice(0, 10);
  const due = addDays(day, CALL_WINDOW_DAYS);
  if (due > today) return { status: 'open', due };
  if (!points?.length) return { status: 'missing', reason: `no daily exchange rate history for ${call.currency || 'this currency'}` };
  const start = onOrAfter(points, day);
  const end = onOrAfter(points, due);
  if (!start || start.date > addDays(day, 7)) return { status: 'missing', reason: `no published rate within a week of the call (${day})` };
  if (!end || end.date > addDays(due, 7)) return due > addDays(today, -8) ? { status: 'open', due } : { status: 'missing', reason: `no published rate within a week of ${due}` };
  const base = weakerBaseRate(points, day);
  if (!base) return { status: 'missing', reason: `fewer than about a year of rates before the call to set the base rate` };
  const weaker = end.value > start.value;
  const p = typeof call.weakerProb === 'number' && Number.isFinite(call.weakerProb) && call.weakerProb >= 0 && call.weakerProb <= 1 ? call.weakerProb : null;
  return {
    status: 'scored',
    due,
    start,
    end,
    weaker,
    changePct: r4(((end.value - start.value) / start.value) * 100),
    baseRate: r4(base.rate),
    baseBrier: r4(brier(base.rate, weaker)),
    stated: p === null ? null : { p, brier: r4(brier(p, weaker)), hit: p === 0.5 ? false : (p > 0.5) === weaker },
  };
}

export interface CouncilRecordSummary {
  calls: number;
  open: number;
  missing: number;
  scored: number;
  /** Scored calls that carry a stated chance (reports written before the question was asked have none). */
  statedCalls: number;
  statedBrier: number | null;
  statedBaseBrier: number | null;
  /** Base-rate Brier minus council Brier; positive = better than the base rate. */
  skill: number | null;
  /** Share of stated calls on the right side of 50%. */
  hitRate: number | null;
  tooFew: boolean;
}

const mean = (xs: number[]): number | null => (xs.length ? r4(xs.reduce((a, b) => a + b, 0) / xs.length) : null);

export function summariseCouncilCalls(scores: CallScore[]): CouncilRecordSummary {
  const scored = scores.filter((s): s is Extract<CallScore, { status: 'scored' }> => s.status === 'scored');
  const stated = scored.filter((s) => s.stated);
  const statedBrier = mean(stated.map((s) => s.stated!.brier));
  const statedBaseBrier = mean(stated.map((s) => s.baseBrier));
  return {
    calls: scores.length,
    open: scores.filter((s) => s.status === 'open').length,
    missing: scores.filter((s) => s.status === 'missing').length,
    scored: scored.length,
    statedCalls: stated.length,
    statedBrier,
    statedBaseBrier,
    skill: statedBrier !== null && statedBaseBrier !== null ? r4(statedBaseBrier - statedBrier) : null,
    hitRate: mean(stated.map((s) => (s.stated!.hit ? 1 : 0))),
    tooFew: stated.length < MIN_SCORED,
  };
}

const pct = (v: number | null) => (v === null ? 'Missing' : `${Math.round(v * 100)}%`);

/** One plain line for the track record and under a council report. */
export function councilRecordSentence(s: CouncilRecordSummary): string {
  if (!s.calls) return "No council calls recorded yet. From now on, each council report a model writes gives the chance that the country's currency is weaker against the US dollar in 91 days, and that chance is scored when the 91 days are up.";
  const head = `${s.calls} council report${s.calls === 1 ? '' : 's'} recorded, ${s.scored} scored, ${s.open} still open${s.missing ? `, ${s.missing} cannot be scored` : ''}.`;
  if (!s.statedCalls) return `${head} None with a stated chance has reached its 91 days yet, so nothing can be said about how good the calls are.`;
  const verdict = s.skill === null ? '' : s.skill > 0 ? 'better than' : s.skill < 0 ? 'worse than' : 'the same as';
  return `${head} The council's stated chance of a weaker currency scored ${s.statedBrier} against ${s.statedBaseBrier} for the past pattern alone (Brier score, lower is better), ${verdict} the past pattern; it was on the right side of 50% in ${pct(s.hitRate)} of ${s.statedCalls} calls.${s.tooFew ? ` Too few scored calls to lean on (fewer than ${MIN_SCORED}); this many hits or misses is what luck alone gives.` : ''}`;
}

const STANCES = new Set<Stance>(['BULLISH', 'BEARISH', 'NEUTRAL']);

/** The line to append for a finished council run, or null when no model wrote the report or no currency is known. */
export function callFromRun(run: {
  iso3: string;
  countryName: string;
  openData?: { currencyCode?: string } | null;
  subAgents?: Array<{ agentId: string; agentName: string; stance: string; confidence: number }>;
  supremeCouncil?: { fromModel?: boolean; reportId: string; decisionVerdict: string; compositeRiskScore: number; currencyWeakerChancePct?: number | null } | null;
}, model: string, at = new Date().toISOString()): CouncilCallBody | null {
  const sc = run.supremeCouncil;
  if (!sc?.fromModel) return null;
  const currency = String(run.openData?.currencyCode || '').toUpperCase();
  if (!currency || currency === 'USD') return null;
  return {
    kind: 'council_call',
    v: COUNCIL_CALLS_VERSION,
    at,
    iso3: run.iso3,
    countryName: run.countryName,
    currency,
    reportId: sc.reportId,
    model,
    verdict: sc.decisionVerdict,
    compositeRisk: Number.isFinite(sc.compositeRiskScore) ? sc.compositeRiskScore : null,
    agents: (run.subAgents || []).map((a) => ({
      id: a.agentId,
      name: a.agentName,
      stance: (STANCES.has(a.stance as Stance) ? a.stance : 'NEUTRAL') as Stance,
      confidence: Number.isFinite(a.confidence) ? a.confidence : null,
    })),
    weakerProb: typeof sc.currencyWeakerChancePct === 'number' && Number.isFinite(sc.currencyWeakerChancePct) ? Number((sc.currencyWeakerChancePct / 100).toFixed(4)) : null,
  };
}
