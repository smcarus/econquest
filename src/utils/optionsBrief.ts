/**
 * Options brief: a saved Policy review turned into one page that sets out the options side by
 * side, for offices that must stay neutral (a legislative office, a nonpartisan unit, a ministry
 * before it has chosen). Unlike the policy brief (src/utils/plainBrief.ts) it has no ranking, no
 * chosen option and no "why this option": every option gets the same rows, in alphabetical order,
 * and the page says that none is recommended. Each figure keeps its reference number, with the full
 * citation in the Sources notes at the foot.
 *
 * Built only from the saved Frame, Diagnose and Options steps, with no AI and no memo needed: the
 * same review gives the same brief. Fixed wording in English, Spanish, French or Portuguese; text
 * written in the review is shown as it was saved.
 *
 * Browser-safe; the PDF is drawn by linesPdf in plainBriefPdf.ts.
 */
import type { PolicyReview, ReviewFrame } from './policyReview';
import type { Diagnosis } from './reviewDiagnosis';
import type { OptionsStep, PolicyOption } from './reviewOptions';
import type { EvidenceStep } from './reviewEvidence';
import { BRIEF_TEXT, aiLine, briefFigures, councilBrief, type BriefFigure, type BriefLang, type BriefLine } from './plainBrief';
import { sourcesHeading } from './figureCitations';

export const MAX_OPTIONS = 4;

export const OPTIONS_TEXT: Record<BriefLang, {
  title: string;
  sub: string;
  neutral: string;
  options: string;
  order: string;
  more: string;
  tradeoffs: string;
  mustBeTrue: string;
  restsOn: string;
  noRefs: string;
  figures: string;
  footer: string;
}> = {
  en: {
    title: 'Options brief',
    sub: 'The options side by side, for readers who are not economists',
    neutral: 'This brief sets out options and their trade-offs. It does not recommend one, and the order is alphabetical.',
    options: 'The options',
    order: 'Option {n}',
    more: '{n} more options are in the full review.',
    tradeoffs: 'Trade-offs',
    mustBeTrue: 'What has to be true for it to work',
    restsOn: 'Figures it rests on',
    noRefs: 'none cited',
    figures: 'The figures',
    footer: 'EconQuest options brief - options saved {when} UTC - hash {hash}',
  },
  es: {
    title: 'Nota de opciones',
    sub: 'Las opciones lado a lado, para lectores que no son economistas',
    neutral: 'Esta nota presenta opciones y sus ventajas y desventajas. No recomienda ninguna, y el orden es alfabético.',
    options: 'Las opciones',
    order: 'Opción {n}',
    more: 'Hay {n} opciones más en la revisión completa.',
    tradeoffs: 'Ventajas y desventajas',
    mustBeTrue: 'Qué tiene que ser cierto para que funcione',
    restsOn: 'Cifras en las que se apoya',
    noRefs: 'ninguna citada',
    figures: 'Las cifras',
    footer: 'Nota de opciones de EconQuest - opciones guardadas {when} UTC - hash {hash}',
  },
  fr: {
    title: 'Note d’options',
    sub: 'Les options côte à côte, pour des lecteurs qui ne sont pas économistes',
    neutral: 'Cette note présente des options et leurs avantages et inconvénients. Elle n’en recommande aucune, et l’ordre est alphabétique.',
    options: 'Les options',
    order: 'Option {n}',
    more: '{n} autres options figurent dans la revue complète.',
    tradeoffs: 'Avantages et inconvénients',
    mustBeTrue: 'Ce qui doit être vrai pour que cela fonctionne',
    restsOn: 'Chiffres sur lesquels elle repose',
    noRefs: 'aucun cité',
    figures: 'Les chiffres',
    footer: 'Note d’options EconQuest - options enregistrées {when} UTC - hash {hash}',
  },
  pt: {
    title: 'Nota de opções',
    sub: 'As opções lado a lado, para leitores que não são economistas',
    neutral: 'Esta nota apresenta opções e suas vantagens e desvantagens. Não recomenda nenhuma, e a ordem é alfabética.',
    options: 'As opções',
    order: 'Opção {n}',
    more: 'Há mais {n} opções na revisão completa.',
    tradeoffs: 'Vantagens e desvantagens',
    mustBeTrue: 'O que precisa ser verdade para funcionar',
    restsOn: 'Números em que se apoia',
    noRefs: 'nenhum citado',
    figures: 'Os números',
    footer: 'Nota de opções EconQuest - opções salvas {when} UTC - hash {hash}',
  },
};

const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ''));

export interface OptionsBriefOption {
  title: string;
  how: string;
  effect: string;
  time: string;
  tradeoffs: string;
  whoBears: string;
  risks: string;
  mustBeTrue: string;
  refs: number[];
}

export interface OptionsBrief {
  lang: BriefLang;
  title: string;
  question: string;
  goal: string;
  audience?: string;
  asOf: string;
  options: OptionsBriefOption[];
  /** Options left out to keep one page. */
  more: number;
  figures: BriefFigure[];
  researchOnly: boolean;
  /** Whether AI drafted the options. */
  ai: string;
  council?: { heading: string; lines: string[] };
}

/** Alphabetical, so the order says nothing about which is preferred. */
function byTitle(a: PolicyOption, b: PolicyOption): number {
  return a.title.localeCompare(b.title, undefined, { sensitivity: 'base' });
}

/** True when the review has what the options brief needs: a frame, a diagnosis and options. */
export function canMakeOptionsBrief(review: Pick<PolicyReview, 'steps'>): boolean {
  const o = review.steps.options?.content as OptionsStep | undefined;
  return Boolean(review.steps.frame && review.steps.diagnose && o && o.options.length > 0);
}

