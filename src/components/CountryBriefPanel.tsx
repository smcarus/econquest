import { PanelValidationBadge } from './ValidationBadge';
import React, { useMemo, useState } from 'react';
import { FileText } from 'lucide-react';
import type { CouncilAssessmentRun, WatchlistItem } from '../types/council';
import { economistBrief, type CountryBrief } from '../utils/countryNotes';
import { bankerBrief } from '../utils/bankerNote';
import { officialBrief } from '../utils/officialNote';
import { explainInChat } from '../utils/explainHandoff';
import type { BriefGroup } from '../utils/countryNotes';
import { figureHelp, panelIntro, type GlossaryEntry } from '../data/glossary';
import { splitMeaning } from '../utils/countryNotes';
import { useHelpLevel } from './HelpLevel';
import { showFigureHelp, showGuides, showMissingHelp } from '../utils/helpLevel';
import { useT, useTx } from '../i18n/useLang';
import { BRIEF } from '../i18n/messages/brief';
import { RESEARCH } from '../i18n/messages/research';
import { toolsForGroup } from '../utils/countryTools';

export type BriefView = 'economist' | 'banker' | 'official';

const VIEWS: BriefView[] = ['economist', 'banker', 'official'];

/**
 * The start view for a role on the Country page: the figures that role works from, each with
 * its source, a few plain observations, and a button into the matching report template.
 * The role picks the view that opens first; either can be switched to.
 */
export const CountryBriefPanel: React.FC<{
  run: CouncilAssessmentRun;
  peers: WatchlistItem[];
  view: BriefView;
  onWriteNote: (view: BriefView) => void;
  /** Opens one Charts and tools tool (src/utils/countryTools.ts ids); gives each figure group a "Tools for this" line. */
  onOpenTool?: (id: string) => void;
}> = ({ run, peers, view: initialView, onWriteNote, onOpenTool }) => {
  const [view, setView] = useState<BriefView>(initialView);
  const brief: CountryBrief = useMemo(
    () => (view === 'banker' ? bankerBrief(run, peers) : view === 'official' ? officialBrief(run) : economistBrief(run, undefined, peers)),
    [run, peers, view]
  );
  const t = useT(BRIEF);

  return (
    <div className="space-y-3">
      <section className="ui-panel">
        <header className="ui-panel-header flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="ui-section-title">{t(`title_${view}`)}</h2>
            <p className="ui-label">{t(`note_${view}`)}</p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <div role="tablist" aria-label={t('viewAria')} className="flex gap-1">
              {VIEWS.map((v) => (
                <button key={v} type="button" role="tab" aria-selected={view === v} className="ui-pill" onClick={() => setView(v)}>
                  {t(`view_${v}`)}
                </button>
              ))}
            </div>
            <button type="button" className="ui-btn ui-btn-primary" onClick={() => onWriteNote(view)}>
              <FileText className="w-3.5 h-3.5" /> {t(`cta_${view}`)}
            </button>
          </div>
        </header>
        <BriefSummary brief={brief} />
      </section>
      <BriefGroups brief={brief} country={run} picker onOpenTool={onOpenTool} />
    </div>
  );
};

/** Headline, sample warning and observations, inside a brief panel. */
export const BriefSummary: React.FC<{ brief: CountryBrief }> = ({ brief }) => {
  const level = useHelpLevel();
  const t = useT(BRIEF);
  const tx = useTx();
  return (
  <div className="p-4 space-y-2">
    <p className="text-sm font-medium text-slate-900 dark:text-white">{tx(brief.headline)}</p>
    {brief.sampleWarning && (
      <p className="text-xs px-2 py-1.5 border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300">
        {tx(brief.sampleWarning)}
      </p>
    )}
    <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700 dark:text-slate-300">
      {brief.judgements.map((j) => {
        const { fact, meaning } = splitMeaning(j);
        return (
          <li key={j}>
            {tx(fact)}
            {meaning && showGuides(level) && (
              <span className="block text-slate-600 dark:text-slate-400" data-meaning="true">
                <span className="font-medium">{t('whatItMeans')}</span>
                {tx(meaning)}
              </span>
            )}
          </li>
        );
      })}
    </ul>
    <p className="ui-label">
      {t('rulesNote')}
      {showGuides(level) ? t('rulesGuides') : t('rulesHover')}
    </p>
  </div>
  );
};

type BriefRow = BriefGroup['rows'][number];

