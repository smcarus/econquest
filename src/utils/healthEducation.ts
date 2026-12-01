/**
 * Health, education and basic services (PP3, people and living-standards data, Sam's pick of
 * 1 December 2026): how long people live, how many children die or grow up stunted, what households
 * pay for health care, whether children finish school and can read, and who has electricity, clean
 * water and a toilet.
 *
 * All through the World Bank's World Development Indicators (CC BY 4.0), which republish the WHO,
 * UNICEF, UN inter-agency groups, UNESCO Institute for Statistics and the WHO/UNICEF Joint
 * Monitoring Programme. The World Bank copies are used rather than the WHO's own data service, whose
 * terms are split between two licences (read 1 December 2026). Read from the official history the
 * app saves per country. Nothing built in: a figure the World Bank does not publish is Missing.
 * Browser-safe, pure.
 */
import type { YearValue } from './fiscalRules';

export type HeGroup = 'health' | 'education' | 'services';

export interface HeItem {
  id: string;
  group: HeGroup;
  /** Whether a higher value is better (for "better" / "worse" over ten years). */
  better: 'higher' | 'lower';
  /** Digits shown. */
  digits: number;
}

export const HE_ITEMS: HeItem[] = [
  { id: 'life_expectancy', group: 'health', better: 'higher', digits: 1 },
  { id: 'child_mortality', group: 'health', better: 'lower', digits: 1 },
  { id: 'maternal_mortality', group: 'health', better: 'lower', digits: 0 },
  { id: 'stunting', group: 'health', better: 'lower', digits: 1 },
  { id: 'measles_vaccination', group: 'health', better: 'higher', digits: 0 },
  { id: 'uhc_coverage', group: 'health', better: 'higher', digits: 0 },
  { id: 'health_spending_gdp', group: 'health', better: 'higher', digits: 1 },
  { id: 'out_of_pocket', group: 'health', better: 'lower', digits: 1 },
  { id: 'primary_completion', group: 'education', better: 'higher', digits: 1 },
  { id: 'lower_secondary_completion', group: 'education', better: 'higher', digits: 1 },
  { id: 'out_of_school_primary', group: 'education', better: 'lower', digits: 1 },
  { id: 'learning_poverty', group: 'education', better: 'lower', digits: 1 },
  { id: 'adult_literacy', group: 'education', better: 'higher', digits: 1 },
  { id: 'education_spending_gdp', group: 'education', better: 'higher', digits: 1 },
  { id: 'electricity_access', group: 'services', better: 'higher', digits: 1 },
  { id: 'basic_water', group: 'services', better: 'higher', digits: 1 },
  { id: 'basic_sanitation', group: 'services', better: 'higher', digits: 1 },
];
export const HE_IDS = HE_ITEMS.map((i) => i.id);

export const HE_SOURCES =
  'World Bank World Development Indicators (WHO, UNICEF, UN IGME, UN MMEIG, UNESCO Institute for Statistics, WHO/UNICEF JMP, IEA/IRENA/UN SDG 7 tracking), CC BY 4.0';

export const HE_METHOD =
  'Latest year before this one, and the year closest to ten years earlier (8 to 12 years before) to show the change. "Better" or "worse" follows the direction that is good for people: lower child deaths, higher school completion, and so on. More health and education spending is shown as higher, not judged. A description, not a score.';

/** How far back a "latest" figure may be; surveys (stunting, literacy) are infrequent. */
export const HE_LOOKBACK_YEARS = 15;

export interface HeFigure {
  id: string;
  group: HeGroup;
  latest: { year: number; value: number };
  earlier?: { year: number; value: number };
  /** Latest minus earlier. */
  change?: number;
  direction?: 'better' | 'worse' | 'same';
}

export interface HealthEducation {
  figures: HeFigure[];
  missing: string[];
  allMissing?: string;
  sources: string;
  method: string;
}

const round = (v: number, d: number) => Math.round(v * 10 ** d) / 10 ** d;

export function healthEducation(series: Partial<Record<string, YearValue[]>>, thisYear: number, historySaved = true): HealthEducation {
  const figures: HeFigure[] = [];
  const missing: string[] = [];
  for (const it of HE_ITEMS) {
    const pts = (series[it.id] ?? []).filter((p) => Number.isFinite(p.year) && Number.isFinite(p.value) && p.year < thisYear).sort((a, b) => b.year - a.year);
    const last = pts[0];
    if (!last || last.year < thisYear - HE_LOOKBACK_YEARS) {
      missing.push(it.id);
      continue;
    }
    const target = last.year - 10;
    const earlier = pts.filter((p) => p.year <= last.year - 8 && p.year >= last.year - 12).sort((a, b) => Math.abs(a.year - target) - Math.abs(b.year - target) || a.year - b.year)[0];
    const fig: HeFigure = { id: it.id, group: it.group, latest: { year: last.year, value: round(last.value, it.digits) } };
    if (earlier) {
      fig.earlier = { year: earlier.year, value: round(earlier.value, it.digits) };
      const change = round(last.value - earlier.value, it.digits);
      fig.change = change;
      const spending = it.id === 'health_spending_gdp' || it.id === 'education_spending_gdp';
      if (!spending) fig.direction = change === 0 ? 'same' : (change > 0) === (it.better === 'higher') ? 'better' : 'worse';
    }
    figures.push(fig);
  }
  const out: HealthEducation = { figures, missing, sources: HE_SOURCES, method: HE_METHOD };
  if (!figures.length) out.allMissing = historySaved ? 'The World Bank publishes none of these figures for this country' : 'No saved World Bank history for this country yet (Data health > World Bank)';
  return out;
}

const fig = (h: HealthEducation, id: string) => h.figures.find((f) => f.id === id);

/** One English sentence for Explain in chat. */
export function heSentence(h: HealthEducation, country: string): string {
  if (!h.figures.length) return `${country}: health and education Missing (${h.allMissing}).`;
  const parts: string[] = [];
  const le = fig(h, 'life_expectancy');
  if (le) parts.push(`life expectancy ${le.latest.value} years (${le.latest.year})`);
  const cm = fig(h, 'child_mortality');
  if (cm) parts.push(`${cm.latest.value} of every 1,000 children die before age 5 (${cm.latest.year}${cm.earlier ? `; ${cm.earlier.value} in ${cm.earlier.year}` : ''})`);
  const lp = fig(h, 'learning_poverty');
  if (lp) parts.push(`${lp.latest.value}% of 10-year-olds cannot read a simple text (${lp.latest.year})`);
  const pc = fig(h, 'primary_completion');
  if (pc) parts.push(`primary completion ${pc.latest.value}% (${pc.latest.year})`);
  const el = fig(h, 'electricity_access');
  if (el) parts.push(`${el.latest.value}% have electricity (${el.latest.year})`);
  return `In ${country}: ${parts.join('; ') || `${h.figures.length} health, education and basic services figures`}.`;
}