export function optionsBrief(review: Pick<PolicyReview, 'title' | 'steps'> & Partial<Pick<PolicyReview, 'councilParts'>>, lang: BriefLang): OptionsBrief {
  const L = BRIEF_TEXT[lang];
  const frame = review.steps.frame!.content as ReviewFrame;
  const d = review.steps.diagnose!.content as Diagnosis;
  const o = review.steps.options!.content as OptionsStep;
  const e = review.steps.evidence?.content as EvidenceStep | undefined;
  const g = frame.goal;
  const goal = [`${g.indicator}: ${L.dir[g.direction] ?? g.direction}`, ...(g.target ? [fill(L.target, { t: g.target })] : []), ...(g.by ? [fill(L.by, { d: g.by })] : [])].join(', ');
  const sorted = [...o.options].sort(byTitle);
  const shown = sorted.slice(0, MAX_OPTIONS);
  const refs = [...new Set(shown.flatMap((x) => x.refs))];
  return {
    lang,
    title: review.title,
    question: frame.problem,
    goal,
    ...(frame.audience ? { audience: frame.audience } : {}),
    asOf: frame.asOf,
    options: shown.map((x) => ({ title: x.title, how: x.how, effect: x.effect, time: x.timeToEffect, tradeoffs: x.tradeoffs, whoBears: x.whoBears, risks: x.risks, mustBeTrue: x.mustBeTrue, refs: [...x.refs].sort((a, b) => a - b) })),
    more: sorted.length - shown.length,
    figures: briefFigures(d, refs, lang),
    // No evidence step yet means nothing has been checked against a test: say research.
    researchOnly: e ? e.researchOnly : true,
    ai: aiLine(o.model, lang),
    ...(frame.council ? { council: councilBrief(review, lang) } : {}),
  };
}

/** The options brief as lines in reading order, for the PDF and for tests. */
export function optionsBriefLines(b: OptionsBrief): BriefLine[] {
  const L = BRIEF_TEXT[b.lang];
  const O = OPTIONS_TEXT[b.lang];
  const out: BriefLine[] = [
    { text: `${O.title}: ${b.title}`, kind: 'title' },
    { text: O.sub, kind: 'sub' },
    { text: `${O.neutral} ${b.researchOnly ? L.research : L.validated}`, kind: 'banner' },
    { text: L.question, kind: 'heading' },
    { text: b.question, kind: 'body' },
    { text: `${L.goal}: ${b.goal}.`, kind: 'body' },
    ...(b.audience ? [{ text: `${L.for}: ${b.audience}.`, kind: 'body' as const }] : []),
    { text: `${L.asOf} ${b.asOf}.`, kind: 'body' },
    { text: O.options, kind: 'heading' },
  ];
  const row = (label: string, v: string) => (v ? [{ text: `${label}: ${v}`, kind: 'bullet' as const }] : []);
  b.options.forEach((x, i) => {
    out.push({ text: `${fill(O.order, { n: i + 1 })}: ${x.title}`, kind: 'body' });
    out.push(
      ...row(L.how, x.how),
      ...row(L.effect, x.effect),
      ...row(L.time, x.time),
      ...row(O.tradeoffs, x.tradeoffs),
      ...row(L.whoBears, x.whoBears),
      ...row(L.risks, x.risks),
      ...row(O.mustBeTrue, x.mustBeTrue),
      { text: `${O.restsOn}: ${x.refs.length ? x.refs.map((r) => `[${r}]`).join(' ') : O.noRefs}`, kind: 'bullet' },
    );
  });
  if (b.more > 0) out.push({ text: fill(O.more, { n: b.more }), kind: 'body' });
  out.push({ text: O.figures, kind: 'heading' });
  if (!b.figures.length) out.push({ text: L.noFigures, kind: 'body' });
  for (const f of b.figures) out.push({ text: `${f.refs.map((r) => `[${r}]`).join('')} ${f.label}: ${f.value}${f.source && !f.cite ? ` (${f.source})` : ''}`, kind: 'bullet' });
  if (b.council) {
    out.push({ text: b.council.heading, kind: 'heading' });
    for (const l of b.council.lines) out.push({ text: l, kind: 'bullet' });
  }
  const notes = b.figures.filter((f) => f.cite);
  if (notes.length) {
    out.push({ text: `${sourcesHeading(b.lang)}:`, kind: 'note' });
    for (const f of notes) out.push({ text: `[${f.refs[0]}] ${f.cite}`, kind: 'note' });
  }
  out.push({ text: b.ai, kind: 'small' });
  if (b.lang !== 'en') out.push({ text: L.savedText, kind: 'small' });
  out.push({ text: L.notice, kind: 'small' });
  return out;
}

export function optionsBriefFooter(lang: BriefLang, savedAt: string, hash: string): string {
  return fill(OPTIONS_TEXT[lang].footer, { when: savedAt.slice(0, 16).replace('T', ' '), hash: hash.slice(0, 12) });
}

export function optionsBriefFileName(title: string, lang: BriefLang): string {
  return `options-brief-${title.replace(/[^A-Za-z0-9-]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '').slice(0, 80)}-${lang}.pdf`;
}

export async function optionsBriefPdf(review: Pick<PolicyReview, 'title' | 'steps'> & Partial<Pick<PolicyReview, 'councilParts'>>, lang: BriefLang) {
  const { linesPdf } = await import('./plainBriefPdf');
  const b = optionsBrief(review, lang);
  const saved = review.steps.options!;
  return linesPdf(optionsBriefLines(b), BRIEF_TEXT[lang].cut, optionsBriefFooter(lang, saved.savedAt, saved.hash));
}
