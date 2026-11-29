/**
 * Replication file (policy-audience fix 8): one zip for a council answer, a what-if answer or a
 * policy review, that an outsider can check without the app's screens.
 *
 * It holds every figure used as stored (value, source, period, the day it was read), the app
 * version, the stated rules applied, and the AI text marked as AI with the model name.
 * `npm run replay -- file.zip` (scripts/replay.ts) then:
 *  - recomputes every number the app works out without AI and says Same or Different for each:
 *    for a policy review, every step's hash, the two readings (real policy rate, r minus g) from the
 *    stored figures, and every line of the policy brief and options brief; for a council or
 *    what-if answer, the inputs and output hashes, and whether every number in the AI text traces
 *    back to an agent's figure;
 *  - reads the sources again through the running app and says Same, Revised or No longer answers
 *    for each review figure.
 * AI text is never recomputed: the same model at temperature 0 can be asked again with Re-run in the app.
 *
 * Browser-safe and pure; the server builds the zip and the script does the reading.
 */
import type { PolicyReview } from './policyReview';
import type { Diagnosis, DiagnosisFigure } from './reviewDiagnosis';
import type { MemoStep } from './reviewMemo';
import type { AnswerSnapshot } from './answerSnapshot';
import { FIGURES_HEADER, toCsv, type Cell } from './csvExport';
import { briefLines, plainBrief } from './plainBrief';
import { canMakeOptionsBrief, optionsBrief, optionsBriefLines } from './optionsBrief';
import { allowedNumbers, traces } from './askCouncil';
import { buildDiagnosis } from './reviewDiagnosis';
import { withNotice } from './disclaimer';

export const REPLICATION_FORMAT = 'econquest-replication-v1';

export interface ReplicationFigure {
  ref?: number;
  iso3: string;
  /** The app's field key, when the figure comes from a country snapshot (csvExport FIGURE_LIST). */
  field?: string;
  agent?: string;
  label: string;
  value: string;
  unit?: string;
  source: string;
  period?: string;
  /** When the app read it (ISO). */
  readOn?: string;
}

export interface ReplicationAiPart {
  part: string;
  /** The model that wrote it, or null when no model answered. */
  model: string | null;
  text: string[];
}

export interface ReviewReplication {
  format: typeof REPLICATION_FORMAT;
  kind: 'review';
  made: string;
  app: string;
  title: string;
  figures: ReplicationFigure[];
  rules: string[];
  ai: ReplicationAiPart[];
  review: Pick<PolicyReview, 'id' | 'title' | 'templateVersion' | 'steps'> & Partial<Pick<PolicyReview, 'councilParts'>>;
  /** What the app produced from the steps, to compare after recomputing. Brief lines are English. */
  outputs: { readings: Diagnosis['readings'] | null; brief: string[] | null; optionsBrief: string[] | null };
}

export interface CouncilReplication {
  format: typeof REPLICATION_FORMAT;
  kind: 'council' | 'whatif';
  made: string;
  app: string;
  title: string;
  figures: ReplicationFigure[];
  rules: string[];
  ai: ReplicationAiPart[];
  snapshot: AnswerSnapshot;
}

export type Replication = ReviewReplication | CouncilReplication;

const REVIEW_RULES = [
  'Diagnose: the standard indicators read from the archived pull on or before the As of day, each with source and period (src/utils/reviewDiagnosis.ts).',
  'Real policy rate = policy rate minus inflation; r minus g = 10-year yield minus (real growth plus inflation), rounded to 2 decimals.',
  'Each step is hashed with SHA-256 over canonical JSON of the step name, its content and the hash of the step before (src/utils/policyReviewStore.ts).',
  'Policy brief and options brief: fixed wording filled from the saved steps, no AI (src/utils/plainBrief.ts, src/utils/optionsBrief.ts).',
];

