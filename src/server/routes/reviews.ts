import { politicalFeasibility, type DpiTable } from '../../utils/politicalFeasibility';
import type { V1Series } from '../../utils/gdeltDaily';
import { OFFICIAL_CALENDAR } from '../../data/officialCalendar';
import type { UserOption, OptionsStep as OptionsStepT } from '../../utils/reviewOptions';
import type { ReviewFrame } from '../../utils/policyReview';
import type { AIRuntimeConfig } from '../../types/council';
import type { Account } from '../../utils/auth';
import type { OpenDataSnapshot } from '../../types/council';
import { DATA_DIR } from '../config';
import type { AnalysisDeps } from './analysis';
import { archiveRoot } from '../../utils/pullArchive';
import { AUDIT_FILES, RESEARCH_FILE, REVIEW_FILE, SIGNOFF_FILE, VALIDATION_FILE } from '../../server/config';
import crypto from 'crypto';
import { refusal } from '../../utils/permissions';
import { loadLibrary } from '../../utils/researchStore';
import { appendAudit } from '../../utils/auditStore';
import { loadValidation } from '../../utils/backtestRun';
import { loadSignOffs, recordFor, reportHash, saveSignOff, signOffView, takeStep, SIGNOFF_LABEL } from '../../utils/signoff';
import { buildDiagnosis, type Diagnosis } from '../../utils/reviewDiagnosis';
import { buildMemo, parseMemoInputs, type MemoStep } from '../../utils/reviewMemo';
import { buildOutcomes } from '../../utils/reviewOutcomes';
import { reviewWatch } from '../../utils/reviewWatch';
import { parsePeerList, peerTable } from '../../utils/reviewPeers';
import { cutAt, EPISODE_METHOD, EVIDENCE_TEMPLATE_VERSION, isResearchOnly, packRequests, pastEpisodes, perOption, runAnalysis, signalsFor, type EvidenceStep } from '../../utils/reviewEvidence';
import { OPTIONS_INSTRUCTION, OPTIONS_TEMPLATE_VERSION, optionsPrompt, parseUserOptions, unassessedOptions, type OptionsStep } from '../../utils/reviewOptions';
import { frameOf, parseFrame, summarise as summariseReview, stepStates, REVIEW_TEMPLATE_VERSION } from '../../utils/policyReview';
import { appendOutcomeCheck, appendExpertReview, setExpertConsent, verifyExpertReviews, behaviourChanged, saveBehaviour, councilPartsChanged, saveCouncilPart, deleteReview, loadReviews, newReview, putReview, saveStep, verifyOutcomeChecks, verifyReview } from '../../utils/policyReviewStore';
import { dueChecks, judgeCheck, nextCheck, tallyChecks, tallySentence, OUTCOME_CHECK_CAVEAT, VERDICT_LABEL } from '../../utils/outcomeChecks';
import { figureRows } from '../../utils/csvExport';
import { replicationFileName, replicationFiles, reviewReplication } from '../../utils/replicationFile';
import { offlineReportHtml } from '../../utils/offlineReport';
import { canMakeOptionsBrief, optionsBrief, optionsBriefLines } from '../../utils/optionsBrief';
import { BRIEF_LANGS, briefLines, plainBrief, type BriefLang } from '../../utils/plainBrief';
import { notebookBundleZip } from '../../utils/notebookBundle';
import { versionWithCommit } from '../../utils/buildInfo';
import { APP_CITATION } from '../../utils/citation';
import { listArchivedDays } from '../../utils/pullArchive';
import { parseEffects } from '../../utils/behaviouralCheck';
import { buildMarketReadings, COUNCIL_PARTS, councilPartsFor, currentCouncilInputs, parseCouncilPart, type CouncilInputs, type CouncilPart } from '../../utils/policyCouncil';
import type { DiagnosisFigure } from '../../utils/reviewDiagnosis';
import { CONSENTS, expertCsv, expertSummaryMarkdown, parseExpertForm } from '../../utils/expertReview';
import { findPrecedents, parseFeatures, type HistoryInput } from '../../utils/precedentFinder';
import { syntheticControl, parseOutcome } from '../../utils/syntheticControl';
import { EVENT_KINDS, EVENT_RULE, DEFAULT_OUTCOME, eventsFor, excludedFor, fileEvents, ownEvents, parseOwnEvent, ruleEvents, type PolicyEvent } from '../../utils/policyEvents';
import { addOwnEvent, loadOwnEvents, policyEventFile } from '../../utils/policyEventStore';
import { isOutcome, keptFrom, withKept, withoutKept } from '../../utils/synthKeep';
import { pooledGaps } from '../../utils/synthPooled';
import type { FxRegimeTable } from '../../utils/fxRegime';
import type { FiscalRulesTable } from '../../utils/fiscalRules';
import type { ChinnItoTable } from '../../utils/chinnIto';
import { buildPeopleExtras } from '../../utils/peopleSummary';
import { regionalProfile } from '../../utils/regional';
import { loadDose, loadEuroRegions } from '../feeds/regional';
import { iso2For } from '../../data/iso3166Alpha2';
import express from 'express';

type FetchedSeriesLike = { id: string; label: string; unit: string; freq: string; source: string; points: Array<{ date: string; value: number }> };
const ARCHIVE_DIR = archiveRoot(DATA_DIR);

/**
 * Policy reviews (the six-step case file, src/utils/policyReview.ts) and report sign-offs. Moved out
 * of server.ts unchanged; what they need from the server comes in through ReviewDeps.
 */
export interface ReviewDeps {
  refuseRemoteChange: (req: express.Request, res: express.Response) => boolean;
  signedIn: (res: express.Response) => Account | null;
  archivedSnapshot: (iso3: string, date: string) => { date: string; pulledAt: string | number; incomplete: boolean; snapshot: OpenDataSnapshot } | null;
  seriesFor: AnalysisDeps['seriesFor'];
  fetchLiveOpenDataSnapshot: (iso3: string, countryNameHint?: string, opts?: { cacheOnly?: boolean; forceRefresh?: boolean }) => Promise<OpenDataSnapshot>;
  reviewOptionsStep: (
    frame: ReviewFrame,
    diagnosis: Diagnosis,
    userOptions: UserOption[],
    runtimeConfig: Partial<AIRuntimeConfig>,
    council?: CouncilInputs
  ) => Promise<{ status: 502 | 503; error: string; model?: string } | { content: Pick<OptionsStepT, 'model' | 'options' | 'ranking' | 'gaps' | 'removed'>; step: { model?: string; temperature?: number; seed?: number } }>;
  withModelFigures: (d: Diagnosis) => Diagnosis;
  /** Every country's saved yearly history (data/history/), for the precedent finder. */
  allHistories: () => { histories: HistoryInput[]; pulledAt?: string };
  /** Saved inputs for Political feasibility: the DPI file and the GDELT monthly series. */
  politicalInputs: (iso3: string) => { dpi: { table: DpiTable | null; reason?: string }; gdelt: V1Series | null };
  /** The saved files events can come from (SC2); each null with the reason when not saved. */
  eventFiles: () => { fxRegime: FxRegimeTable | null; fiscalRules: FiscalRulesTable | null; chinnIto: ChinnItoTable | null; reasons: Record<string, string> };
}

