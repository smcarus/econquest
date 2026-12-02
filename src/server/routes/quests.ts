/**
 * Quests (src/utils/quests.ts): read-only routes for Menu > Quests. Off unless QUESTS_ENABLED=on
 * (docs/QUESTS.md); while off, every route answers { enabled: false } and nothing else.
 *
 *   GET /api/quests        every valid Quest (approved first, then drafts) with status and horizon,
 *                          and their translated text (quests/translations/, roadmap QL1)
 *   GET /api/quests/:id    one Quest, its rule in words, and the latest value of each series it
 *                          reads, from the same feeds as Country Research > Charts and tools
 *
 * Private entries and practice (step 4), never published:
 *   POST /api/quests/:id/private   log a forecast on this computer (hashed, append-only)
 *   GET  /api/quests/private       your entries with their scores
 *   GET  /api/quests/class/:code   the class table for a class code (this server only)
 *   GET  /api/quests/:id/practice  a past window of the Quest's own length, answer hidden
 *   POST /api/quests/practice/:token  score a practice answer at once (kept in memory only)
 * Replays and term packs (classroom step Q5; src/utils/questReplays.ts), saved on this computer:
 *   GET  /api/quests/replays                       the replay packs, and my saved results
 *   GET  /api/quests/replays/:pack/:item/new       a past start for one replay item, answer hidden
 *   POST /api/quests/replays/answer/:token         score it at once and save it (data/local/quest-replays.jsonl)
 *
 * Results (step 5), kept in quests/resolutions.jsonl and written only by `npm run quests:resolve`:
 *   GET  /api/quests/results       every recorded line, whether the chain holds, each Quest's state
 *   GET  /api/quests/due           approved forecast Quests past their settle date with no result
 *                                  yet, each with the result the feeds give now (?drafts=1 also
 *                                  previews drafts, which are never recorded)
 *
 * Public entries (step 6), files in quests/entries/ entered by pull request:
 *   GET  /api/quests/:id/entries      before close only how many; after close each counted entry
 *                                     with its score, and the spread of answers
 *   GET  /api/quests/:id/draft-entry  ?login=&probability= (or level=, or position= for a Debate)
 *                                     &rationale=: the entry file and GitHub's prefilled "new file"
 *                                     page on QUESTS_REPO
 *
 * Contributor statistics (step 7), recomputed from the files on every call:
 *   GET  /api/quests/stats            the scoreboard and every contributor's statistics
 *
 * Debate Quests (step 9) take entries the same ways (a position and an argument, never scored). After
 * close, /:id/entries gives each argument; the app builds the evidence map with Claim Check
 * (src/utils/questDebate.ts). GET /api/quests/:id also gives a Debate's recorded opening brief
 * (quests/briefs/) and the results of the Forecast Quests it names as related.
 *
 * Replication and Signal Quests (step 10): a Replication entry gives the figure a script produced and
 * where the script is; it is matched against the app's figure once a maintainer records it. A Signal
 * entry is a pre-registered test (src/utils/questSignal.ts), public only, run once after close by
 * `npm run quests:run-tests`; after close, /:id/entries gives each test with its verdict and its
 * reading after the Holm correction across every test on record.
 *
 * Stance profiles (step 11): GET /api/quests/stances gives the axes and the profiles people signed
 * up with by their own pull request (quests/profiles/). Stances being set stay in the browser.
 *
 * Data API (roadmap L3a, docs/DATA_API.md), settled Forecast Quests with each counted public entry:
 *   GET  /api/quests/settled                 as JSON
 *   GET  /api/export/quests/forecasts.csv    as a table (also .xlsx); 404 QUESTS_OFF while Quests are off
 *
 * Maintainer dashboard (go-live checklist): GET /api/quests/maintainer, what needs doing now (file
 * problems, the results chain, results due, tests to run, drafts ready to approve, missing translations);
 * administrators only when sign-in is on.
 *
 * Digest (step 8):
 *   GET  /api/quests/digest           this week: closing soon, opening, results recorded, results due
 */