/** "Explain": asks Council chat what a figure or a whole panel means, with each value as shown and its source. */
function explainRow(r: BriefRow, c: { iso3: string; countryName: string }) {
  explainInChat({ kind: 'figure', label: r.label, value: r.value, source: r.source, iso3: c.iso3, countryName: c.countryName });
}
function explainPanel(g: BriefGroup, c: { iso3: string; countryName: string }) {
  const shown = g.rows.filter((r) => !r.missing);
  explainInChat({
    kind: 'panel',
    label: g.title,
    iso3: c.iso3,
    countryName: c.countryName,
    detail: shown.slice(0, 8).map((r) => `${r.label}: ${r.value.slice(0, 160)} [${r.source}]`),
  });
}

/** The picker value that shows every group. */
const ALL = '__all';

const EXPLAIN_LINK = 'text-xs text-blue-700 dark:text-blue-300 hover:underline sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100';
const EXPLAIN_ROW_LINK = 'text-xs text-blue-700 dark:text-blue-300 hover:underline sm:opacity-0 sm:group-hover/row:opacity-100 focus:opacity-100';

/**
 * "What is this?" under a figure label: the plain-words glossary entry for the figure (what it is,
 * why it matters, how to read it). Closed by default so the table stays short; tap to open.
 */
/** "Why missing?" under a Missing value: the reason in full, visible on a phone as well as on hover. */
export const MissingHelp: React.FC<{ help?: string }> = ({ help }) => {
  const t = useT(BRIEF);
  const tx = useTx();
  return help ? (
    <details className="mt-0.5 text-xs font-normal text-left" data-missing-help="true">
      <summary className="cursor-pointer text-amber-700 dark:text-amber-400 hover:underline w-fit ml-auto">{t('whyMissing')}</summary>
      <p className="mt-1 max-w-prose text-slate-600 dark:text-slate-300">{tx(help)}</p>
    </details>
  ) : null;
};

export const FigureHelp: React.FC<{ entry: GlossaryEntry }> = ({ entry }) => {
  const t = useT(BRIEF);
  const tx = useTx();
  return (
  <details className="mt-0.5 text-xs font-normal" data-figure-help={entry.id}>
    <summary className="cursor-pointer text-blue-700 dark:text-blue-300 hover:underline w-fit">{t('whatIsThis')}</summary>
    <div className="mt-1 space-y-1 text-slate-600 dark:text-slate-300 max-w-prose text-left">
      <p>
        <strong className="font-medium text-slate-800 dark:text-slate-100">{tx(entry.term)}.</strong> {tx(entry.what)}
      </p>
      <p>{tx(entry.why)}</p>
      {entry.read && (
        <p>
          <span className="font-medium text-slate-800 dark:text-slate-100">{t('howToRead')}</span>
          {tx(entry.read)}
        </p>
      )}
      {entry.limits && <p className="text-slate-500 dark:text-slate-400">{tx(entry.limits)}</p>}
    </div>
  </details>
  );
};

/**
 * The figure tables of a brief, each row with its source under the label. With a country, each
 * figure and each panel gets an Explain link (shown on hover on a wide screen) into Council chat.
 */