const COUNCIL_RULES = [
  "Agent findings: each reading is built from the agent's figures by stated rules; no AI writes a figure (src/utils/askCouncil.ts).",
  "Number check: every number in the AI text must equal an agent's figure (or the question) rounded to the digits written; sentences that fail are removed before the answer is shown.",
  'Inputs and output are hashed separately with SHA-256 over canonical JSON (src/utils/answerSnapshotStore.ts).',
];

function stepModel(review: Pick<PolicyReview, 'steps'>): string | null {
  const o = review.steps.options?.content as { model?: string | null } | undefined;
  return o?.model ?? null;
}

/** The stored brief lines for a review (English), or null when the step they need is not saved. */
export function reviewOutputs(review: ReviewReplication['review']): ReviewReplication['outputs'] {
  const d = review.steps.diagnose?.content as Diagnosis | undefined;
  const memo = review.steps.memo?.content as MemoStep | undefined;
  let brief: string[] | null = null;
  if (memo?.inputs && review.steps.frame && d && review.steps.options) brief = briefLines(plainBrief(review, memo.inputs, 'en')).map((l) => l.text);
  const ob = canMakeOptionsBrief(review) ? optionsBriefLines(optionsBrief(review, 'en')).map((l) => l.text) : null;
  return { readings: d ? d.readings : null, brief, optionsBrief: ob };
}

export function reviewReplication(review: ReviewReplication['review'], app: string, now: Date = new Date()): ReviewReplication {
  const d = review.steps.diagnose?.content as Diagnosis | undefined;
  const figures: ReplicationFigure[] = (d?.figures ?? []).map((f) => ({
    ref: f.ref,
    iso3: d!.iso3,
    field: f.field,
    label: f.label,
    value: f.value === null ? 'Missing' : String(f.value),
    unit: f.unit,
    source: f.source || f.reason,
    period: f.period,
    readOn: d!.pulledAt,
  }));
  const o = review.steps.options?.content as { options?: Array<{ title: string; how: string; effect: string; tradeoffs: string; risks: string }> } | undefined;
  const ai: ReplicationAiPart[] = o?.options?.length && stepModel(review) ? [{ part: 'Options drafted by AI (Options step)', model: stepModel(review), text: o.options.map((x) => `${x.title}: ${x.how} ${x.effect} ${x.tradeoffs} ${x.risks}`.trim()) }] : [];
  return { format: REPLICATION_FORMAT, kind: 'review', made: now.toISOString(), app, title: review.title, figures, rules: REVIEW_RULES, ai, review, outputs: reviewOutputs(review) };
}

export function councilReplication(s: AnswerSnapshot, app: string, now: Date = new Date()): CouncilReplication {
  const answers = s.inputs.answers;
  const figures: ReplicationFigure[] = answers.flatMap((a) => a.findings.flatMap((f) => f.figures.map((x) => ({ iso3: f.iso3, agent: a.name, label: x.label, value: x.value, source: x.source }))));
  const b = s.output.brief;
  const text = b ? [b.headline, ...b.points, ...b.disagreements, ...b.gaps].filter(Boolean) : [];
  return {
    format: REPLICATION_FORMAT,
    kind: s.settings.mode === 'whatif' ? 'whatif' : 'council',
    made: now.toISOString(),
    app,
    title: s.inputs.question,
    figures,
    rules: COUNCIL_RULES,
    ai: text.length ? [{ part: s.settings.mode === 'whatif' ? 'What-if answer' : 'Council answer', model: s.settings.model, text }] : [],
    snapshot: s,
  };
}

export function replicationFiguresCsv(r: Replication): string {
  const header = ['ref', 'iso3', 'agent', 'field', 'figure', 'value', 'unit', 'source', 'period', 'read_on'];
  return toCsv(
    header,
    r.figures.map((f) => [f.ref ?? '', f.iso3, f.agent ?? '', f.field ?? '', f.label, f.value, f.unit ?? '', f.source, f.period ?? '', f.readOn ?? ''] as Cell[]),
  );
}

