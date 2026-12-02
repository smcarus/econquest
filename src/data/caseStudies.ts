/**
 * Case studies (policy-audience fix 7, Sam 2026-11-29): three past policy decisions in lower- and
 * middle-income countries, told from the documents of the time, with the app's screens to open for
 * the same country today.
 *
 * Every number below is quoted from an official document, with the document, its printed page and
 * a link, and the quote is copied as the document words it (Sam's card: "Yes, quote with page
 * citations"); " … " joins two parts of the same passage. Each was checked against the PDF's own text, not a summary of it. Nothing is
 * worked out here, and the app's live figures for the country are never mixed with these: the
 * steps open the country's screens, which read today's figures with their own sources.
 *
 * The narrative text is English here; Spanish, French and Portuguese are in
 * src/i18n/{es,fr,pt}/workedText.ts (translateText). Quotes and document titles stay as published.
 *
 * Browser-safe: no fs, no React.
 */
import type { WorkedStep } from '../utils/workedExamples';

export type CaseStudyId = 'idn_fuel_2014' | 'ken_finance_2024' | 'gha_default_2022';

export interface CaseDocument {
  /** Short name used in the fact rows. */
  id: string;
  title: string;
  publisher: string;
  date: string;
  url: string;
}

export interface CaseFact {
  /** What the figure is, in plain words. */
  label: string;
  /** The figure as the document gives it. */
  value: string;
  /** The document's own words, copied exactly. */
  quote: string;
  /** CaseDocument.id */
  doc: string;
  /** Printed page (and paragraph where the document numbers them). */
  page: string;
}