export const BriefGroups: React.FC<{
  brief: CountryBrief;
  country?: { iso3: string; countryName: string };
  /** One group at a time, picked from a row of buttons (with "Show all"), so a long page stays short. */
  picker?: boolean;
  /** Set on a country page: each group ends with links to the tools that take its figures further. */
  onOpenTool?: (id: string) => void;
}> = ({ brief, country, picker, onOpenTool }) => {
  const level = useHelpLevel();
  const t = useT(BRIEF);
  const tr = useT(RESEARCH);
  const tx = useTx();
  const [picked, setPicked] = useState<string | null>(null);
  const help = (label: string) => {
    const e = figureHelp(label);
    return e && showFigureHelp(e, level) ? <FigureHelp entry={e} /> : null;
  };
  const renderRows = (rows: BriefRow[]) => (
    <>
    {rows.map((r) =>
      r.value.length > 60 ? (
        // A sentence, not a figure: label, then the text under it, left-aligned.
        <tr key={`${r.label}-${r.value}`} className="border-b border-slate-100 dark:border-slate-800 last:border-0" title={r.help ? tx(r.help) : undefined} data-missing={r.missing ? 'true' : undefined}>
          <td colSpan={2} className="px-4 py-1.5 text-left">
            <span className="text-slate-600 dark:text-slate-400">{tx(r.label)}</span>
            <span className="block text-xs text-slate-500 dark:text-slate-400">{tx(r.source)}</span>
            <span className={`block mt-0.5 ${r.missing ? 'text-slate-400 dark:text-slate-500' : 'text-slate-900 dark:text-white'}`}>{tx(r.value)}</span>
            {r.missing && showMissingHelp(level) && <MissingHelp help={r.help} />}
            {help(r.label)}
          </td>
        </tr>
      ) : (
      <tr key={`${r.label}-${r.value}`} className="group/row border-b border-slate-100 dark:border-slate-800 last:border-0" title={r.help ? tx(r.help) : undefined} data-missing={r.missing ? 'true' : undefined}>
        <th scope="row" className="px-4 py-1.5 text-left font-normal text-slate-600 dark:text-slate-400">
          {tx(r.label)}
          <span
            className={`block text-xs ${
              r.verified ? 'text-emerald-700 dark:text-emerald-400' : r.missing ? 'text-amber-700 dark:text-amber-400' : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            {tx(r.source)}
          </span>
          {help(r.label)}
        </th>
        <td className={`px-4 py-1.5 text-right align-top [font-variant-numeric:tabular-nums] ${r.missing ? 'text-slate-400 dark:text-slate-500' : 'font-medium text-slate-900 dark:text-white'}`}>
          {tx(r.value)}
          {r.missing && showMissingHelp(level) && <MissingHelp help={r.help} />}
          {country && !r.missing && (
            <button type="button" className={`block ml-auto font-normal ${EXPLAIN_ROW_LINK}`} onClick={() => explainRow(r, country)} title={t('explainRowTitle')} data-explain-row={r.label}>
              {t('explain')}
            </button>
          )}
        </td>
      </tr>
      ),
    )}
    </>
  );
  const usePicker = !!picker && brief.groups.length > 2;
  const one = usePicker && picked !== ALL ? brief.groups.find((g) => g.title === picked) ?? brief.groups[0] : undefined;
  const shown = one ? [one] : brief.groups;
  const card = (g: BriefGroup, wide: boolean) => {
    // A single group picked: its rows in two columns from a laptop up.
    const half = wide ? Math.ceil(g.rows.length / 2) : g.rows.length;
    const parts = wide && g.rows.length > 6 ? [g.rows.slice(0, half), g.rows.slice(half)] : [g.rows];
    return (
      <section key={g.title} className={`ui-panel group ${wide ? 'md:col-span-2' : ''}`}>
        <header className="ui-panel-header flex items-start justify-between gap-2">
          <h3 className="ui-section-title flex flex-wrap items-center gap-2">
            {tx(g.title)}
            <PanelValidationBadge title={g.title} />
          </h3>
          {country && g.rows.some((r) => !r.missing) && (
            <button type="button" className={EXPLAIN_LINK} onClick={() => explainPanel(g, country)} title={t('explainPanelTitle')} data-explain-panel={g.title}>
              {t('explain')}
            </button>
          )}
        </header>
        {showGuides(level) && panelIntro(g.title) && <p className="px-4 pt-2 ui-label" data-panel-intro="true">{tx(panelIntro(g.title) ?? '')}</p>}
        <div className={parts.length > 1 ? 'grid grid-cols-1 md:grid-cols-2 md:divide-x divide-slate-100 dark:divide-slate-800' : ''}>
          {parts.map((rows, i) => (
            <table key={i} className="w-full text-sm self-start">
              <caption className="sr-only">{tx(g.title)}</caption>
              <tbody>{renderRows(rows)}</tbody>
            </table>
          ))}
        </div>
        {onOpenTool && country && (() => {
          const tools = toolsForGroup(g.title, country);
          return tools.length ? (
            <p className="px-4 py-2 text-sm border-t border-slate-100 dark:border-slate-800" data-tools-for={g.title}>
              <span className="ui-label mr-1">{tr('tf_label')}</span>
              {tools.map((x, i) => (
                <React.Fragment key={x.id}>
                  {i > 0 && <span className="text-slate-400"> · </span>}
                  <button type="button" className="text-blue-700 dark:text-blue-300 hover:underline" onClick={() => onOpenTool(x.id)} data-tools-for-open={x.id}>
                    {tr(x.label as 'tl_aid')}
                  </button>
                </React.Fragment>
              ))}
            </p>
          ) : null;
        })()}
      </section>
    );
  };
  return (
    <div className="space-y-3">
      {usePicker && (
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label={tr('gp_aria')} data-group-picker="true">
          {brief.groups.map((g) => {
            const live = g.rows.filter((r) => !r.missing).length;
            return (
              <button
                key={g.title}
                type="button"
                role="tab"
                aria-selected={one?.title === g.title}
                className="ui-pill"
                onClick={() => setPicked(g.title)}
                data-group-pick={g.title}
              >
                {tx(g.title)} <span className="opacity-80 [font-variant-numeric:tabular-nums]">{tr('gp_count', { live, total: g.rows.length })}</span>
              </button>
            );
          })}
          <button type="button" role="tab" aria-selected={!one} className="ui-pill" onClick={() => setPicked(ALL)} data-group-pick="__all">
            {tr('gp_all')}
          </button>
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">{shown.map((g) => card(g, !!one))}</div>
    </div>
  );
};