export function replicationReadme(r: Replication): string {
  const what = r.kind === 'review' ? 'policy review' : r.kind === 'whatif' ? 'what-if answer' : 'council answer';
  return withNotice(
    [
      `# Replication file: ${r.title}`,
      '',
      `A ${what} exported ${r.made.slice(0, 10)} by EconQuest ${r.app}.`,
      '',
      '- `replication.json`: everything below in one file, plus the saved steps or the answer snapshot.',
      '- `figures.csv`: every figure used, as stored, with its source, period and the day the app read it.',
      '- `rules.md`: the stated rules the app applied to get from the figures to the numbers it shows.',
      '- `ai.md`: the text an AI model wrote, marked with the model name. Figures never come from AI.',
      '- `MANIFEST.txt`: the SHA-256 of every file.',
      '',
      'To check it: in a copy of the app, run `npm run replay -- <this zip>`. It recomputes every number the app works out without AI and says Same or Different, and, with the app running, reads the sources again and says Same, Revised or No longer answers.',
      '',
    ].join('\n'),
  );
}

export function replicationAiMarkdown(r: Replication): string {
  if (!r.ai.length) return '# AI text\n\nNo AI model wrote any part of this.\n';
  return ['# AI text', '', ...r.ai.flatMap((p) => [`## ${p.part}`, '', `Written by the AI model ${p.model ?? '(none named)'}.`, '', ...p.text.map((t) => `- ${t}`), ''])].join('\n');
}

/** The zip's files (name -> text); MANIFEST.txt last. sha256 is handed in. */
export async function replicationFiles(r: Replication, sha256: (text: string) => Promise<string> | string): Promise<Record<string, string>> {
  const files: Record<string, string> = {
    'replication.json': JSON.stringify(r, null, 2),
    'figures.csv': replicationFiguresCsv(r),
    'rules.md': ['# Stated rules', '', ...r.rules.map((x) => `- ${x}`), ''].join('\n'),
    'ai.md': replicationAiMarkdown(r),
    'README.md': replicationReadme(r),
  };
  const names = Object.keys(files).sort();
  const sums = await Promise.all(names.map(async (n) => sha256(files[n])));
  files['MANIFEST.txt'] = names.map((n, i) => `${sums[i]}  ${n}`).join('\n') + '\n';
  return files;
}

