/**
 * Offline country report (group D, PD1; platform comparison gap CG14): one HTML file of a country's
 * saved figures that opens in any browser without the app, for journalists, students and slow
 * connections. Every figure keeps its value, unit, period, source and licence; a figure no feed has
 * filled shows Missing with the reason. No scripts, no outside files; prints on A4 or Letter.
 *
 * Browser-safe, pure.
 */
import type { Cell } from './csvExport';
import type { BriefLine } from './plainBrief';
import { figureCitation } from './figureCitations';

const esc = (v: unknown) =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

function num(v: Cell): string {
  if (typeof v !== 'number' || !Number.isFinite(v)) return String(v ?? '');
  const a = Math.abs(v);
  return a >= 1000 ? v.toLocaleString('en-US', { maximumFractionDigits: 0 }) : a >= 100 ? v.toFixed(1) : v.toFixed(2);
}

export interface OfflineReportInput {
  iso3: string;
  countryName: string;
  /** Rows in FIGURES_HEADER order (utils/csvExport.ts). */
  rows: Cell[][];
  pulledAt?: string;
  madeAt: string;
  appUrl: string;
  /** A brief to put first (policy-audience fix 9): the options brief or policy brief lines, as in the PDF. */
  brief?: { title: string; lines: BriefLine[] };
}

/** Brief lines as HTML: headings, paragraphs, bullet lists, numbered source notes and small print. */
export function briefHtml(lines: BriefLine[]): string {
  const out: string[] = [];
  let list: 'ul' | 'notes' | null = null;
  const close = () => {
    if (list) out.push('</ul>');
    list = null;
  };
  for (const l of lines) {
    if (l.kind === 'bullet' || l.kind === 'note') {
      const want = l.kind === 'note' ? 'notes' : 'ul';
      if (list !== want) {
        close();
        out.push(want === 'notes' ? '<ul class="notes">' : '<ul>');
        list = want;
      }
      out.push(`<li>${esc(l.text)}</li>`);
      continue;
    }
    close();
    if (l.kind === 'title') out.push(`<h1>${esc(l.text)}</h1>`);
    else if (l.kind === 'sub') out.push(`<p class="muted">${esc(l.text)}</p>`);
    else if (l.kind === 'banner') out.push(`<p class="banner">${esc(l.text)}</p>`);
    else if (l.kind === 'heading') out.push(`<h2>${esc(l.text)}</h2>`);
    else if (l.kind === 'small') out.push(`<p class="muted">${esc(l.text)}</p>`);
    else out.push(`<p>${esc(l.text)}</p>`);
  }
  close();
  return out.join('\n');
}

/** One line citation per live figure, from the field and its source (src/utils/figureCitations.ts). */
function citeOf(x: Cell[], pulledAt?: string): string {
  return figureCitation({ field: String(x[2] ?? ''), label: String(x[3] ?? ''), source: String(x[8] ?? ''), period: String(x[7] ?? ''), pulledAt }).text;
}

export function offlineReportHtml(r: OfflineReportInput): string {
  const live = r.rows.filter((x) => x[6] === 'Live');
  const missing = r.rows.filter((x) => x[6] !== 'Live');
  const licences = [...new Set(live.map((x) => String(x[11] || '')).filter(Boolean))].sort();
  const liveRows = live
    .map((x, i) => `<tr><td>${esc(x[3])}</td><td class="n">${esc(num(x[4]))}</td><td>${esc(x[5])}</td><td>${esc(x[7])}</td><td>${esc(x[8])} <a href="#c${i + 1}">[F${i + 1}]</a></td></tr>`)
    .join('\n');
  const cites = live.map((x, i) => `<li id="c${i + 1}">[F${i + 1}] ${esc(citeOf(x, r.pulledAt))}</li>`).join('\n');
  const missRows = missing.map((x) => `<tr><td>${esc(x[3])}</td><td>Missing</td><td colspan="3">${esc(x[9])}</td></tr>`).join('\n');
  const pulled = r.pulledAt ? r.pulledAt.slice(0, 16).replace('T', ' ') + ' UTC' : 'not recorded';
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(r.brief ? r.brief.title : `${r.countryName}: figures as saved`)}</title>
<style>
:root { --fg: #0f172a; --muted: #475569; --line: #cbd5e1; --bg: #ffffff; --head: #f1f5f9; }
@media (prefers-color-scheme: dark) { :root { --fg: #e2e8f0; --muted: #94a3b8; --line: #334155; --bg: #0f172a; --head: #1e293b; } }
body { font: 14px/1.45 system-ui, -apple-system, "Segoe UI", sans-serif; color: var(--fg); background: var(--bg); margin: 0 auto; max-width: 960px; padding: 16px; }
h1 { font-size: 1.4rem; margin: 0 0 4px; } h2 { font-size: 1.05rem; margin: 24px 0 6px; }
p { margin: 4px 0; } .muted { color: var(--muted); font-size: 12px; }
.wrap { overflow-x: auto; }
table { border-collapse: collapse; width: 100%; font-size: 13px; }
th, td { border-bottom: 1px solid var(--line); padding: 4px 6px; text-align: left; vertical-align: top; }
th { background: var(--head); } td.n { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
.banner { border-left: 3px solid var(--line); padding: 4px 8px; background: var(--head); }
ul.notes { list-style: none; padding-left: 0; font-size: 12px; color: var(--muted); }
.brief { border-bottom: 2px solid var(--line); padding-bottom: 12px; margin-bottom: 16px; }
@media print { body { max-width: none; padding: 0; font-size: 11px; } .wrap { overflow: visible; } tr { break-inside: avoid; } }
</style>
</head>
<body>
${r.brief ? `<section class="brief">\n${briefHtml(r.brief.lines)}\n</section>\n<h1>${esc(r.countryName)} (${esc(r.iso3)}): all figures as saved</h1>` : `<h1>${esc(r.countryName)} (${esc(r.iso3)}): figures as saved</h1>`}
<p class="muted">Figures pulled ${esc(pulled)}; this file made ${esc(r.madeAt.slice(0, 10))} by EconQuest Terminal (${esc(r.appUrl)}). It opens without the app and holds no scripts.</p>
<p>${live.length} figures with a value and source, ${missing.length} Missing. A Missing figure is one no source filled; the reason is given. Nothing here is a built-in or estimated number.</p>
<h2>Figures</h2>
<div class="wrap"><table>
<thead><tr><th>Figure</th><th>Value</th><th>Unit</th><th>Period</th><th>Source</th></tr></thead>
<tbody>
${liveRows || '<tr><td colspan="5">No figure is saved for this country yet.</td></tr>'}
</tbody></table></div>
${live.length ? `<h2>Citations</h2>\n<ul class="notes">\n${cites}\n</ul>` : ''}
${missing.length ? `<h2>Missing</h2>\n<div class="wrap"><table>\n<thead><tr><th>Figure</th><th>Status</th><th colspan="3">Why</th></tr></thead>\n<tbody>\n${missRows}\n</tbody></table></div>` : ''}
<h2>Licences</h2>
<p class="muted">${licences.length ? licences.map(esc).join('; ') : 'None recorded.'} Check each source's terms before you republish a figure.</p>
<p class="muted">Not advice. Figures are as the sources published them on the day they were pulled; later revisions are not shown.</p>
</body>
</html>
`;
}