import type express from 'express';
import crypto from 'crypto';
import path from 'path';
import type { Account } from '../../utils/auth';
import { APP_ROOT, DATA_DIR } from '../config';
import type { SeriesSet } from '../../utils/seriesHistory';
import { questHorizon, questSeriesRefs, questSettlesOn, questStatus, questsEnabled, QUESTS_OFF_REASON, HORIZON_LABEL, type DebateQuest, type ForecastQuest, type Quest, type QuestLevel } from '../../utils/quests';
import { describeRule, type QuestSeriesRef as QuestSeriesRefLike } from '../../utils/questRules';
import { questSeriesDef } from '../../utils/questSeries';
import { appendReplayResult, checkQuests, loadLevels, loadPacks, loadQuests, loadReplayPacks, loadReplayResults, loadTranslations, replayResultsPath } from '../../utils/questStore';
import { replayAnswerProblems, replayQuestion, replaySummary, scoreReplay, type ReplayAnswer, type ReplayQuestion } from '../../utils/questReplays';
import { questLevel } from '../../utils/questLevels';
import { maintainerSummary } from '../../utils/questMaintainer';
import { translationKey } from '../../utils/questTranslations';
import { answerFor, classTable, countedEntries, entryProblems, replicationScore, practiceWindow, scoreEntry, scorePractice, type QuestEntry, type QuestEntryInput } from '../../utils/questEntries';
import { appendEntry, entryFilePath, loadEntries } from '../../utils/questEntryStore';
import { scoreLevel, scoreProbability, type Point } from '../../utils/questScoring';
import type { OfficialHistoryFile } from '../../utils/officialHistory';
import { describeOutcome, resolveForecast, resultState, type ResolutionLine, type SeriesData } from '../../utils/questResolve';
import { loadResolutions, resolutionsPath } from '../../utils/questResolveStore';
import type { EntryQuest, EntryScore } from '../../utils/questEntries';
import { readBrief } from '../../utils/questBriefStore';
import { countedPublicEntries, entryFileText, entryPath, entrySpread, isEntrantName, newFileUrl, publicEntryProblems, type PublicEntry } from '../../utils/questPublicEntries';
import { loadPublicEntries } from '../../utils/questPublicEntryStore';
import { computeStats } from '../../utils/questStats';
import { questHealth } from '../../utils/questHealth';
import { readAccounts } from '../../utils/questStatsStore';
import { questDigest } from '../../utils/questGenerator';
import { describeTestVerdict } from '../../utils/questSignal';
import { loadTestRecord, testRecordPath } from '../../utils/questTestStore';
import { trackRowsFromRepo } from '../../utils/trackRecordDocNode';
import { STANCE_AXES } from '../../utils/questStances';
import { loadProfiles } from '../../utils/questStanceStore';
import { questForecastRows, QUEST_FORECAST_HEADER } from '../../utils/questDataApi';
import { toCsv } from '../../utils/csvExport';
import { tableWorkbook } from '../../utils/xlsxExport';

export const QUESTS_DIR = path.join(APP_ROOT, 'quests');

export interface QuestDeps {
  seriesFor: (iso3: string) => Promise<SeriesSet>;
  /** Defaults to process.env.QUESTS_ENABLED. */
  enabled?: () => boolean;
  dir?: string;
  /** Where private entries are kept; defaults to data/local/quest-entries.jsonl. */
  entryFile?: string;
  refuseRemoteChange?: (req: express.Request, res: express.Response) => boolean;
  signedIn?: (res: express.Response) => Account | null;
  /** Random number in [0, 1) for practice windows; Math.random by default. */
  random?: () => number;
  /** The saved World Bank / IMF history for a country, with the revisions between downloads. */
  loadOfficialHistory?: (iso3: string) => OfficialHistoryFile | null;
  /** Where results are kept; defaults to quests/resolutions.jsonl. */
  resolutionsFile?: string;
  /** Today's date (YYYY-MM-DD); the clock by default. For tests. */
  today?: () => string;
  /** owner/name of the public repository that takes entries; defaults to process.env.QUESTS_REPO. */
  repo?: () => string;
  /** Where replay results are kept; defaults to data/local/quest-replays.jsonl. */
  replayFile?: string;
}

/** The public repository for entries: owner/name, or '' when not set. */
export function questsRepo(value: string | undefined): string {
  const v = (value || '').trim();
  return /^[A-Za-z0-9-]{1,39}\/[A-Za-z0-9._-]{1,100}$/.test(v) ? v : '';
}

/** An entry's score from a recorded result (the record wins over today's feeds). */
export function scoreFromRecord(entry: QuestEntry, lines: ResolutionLine[]): EntryScore | null {
  const st = resultState(lines, entry.questId, entry.questVersion);
  if (st.state === 'none') return null;
  if (st.state === 'withdrawn') return { status: 'unresolvable', note: `Withdrawn: ${st.line.reason || 'no reason given'}` };
  if (st.state === 'unresolvable') return { status: 'unresolvable', note: st.decision?.decision === 'unresolvable' ? `Unresolvable after a dispute: ${st.decision.reason || ''}`.trim() : st.line.reason || 'Unresolvable' };
  const o = st.line.outcome;
  const readings = (st.line.readings || []).map((r) => ({ date: r.date, value: r.value }));
  const via = st.line.via || 'rule';
  const a = entry.answer as { probability?: number; level?: number; value?: number };
  if (!o) return null;
  if (o.answer === 'replication') return typeof a.value === 'number' ? { status: 'replicated', ...replicationScore(a.value, o.value, o.tolerance) } : null;
  if (o.answer === 'level') return typeof a.level === 'number' ? { status: 'settled', via, readings, ...scoreLevel(a.level, o.value, o.noChange) } : null;
  return typeof a.probability === 'number' ? { status: 'settled', via, readings, ...scoreProbability(a.probability, o.happened, o.baseRate) } : null;
}

const PRACTICE_TTL_MS = 60 * 60 * 1000;
const PRACTICE_MAX = 2000;

/** World series (Brent, WTI) are in every country's set; read them from this one. */
export const WORLD_SET = 'USA';
export const FEED_DOWN = 'The feed did not answer';