export function registerReviewRoutes(app: express.Express, deps: ReviewDeps): void {
  const { refuseRemoteChange, signedIn, archivedSnapshot, seriesFor, fetchLiveOpenDataSnapshot, reviewOptionsStep, withModelFigures, allHistories, politicalInputs, eventFiles } = deps;
  // Report sign-off: where each saved council conversation stands, and one step at a time.
  app.get('/api/signoffs', (_req, res) => {
    const all = loadSignOffs(SIGNOFF_FILE);
    const briefs: Record<string, ReturnType<typeof signOffView>> = {};
    for (const b of loadLibrary(RESEARCH_FILE).briefs) briefs[b.id] = signOffView(recordFor(all, 'brief', b.id), reportHash(b as any));
    const reviews: Record<string, ReturnType<typeof signOffView>> = {};
    for (const r of loadReviews(REVIEW_FILE).reviews) if (r.steps.memo) reviews[r.id] = signOffView(recordFor(all, 'review', r.id), r.steps.memo.hash);
    res.json({ briefs, reviews, file: 'data/local/signoffs.json' });
  });
  app.post('/api/signoffs/brief/:id', (req, res) => {
    if (refuseRemoteChange(req, res)) return;
    // Approving is an Admin step once accounts exist (docs/RISK_AND_COMPLIANCE.md: the Approver).
    if (signedIn(res) && req.body?.step === 'approved' && signedIn(res)!.role !== 'admin') return res.status(403).json({ error: refusal(signedIn(res)!.role, 'admin') });
    const b = loadLibrary(RESEARCH_FILE).briefs.find((x) => x.id === req.params.id);
    if (!b) return res.status(404).json({ error: 'No saved conversation with that id.' });
    const hash = reportHash(b as any);
    const out = takeStep(recordFor(loadSignOffs(SIGNOFF_FILE), 'brief', b.id), 'brief', b.id, hash, req.body || {}, new Date(), signedIn(res) ?? undefined);
    if ('error' in out) return res.status(400).json({ error: out.error });
    try {
      saveSignOff(SIGNOFF_FILE, out.record);
    } catch (error: any) {
      return res.status(500).json({ error: `Could not save the sign-off (${error?.code || error?.message || 'unknown error'}).` });
    }
    const view = signOffView(out.record, hash);
    const verb = { reviewed: 'Reviewed', approved: out.entry.selfApproved ? 'Approved (self-approved, no second reviewer)' : 'Approved', withdrawn: 'Withdrew the sign-off on' }[out.entry.step];
    appendAudit(AUDIT_FILES, {
      kind: 'signoff',
      summary: `${verb} "${String(b.question).slice(0, 150)}" (${out.entry.by})`,
      detail: { id: b.id, step: out.entry.step, by: out.entry.by, contentHash: hash, status: SIGNOFF_LABEL[view.status], ...(out.entry.note ? { note: out.entry.note } : {}) },
    });
    res.json(view);
  });
  // Outcome checks (roadmap P1): each review is checked on its own at 12 and 24 months after its As of day,
  // from the saved pull on or before the due day. Run shortly after start, every 6 hours, and when the
  // track record is opened. Each check is saved once and written to the audit log.
  const runOutcomeChecks = (now: Date = new Date()): number => {
    const today = now.toISOString().slice(0, 10);
    let made = 0;
    for (const r of loadReviews(REVIEW_FILE).reviews) {
      const due = dueChecks(r, today);
      const frame = frameOf(r);
      if (!due.length || !frame) continue;
      const states = stepStates(r);
      const then = states.diagnose === 'done' ? (r.steps.diagnose!.content as Diagnosis) : null;
      // The recommended option's early-warning figures (pre-mortem, G38), once the memo is written.
      const memoStep = states.memo === 'done' ? (r.steps.memo!.content as MemoStep) : null;
      const warnings = memoStep ? (r.steps.options!.content as OptionsStep).options.find((o) => o.rank === memoStep.inputs.recommended)?.failure?.watch ?? [] : [];
      let next = r;
      for (const d of due) {
        const past = archivedSnapshot(frame.iso3, d.due);
        const pulledAt = past ? new Date(past.pulledAt).toISOString() : '';
        const nowDiag = past ? withModelFigures(buildDiagnosis(figureRows({ ...past.snapshot, fetchedAt: pulledAt }), { iso3: frame.iso3, asOf: d.due, pullDate: past.date, pulledAt, incomplete: past.incomplete })) : null;
        // Market council cases (PK9), when they are up to date with the frame.
        const cases = frame.council?.kind === 'market' ? currentCouncilInputs(r).inputs.marketScenarios : undefined;
        const check = judgeCheck({ frame, frameHash: r.steps.frame!.hash, months: d.months, then, now: nowDiag, checkedOn: today, warnings, cases });
        next = appendOutcomeCheck(next, check);
        appendAudit(AUDIT_FILES, {
          kind: 'research',
          summary: `${d.months}-month outcome check of policy review "${r.title}": ${VERDICT_LABEL[check.verdict]}`,
          detail: { id: r.id, months: d.months, due: d.due, verdict: check.verdict, reason: check.reason, ...(check.warnings ? { warnings: check.warnings.map((w) => `${w.label} [${w.ref}]: ${w.result}`) } : {}), ...(check.cases ? { cases: check.cases.reason } : {}), hash: next.outcomeChecks![next.outcomeChecks!.length - 1].hash, version: check.version },
        });
        made += 1;
      }
      try {
        putReview(REVIEW_FILE, next);
      } catch (error: any) {
        console.warn(`[reviews] could not save outcome checks for ${r.id}: ${error?.code || error?.message || 'unknown error'}`);
      }
    }
    return made;
  };
  setTimeout(() => {
    try {
      runOutcomeChecks();
    } catch (error: any) {
      console.warn(`[reviews] outcome checks: ${error?.message || error}`);
    }
  }, 30_000).unref?.();
  setInterval(() => {
    try {
      runOutcomeChecks();
    } catch (error: any) {
      console.warn(`[reviews] outcome checks: ${error?.message || error}`);
    }
  }, 6 * 3_600_000).unref?.();
  // Policy track record: every outcome check, newest review first, with the next check still to come.
  app.get('/api/reviews/track-record', (_req, res) => {
    try {
      runOutcomeChecks();
    } catch (error: any) {
      console.warn(`[reviews] outcome checks: ${error?.message || error}`);
    }
    const today = new Date().toISOString().slice(0, 10);
    const reviews = loadReviews(REVIEW_FILE).reviews;
    const rows = reviews.map((r) => {
      const frame = frameOf(r);
      return { id: r.id, title: r.title, iso3: frame?.iso3 ?? '', asOf: frame?.asOf ?? '', checks: r.outcomeChecks ?? [], next: nextCheck(r, today), changed: verifyOutcomeChecks(r) };
    });
    const all = rows.flatMap((x) => x.checks);
    const tally = tallyChecks(all);
    res.json({ rows, tally, sentence: tallySentence(tally), caveat: OUTCOME_CHECK_CAVEAT, file: 'data/local/reviews.json' });
  });
  // Watch alerts from policy reviews (PC1, src/utils/reviewWatch.ts): each memo's figures to watch and their
  // triggers, checked against the latest saved pull for the review's country. Read only; nothing is saved.
  app.get('/api/reviews/watch', (_req, res) => {
    const today = new Date().toISOString().slice(0, 10);
    const latest = new Map<string, Diagnosis | null>();
    const now = (iso3: string): Diagnosis | null => {
      if (!latest.has(iso3)) {
        const past = archivedSnapshot(iso3, today);
        const pulledAt = past ? new Date(past.pulledAt).toISOString() : '';
        latest.set(iso3, past ? withModelFigures(buildDiagnosis(figureRows({ ...past.snapshot, fetchedAt: pulledAt }), { iso3, asOf: today, pullDate: past.date, pulledAt, incomplete: past.incomplete })) : null);
      }
      return latest.get(iso3)!;
    };
    const reviews = loadReviews(REVIEW_FILE).reviews.flatMap((r) => {
      const frame = frameOf(r);
      if (!frame || stepStates(r).memo !== 'done') return [];
      const memo = r.steps.memo!.content as MemoStep;
      if (!memo.inputs.watch.some((w) => w.trigger)) return [];
      const w = reviewWatch(frame, r.steps.diagnose!.content as Diagnosis, memo, now(frame.iso3));
      return w.items.length ? [{ id: r.id, title: r.title, iso3: frame.iso3, ...w }] : [];
    });
    res.json({ checkedOn: today, reviews });
  });
  // Policy reviews: a guided case file per country and problem (src/utils/policyReview.ts).
  app.get('/api/reviews', (_req, res) => {
    res.json({ reviews: loadReviews(REVIEW_FILE).reviews.map(summariseReview), templateVersion: REVIEW_TEMPLATE_VERSION, file: 'data/local/reviews.json' });
  });
  app.get('/api/reviews/:id', (req, res) => {
    const r = loadReviews(REVIEW_FILE).reviews.find((x) => x.id === req.params.id);
    if (!r) return res.status(404).json({ error: 'No policy review with that id.' });
    res.json({ review: r, states: stepStates(r), changed: verifyReview(r), changedChecks: verifyOutcomeChecks(r), changedBehaviour: behaviourChanged(r), changedCouncil: councilPartsChanged(r), changedExpert: verifyExpertReviews(r), nextCheck: nextCheck(r, new Date().toISOString().slice(0, 10)) });
  });
  // Replication file (src/utils/replicationFile.ts): the saved steps, figures, rules and AI text in one zip; check it with npm run replay.
  app.get('/api/reviews/:id/replication', async (req, res) => {
    const r = loadReviews(REVIEW_FILE).reviews.find((x) => x.id === req.params.id);
    if (!r) return res.status(404).json({ error: 'No policy review with that id.' });
    const rep = reviewReplication(r, versionWithCommit(APP_CITATION.version));
    const stem = replicationFileName(rep);
    const files = await replicationFiles(rep, (t) => crypto.createHash('sha256').update(t).digest('hex'));
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="${stem}.zip"`);
    res.send(Buffer.from(notebookBundleZip(files, stem)));
  });
  // Offline page (policy-audience fix 9): the options brief (or the policy brief) and the country's
  // figures with citations in one HTML file that opens in any browser, no install, no scripts.
  app.get('/api/reviews/:id/offline.html', async (req, res) => {
    const r = loadReviews(REVIEW_FILE).reviews.find((x) => x.id === req.params.id);
    if (!r) return res.status(404).json({ error: 'No policy review with that id.' });
    const frame = frameOf(r);
    const lang = (BRIEF_LANGS as readonly string[]).includes(String(req.query.lang)) ? (String(req.query.lang) as BriefLang) : 'en';
    const which = req.query.brief === 'policy' ? 'policy' : 'options';
    const memo = r.steps.memo?.content as MemoStep | undefined;
    const lines = which === 'policy' && memo?.inputs ? briefLines(plainBrief(r, memo.inputs, lang)) : canMakeOptionsBrief(r) ? optionsBriefLines(optionsBrief(r, lang)) : null;
    if (!frame || !lines) return res.status(409).json({ error: 'Run the Options step first: the offline page starts with the options brief.' });
    const snap = await fetchLiveOpenDataSnapshot(frame.iso3, undefined, { cacheOnly: true });
    const html = offlineReportHtml({ iso3: frame.iso3, countryName: snap.countryName || frame.iso3, rows: figureRows(snap), pulledAt: snap.fetchedAt, madeAt: new Date().toISOString(), appUrl: 'https://github.com/e-conquest/econquest', brief: { title: r.title, lines } });
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${frame.iso3}-${which}-brief-${new Date().toISOString().slice(0, 10)}.html"`);
    res.send(html);
  });
  const writeReview = (res: express.Response, review: Parameters<typeof putReview>[1]): boolean => {
    try {
      putReview(REVIEW_FILE, review);
      return true;
    } catch (error: any) {
      res.status(500).json({ error: `Could not save the policy review (${error?.code || error?.message || 'unknown error'}).` });
      return false;
    }
  };
  app.post('/api/reviews', (req, res) => {
    if (refuseRemoteChange(req, res)) return;
    const parsed = parseFrame(req.body?.frame);
    if ('errors' in parsed) return res.status(400).json({ error: parsed.errors.join(' '), errors: parsed.errors });
    const existing = loadReviews(REVIEW_FILE).reviews;
    const previousId = typeof req.body?.previousId === 'string' && existing.some((r) => r.id === req.body.previousId) ? req.body.previousId : undefined;
    const review = newReview(parsed.frame, existing.map((r) => r.id), new Date(), previousId);
    if (!writeReview(res, review)) return;
    appendAudit(AUDIT_FILES, { kind: 'research', summary: `Started policy review "${review.title}"`, detail: { id: review.id, step: 'frame', hash: review.steps.frame?.hash, templateVersion: review.templateVersion, ...(previousId ? { previousId } : {}) } });
    res.json({ review, states: stepStates(review) });
  });
  app.put('/api/reviews/:id/frame', (req, res) => {
    if (refuseRemoteChange(req, res)) return;
    const r = loadReviews(REVIEW_FILE).reviews.find((x) => x.id === req.params.id);
    if (!r) return res.status(404).json({ error: 'No policy review with that id.' });
    const parsed = parseFrame(req.body?.frame);
    if ('errors' in parsed) return res.status(400).json({ error: parsed.errors.join(' '), errors: parsed.errors });
    const out = saveStep(r, 'frame', parsed.frame);
    if ('error' in out) return res.status(400).json({ error: out.error });
    if (!writeReview(res, out.review)) return;
    appendAudit(AUDIT_FILES, { kind: 'research', summary: `Changed the frame of policy review "${out.review.title}"`, detail: { id: r.id, step: 'frame', hash: out.review.steps.frame?.hash } });
    res.json({ review: out.review, states: stepStates(out.review) });
  });
  // Step 2: the standard indicators from the archived pull on or before the frame's As of day.
  app.post('/api/reviews/:id/diagnose', (req, res) => {
    if (refuseRemoteChange(req, res)) return;
    const r = loadReviews(REVIEW_FILE).reviews.find((x) => x.id === req.params.id);
    const frame = r && frameOf(r);
    if (!r || !frame) return res.status(404).json({ error: 'No policy review with that id.' });
    const days = listArchivedDays(ARCHIVE_DIR, frame.iso3);
    const past = archivedSnapshot(frame.iso3, frame.asOf);
    if (!past) {
      return res.status(409).json({
        error: days.length
          ? `No saved pull for ${frame.iso3} on or before ${frame.asOf}; the archive starts ${days[0]}. Change the As of day in the frame.`
          : `No saved pulls for ${frame.iso3} yet. Open the country once (or run Menu > Offline data) so the app saves a pull, then run Diagnose again.`,
        days,
      });
    }
    const pulledAt = new Date(past.pulledAt).toISOString();
    const diagnosis = withModelFigures(buildDiagnosis(figureRows({ ...past.snapshot, fetchedAt: pulledAt }), { iso3: frame.iso3, asOf: frame.asOf, pullDate: past.date, pulledAt, incomplete: past.incomplete }));
    const out = saveStep(r, 'diagnose', diagnosis);
    if ('error' in out) return res.status(400).json({ error: out.error });
    if (!writeReview(res, out.review)) return;
    appendAudit(AUDIT_FILES, {
      kind: 'research',
      summary: `Diagnosed policy review "${out.review.title}" from the ${past.date} pull`,
      detail: { id: r.id, step: 'diagnose', hash: out.review.steps.diagnose?.hash, pullDate: past.date, pulledAt, coverage: diagnosis.coverage, figures: diagnosis.figures.map((x) => ({ ref: x.ref, label: x.label, value: x.value, source: x.source, period: x.period, reason: x.reason || undefined })) },
    });
    res.json({ review: out.review, states: stepStates(out.review) });
  });
  // Step 3: the council proposes and ranks options from the frozen diagnosis (temperature 0, prompt hashed).
  app.post('/api/reviews/:id/options', async (req, res) => {
    if (refuseRemoteChange(req, res)) return;
    const r = loadReviews(REVIEW_FILE).reviews.find((x) => x.id === req.params.id);
    const frame = r && frameOf(r);
    if (!r || !frame) return res.status(404).json({ error: 'No policy review with that id.' });
    if (stepStates(r).diagnose !== 'done') return res.status(400).json({ error: 'Diagnose must be done first.' });
    const diagnosis = r.steps.diagnose!.content as Diagnosis;
    const userOptions = parseUserOptions(req.body?.userOptions);
    const ownOnly = req.body?.ownOnly === true;
    // Policy council (PK6): a frame that names one measure hands the council the up-to-date council parts.
    const council = frame.council ? currentCouncilInputs(r) : null;
    const prompt = optionsPrompt(frame, diagnosis, userOptions, council?.inputs);
    const promptHash = crypto.createHash('sha256').update(OPTIONS_INSTRUCTION + '\n' + prompt).digest('hex');
    const base = { templateVersion: OPTIONS_TEMPLATE_VERSION, temperature: 0, promptHash, userOptions, ...(council ? { councilHashes: council.hashes } : {}) };
    let content: OptionsStep;
    if (ownOnly) {
      if (!userOptions.length) return res.status(400).json({ error: 'Add at least one option of your own, or ask the council.' });
      content = { ...base, model: null, options: unassessedOptions(userOptions), ranking: '', gaps: [], removed: [], reason: 'saved with your own options only; the council was not asked' };
    } else {
      const step = await reviewOptionsStep(frame, diagnosis, userOptions, req.body?.runtimeConfig || {}, council?.inputs);
      if (!('content' in step)) return res.status(step.status).json({ error: step.error });
      content = { ...base, ...step.content };
    }
    const out = saveStep(r, 'options', content);
    if ('error' in out) return res.status(400).json({ error: out.error });
    if (!writeReview(res, out.review)) return;
    appendAudit(AUDIT_FILES, {
      kind: 'council',
      summary: `Options for policy review "${out.review.title}"${content.model ? '' : ' (your own, not assessed)'}`,
      detail: { id: r.id, step: 'options', hash: out.review.steps.options?.hash, model: content.model, temperature: 0, promptHash, templateVersion: OPTIONS_TEMPLATE_VERSION, options: content.options.map((o) => o.title), userOptions: userOptions.length, removedSentences: content.removed.length },
    });
    res.json({ review: out.review, states: stepStates(out.review) });
  });
  // Step 4: the evidence pack (charts and tests, past episodes, validation status), all cut at the As of day.
  app.post('/api/reviews/:id/evidence', async (req, res) => {
    if (refuseRemoteChange(req, res)) return;
    const r = loadReviews(REVIEW_FILE).reviews.find((x) => x.id === req.params.id);
    const frame = r && frameOf(r);
    if (!r || !frame) return res.status(404).json({ error: 'No policy review with that id.' });
    if (stepStates(r).options !== 'done') return res.status(400).json({ error: 'Options must be done first.' });
    const options = r.steps.options!.content as OptionsStep;
    const set = await seriesFor(frame.iso3);
    const countryName = (await fetchLiveOpenDataSnapshot(frame.iso3, undefined, { cacheOnly: true }).catch(() => null))?.countryName || frame.iso3;
    const fetchOne = (id: string): FetchedSeriesLike | { reason: string } => {
      const hit = set.series.find((x) => x.id === id);
      if (hit) {
        const cut = cutAt(hit, frame.asOf);
        return cut.points.length ? cut : { reason: `no points on or before ${frame.asOf}` };
      }
      return { reason: set.missing.find((m) => m.id === id)?.reason || 'the app holds no history for it yet' };
    };
    const analyses = packRequests({ iso3: frame.iso3, countryName }).map(({ id, informs, req: chart }) => {
      const fetched = chart.series.map((ref) => {
        const first = fetchOne(ref.id);
        return 'reason' in first && ref.fallback ? (() => { const alt = fetchOne(ref.fallback!); return 'reason' in alt ? first : alt; })() : first;
      });
      return runAnalysis(id, informs, chart, fetched as any);
    });
    const policy = set.series.find((x) => x.id === 'policy_rate');
    const cpi = set.series.find((x) => x.id === 'cpi_monthly');
    const items = pastEpisodes(policy && cutAt(policy, frame.asOf), cpi && cutAt(cpi, frame.asOf), frame.asOf);
    const v = loadValidation(VALIDATION_FILE);
    const verdicts = Object.fromEntries(Object.entries(v.results).map(([k, x]) => [k, { status: x.status, verdict: x.verdict }]));
    const signals = signalsFor(options, verdicts);
    const content: EvidenceStep = {
      templateVersion: EVIDENCE_TEMPLATE_VERSION,
      asOf: frame.asOf,
      analyses,
      episodes: {
        items,
        method: EPISODE_METHOD,
        ...(policy ? { source: policy.source } : { missing: set.missing.find((m) => m.id === 'policy_rate')?.reason || 'No BIS policy rate history' }),
        ...(policy && !items.length ? { missing: `no policy-rate move at least a year before ${frame.asOf} in the history the app holds` } : {}),
      },
      signals,
      perOption: perOption(options, analyses, signals),
      researchOnly: isResearchOnly(signals),
    };
    const out = saveStep(r, 'evidence', content);
    if ('error' in out) return res.status(400).json({ error: out.error });
    if (!writeReview(res, out.review)) return;
    appendAudit(AUDIT_FILES, {
      kind: 'research',
      summary: `Evidence for policy review "${out.review.title}"`,
      detail: { id: r.id, step: 'evidence', hash: out.review.steps.evidence?.hash, asOf: frame.asOf, analyses: analyses.map((a) => ({ id: a.id, tests: a.tests.length, missing: a.missing.length, inputs: a.inputs })), episodes: items.length, signals: signals.map((s) => `${s.id}: ${s.statusLabel}`), researchOnly: content.researchOnly },
    });
    res.json({ review: out.review, states: stepStates(out.review) });
  });
  // Peer comparison (PC2, src/utils/reviewPeers.ts): the diagnosis figures of peer countries the user picks, each
  // from its saved pull on or before the review's As of day. Read only; nothing is saved and the steps do not change.
  app.get('/api/reviews/:id/peers', (req, res) => {
    const r = loadReviews(REVIEW_FILE).reviews.find((x) => x.id === req.params.id);
    const frame = r && frameOf(r);
    if (!r || !frame) return res.status(404).json({ error: 'No policy review with that id.' });
    if (stepStates(r).diagnose !== 'done') return res.status(400).json({ error: 'Run Diagnose first.' });
    const peers = parsePeerList(req.query.iso3, frame.iso3).map((iso3) => {
      const past = archivedSnapshot(iso3, frame.asOf);
      if (!past) return { iso3, diagnosis: null, reason: `no saved pull on or before ${frame.asOf}` };
      const pulledAt = new Date(past.pulledAt).toISOString();
      return { iso3, diagnosis: withModelFigures(buildDiagnosis(figureRows({ ...past.snapshot, fetchedAt: pulledAt }), { iso3, asOf: frame.asOf, pullDate: past.date, pulledAt, incomplete: past.incomplete })) };
    });
    res.json(peerTable(r.steps.diagnose!.content as Diagnosis, peers));
  });
  // Precedent finder (G34): other countries that matched on the chosen figures, and what followed.
  // Worked out on request from the saved yearly histories; nothing is saved and the steps do not change.
  // Political feasibility (G36, src/utils/politicalFeasibility.ts): elections on file, DPI checks and balances, GDELT unrest, cut at the As of day. Read-only, not saved.
  app.get('/api/reviews/:id/political', (req, res) => {
    const r = loadReviews(REVIEW_FILE).reviews.find((x) => x.id === req.params.id);
    if (!r) return res.status(404).json({ error: 'No policy review with that id.' });
    const frame = frameOf(r);
    if (!frame) return res.status(400).json({ error: 'Save the frame first.' });
    const { dpi, gdelt } = politicalInputs(frame.iso3);
    res.json(politicalFeasibility(frame.iso3, frame.asOf, { calendar: OFFICIAL_CALENDAR, dpi, gdelt }));
  });
  // What this means for people (R7, src/utils/peopleSummary.ts): population and GDP before the As of year, the regions furthest behind (R6) and the three closest precedents (G34). Read-only, not saved.
  app.get('/api/reviews/:id/people', (req, res) => {
    const r = loadReviews(REVIEW_FILE).reviews.find((x) => x.id === req.params.id);
    if (!r) return res.status(404).json({ error: 'No policy review with that id.' });
    const frame = frameOf(r);
    if (!frame) return res.status(400).json({ error: 'Save the frame first.' });
    const regional = regionalProfile({ iso3: frame.iso3, iso2: iso2For(frame.iso3), dose: loadDose(), euro: loadEuroRegions(), gdl: null });
    res.json(buildPeopleExtras(frame.iso3, frame.asOf, allHistories().histories, regional));
  });
  app.get('/api/reviews/:id/precedents', (req, res) => {
    const r = loadReviews(REVIEW_FILE).reviews.find((x) => x.id === req.params.id);
    if (!r) return res.status(404).json({ error: 'No policy review with that id.' });
    const frame = frameOf(r);
    if (!frame) return res.status(400).json({ error: 'Save the frame first.' });
    const { histories, pulledAt } = allHistories();
    res.json({ ...findPrecedents(frame.iso3, frame.asOf, parseFeatures(req.query.features), histories), historyPulledAt: pulledAt, folder: 'data/history/' });
  });
  // What happened after (SC1, SC2): the review country's events and, for one of them, its twin
  // (synthetic control) from the saved yearly histories, cut at the As of year. Read-only apart from
  // your own events, which are saved in data/local/policy-events.json.
  const EVENT_FILE = policyEventFile(DATA_DIR);
  const allEvents = (lastYear: number): PolicyEvent[] => {
    const { histories } = allHistories();
    const files = eventFiles();
    return [...ruleEvents(histories, lastYear), ...fileEvents(files, lastYear), ...ownEvents(loadOwnEvents(EVENT_FILE), lastYear)];
  };
  app.get('/api/reviews/:id/events', (req, res) => {
    const r = loadReviews(REVIEW_FILE).reviews.find((x) => x.id === req.params.id);
    if (!r) return res.status(404).json({ error: 'No policy review with that id.' });
    const frame = frameOf(r);
    if (!frame) return res.status(400).json({ error: 'Save the frame first.' });
    const lastYear = Number(frame.asOf.slice(0, 4));
    const files = eventFiles();
    res.json({ iso3: frame.iso3, asOf: frame.asOf, events: eventsFor(frame.iso3, allEvents(lastYear)), rules: EVENT_RULE, defaultOutcome: DEFAULT_OUTCOME, fileReasons: files.reasons, historyPulledAt: allHistories().pulledAt });
  });
  app.post('/api/reviews/:id/events', (req, res) => {
    if (refuseRemoteChange(req, res)) return;
    const r = loadReviews(REVIEW_FILE).reviews.find((x) => x.id === req.params.id);
    if (!r) return res.status(404).json({ error: 'No policy review with that id.' });
    const frame = frameOf(r);
    if (!frame) return res.status(400).json({ error: 'Save the frame first.' });
    const parsed = parseOwnEvent(req.body, frame.iso3, Number(frame.asOf.slice(0, 4)));
    if ('error' in parsed) return res.status(400).json({ error: parsed.error });
    const saved = addOwnEvent(EVENT_FILE, { iso3: frame.iso3, ...parsed });
    res.json({ event: ownEvents([saved], Number(frame.asOf.slice(0, 4)))[0] });
  });
  app.get('/api/reviews/:id/what-happened', (req, res) => {
    const r = loadReviews(REVIEW_FILE).reviews.find((x) => x.id === req.params.id);
    if (!r) return res.status(404).json({ error: 'No policy review with that id.' });
    const frame = frameOf(r);
    if (!frame) return res.status(400).json({ error: 'Save the frame first.' });
    const lastYear = Number(frame.asOf.slice(0, 4));
    const events = allEvents(lastYear);
    const event = events.find((e) => e.id === String(req.query.event || '') && e.iso3 === frame.iso3);
    if (!event) return res.status(404).json({ error: 'No such event for this country before the As of year.' });
    const outcome = req.query.outcome ? parseOutcome(req.query.outcome) : DEFAULT_OUTCOME[event.kind];
    const { histories, pulledAt } = allHistories();
    const result = syntheticControl({ iso3: frame.iso3, eventYear: event.year, asOf: frame.asOf, outcome, histories, exclude: excludedFor(event, events) });
    res.json({ ...result, event, rule: EVENT_RULE[event.kind], historyPulledAt: pulledAt, folder: 'data/history/' });
  });
  // SC6: every country that made one kind of change before the As of year, each against its twin, pooled.
  app.get('/api/reviews/:id/what-happened/pooled', (req, res) => {
    const r = loadReviews(REVIEW_FILE).reviews.find((x) => x.id === req.params.id);
    if (!r) return res.status(404).json({ error: 'No policy review with that id.' });
    const frame = frameOf(r);
    if (!frame) return res.status(400).json({ error: 'Save the frame first.' });
    const kind = String(req.query.kind || '');
    if (!(EVENT_KINDS as readonly string[]).includes(kind) || kind === 'own') return res.status(400).json({ error: 'Pick a kind of change found by a rule or a file; your own events are not pooled.' });
    if (req.query.outcome !== undefined && !isOutcome(req.query.outcome)) return res.status(400).json({ error: 'Unknown figure to compare.' });
    const outcome = (req.query.outcome as string | undefined) ?? DEFAULT_OUTCOME[kind as keyof typeof DEFAULT_OUTCOME];
    const lastYear = Number(frame.asOf.slice(0, 4));
    const { histories, pulledAt } = allHistories();
    const result = pooledGaps({ kind: kind as Exclude<PolicyEvent['kind'], 'own'>, outcome: outcome as Parameters<typeof pooledGaps>[0]['outcome'], asOf: frame.asOf, events: allEvents(lastYear), histories });
    res.json({ ...result, rule: EVENT_RULE[kind as keyof typeof EVENT_RULE], historyPulledAt: pulledAt });
  });
  // SC5: keep a result for the policy brief. The twin is worked out again here, never taken from the browser.
  app.post('/api/reviews/:id/what-happened/keep', (req, res) => {
    if (refuseRemoteChange(req, res)) return;
    const r = loadReviews(REVIEW_FILE).reviews.find((x) => x.id === req.params.id);
    if (!r) return res.status(404).json({ error: 'No policy review with that id.' });
    const frame = frameOf(r);
    if (!frame) return res.status(400).json({ error: 'Save the frame first.' });
    const lastYear = Number(frame.asOf.slice(0, 4));
    const events = allEvents(lastYear);
    const event = events.find((e) => e.id === String(req.body?.event || '') && e.iso3 === frame.iso3);
    if (!event) return res.status(404).json({ error: 'No such event for this country before the As of year.' });
    if (req.body?.outcome !== undefined && !isOutcome(req.body.outcome)) return res.status(400).json({ error: 'Unknown figure to compare.' });
    const outcome = req.body?.outcome ?? DEFAULT_OUTCOME[event.kind];
    const { histories, pulledAt } = allHistories();
    const result = syntheticControl({ iso3: frame.iso3, eventYear: event.year, asOf: frame.asOf, outcome, histories, exclude: excludedFor(event, events) });
    const kept = keptFrom(result, event, new Date(), pulledAt);
    if ('error' in kept) return res.status(400).json({ error: kept.error });
    const review = { ...r, updatedAt: kept.keptAt, whatHappened: withKept(r.whatHappened, kept) };
    if (!writeReview(res, review)) return;
    res.json({ review, states: stepStates(review) });
  });
  app.delete('/api/reviews/:id/what-happened/keep', (req, res) => {
    if (refuseRemoteChange(req, res)) return;
    const r = loadReviews(REVIEW_FILE).reviews.find((x) => x.id === req.params.id);
    if (!r) return res.status(404).json({ error: 'No policy review with that id.' });
    const list = withoutKept(r.whatHappened, String(req.query.event || ''), String(req.query.outcome || ''));
    const review = { ...r, updatedAt: new Date().toISOString(), whatHappened: list };
    if (!writeReview(res, review)) return;
    res.json({ review, states: stepStates(review) });
  });
  // Behavioural check (G33): the flags are worked out in the browser from the saved options; only the
  // effect sizes the user enters, each with its source, are saved here, beside the steps.
  app.post('/api/reviews/:id/behaviour', (req, res) => {
    if (refuseRemoteChange(req, res)) return;
    const r = loadReviews(REVIEW_FILE).reviews.find((x) => x.id === req.params.id);
    if (!r) return res.status(404).json({ error: 'No policy review with that id.' });
    if (stepStates(r).options !== 'done') return res.status(400).json({ error: 'Options must be done first (and run again if out of date).' });
    const parsed = parseEffects(req.body?.effects, (r.steps.options!.content as OptionsStep).options);
    if ('errors' in parsed) return res.status(400).json({ error: parsed.errors.join(' ') });
    const out = saveBehaviour(r, parsed.effects);
    if ('error' in out) return res.status(400).json({ error: out.error });
    if (!writeReview(res, out.review)) return;
    appendAudit(AUDIT_FILES, {
      kind: 'research',
      summary: `Behavioural check sizes for policy review "${out.review.title}" (${parsed.effects.length} entered)`,
      detail: { id: r.id, step: 'behaviour', hash: out.review.behaviour!.hash, optionsHash: out.review.behaviour!.optionsHash, effects: parsed.effects.map((e) => `option ${e.rank}, ${e.channel}: ${e.effect} (${e.source})`) },
    });
    res.json({ review: out.review, states: stepStates(out.review) });
  });
  // Policy council parts (PK2 to PK5): entered by the user with a source for every figure, saved
  // beside the steps and tied to the frame hash; no AI and no built-in figures.
  // PK7: for a market, the "market" part is copied in by the app from its saved history at As of.
  app.post('/api/reviews/:id/council/:part', async (req, res) => {
    if (refuseRemoteChange(req, res)) return;
    const part = req.params.part as CouncilPart;
    if (!COUNCIL_PARTS.includes(part)) return res.status(404).json({ error: 'No such policy council part.' });
    const r = loadReviews(REVIEW_FILE).reviews.find((x) => x.id === req.params.id);
    if (!r) return res.status(404).json({ error: 'No policy review with that id.' });
    const frame = frameOf(r);
    if (!frame?.council) return res.status(400).json({ error: 'Tick "Weigh one measure" in the frame first.' });
    if (!councilPartsFor(frame).includes(part)) return res.status(404).json({ error: 'No such policy council part for this review.' });
    const firstYear = Number((frame.council.start ?? frame.asOf).slice(0, 4));
    const figures = (r.steps.diagnose?.content as { figures?: DiagnosisFigure[] } | undefined)?.figures;
    let body: unknown = req.body?.content;
    if (part === 'market') {
      const [set, us] = await Promise.all([seriesFor(frame.iso3), frame.iso3 === 'USA' ? Promise.resolve(null) : seriesFor('USA').catch(() => null)]);
      body = buildMarketReadings(frame.council.market ?? 'currency', frame.asOf, set, frame.iso3 === 'USA' ? set : us);
    }
    const parsed = parseCouncilPart(part, body, { unit: frame.council.size?.unit, firstYear, figures });
    if ('errors' in parsed) return res.status(400).json({ error: parsed.errors.join(' ') });
    const out = saveCouncilPart(r, part, parsed.content);
    if ('error' in out) return res.status(400).json({ error: out.error });
    if (!writeReview(res, out.review)) return;
    const rec = out.review.councilParts![part]!;
    appendAudit(AUDIT_FILES, {
      kind: 'research',
      summary: `Policy council ${part} for policy review "${out.review.title}"`,
      detail: { id: r.id, step: `council:${part}`, hash: rec.hash, frameHash: rec.frameHash },
    });
    res.json({ review: out.review, states: stepStates(out.review) });
  });
  // Step 5: the memo, assembled from the saved steps and the principal's choices (no AI).
  app.post('/api/reviews/:id/memo', (req, res) => {
    if (refuseRemoteChange(req, res)) return;
    const r = loadReviews(REVIEW_FILE).reviews.find((x) => x.id === req.params.id);
    const frame = r && frameOf(r);
    if (!r || !frame) return res.status(404).json({ error: 'No policy review with that id.' });
    if (stepStates(r).evidence !== 'done') return res.status(400).json({ error: 'Evidence must be done first.' });
    const parsed = parseMemoInputs(req.body, r.steps.options!.content as OptionsStep, frame.asOf);
    if ('error' in parsed) return res.status(400).json({ error: parsed.error });
    const memo = buildMemo(r, parsed.inputs);
    const out = saveStep(r, 'memo', memo);
    if ('error' in out) return res.status(400).json({ error: out.error });
    if (!writeReview(res, out.review)) return;
    appendAudit(AUDIT_FILES, {
      kind: 'research',
      summary: `Wrote the memo for policy review "${out.review.title}"`,
      detail: { id: r.id, step: 'memo', hash: out.review.steps.memo?.hash, recommended: parsed.inputs.recommended, reviewDate: parsed.inputs.reviewDate, watch: parsed.inputs.watch, researchOnly: memo.researchOnly },
    });
    res.json({ review: out.review, states: stepStates(out.review) });
  });
  // Step 6: the same indicators from the latest saved pull, beside the figures the review started from.
  app.post('/api/reviews/:id/outcomes', (req, res) => {
    if (refuseRemoteChange(req, res)) return;
    const r = loadReviews(REVIEW_FILE).reviews.find((x) => x.id === req.params.id);
    const frame = r && frameOf(r);
    if (!r || !frame) return res.status(404).json({ error: 'No policy review with that id.' });
    if (stepStates(r).memo !== 'done') return res.status(400).json({ error: 'Write the memo first.' });
    const today = new Date().toISOString().slice(0, 10);
    const past = archivedSnapshot(frame.iso3, today);
    if (!past) return res.status(409).json({ error: `No saved pull for ${frame.iso3} yet. Open the country so the app saves one, then check again.` });
    const pulledAt = new Date(past.pulledAt).toISOString();
    const now = withModelFigures(buildDiagnosis(figureRows({ ...past.snapshot, fetchedAt: pulledAt }), { iso3: frame.iso3, asOf: today, pullDate: past.date, pulledAt, incomplete: past.incomplete }));
    const content = buildOutcomes(frame, r.steps.diagnose!.content as Diagnosis, now, r.steps.memo!.content as MemoStep, today);
    const out = saveStep(r, 'outcomes', content);
    if ('error' in out) return res.status(400).json({ error: out.error });
    if (!writeReview(res, out.review)) return;
    appendAudit(AUDIT_FILES, {
      kind: 'research',
      summary: `Checked outcomes of policy review "${out.review.title}" (${content.goal.move.replace(/_/g, ' ')})`,
      detail: { id: r.id, step: 'outcomes', hash: out.review.steps.outcomes?.hash, pullDate: past.date, early: content.early, goal: content.goal },
    });
    res.json({ review: out.review, states: stepStates(out.review) });
  });
  // Expert review round (P4): a pilot economist or professor fills a short form for the memo.
  const expertRows = () => loadReviews(REVIEW_FILE).reviews.flatMap((r) => (r.expertReviews ?? []).map((x) => ({ reviewId: r.id, title: r.title, r: x })));
  app.get('/api/expert-reviews.csv', (_req, res) => {
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="expert-reviews.csv"');
    res.send(expertCsv(expertRows()));
  });
  app.get('/api/expert-reviews/summary', (_req, res) => {
    res.json({ markdown: expertSummaryMarkdown(expertRows(), new Date().toISOString().slice(0, 10)), file: 'docs/validation/expert-reviews.md' });
  });
  app.post('/api/reviews/:id/expert-reviews', (req, res) => {
    if (refuseRemoteChange(req, res)) return;
    const r = loadReviews(REVIEW_FILE).reviews.find((x) => x.id === req.params.id);
    if (!r) return res.status(404).json({ error: 'No policy review with that id.' });
    const parsed = parseExpertForm(req.body);
    if ('errors' in parsed) return res.status(400).json({ error: parsed.errors.join(' ') });
    const out = appendExpertReview(r, parsed.answers, parsed.consent, new Date(), signedIn(res)?.displayName);
    if ('error' in out) return res.status(400).json({ error: out.error });
    if (!writeReview(res, out.review)) return;
    appendAudit(AUDIT_FILES, {
      kind: 'research',
      summary: `Expert review of policy review "${out.review.title}" by ${out.saved.reviewer}`,
      detail: { id: r.id, expertReview: out.saved.id, memoHash: out.saved.memoHash, clarity: out.saved.clarity, evidence: out.saved.evidence, sources: out.saved.sources, wouldAct: out.saved.wouldAct, consent: out.saved.consent, hash: out.saved.hash },
    });
    res.json({ review: out.review, states: stepStates(out.review) });
  });
  app.put('/api/reviews/:id/expert-reviews/:xid/consent', (req, res) => {
    if (refuseRemoteChange(req, res)) return;
    const r = loadReviews(REVIEW_FILE).reviews.find((x) => x.id === req.params.id);
    if (!r) return res.status(404).json({ error: 'No policy review with that id.' });
    const consent = CONSENTS.find((c) => c === req.body?.consent);
    if (!consent) return res.status(400).json({ error: 'Choose none, anonymous or named.' });
    const out = setExpertConsent(r, req.params.xid, consent);
    if ('error' in out) return res.status(404).json({ error: out.error });
    if (!writeReview(res, out.review)) return;
    appendAudit(AUDIT_FILES, {
      kind: 'research',
      summary: `Publication consent for an expert review of "${out.review.title}" set to ${consent}`,
      detail: { id: r.id, expertReview: out.saved.id, consent, hash: out.saved.hash },
    });
    res.json({ review: out.review, states: stepStates(out.review) });
  });
  // Sign-off on a review's memo: same steps as a saved report, on the memo step's hash.
  app.post('/api/signoffs/review/:id', (req, res) => {
    if (refuseRemoteChange(req, res)) return;
    // Approving is an Admin step once accounts exist (docs/RISK_AND_COMPLIANCE.md: the Approver).
    if (signedIn(res) && req.body?.step === 'approved' && signedIn(res)!.role !== 'admin') return res.status(403).json({ error: refusal(signedIn(res)!.role, 'admin') });
    const r = loadReviews(REVIEW_FILE).reviews.find((x) => x.id === req.params.id);
    if (!r) return res.status(404).json({ error: 'No policy review with that id.' });
    if (stepStates(r).memo !== 'done') return res.status(400).json({ error: 'Write the memo first (and run it again if it is out of date).' });
    const hash = r.steps.memo!.hash;
    const out = takeStep(recordFor(loadSignOffs(SIGNOFF_FILE), 'review', r.id), 'review', r.id, hash, req.body || {}, new Date(), signedIn(res) ?? undefined);
    if ('error' in out) return res.status(400).json({ error: out.error });
    try {
      saveSignOff(SIGNOFF_FILE, out.record);
    } catch (error: any) {
      return res.status(500).json({ error: `Could not save the sign-off (${error?.code || error?.message || 'unknown error'}).` });
    }
    const view = signOffView(out.record, hash);
    const verb = { reviewed: 'Reviewed', approved: out.entry.selfApproved ? 'Approved (self-approved, no second reviewer)' : 'Approved', withdrawn: 'Withdrew the sign-off on' }[out.entry.step];
    appendAudit(AUDIT_FILES, {
      kind: 'signoff',
      summary: `${verb} the memo of policy review "${r.title.slice(0, 150)}" (${out.entry.by})`,
      detail: { reviewId: r.id, step: out.entry.step, by: out.entry.by, contentHash: hash, status: SIGNOFF_LABEL[view.status], ...(out.entry.note ? { note: out.entry.note } : {}) },
    });
    res.json(view);
  });
  app.delete('/api/reviews/:id', (req, res) => {
    if (refuseRemoteChange(req, res)) return;
    const r = loadReviews(REVIEW_FILE).reviews.find((x) => x.id === req.params.id);
    if (!r) return res.status(404).json({ error: 'No policy review with that id.' });
    if (r.steps.memo && signOffView(recordFor(loadSignOffs(SIGNOFF_FILE), 'review', r.id), r.steps.memo.hash).status === 'approved') {
      return res.status(409).json({ error: 'This review\'s memo is approved. Withdraw the approval first, then delete it.' });
    }
    try {
      deleteReview(REVIEW_FILE, r.id);
    } catch (error: any) {
      return res.status(500).json({ error: `Could not delete the policy review (${error?.code || error?.message || 'unknown error'}).` });
    }
    appendAudit(AUDIT_FILES, { kind: 'research', summary: `Deleted policy review "${r.title}"`, detail: { id: r.id } });
    res.json({ ok: true });
  });
}