export interface CaseStudy {
  id: CaseStudyId;
  iso3: string;
  countryName: string;
  title: string;
  when: string;
  /** The question a policy reader would have asked at the time. */
  question: string;
  /** What happened, in a few plain sentences, without numbers (the numbers are in facts). */
  story: string;
  documents: CaseDocument[];
  facts: CaseFact[];
  /** The app's screens to open for the same country today. */
  steps: WorkedStep[];
  /** What a reader can take from the case, as questions or plain points; no new numbers. */
  lessons: string[];
}

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: 'idn_fuel_2014',
    iso3: 'IDN',
    countryName: 'Indonesia',
    title: 'Indonesia: fuel subsidy reform, 2014-15',
    when: 'November 2014 to 2015',
    question: 'Can a government cut a large fuel subsidy without a lasting jump in prices or unrest, and what can it do with the money?',
    story:
      'The government raised subsidised petrol and diesel prices in November 2014. In early 2015, with world oil prices falling, it ended the petrol subsidy and limited the one on diesel. Part of the money saved went to public investment and to support for poorer households. The IMF later called the reform a model for other countries.',
    documents: [
      { id: 'WB IEQ', title: 'Indonesia Economic Quarterly, December 2014: Delivering change', publisher: 'World Bank', date: '2014-12', url: 'https://www.worldbank.org/content/dam/Worldbank/document/EAP/Indonesia/IEQ-DEC-2014-ENpdf.pdf' },
      { id: 'IMF CR 16/81', title: 'Indonesia: 2015 Article IV Consultation, Staff Report (Country Report No. 16/81)', publisher: 'International Monetary Fund', date: '2016-03', url: 'https://www.imf.org/external/pubs/ft/scr/2016/cr1681.pdf' },
    ],
    facts: [
      { label: 'Date of the price rise', value: '18 November 2014', quote: 'the president took the important decision to raise subsidized fuel prices effective November 18', doc: 'WB IEQ', page: 'p. I' },
      { label: 'Size of the price rise', value: '34% on average', quote: 'the 34 percent average increase in subsidized gasoline and diesel prices effective November 18', doc: 'WB IEQ', page: 'p. III' },
      { label: 'Expected saving in 2015', value: 'More than IDR 100 trillion (1% of GDP)', quote: 'The projected fiscal savings from the announced fuel price increase amount to more than IDR 100 trillion in 2015 (1 percent of GDP)', doc: 'WB IEQ', page: 'p. III' },
      { label: 'Expected effect on consumer prices', value: 'About 3 percentage points, for one year', quote: 'lifting CPI by approximately 3 percentage points before dropping out of the annual comparison', doc: 'WB IEQ', page: 'p. III' },
      { label: 'The 2015 step', value: 'Petrol subsidy ended; diesel and electricity subsidies limited', quote: 'The authorities introduced an ambitious energy subsidy reform that eliminated subsidies on gasoline and rationalized those on diesel and electricity.', doc: 'IMF CR 16/81', page: 'p. 7, para. 12' },
      { label: 'Fall in energy subsidies, 2015', value: 'About 2 points of GDP, helped by low oil prices', quote: 'These measures, as well as low world oil prices, reduced energy subsidies by about 2 percentage points of GDP in 2015.', doc: 'IMF CR 16/81', page: 'p. 7, para. 12' },
      { label: 'Public investment', value: 'Up 0.8 points of GDP, to 2.5% of GDP', quote: 'Capital spending (including local transfers for infrastructure) expanded by 0.8 percentage points of GDP (to 2.5 percent of GDP)', doc: 'IMF CR 16/81', page: 'p. 8, para. 13' },
      { label: 'Inflation by end-2015', value: '3.4%', quote: 'Headline inflation fell to 3.4 percent at end-2015 on account of lower food and fuel prices, and dissipating effect of the fuel price increases in late 2014.', doc: 'IMF CR 16/81', page: 'p. 5, para. 5' },
      { label: 'Support alongside the reform', value: 'Cash transfers and public investment expanded', quote: 'Early successes include the large reduction in fuel subsidies and the expansion of conditional cash transfers and public investment.', doc: 'IMF CR 16/81', page: 'p. 3 (press release)' },
      { label: 'The IMF\'s view', value: 'A model for other countries', quote: 'The fuel subsidy reform has been very successful and can serve as a model for other countries.', doc: 'IMF CR 16/81', page: 'p. 10, para. 16' },
    ],
    steps: [
      { title: 'Open Indonesia today', text: 'Start from the country as it stands now: inflation, the budget, debt and the currency, each with its source and date.', where: 'Research > One country > Summary', target: { area: 'country', tab: 'brief' } },
      { title: 'See who pays for a price rise', text: 'The Who pays for a policy panel takes a change you type and the share each fifth of people carries, from a published incidence study you name, and sets it beside each fifth\'s share of income, the Gini index and poverty rates.', where: 'Research > Charts and tools > Who pays for a policy', target: { area: 'country', tab: 'history', anchor: 'tool-policy-incidence' }, ask: 'Which groups would need support if fuel prices rose again?' },
      { title: 'Check what drives inflation now', text: 'In 2014 the price rise was expected to add to inflation for about a year. The inflation drivers panel sets headline against core inflation (without food and energy) where a source publishes them; where none does, it reads Missing.', where: 'Research > Charts and tools > Inflation drivers', target: { area: 'country', tab: 'history', anchor: 'tool-inflation-drivers' } },
      { title: 'Ask the council a what-if', text: 'Ask, for example: "What if Indonesia raised fuel prices by 30%?" The answer starts from today\'s figures and keeps app calculations, past episodes and published research apart, and says who gains and who loses.', where: 'Workspace > Council chat', target: { area: 'today', anchor: 'tool-council' } },
    ],
    lessons: [
      'In 2015 low world oil prices helped: subsidies fell partly because oil was cheaper. Timing mattered as much as design.',
      'The saving was large because the subsidy was large. Compare the subsidy bill with tax revenue before assuming a reform will free much money.',
      'Telling people where the money goes (investment, cash transfers) is part of the reform, not an extra.',
      'The inflation effect was expected to last about a year. A central bank can look through a one-off price rise if expectations stay anchored.',
    ],
  },
  {
    id: 'ken_finance_2024',
    iso3: 'KEN',
    countryName: 'Kenya',
    title: 'Kenya: the Finance Bill 2024',
    when: 'June to September 2024',
    question: 'What happens to a budget when a large tax package is withdrawn after protests, and how is the gap closed?',
    story:
      'To close a revenue shortfall, Kenya\'s government proposed a package of new taxes in the Finance Bill 2024. Some were unpopular or seen as falling hardest on poorer households. Protests began in June, people were killed and injured, and the President withdrew the Bill in late June. The Treasury then cut spending and accepted a larger deficit for the year.',
    documents: [
      { id: 'Kenya BROP 2024', title: 'Draft 2024 Budget Review and Outlook Paper', publisher: 'The National Treasury and Economic Planning, Republic of Kenya', date: '2024-09', url: 'https://treasury.go.ke/wp-content/uploads/2024/09/Draft-2024-Budget-Review-and-Outlook-Paper.pdf' },
      { id: 'IMF Kenya Nov 2024', title: 'Kenya: Seventh and Eighth Reviews under the Extended Fund Facility and Extended Credit Facility Arrangements', publisher: 'International Monetary Fund', date: '2024-11', url: 'https://www.imf.org/-/media/Files/Publications/CR/2024/English/1kenea2024003-print-pdf.ashx' },
    ],
    facts: [
      { label: 'Revenue the Bill was to raise', value: 'KSh 344.3 billion', quote: 'the withdrawal of Finance Bill 2024, that was expected to raise an additional revenue amounting to Ksh 344.3 billion', doc: 'Kenya BROP 2024', page: 'p. 10' },
      { label: 'Why the Bill was proposed', value: 'A large tax revenue shortfall in FY2023/24', quote: "triggered by the authorities' efforts to correct a large tax revenue shortfall in FY2023/24", doc: 'IMF Kenya Nov 2024', page: 'Executive Summary' },
      { label: 'The protests', value: 'Began in June 2024; lives lost', quote: 'The widespread protests that started in June and resulted in tragic loss of lives and injuries', doc: 'IMF Kenya Nov 2024', page: 'Executive Summary' },
      { label: 'Withdrawal', value: 'Late June 2024', quote: 'the decision by the President to withdraw the Bill in late June', doc: 'IMF Kenya Nov 2024', page: 'p. 9, para. 2' },
      { label: 'Revenue for FY2024/25 after the withdrawal', value: 'KSh 3,060.0 billion (16.9% of GDP), KSh 283.2 billion lower', quote: 'overall revenues for the FY 2024/25 are projected at Ksh 3,060.0 billion (16.9 percent of GDP) … which is lower by Ksh 283.2 billion', doc: 'Kenya BROP 2024', page: 'p. 10' },
      { label: 'Spending cuts', value: 'KSh 111.2 billion', quote: 'reflecting overall expenditure cuts of Ksh 111.2 billion', doc: 'Kenya BROP 2024', page: 'p. 10' },
      { label: 'Deficit for FY2024/25', value: '4.3% of GDP, up from 3.3% in the approved budget', quote: 'the overall fiscal deficit including grants expands to Ksh 768.6 billion (4.3 percent of GDP) … from Ksh 597.0 billion (3.3 percent of GDP) in the approved Supplementary Estimates I', doc: 'Kenya BROP 2024', page: 'p. 10' },
      { label: 'What the withdrawal meant for spending', value: 'Spending had to be squeezed', quote: 'The withdrawal of the 2024 Finance Bill has necessitated spending compression to contain the deficit.', doc: 'IMF Kenya Nov 2024', page: 'p. 3' },
      { label: 'Government debt, 2023', value: '73.1% of GDP', quote: 'Gross nominal debt (percent of GDP) 68.1 67.8 73.1', doc: 'IMF Kenya Nov 2024', page: 'Press release, Selected Economic Indicators (2023 column)' },
    ],
    steps: [
      { title: 'Open Kenya today', text: 'Start from the country as it stands now: the budget, debt, interest costs and the currency, each with its source and date.', where: 'Research > One country > Summary', target: { area: 'country', tab: 'brief' } },
      { title: 'Can a new tax be carried out?', text: 'The Can it be carried out panel sets tax collected against countries at the same income level, shows the tax mix, budget execution and informal work. A package that leans on taxes on goods falls harder on poorer households.', where: 'Research > Charts and tools > Can it be carried out', target: { area: 'country', tab: 'history', anchor: 'tool-capacity' }, ask: 'Which taxes in the mix fall hardest on households with the least?' },
      { title: 'Check how far budgets are kept', text: 'The budget credibility panel shows how much of the approved budget was actually spent each year, from PEFA assessments. A large gap is a warning that a plan on paper may not hold.', where: 'Research > Charts and tools > Budget credibility', target: { area: 'country', tab: 'history', anchor: 'tool-budget-credibility' } },
      { title: 'Start a policy review', text: 'A policy review takes the question step by step, from the figures to options and a short memo, and the options brief sets two to four options side by side without ranking them.', where: 'Reports > Memos and notes > Policy reviews', target: { area: 'reports', anchor: 'tool-policy-reviews' } },
    ],
    lessons: [
      'A tax package that is right on paper can fail if people see it as unfair. Who pays is part of whether a measure can be carried out.',
      'When revenue measures fall away, the choices are fewer: cut spending, borrow more, or both. Each has its own cost.',
      'Interest costs that take a large share of revenue leave less room to absorb a shock like this. Look at that share before the next budget.',
    ],
  },
  {
    id: 'gha_default_2022',
    iso3: 'GHA',
    countryName: 'Ghana',
    title: 'Ghana: debt default and IMF programme, 2022-23',
    when: 'December 2022 to May 2023',
    question: 'What does it take to get out of a debt crisis once a country has lost access to markets?',
    story:
      'Ghana lost access to international markets as global investors pulled back, and the war in Ukraine added to the strain. Inflation and the fall in the cedi made the debt harder to carry. In December 2022 the government launched an exchange of its domestic bonds and suspended payments on most external debt. In May 2023 the IMF approved a three-year programme built around raising revenue, cutting the deficit and restructuring the debt.',
    documents: [
      { id: 'MoF Ghana 19 Dec 2022', title: 'Suspension of Payments on Selected External Debts of the Government of Ghana (press release)', publisher: 'Ministry of Finance, Republic of Ghana', date: '2022-12-19', url: 'https://www.mofep.gov.gh/sites/default/files/news/Suspension-of-Payments-on-Selected-External-Debts-of-The-GoG.pdf' },
      { id: 'IMF CR 23/168', title: 'Ghana: Request for an Arrangement under the Extended Credit Facility (Country Report No. 23/168)', publisher: 'International Monetary Fund', date: '2023-05', url: 'https://www.imf.org/-/media/Files/Publications/CR/2023/English/1GHAEA2023001.ashx' },
    ],
    facts: [
      { label: 'What triggered the crisis', value: 'Capital outflows and loss of market access', quote: 'Global risk aversion triggered large capital outflows, a loss of external market access', doc: 'MoF Ghana 19 Dec 2022', page: 'p. 1, para. 1' },
      { label: 'Suspension of external debt payments', value: 'Eurobonds, commercial term loans and most bilateral debt', quote: 'This suspension will include the payments on: our Eurobonds; our commercial term loans;', doc: 'MoF Ghana 19 Dec 2022', page: 'p. 2, para. 7' },
      { label: 'What was not suspended', value: 'Multilateral debt', quote: 'This suspension will not include the payments of our multilateral debt', doc: 'MoF Ghana 19 Dec 2022', page: 'p. 2, para. 7' },
      { label: 'Fall in the cedi', value: 'More than 50% since end-2021', quote: 'the Cedi has depreciated by more than 50 percent since end-2021', doc: 'IMF CR 23/168', page: 'p. 5, para. 5' },
      { label: 'Inflation, December 2022', value: '54%', quote: 'pushed inflation up to 54 percent in December 2022', doc: 'IMF CR 23/168', page: 'p. 5, para. 6' },
      { label: 'Government debt, end-2022', value: '88.1% of GDP', quote: 'Public debt increased to 88.1 percent of GDP by end-2022', doc: 'IMF CR 23/168', page: 'p. 6, para. 9' },
      { label: 'IMF programme', value: '36 months, approved 17 May 2023', quote: 'The Executive Board of the International Monetary Fund (IMF) approved a 36-month arrangement under the Extended Credit Facility (ECF)', doc: 'IMF CR 23/168', page: 'p. 1 (press release, 17 May 2023)' },
      { label: 'Budget target', value: 'Primary surplus of 1.5% of GDP by 2025', quote: 'primary balance on a commitment basis of 1.5 percent of GDP by 2025', doc: 'IMF CR 23/168', page: 'p. 8, para. 12' },
      { label: 'Revenue, the starting point', value: '15.7% of GDP in 2022; the programme sets out to raise it', quote: 'from 15.7 percent in 2022', doc: 'IMF CR 23/168', page: 'pp. 8-9, para. 15' },
    ],
    steps: [
      { title: 'Open Ghana today', text: 'Start from the country as it stands now: debt, inflation, the cedi and reserves, each with its source and date.', where: 'Research > One country > Summary', target: { area: 'country', tab: 'brief' } },
      { title: 'Follow the debt path', text: 'The Debt sustainability panel projects debt from today\'s figures and shows what a weaker currency, higher rates or lower growth would do. In 2022 the currency fell sharply.', where: 'Research > Charts and tools > Debt sustainability', target: { area: 'country', tab: 'history', anchor: 'tool-debt-sustainability' }, ask: 'Which shock moves debt the most today?' },
      { title: 'Work out a debt exchange', text: 'The debt restructuring calculator takes an old bond and the new bond offered for it, both typed by you, and gives what each is worth today and the haircut. Try terms like those of a domestic debt exchange.', where: 'Research > Charts and tools > Debt restructuring calculator', target: { area: 'country', tab: 'history', anchor: 'tool-restructuring' } },
      { title: 'Can the revenue target be met?', text: 'The programme rests on raising revenue. The Can it be carried out panel shows tax collected against countries at the same income level, the tax mix and informal work.', where: 'Research > Charts and tools > Can it be carried out', target: { area: 'country', tab: 'history', anchor: 'tool-capacity' } },
    ],
    lessons: [
      'Losing market access turned a build-up of debt into a crisis. Watch who holds the debt and when it falls due, not only its size.',
      'A falling currency raises the cost of foreign-currency debt and pushes up inflation at the same time.',
      'Restructuring and an IMF programme come with targets for revenue and the budget. Whether they hold depends on whether the state can collect the taxes.',
    ],
  },
];