function summary(q: Quest, approved: boolean, today: string, levels: Record<string, QuestLevel>) {
  return {
    id: q.id,
    version: q.version,
    type: q.type,
    title: q.title,
    countries: q.countries,
    topics: q.topics,
    region: q.region,
    approved,
    tutorial: Boolean(q.tutorial),
    level: questLevel(q, levels) ?? null,
    status: questStatus(q, today),
    horizon: questHorizon(q),
    horizonLabel: HORIZON_LABEL[questHorizon(q)],
    opensOn: q.opensOn,
    closesOn: q.closesOn,
    settlesOn: questSettlesOn(q),
    /** Can be practised on past data now (a daily or weekly series, higher or lower after close). */
    practice: q.type === 'forecast' && q.rule.kind === 'direction' && q.rule.from === 'closesOn' && questSeriesDef(q.rule.ref.series)?.freq !== 'annual',
  };
}

export function registerQuestRoutes(app: express.Express, deps: QuestDeps): void {
  const enabled = deps.enabled ?? (() => questsEnabled(process.env.QUESTS_ENABLED));
  const dir = deps.dir ?? QUESTS_DIR;
  const off = (res: express.Response) => res.json({ enabled: false, reason: QUESTS_OFF_REASON });
  const todayIso = deps.today ?? (() => new Date().toISOString().slice(0, 10));
  const resultsFile = deps.resolutionsFile ?? resolutionsPath(dir);

  app.get('/api/quests', (_req, res) => {
    if (!enabled()) return off(res);
    const today = todayIso();
    const loaded = loadQuests(dir);
    const quests = loaded.map((x) => summary(x.quest, x.approved, today, loadLevels(dir)));
    res.json({ enabled: true, quests, translations: loadTranslations(dir, loaded), packs: loadPacks(dir, loaded) });
  });

  const entryFile = deps.entryFile ?? entryFilePath(DATA_DIR);
  const authorOf = (res: express.Response) => {
    const who = deps.signedIn?.(res);
    return who ? `${who.displayName} (${who.username})` : 'local user';
  };
  /** Daily or weekly points for a series, or why there are none. */
  const pointsFor = async (ref: QuestSeriesRefLike): Promise<Point[] | { reason: string }> => {
    try {
      const set = await deps.seriesFor(ref.country === 'WLD' ? WORLD_SET : ref.country);
      const s = set.series.find((x) => x.id === ref.series);
      if (!s || !s.points.length) return { reason: set.missing.find((m) => m.id === ref.series)?.reason || 'No published values' };
      return s.points.map((p) => ({ date: p.date, value: p.value }));
    } catch {
      return { reason: FEED_DOWN };
    }
  };
  const forecastById = (id: string) => {
    const found = loadQuests(dir).find((x) => x.quest.id === id);
    return found && found.quest.type === 'forecast' ? { quest: found.quest as ForecastQuest, hash: found.hash } : null;
  };
  /** A Quest that takes entries: any type (a Signal Quest takes public entries only). */
  const entryQuestById = (id: string) => {
    const found = loadQuests(dir).find((x) => x.quest.id === id);
    return found ? { quest: found.quest as EntryQuest, hash: found.hash, approved: found.approved } : null;
  };
  const scoreAll = async (entries: QuestEntry[], today: string) => {
    const all = loadQuests(dir);
    const quests = new Map(all.filter((x) => x.quest.type === 'forecast').map((x) => [x.quest.id, x.quest as ForecastQuest]));
    const debates = new Map(all.filter((x) => x.quest.type === 'debate').map((x) => [x.quest.id, x.quest]));
    const replications = new Map(all.filter((x) => x.quest.type === 'replication').map((x) => [x.quest.id, x.quest]));
    const recorded = loadResolutions(resultsFile).lines;
    const cache = new Map<string, Promise<Point[] | { reason: string }>>();
    const get = (ref: QuestSeriesRefLike) => {
      const k = `${ref.country}|${ref.series}`;
      if (!cache.has(k)) cache.set(k, pointsFor(ref));
      return cache.get(k)!;
    };
    return Promise.all(
      entries.map(async (entry) => {
        const replication = replications.get(entry.questId);
        if (replication) return { entry, title: replication.title, score: scoreFromRecord(entry, recorded) ?? ({ status: 'waiting', note: `The app's figure is recorded after entries close on ${replication.closesOn}` } as EntryScore) };
        const debate = debates.get(entry.questId);
        if (debate) return { entry, title: debate.title, score: { status: 'debate' as const, note: 'Debate Quests are argued, not scored' } as EntryScore };
        const quest = quests.get(entry.questId);
        if (!quest) return { entry, title: entry.questId, score: { status: 'unresolvable' as const, note: 'The Quest is no longer on file' } as EntryScore };
        const fromRecord = scoreFromRecord(entry, recorded);
        if (fromRecord) return { entry, title: quest.title, score: fromRecord, recorded: true };
        const pts = new Map<string, Point[] | { reason: string }>();
        for (const r of [quest.rule, ...(quest.fallback !== 'unresolvable' ? [quest.fallback.rule] : [])]) pts.set(`${r.ref.country}|${r.ref.series}`, await get(r.ref));
        const score = scoreEntry(entry, quest, (rule) => pts.get(`${rule.ref.country}|${rule.ref.series}`) ?? { reason: 'No series' }, today);
        return { entry, title: quest.title, score };
      }),
    );
  };

  app.get('/api/quests/private', async (req, res) => {
    if (!enabled()) return off(res);
    const today = todayIso();
    const { entries, badLines } = loadEntries(entryFile);
    const me = authorOf(res);
    const mine = entries.filter((x) => x.entry.author === me);
    const scored = await scoreAll(mine.map((x) => x.entry), today);
    const counted = new Set(
      [...new Set(mine.map((x) => x.entry.questId))].flatMap((qid) => {
        const q = entryQuestById(qid)?.quest;
        return q ? countedEntries(mine.map((x) => x.entry), q).map((e) => e.id) : [];
      }),
    );
    res.json({
      enabled: true,
      author: me,
      file: 'data/local/quest-entries.jsonl',
      badLines,
      entries: scored.map((x, i) => ({ ...x, hashOk: mine[i].hashOk, counted: counted.has(x.entry.id) })).reverse(),
    });
  });

  app.get('/api/quests/class/:code', async (req, res) => {
    if (!enabled()) return off(res);
    const code = String(req.params.code || '');
    if (!/^[A-Za-z0-9_-]{1,40}$/.test(code)) return res.status(400).json({ enabled: true, error: 'Class code: letters, digits, - or _, up to 40' });
    const today = todayIso();
    const all = loadEntries(entryFile).entries.map((x) => x.entry).filter((e) => e.group === code);
    const counted = [...new Set(all.map((e) => e.questId))].flatMap((qid) => {
      const q = entryQuestById(qid)?.quest;
      return q ? countedEntries(all, q) : [];
    });
    const scored = await scoreAll(counted, today);
    res.json({ enabled: true, code, rows: classTable(scored), note: 'Private to this server. Skill is against the base rate (probabilities) or no change (numbers); positive is better.' });
  });

  /** What the resolver reads for one series: daily/weekly points, or the annual run with its revisions. */
  const seriesData = async (ref: QuestSeriesRefLike): Promise<SeriesData> => {
    if (questSeriesDef(ref.series)?.freq === 'annual') {
      const file = deps.loadOfficialHistory?.(ref.country) ?? null;
      if (!file) return { kind: 'missing', reason: 'Full World Bank / IMF history not downloaded yet' };
      const run = file.series?.[ref.series];
      if (!run?.points?.length) return { kind: 'missing', reason: file.failed?.[ref.series] || 'The source publishes no figures for this country' };
      return { kind: 'annual', points: run.points.map((p) => ({ date: p.date, value: p.value })), revisions: file.revisions?.[ref.series], pulledAt: file.pulledAt };
    }
    const pts = await pointsFor(ref);
    return 'reason' in pts ? { kind: 'missing', reason: pts.reason, ...(pts.reason === FEED_DOWN ? { retry: true } : {}) } : { kind: 'points', points: pts };
  };

  app.get('/api/quests/results', (_req, res) => {
    if (!enabled()) return off(res);
    const rec = loadResolutions(resultsFile);
    const titles = new Map(loadQuests(dir).map((x) => [x.quest.id, x.quest.title]));
    const keys = [...new Map(rec.lines.map((l) => [`${l.questId}@${l.questVersion}`, l])).values()];
    res.json({
      enabled: true,
      file: 'quests/resolutions.jsonl',
      chain: rec.brokenAt === -1 ? 'holds' : `broken at line ${rec.brokenAt + 1}`,
      badLines: rec.badLines,
      lines: rec.lines,
      quests: keys.map((l) => ({ questId: l.questId, questVersion: l.questVersion, title: titles.get(l.questId) ?? l.questId, ...resultState(rec.lines, l.questId, l.questVersion) })),
    });
  });

  // Settled forecasts for scripts (roadmap L3a, docs/DATA_API.md): the recorded result and each
  // counted public entry with its score. Never private entries or practice answers.
  const settledRows = (): { rows: ReturnType<typeof questForecastRows> } | { error: string } => {
    const rec = loadResolutions(resultsFile);
    if (rec.brokenAt !== -1) return { error: `The results record is broken at line ${rec.brokenAt + 1}, so no settled forecasts are served until it is restored` };
    return { rows: questForecastRows(loadQuests(dir), loadPublicEntries(dir), rec.lines) };
  };
  app.get('/api/quests/settled', (_req, res) => {
    if (!enabled()) return off(res);
    const r = settledRows();
    if ('error' in r) return res.status(409).json({ enabled: true, error: r.error });
    res.json({ enabled: true, header: QUEST_FORECAST_HEADER, rows: r.rows.map((row) => Object.fromEntries(QUEST_FORECAST_HEADER.map((h, i) => [h, row[i] ?? null]))) });
  });
  app.get('/api/export/quests/forecasts.:fmt(csv|xlsx)', (req, res) => {
    if (!enabled()) return res.status(404).json({ error: 'QUESTS_OFF', message: QUESTS_OFF_REASON });
    const r = settledRows();
    if ('error' in r) return res.status(409).json({ error: 'RESULTS_BROKEN', message: r.error });
    if (req.params.fmt === 'xlsx') {
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.attachment('econquest-quest-forecasts.xlsx');
      return res.send(Buffer.from(tableWorkbook('econquest-quest-forecasts', QUEST_FORECAST_HEADER, r.rows)));
    }
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.attachment('econquest-quest-forecasts.csv');
    // Same rule as the other downloads: the data helpers ask for the file without the byte order mark.
    const forScript = req.query.bom === '0' || /^econquest-(python|r)-helper/.test(String(req.headers['user-agent'] ?? ''));
    res.send(toCsv(QUEST_FORECAST_HEADER, r.rows, { bom: !forScript }));
  });

  app.get('/api/quests/stats', (_req, res) => {
    if (!enabled()) return off(res);
    const rec = loadResolutions(resultsFile);
    if (rec.brokenAt !== -1) return res.json({ enabled: true, error: `The results record is broken at line ${rec.brokenAt + 1}, so no statistics are shown until it is restored` });
    const quests = loadQuests(dir).map((x) => ({ quest: x.quest, approved: x.approved }));
    const tests = loadTestRecord(testRecordPath(dir));
    res.json({ enabled: true, ...computeStats({ quests, entries: loadPublicEntries(dir), lines: rec.lines, accounts: readAccounts(dir), tests: tests.record.verdicts }) });
  });

  app.get('/api/quests/health', (_req, res) => {
    if (!enabled()) return off(res);
    const rec = loadResolutions(resultsFile);
    if (rec.brokenAt !== -1) return res.json({ enabled: true, error: `The results record is broken at line ${rec.brokenAt + 1}, so no measures are shown until it is restored` });
    const quests = loadQuests(dir).map((x) => ({ quest: x.quest, approved: x.approved }));
    const tests = loadTestRecord(testRecordPath(dir)).record.verdicts;
    const entries = loadPublicEntries(dir);
    const { crowd } = computeStats({ quests, entries, lines: rec.lines, accounts: readAccounts(dir), tests });
    res.json({ enabled: true, ...questHealth({ quests, entries, lines: rec.lines, tests, crowd, today: todayIso() }) });
  });

  app.get('/api/quests/stances', (_req, res) => {
    if (!enabled()) return off(res);
    res.json({ enabled: true, axes: STANCE_AXES, profiles: loadProfiles(dir), repo: repoOf() || null });
  });

  // Maintainer dashboard (go-live checklist): what needs doing now, from the files on every call. With
  // sign-in on, only administrators see it.
  app.get('/api/quests/maintainer', (_req, res) => {
    if (!enabled()) return off(res);
    const who = deps.signedIn?.(res);
    if (who && who.role !== 'admin') return res.status(403).json({ enabled: true, error: 'Only an administrator sees the maintainer dashboard' });
    const quests = loadQuests(dir);
    const rec = loadResolutions(resultsFile);
    const tests = loadTestRecord(testRecordPath(dir)).record;
    res.json({
      enabled: true,
      ...maintainerSummary({
        quests,
        fileProblems: checkQuests(dir).problems,
        lines: rec.lines,
        brokenAt: rec.brokenAt,
        entries: loadPublicEntries(dir),
        translations: loadTranslations(dir, quests),
        testsRun: new Set(tests.runs.map((r) => `${r.questId}@${r.questVersion}`)),
        today: todayIso(),
      }),
    });
  });
  app.get('/api/quests/digest', (_req, res) => {
    if (!enabled()) return off(res);
    res.json({ enabled: true, ...questDigest(loadQuests(dir), loadResolutions(resultsFile).lines, todayIso()) });
  });

  app.get('/api/quests/due', async (req, res) => {
    if (!enabled()) return off(res);
    const today = todayIso();
    const withDrafts = req.query.drafts === '1';
    const lines = loadResolutions(resultsFile).lines;
    const due = loadQuests(dir).filter((x) => x.quest.type === 'forecast' && (x.approved || withDrafts) && questSettlesOn(x.quest) <= today && resultState(lines, x.quest.id, x.quest.version).state === 'none');
    const at = new Date().toISOString();
    const out = await Promise.all(
      due.map(async (x) => {
        const q = x.quest as ForecastQuest;
        const data = new Map<string, SeriesData>();
        for (const ref of questSeriesRefs(q)) data.set(`${ref.country}|${ref.series}`, await seriesData(ref));
        const draft = resolveForecast(q, x.hash, (ref) => data.get(`${ref.country}|${ref.series}`) ?? { kind: 'missing', reason: 'No series' }, at, 'resolver');
        return { questId: q.id, title: q.title, approved: x.approved, settlesOn: questSettlesOn(q), result: draft, waiting: draft ? undefined : 'The value is not published yet; try again later' };
      }),
    );
    res.json({ enabled: true, today, due: out });
  });

  const repoOf = deps.repo ?? (() => questsRepo(process.env.QUESTS_REPO));
  /** A public entry as the private scorer sees it (only the answer and the Quest matter). */
  const asEntry = (e: PublicEntry): QuestEntry => ({ id: `${e.login}.${e.n}`, questId: e.questId, questVersion: e.questVersion, questHash: e.questHash, author: e.login, loggedAt: '', answer: e.answer, hash: '' });

  app.get('/api/quests/:id/entries', async (req, res) => {
    if (!enabled()) return off(res);
    const found = entryQuestById(req.params.id);
    if (!found) return res.status(404).json({ enabled: true, error: 'No Quest with that id that takes entries' });
    const q = found.quest;
    const today = todayIso();
    const counted = countedPublicEntries(loadPublicEntries(dir), q.id, q.version);
    if (today <= q.closesOn) {
      return res.json({ enabled: true, open: true, count: counted.length, note: `Entries are not shown until they close on ${q.closesOn}, so nobody can copy the crowd here. (Pull requests on GitHub are public.)` });
    }
    if (q.type === 'signal') {
      const record = loadTestRecord(testRecordPath(dir));
      let rows: ReturnType<typeof trackRowsFromRepo> = [];
      try {
        rows = trackRowsFromRepo(APP_ROOT, dir);
      } catch {
        /* the Holm reading is left out when the record cannot be read */
      }
      const ran = record.record.runs.find((r) => r.questId === q.id && r.questVersion === q.version);
      const entries = counted.map((e) => {
        const v = record.record.verdicts.find((t) => t.questId === q.id && t.questVersion === q.version && t.login === e.login && t.n === e.n);
        const row = v ? rows.find((r) => r.kind === 'quest' && r.verdict.id === v.id && r.verdict.version === v.version) : undefined;
        return { login: e.login, n: e.n, via: e.via, answer: e.answer, rationale: e.rationale, ...(v ? { verdict: { ...v, ...describeTestVerdict(v, row), adjusted: row?.adjusted, holds: row?.holds, family: rows.length } } : {}) };
      });
      return res.json({
        enabled: true,
        open: false,
        count: counted.length,
        answer: 'test',
        entries,
        ...(record.problems.length ? { error: `quests/test-verdicts.json: ${record.problems.join('; ')}` } : {}),
        ran: ran ? { at: ran.ranAt, by: ran.by } : null,
        note: ran ? `Each test was run once, on ${ran.ranAt.slice(0, 10)}. The Holm reading counts every test on record (${rows.length}), the app's own included.` : 'The tests are run once by a maintainer after entries close (npm run quests:run-tests); verdicts appear here when they are recorded.',
      });
    }
    if (q.type === 'debate') {
      return res.json({ enabled: true, open: false, count: counted.length, answer: 'position', entries: counted.map((e) => ({ login: e.login, n: e.n, via: e.via, answer: e.answer, rationale: e.rationale })) });
    }
    const scored = (await scoreAll(counted.map(asEntry), today)).map((x, i) => ({ login: counted[i].login, n: counted[i].n, via: counted[i].via, answer: counted[i].answer, rationale: counted[i].rationale, ...(counted[i].code ? { code: counted[i].code } : {}), score: x.score }));
    if (q.type === 'replication') return res.json({ enabled: true, open: false, count: counted.length, entries: scored, answer: 'value' });
    const values = counted.map((e) => ('level' in e.answer ? e.answer.level : 'probability' in e.answer ? e.answer.probability : NaN)).filter((v) => Number.isFinite(v));
    res.json({ enabled: true, open: false, count: counted.length, entries: scored, spread: entrySpread(values), answer: q.rule.kind === 'level' ? 'level' : 'probability' });
  });

  app.get('/api/quests/:id/draft-entry', (req, res) => {
    if (!enabled()) return off(res);
    const found = entryQuestById(req.params.id);
    if (!found) return res.status(404).json({ enabled: true, error: 'No Quest with that id that takes entries' });
    const q = found.quest;
    const repo = repoOf();
    if (!repo) return res.json({ enabled: true, error: 'Public entries are not set up on this copy: QUESTS_REPO (the public repository, owner/name) is not set. Use Log privately instead.' });
    const login = String(req.query.login || '').trim();
    if (!isEntrantName(login) || login.startsWith('~')) return res.status(400).json({ enabled: true, error: 'Your GitHub login (letters, digits and -)' });
    const today = todayIso();
    if (!found.approved) return res.json({ enabled: true, error: 'Only approved Quests take public entries; this one is a draft' });
    if (today < q.opensOn) return res.json({ enabled: true, error: `Entries open on ${q.opensOn}` });
    if (today > q.closesOn) return res.json({ enabled: true, error: `Entries closed on ${q.closesOn}` });
    const mine = loadPublicEntries(dir).filter((e) => e.questId === q.id && e.login === login);
    const n = mine.reduce((m, e) => Math.max(m, e.n), 0) + 1;
    const rationale = typeof req.query.rationale === 'string' && req.query.rationale.trim() ? req.query.rationale.trim() : undefined;
    const answer = answerFor(q, req.query as Record<string, unknown>);
    const code = typeof req.query.code === 'string' && req.query.code.trim() ? req.query.code.trim() : undefined;
    const entry: PublicEntry = { questId: q.id, questVersion: q.version, questHash: found.hash, login, n, answer, ...(rationale ? { rationale } : {}), ...(code ? { code } : {}), via: 'pull-request' };
    const rel = entryPath(q.id, login, n);
    const problems = publicEntryProblems(entry, rel, { quest: q, hash: found.hash, approved: true });
    if (problems.length) return res.status(400).json({ enabled: true, error: problems.join('; ') });
    const text = entryFileText(entry);
    res.json({
      enabled: true,
      path: rel,
      text,
      url: newFileUrl(repo, 'main', rel, text),
      replaces: n > 1 ? n - 1 : undefined,
      note: `GitHub opens a new file, already filled in. Press "Commit changes" (GitHub makes a copy of the repository for you if needed), then "Create pull request". A check runs within a few minutes. Your entry counts only if the pull request is opened before ${q.closesOn} ends (UTC), and you must not push to it after that.`,
    });
  });

  const practice = new Map<string, { at: number; questId: string; op: 'higher' | 'lower'; start: Point; endDate: string; days: number; points: Point[] }>();
  app.post('/api/quests/practice/:token', (req, res) => {
    if (!enabled()) return off(res);
    const p = practice.get(String(req.params.token));
    if (!p || Date.now() - p.at > PRACTICE_TTL_MS) return res.status(404).json({ enabled: true, error: 'This practice question has expired; ask for a new one' });
    const probability = Number(req.body?.probability);
    if (!(probability >= 0 && probability <= 1)) return res.status(400).json({ enabled: true, error: 'A probability from 0 to 1' });
    practice.delete(String(req.params.token));
    const r = scorePractice(p.op, probability, p.start, p.endDate, p.days, p.points);
    if ('reason' in r) return res.json({ enabled: true, error: r.reason });
    res.json({ enabled: true, start: p.start, end: r.end, ...r.score, note: 'Practice only: not saved, never on any table.' });
  });

  app.get('/api/quests/:id/practice', async (req, res) => {
    if (!enabled()) return off(res);
    const found = forecastById(req.params.id);
    if (!found) return res.status(404).json({ enabled: true, error: 'No forecast Quest with that id' });
    const q = found.quest;
    const today = todayIso();
    const pts = await pointsFor(q.rule.ref);
    if ('reason' in pts) return res.json({ enabled: true, error: pts.reason });
    const w = practiceWindow(q.rule, q.closesOn, pts, today, deps.random ?? Math.random);
    if ('reason' in w) return res.json({ enabled: true, error: w.reason });
    for (const [k, v] of practice) if (Date.now() - v.at > PRACTICE_TTL_MS) practice.delete(k);
    if (practice.size >= PRACTICE_MAX) practice.delete(practice.keys().next().value as string);
    const token = crypto.randomBytes(12).toString('hex');
    const op = q.rule.kind === 'direction' ? q.rule.op : 'higher';
    practice.set(token, { at: Date.now(), questId: q.id, op, start: w.start, endDate: w.endDate, days: w.days, points: pts });
    const def = questSeriesDef(q.rule.ref.series);
    res.json({
      enabled: true,
      token,
      question: `On ${w.start.date}, ${def?.label ?? q.rule.ref.series}${q.rule.ref.country === 'WLD' ? '' : ` (${q.rule.ref.country})`} was ${w.start.value} ${def?.unit ?? ''}. What was the probability it would be ${op} on the first value published on or after ${w.endDate}?`,
      start: w.start,
      endDate: w.endDate,
      ref: q.rule.ref,
      op,
    });
  });

  // ---- Replays (classroom step Q5) -----------------------------------------------------------
  const replayFile = deps.replayFile ?? replayResultsPath(DATA_DIR);
  const replayOwner = (res: express.Response) => deps.signedIn?.(res)?.id ?? 'local';
  const replays = new Map<string, { at: number; owner: string; packId: string; itemId: string; country: string; series: string; question: ReplayQuestion; points: Point[] }>();
  app.get('/api/quests/replays', (_req, res) => {
    if (!enabled()) return off(res);
    const owner = replayOwner(res);
    const mine = loadReplayResults(replayFile).filter((r) => r.accountId === owner);
    res.json({ enabled: true, packs: loadReplayPacks(dir), results: mine.slice(-50).reverse(), summary: replaySummary(mine) });
  });

  app.get('/api/quests/replays/:pack/:item/new', async (req, res) => {
    if (!enabled()) return off(res);
    const pack = loadReplayPacks(dir).find((p) => p.id === req.params.pack);
    const item = pack?.weeks.flatMap((w) => w.items).find((i) => i.id === req.params.item);
    if (!pack || !item) return res.status(404).json({ enabled: true, error: 'No replay with that id' });
    const pts = await pointsFor({ country: item.country, series: item.series });
    if ('reason' in pts) return res.json({ enabled: true, error: pts.reason });
    const q = replayQuestion(item, pts, todayIso(), deps.random ?? Math.random);
    if ('reason' in q) return res.json({ enabled: true, error: q.reason });
    for (const [k, v] of replays) if (Date.now() - v.at > PRACTICE_TTL_MS) replays.delete(k);
    if (replays.size >= PRACTICE_MAX) replays.delete(replays.keys().next().value as string);
    const token = crypto.randomBytes(12).toString('hex');
    replays.set(token, { at: Date.now(), owner: replayOwner(res), packId: pack.id, itemId: item.id, country: item.country, series: item.series, question: q, points: pts });
    const def = questSeriesDef(item.series);
    res.json({ enabled: true, token, question: q, ref: { country: item.country, series: item.series }, unit: def?.unit ?? '', label: def?.label ?? item.series });
  });

  app.post('/api/quests/replays/answer/:token', (req, res) => {
    if (!enabled()) return off(res);
    const p = replays.get(String(req.params.token));
    if (!p || Date.now() - p.at > PRACTICE_TTL_MS || p.owner !== replayOwner(res)) return res.status(404).json({ enabled: true, error: 'This replay has expired; ask for a new one' });
    const problems = replayAnswerProblems(p.question, req.body?.answer);
    if (problems.length) return res.status(400).json({ enabled: true, error: problems.join('; ') });
    const answer = (p.question.kind === 'level' ? { level: Number(req.body.answer.level) } : { probability: Number(req.body.answer.probability) }) as ReplayAnswer;
    replays.delete(String(req.params.token));
    const r = scoreReplay(p.question, answer, p.points);
    if ('reason' in r) return res.json({ enabled: true, error: r.reason });
    appendReplayResult(replayFile, { at: new Date().toISOString(), accountId: p.owner, packId: p.packId, itemId: p.itemId, country: p.country, series: p.series, question: p.question, answer, end: r.end, score: r.score });
    res.json({ enabled: true, end: r.end, score: r.score });
  });

  app.post('/api/quests/:id/private', (req, res) => {
    if (!enabled()) return off(res);
    if (deps.refuseRemoteChange?.(req, res)) return;
    const found = entryQuestById(req.params.id);
    if (!found) return res.status(404).json({ enabled: true, error: 'No Quest with that id' });
    // Drafts take private entries so they can be tried, but only until the first Quest is approved
    // (maintainer's choice, 28 November 2026; docs/QUESTS.md).
    if (!found.approved && loadQuests(dir).some((x) => x.approved)) return res.status(400).json({ enabled: true, error: 'This Quest is a draft. Drafts take private entries only until the first Quest is approved, and one has been, so log your forecast on an approved Quest' });
    if (found.quest.type === 'signal') return res.status(400).json({ enabled: true, error: 'A Signal Quest test is entered in public (by pull request or email), so it is fixed in the open before it runs. Use "Prepare a public entry".' });
    const today = todayIso();
    const body = (req.body || {}) as Partial<QuestEntryInput>;
    const input: Partial<QuestEntryInput> = {
      answer: body.answer,
      ...(typeof body.rationale === 'string' && body.rationale.trim() ? { rationale: body.rationale.trim() } : {}),
      ...(typeof body.code === 'string' && body.code.trim() ? { code: body.code.trim() } : {}),
      ...(typeof body.group === 'string' && body.group.trim() ? { group: body.group.trim() } : {}),
    };
    const problems = entryProblems(input, found.quest, today);
    if (problems.length) return res.status(400).json({ enabled: true, error: problems.join('; ') });
    const q = found.quest;
    const entry = appendEntry(entryFile, {
      id: crypto.randomUUID(),
      questId: found.quest.id,
      questVersion: found.quest.version,
      questHash: found.hash,
      author: authorOf(res),
      loggedAt: new Date().toISOString(),
      answer: answerFor(q, (input.answer ?? {}) as Record<string, unknown>),
      ...(input.rationale ? { rationale: input.rationale } : {}),
      ...(input.code ? { code: input.code } : {}),
      ...(input.group ? { group: input.group } : {}),
    });
    res.json({ enabled: true, entry });
  });

  /** A Debate's recorded opening brief and the results of the Forecast Quests it names as related. */
  const debateExtras = (q: DebateQuest) => {
    const all = loadQuests(dir);
    const lines = loadResolutions(resultsFile).lines;
    const related = (q.related ?? []).map((rid) => {
      const r = all.find((x) => x.quest.id === rid && x.approved);
      if (!r) return { questId: rid, title: rid, result: 'Not an approved Quest on file' };
      const st = resultState(lines, r.quest.id, r.quest.version);
      return { questId: rid, title: r.quest.title, result: st.state === 'none' ? `No result yet (due ${questSettlesOn(r.quest)})` : describeOutcome(st.line), ...(st.state === 'none' ? {} : { line: st.line }) };
    });
    return { brief: readBrief(dir, q.id, q.version), related };
  };

  app.get('/api/quests/:id', async (req, res) => {
    if (!enabled()) return off(res);
    const today = todayIso();
    const found = loadQuests(dir).find((x) => x.quest.id === req.params.id);
    if (!found) return res.status(404).json({ enabled: true, error: 'No Quest with that id' });
    const q = found.quest;
    const figures = await Promise.all(
      questSeriesRefs(q).map(async (ref) => {
        const def = questSeriesDef(ref.series);
        const label = `${def?.label ?? ref.series}${ref.country === 'WLD' ? '' : ` (${ref.country})`}`;
        try {
          const set = await deps.seriesFor(ref.country === 'WLD' ? WORLD_SET : ref.country);
          const s = set.series.find((x) => x.id === ref.series);
          if (!s || !s.points.length) {
            const why = set.missing.find((m) => m.id === ref.series)?.reason;
            return { ...ref, label, missing: why || 'No published value yet' };
          }
          const last = s.points[s.points.length - 1];
          return { ...ref, label, value: last.value, date: last.date, unit: s.unit, source: s.source, freq: s.freq };
        } catch {
          return { ...ref, label, missing: 'The feed did not answer' };
        }
      }),
    );
    res.json({
      enabled: true,
      quest: q,
      summary: summary(q, found.approved, today, loadLevels(dir)),
      file: found.file,
      rule: q.type === 'forecast' ? describeRule(q.rule) : undefined,
      fallback: q.type === 'forecast' ? (q.fallback === 'unresolvable' ? 'If the series has no value, the Quest is Unresolvable.' : `If the series has no value: ${describeRule(q.fallback.rule)}`) : undefined,
      figures,
      result: resultState(loadResolutions(resultsFile).lines, q.id, q.version),
      translations: loadTranslations(dir, [found])[translationKey(q.id, q.version)] ?? {},
      ...(q.type === 'debate' ? debateExtras(q) : {}),
    });
  });
}