export function replicationFileName(r: Replication): string {
  const slug = r.title.replace(/[^A-Za-z0-9-]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || r.kind;
  return `replication-${r.kind}-${slug}-${r.made.slice(0, 10)}`;
}

export type CheckState = 'same' | 'different';
export interface ReplayCheck {
  what: string;
  state: CheckState;
  detail?: string;
}

const same = (what: string, ok: boolean, detail?: string): ReplayCheck => ({ what, state: ok ? 'same' : 'different', ...(detail && !ok ? { detail } : {}) });

/** The diagnosis rows as the figure table had them, to recompute the readings. */
function rowsFrom(figures: DiagnosisFigure[], iso3: string): Cell[][] {
  const col = (n: string) => FIGURES_HEADER.indexOf(n);
  return figures.map((f) => {
    const r: Cell[] = FIGURES_HEADER.map(() => '');
    r[col('iso3')] = iso3;
    r[col('field')] = f.field;
    r[col('figure')] = f.label;
    r[col('value')] = f.value;
    r[col('unit')] = f.unit;
    r[col('status')] = f.status;
    r[col('period')] = f.period;
    r[col('source')] = f.source;
    r[col('reason_if_missing')] = f.reason;
    return r;
  });
}

/** Recompute what the app works out without AI from a review replication file. stepHash comes from the server code. */
export function replayReview(r: ReviewReplication, stepHash: (step: string, content: unknown, basedOn: string | undefined) => string): ReplayCheck[] {
  const out: ReplayCheck[] = [];
  for (const [step, rec] of Object.entries(r.review.steps)) {
    if (!rec) continue;
    out.push(same(`Step hash: ${step}`, stepHash(step, rec.content, rec.basedOn) === rec.hash, 'the saved content no longer gives the saved hash'));
  }
  const d = r.review.steps.diagnose?.content as Diagnosis | undefined;
  if (d) {
    const again = buildDiagnosis(rowsFrom(d.figures, d.iso3), { iso3: d.iso3, asOf: d.asOf, pullDate: d.pullDate, pulledAt: d.pulledAt, incomplete: d.incomplete });
    for (const x of d.readings) {
      const y = again.readings.find((z) => z.id === x.id);
      out.push(same(`Reading: ${x.label}`, y?.value === x.value, `stored ${x.value ?? 'Missing'}, recomputed ${y?.value ?? 'Missing'}`));
    }
  }
  const now = reviewOutputs(r.review);
  const lines = (name: string, stored: string[] | null, again: string[] | null) => {
    if (!stored) return;
    if (!again) return out.push(same(name, false, 'could not be rebuilt from the saved steps'));
    const diff = stored.findIndex((l, i) => l !== again[i]);
    out.push(same(`${name} (${stored.length} lines)`, diff < 0 && stored.length === again.length, diff >= 0 ? `line ${diff + 1} differs: "${stored[diff]}" now "${again[diff] ?? ''}"` : `${stored.length} lines stored, ${again.length} now`));
  };
  lines('Policy brief', r.outputs.brief, now.brief);
  lines('Options brief', r.outputs.optionsBrief, now.optionsBrief);
  return out;
}

/** Recompute the checks on a council or what-if answer. verify comes from the server code (answerSnapshotStore.verifySnapshot). */
export function replayCouncil(r: CouncilReplication, verify: (s: AnswerSnapshot) => Array<'inputs' | 'output'>): ReplayCheck[] {
  const s = r.snapshot;
  const bad = verify(s);
  const out: ReplayCheck[] = [same('Inputs hash (question, figures, settings)', !bad.includes('inputs'), 'the inputs no longer give the saved hash'), same('Output hash (the answer text)', !bad.includes('output'), 'the answer no longer gives the saved hash')];
  const allowed = allowedNumbers(s.inputs.question, s.inputs.answers);
  const NUM = /\d+(?:\.\d+)?/g;
  for (const t of r.ai.flatMap((p) => p.text)) {
    const nums = t.match(NUM) || [];
    if (!nums.length) continue;
    const off = nums.filter((n) => !traces(n, allowed));
    out.push(same(`Numbers trace to a figure: "${t.length > 80 ? `${t.slice(0, 77)}...` : t}"`, !off.length, `does not trace: ${off.join(', ')}`));
  }
  return out;
}

export type SourceState = 'same' | 'revised' | 'gone';
export interface SourceCheck {
  ref?: number;
  label: string;
  stored: string;
  now?: string;
  state: SourceState;
}

/** Compare stored review figures with the app's current figure rows (csvExport figureRows) for the same country. */
export function compareSources(figures: ReplicationFigure[], current: Cell[][]): SourceCheck[] {
  const col = (n: string) => FIGURES_HEADER.indexOf(n);
  const byField = new Map(current.map((r) => [String(r[col('field')]), r]));
  return figures
    .filter((f) => f.field && f.value !== 'Missing')
    .map((f) => {
      const r = byField.get(f.field!);
      const v = r?.[col('value')];
      if (!r || r[col('status')] !== 'Live' || typeof v !== 'number') return { ref: f.ref, label: f.label, stored: f.value, state: 'gone' as const };
      return { ref: f.ref, label: f.label, stored: f.value, now: String(v), state: Number(f.value) === v ? ('same' as const) : ('revised' as const) };
    });
}

export function isReplication(v: unknown): v is Replication {
  const o = v as Partial<Replication> | null;
  return Boolean(o && o.format === REPLICATION_FORMAT && (o.kind === 'review' || o.kind === 'council' || o.kind === 'whatif'));
}