/** The document a fact cites. */
export function caseDocument(c: CaseStudy, id: string): CaseDocument | undefined {
  return c.documents.find((d) => d.id === id);
}

/** Every English string shown that a translation catalogue must cover (quotes and document titles stay as published). */
export function caseStudyTexts(): string[] {
  const out = new Set<string>();
  for (const c of CASE_STUDIES) {
    [c.title, c.countryName, c.when, c.question, c.story, ...c.lessons].forEach((s) => out.add(s));
    for (const f of c.facts) [f.label, f.value].forEach((s) => out.add(s));
    for (const s of c.steps) [s.title, s.text, s.where, s.ask].forEach((x) => x && out.add(x));
  }
  return [...out];
}

/** A plain-text citation for one fact, for copy and the Markdown download. */
export function factCitation(c: CaseStudy, f: CaseFact): string {
  const d = caseDocument(c, f.doc);
  return d ? `${d.publisher}, ${d.title} (${d.date}), ${f.page}. ${d.url}` : `${f.doc}, ${f.page}`;
}

/** The whole case as Markdown, in the words the reader sees (tx), quotes as published. */
export function caseMarkdown(c: CaseStudy, tx: (s: string) => string = (s) => s): string {
  const lines = [`# ${tx(c.title)}`, '', `*${tx(c.when)}*`, '', `**${tx(c.question)}**`, '', tx(c.story), '', `## ${tx('From the documents')}`, ''];
  for (const f of c.facts) lines.push(`- **${tx(f.label)}:** ${tx(f.value)}. "${f.quote}" (${factCitation(c, f)})`);
  lines.push('', `## ${tx('In the app, for the same country today')}`, '');
  c.steps.forEach((s, i) => lines.push(`${i + 1}. **${tx(s.title)}** ${tx(s.text)}${s.where ? ` (${tx(s.where)})` : ''}${s.ask ? ` ${tx(s.ask)}` : ''}`));
  lines.push('', `## ${tx('What to take from it')}`, '');
  for (const l of c.lessons) lines.push(`- ${tx(l)}`);
  lines.push('', `## ${tx('Sources')}`, '');
  for (const d of c.documents) lines.push(`- ${d.publisher}, *${d.title}* (${d.date}). ${d.url}`);
  return lines.join('\n') + '\n';
}

/**
 * Policy review "Start from a worked example": the case's question becomes the problem of a new
 * review for the same country, dated today. The goal is left for the reader to choose, because
 * the case does not pick one indicator; no figure from the case is copied into the review.
 */
export function caseReviewProblem(c: CaseStudy, tx: (s: string) => string = (s) => s): string {
  return `${tx(c.question)} (${tx(c.title)})`;
}
