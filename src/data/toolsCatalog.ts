/**
 * The Tools page (Sam, 2026-11-05: "finish the tools page", under the no-built-in-figures rule).
 *
 * READY tools run only on live feeds, official series and your own files, and show Missing with the
 * reason otherwise. HIDDEN desks are the older library: each computes from built-in example figures,
 * so it stays hidden until the data it needs is connected. Each says what that data is, and which
 * ready tool covers the same question today.
 */

export type ToolTarget =
  | { area: 'today'; anchor: string }
  | { area: 'compare'; anchor: string }
  | { area: 'country'; tab: 'brief' | 'macro' | 'overview' | 'history'; brief?: 'economist' | 'banker' | 'official'; anchor?: string }
  | { area: 'reports'; anchor?: string }
  | { area: 'portfolio'; anchor?: string };

export type ToolCategoryId = 'council' | 'monitor' | 'screen' | 'country' | 'debt' | 'markets' | 'people' | 'climate' | 'history' | 'portfolio' | 'write';

export interface ToolCategory {
  id: ToolCategoryId;
  title: string;
  /** One line on what the group is for. */
  purpose: string;
}

/** Groups on the Tools page, by what you are trying to do, in page order. */
export const TOOL_CATEGORIES: ToolCategory[] = [
  { id: 'council', title: 'Council chat', purpose: 'Put a question to the agents and get an answer built only from live figures.' },
  { id: 'monitor', title: 'Keep up', purpose: 'What changed since you last looked, and what is coming up.' },
  { id: 'screen', title: 'Screen and compare countries', purpose: 'Line countries up side by side to find the outliers.' },
  { id: 'country', title: 'Study one country', purpose: 'Briefs and checks for the country you have open.' },
  { id: 'debt', title: 'Debt and the budget', purpose: 'Whether the government can keep paying, its budget rules and how well it sticks to its budget.' },
  { id: 'markets', title: 'Rates, prices and trade', purpose: 'Yield curves, what drives inflation, and the prices of what a country buys and sells.' },
  { id: 'people', title: 'Growth, people and aid', purpose: 'Where growth comes from, money sent home, access to banks, aid and who pays for a policy.' },
  { id: 'climate', title: 'Disasters and climate', purpose: 'Storms and disasters, and insurance that pays out when one strikes.' },
  { id: 'history', title: 'Look back', purpose: 'Past figures, past decisions and how the rule calls held up.' },
  { id: 'portfolio', title: 'Your portfolio', purpose: 'Your holdings against the risks and signals.' },
  { id: 'write', title: 'Write and share', purpose: 'Notes, briefs and handouts to download as Markdown or PDF.' },
];

export interface ReadyTool {
  id: string;
  category: ToolCategoryId;
  title: string;
  what: string;
  sources: string;
  target: ToolTarget;
}

export const READY_TOOLS: ReadyTool[] = [
  {
    id: 'ask_council',
    category: 'council',
    title: 'Council chat',
    what: 'Ask a question about your watchlist in your own words. Specialist agents (central bank, budget, politics and so on) answer from the live figures with their sources, and a final agent writes the answer, quoting only those figures. Press Explain on any figure to ask what it means.',
    sources: 'Live figures below; Gemini or Ollama for the summary, if set up',
    target: { area: 'today', anchor: 'tool-council' },
  },
  {
    id: 'marketedge',
    category: 'screen',
    title: 'MarketEdge screen',
    what: 'Your watchlist plus the US, China, Russia, UK, EU and India side by side: what each government pays to borrow for ten years, how much more that is than the US pays, the cost of insuring its debt (CDS, if you load it), and whether its currency is strong or weak against its own history.',
    sources: 'Official 10Y yields (FRED/OECD, Tesouro, EVDS), your CDS file, BIS real exchange rates',
    target: { area: 'compare', anchor: 'tool-marketedge' },
  },
  {
    id: 'panel_builder',
    category: 'screen',
    title: 'Compare countries',
    what: 'Pick countries and figures for one table, latest values or full history, and download it as CSV with the source and period of every value.',
    sources: 'Every live figure and series in the app',
    target: { area: 'compare', anchor: 'tool-panel' },
  },
  {
    id: 'fed_balance_sheet',
    category: 'screen',
    title: 'Fed balance sheet',
    what: 'How much the US central bank holds and how much money that leaves in the financial system: total assets, bank reserves, the US Treasury\'s cash account and overnight reverse repos, each with its date and its change over 4 and 52 weeks, plus net liquidity (a common market shorthand) when all parts share a Wednesday.',
    sources: 'Federal Reserve H.4.1 and NY Fed via FRED (no key needed)',
    target: { area: 'compare', anchor: 'tool-fed-balance-sheet' },
  },
  {
    id: 'regime_quadrant',
    category: 'screen',
    title: 'Growth and inflation',
    what: 'Each country placed on a chart by whether its economy is picking up or slowing (the 6-month change in the OECD leading indicator, an early-warning gauge of activity) and whether inflation is rising or easing (3-month change), with what each corner usually means for interest rates.',
    sources: 'OECD leading indicator via DBnomics; monthly inflation (OECD, BCB, Eurostat)',
    target: { area: 'compare', anchor: 'tool-regime' },
  },
  {
    id: 'digest',
    category: 'monitor',
    title: 'Since your last visit',
    what: 'Policy rate moves, new inflation prints, leading-indicator turns, 10Y moves of 25 bp or more and watch alerts that started firing since you last opened Workspace.',
    sources: 'BIS policy rates, monthly inflation, OECD leading indicator, official 10Y yields, your watch rules',
    target: { area: 'today', anchor: 'tool-digest' },
  },
  {
    id: 'story-leads',
    category: 'screen',
    title: 'Story leads',
    what: 'Official yearly figures at a record or a ten-year high or low, large recent IMF or World Bank revisions, and what moved since your last visit.',
    sources: 'Saved IMF WEO and World Bank history, Data health revisions',
    target: { area: 'compare', anchor: 'tool-story-leads' },
  },
  {
    id: 'divergences',
    category: 'screen',
    title: 'Where data and price disagree',
    what: 'One line per country, biggest gap first, where market prices and the economic figures seem to tell different stories: default insurance cheap or dear against peers, interest rates against inflation, the extra interest a currency pays (carry) and whether it looks strong or weak. A gap is a question to look into, not a prediction.',
    sources: 'Live IMF and World Bank figures, official yields, your CDS file, BIS',
    target: { area: 'compare', anchor: 'tool-divergences' },
  },
  {
    id: 'scenarios',
    category: 'screen',
    title: 'Scenario exposure',
    what: 'Who is most exposed to a Hormuz closure, a Taiwan blockade or tighter Russia sanctions, from trade and energy shares.',
    sources: 'World Bank and WITS trade data',
    target: { area: 'compare', anchor: 'tool-scenarios' },
  },
  {
    id: 'calendar',
    category: 'monitor',
    title: 'Official calendar',
    what: 'Rate decisions, CPI releases, elections, budget deadlines and IMF reviews, each linked to its source.',
    sources: 'Central bank, statistics office and election calendars on file',
    target: { area: 'today', anchor: 'tool-calendar' },
  },
  {
    id: 'review_watch',
    category: 'monitor',
    title: "Policy review watch",
    what: "The figures each policy review memo says to watch, with triggers such as \"above 8\" or \"rises\" checked against the latest saved figures for the country; crossed triggers first, each with a link to open the review.",
    sources: "Your policy reviews; the latest saved pull for each country",
    target: { area: 'today', anchor: 'tool-review-watch' },
  },
  {
    id: 'economist_brief',
    category: 'country',
    title: 'Country economist brief',
    what: 'Growth, inflation, debt, reserves and the external position for the open country, with the rule behind each observation.',
    sources: 'IMF WEO, World Bank, official yields',
    target: { area: 'country', tab: 'brief', brief: 'economist' },
  },
  {
    id: 'issuer_brief',
    category: 'country',
    title: 'Debt and financing note',
    what: 'Market access, debt falling due in the next 12 months, distress tests and pricing against peers on official yields.',
    sources: 'World Bank/IMF QEDS, BIS debt securities, official yields, your CDS file',
    target: { area: 'country', tab: 'brief', brief: 'banker' },
  },
  {
    id: 'sustainability',
    category: 'country',
    title: 'Debt sustainability',
    what: 'Whether government debt is on a rising or falling path over five years, how it reacts to lower growth, higher interest rates or a weaker budget, and how much the budget would need to change to hold debt steady. Run only when every input is live.',
    sources: 'IMF WEO debt, growth, inflation and primary balance; official 10Y yield',
    target: { area: 'country', tab: 'brief', brief: 'official' },
  },
  {
    id: 'country_marketedge',
    category: 'country',
    title: 'Country markets and macro',
    what: 'The open country against its peers: whether interest rates are tight or loose, whether the currency looks strong or weak, how much extra interest it pays for the swings it brings (carry per unit of volatility), how speculators are betting on it (futures positioning), its US Treasury holdings, the OECD leading indicator, IMF reserves and balance of payments, and world reserve currency shares.',
    sources: 'Live feeds, official yields, BIS, ECB exchange rates, CFTC Commitments of Traders, US Treasury TIC, OECD, IMF IL, BOP and COFER, your CDS file',
    target: { area: 'country', tab: 'macro' },
  },
  {
    id: 'what_is_live',
    category: 'country',
    title: 'What is live',
    what: 'Every figure the country pages use, with its source, or why it is missing and what would fill it.',
    sources: 'All connected feeds',
    target: { area: 'country', tab: 'overview' },
  },
  {
    id: 'policy_review',
    category: 'country',
    title: 'Policy review',
    what: 'A step-by-step case file for improving policy in one country: frame the problem, diagnose it, weigh options and evidence, write the recommendation and track what happened. It lives under Reports.',
    sources: 'Saved figures for the country on the As of day; the policy council',
    target: { area: 'reports', anchor: 'tool-policy-reviews' },
  },
  {
    id: 'history',
    category: 'history',
    title: 'History',
    what: 'A chart of every figure the app has kept for the open country, built from its saved weekly pulls, with the source and period of each point.',
    sources: 'Saved pulls (data/archive), BIS policy rates, monthly inflation, OECD leading indicator',
    target: { area: 'country', tab: 'history', anchor: 'tool-history' },
  },
  {
    id: 'as_of',
    category: 'history',
    title: 'As of a past day',
    what: 'The figures the app held on a past day beside today\'s, each with its own source and period, downloadable as CSV or Excel.',
    sources: 'Saved pulls (data/archive)',
    target: { area: 'country', tab: 'history', anchor: 'tool-as-of' },
  },
  {
    id: 'decision_replay',
    category: 'history',
    title: 'Replicate a rate decision',
    what: 'Pick one of the central bank\'s moves, or any date: the figures it could see the week before, what a simple textbook formula (the Taylor rule) said the rate should be, and what the bank actually did.',
    sources: 'BIS policy rates, monthly inflation, central bank targets, IMF output gap',
    target: { area: 'country', tab: 'history', anchor: 'tool-decision-replay' },
  },
  {
    id: 'track_record',
    category: 'history',
    title: 'Track record',
    what: 'The rule call the app made on each saved pull and what the central bank did in the 90 days after. No odds, no hindsight on the inputs.',
    sources: 'Saved pulls, BIS policy rates',
    target: { area: 'country', tab: 'history', anchor: 'tool-track-record' },
  },
  {
    id: 'external_sustainability',
    category: 'debt',
    title: 'External sustainability',
    what: "Whether the open country can keep paying what it owes abroad: external debt as % of GDP, a year of debt service against reserves and exports, and the non-interest current account that would hold external debt steady. The current account norm and the investment position read Missing with the reason.",
    sources: 'World Bank International Debt Statistics, World Bank reserves and exports, IMF WEO',
    target: { area: 'country', tab: 'history', anchor: 'tool-external-sustainability' },
  },
  {
    id: 'crisis_warning',
    category: 'debt',
    title: 'Crisis early-warning',
    what: "Where the open country stands on the measures that have often come before banking crises: the credit-to-GDP gap against the Basel III lines, past spells above 10 points, three-year credit growth, the debt service ratio and real house prices. Not validated: its test waits for the crisis-dates licence.",
    sources: 'BIS credit-to-GDP gaps, debt service ratios and property prices',
    target: { area: 'country', tab: 'history', anchor: 'tool-crisis-warning' },
  },
  {
    id: 'yield_curve',
    category: 'markets',
    title: 'Yield curve and financial conditions',
    what: "The open country's 10-year government bond yield minus its policy rate, past spells with the curve inverted, and a financial conditions index from the policy rate, the 10-year yield, the spread over US Treasuries and the real exchange rate with fixed equal weights. No recession figure until its pre-registered test passes.",
    sources: 'FRED / OECD 10-year yields, BIS policy rates and real effective exchange rates',
    target: { area: 'country', tab: 'history', anchor: 'tool-yield-curve' },
  },
  {
    id: 'full_curves',
    category: 'markets',
    title: "Full yield curves",
    what: "Every maturity of the US Treasury par yield curve and the ECB euro area government curve each day, a fitted Nelson-Siegel-Svensson curve, moves in level, slope and curvature over a day and a month, and carry and roll-down over three months for each maturity.",
    sources: "US Treasury Daily Par Yield Curve Rates; ECB euro area yield curves",
    target: { area: 'country', tab: 'history', anchor: 'tool-full-curves' },
  },
  {
    id: 'surprises',
    category: 'history',
    title: "Data surprises",
    what: "Each release against an expectation published before it came out: the BCB Focus survey for Brazil's IPCA, the ECB Survey of Professional Forecasters for euro area HICP, the Kalshi CPI market (snapshots saved before each release) for the US CPI, and the app's own recorded GDP nowcast; each surprise scaled by the spread of earlier ones.",
    sources: "BCB Focus and SGS; ECB SPF; Eurostat HICP; BLS CPI; Kalshi; the app's forward record",
    target: { area: 'country', tab: 'history', anchor: 'tool-surprises' },
  },
  {
    id: 'inflation_drivers',
    category: 'markets',
    title: 'Inflation drivers',
    what: "Headline against core inflation (prices without food and energy) for the open country, how food and energy prices moved, and for EU members how many points each adds to headline. From Eurostat, BLS or OECD consumer price sub-indices; where none is published the row reads Missing.",
    sources: 'Eurostat HICP, BLS CPI via FRED, OECD consumer prices',
    target: { area: 'country', tab: 'history', anchor: 'tool-inflation-drivers' },
  },
  {
    id: 'growth_accounting',
    category: 'people',
    title: 'Growth accounting',
    what: "Where the open country's growth came from over each ten-year period: capital, hours worked, human capital and productivity (TFP), as a stacked chart and a table you can download as CSV. From the Penn World Table, read once per edition.",
    sources: 'Penn World Table (Groningen Growth and Development Centre)',
    target: { area: 'country', tab: 'history', anchor: 'tool-growth-accounting' },
  },
  {
    id: 'bank_sovereign',
    category: 'debt',
    title: 'Banks and the government',
    what: "Where the open country's banks and government are tied to each other: bank assets, bank claims on the central government, domestic banks' share of government debt, and bank capital and bad loans, each with its source and year. State-owned banks and contingent liabilities read Missing with the reason.",
    sources: 'World Bank WDI and GFDD (IMF Financial Soundness Indicators, IMF monetary statistics), IMF Sovereign Debt Investor Base',
    target: { area: 'country', tab: 'history', anchor: 'tool-bank-sovereign' },
  },
  {
    id: 'restructuring_calc',
    category: 'debt',
    title: 'Debt restructuring calculator',
    what: "Type an old bond and the new bond offered for it (face value, coupon, years, grace years) and one to three discount rates: what each bond is worth today, the NPV haircut (Sturzenegger-Zettelmeyer) and the market haircut, the payments year by year, and a CSV. Every field starts blank; nothing comes from data.",
    sources: 'Terms and discount rates you type; no data',
    target: { area: 'country', tab: 'history', anchor: 'tool-restructuring' },
  },
  {
    id: 'fiscal_rules',
    category: 'debt',
    title: "Fiscal rules check",
    what: "Which fiscal rules bind the open country: EU, WAEMU or CEMAC treaty limits checked against the latest saved IMF debt and balance, with the room left, and the national rules (expenditure, revenue, budget balance, debt) and since when, from the IMF Fiscal Rules Dataset you save in data/local/imf-fiscal-rules/.",
    sources: "Treaty texts (TFEU Protocol 12, WAEMU, CEMAC); IMF WEO and Fiscal Monitor; your IMF Fiscal Rules Dataset file",
    target: { area: 'country', tab: 'history', anchor: 'tool-fiscal-rules' },
  },
  {
    id: 'capacity',
    category: 'debt',
    title: "Can it be carried out",
    what: "Before a tax or spending measure: central government tax revenue in % of GDP beside the World Bank's published figure for countries at the same income level, the tax mix (income, goods and services, trade), budget execution (PEFA PI-1) and informal employment. Revenue by level of government and tax administration show as Missing with the reason. A description, not an estimate of tax effort.",
    sources: "World Bank WDI (incl. income-group aggregates and PEFA); ILOSTAT (SDG 8.3.1)",
    target: { area: 'country', tab: 'history', anchor: 'tool-capacity' },
  },
  {
    id: 'budget_credibility',
    category: 'debt',
    title: "Budget credibility",
    what: "How much of the approved budget the government actually spent each year (World Bank, from PEFA assessments, UN goal 16.6.1), how far it was from the budget, the PEFA band of each year, and a grade on the PEFA rule worked out by the app.",
    sources: "World Bank WDI (PEFA assessments)",
    target: { area: 'country', tab: 'history', anchor: 'tool-budget-credibility' },
  },
  {
    id: 'budget_execution',
    category: 'debt',
    title: "Budget execution (your file)",
    what: "Load your approved budget and monthly spending by ministry or programme from a CSV file and see spending against the share of the fiscal year gone, lines behind or ahead, and a same-pace year-end figure. Kept on this computer only.",
    sources: "Your own file",
    target: { area: 'country', tab: 'history', anchor: 'tool-budget-execution' },
  },
  {
    id: 'remittances',
    category: 'people',
    title: 'Remittances',
    what: 'Money people working abroad send home: the latest World Bank year in US dollars and % of GDP, beside exports, foreign direct investment and aid in the same year, how it moved in years exports fell, and the cost of sending US$200 against the UN goal of below 3%.',
    sources: 'World Bank WDI (IMF balance of payments, OECD DAC, Remittance Prices Worldwide)',
    target: { area: 'country', tab: 'history', anchor: 'tool-remittances' },
  },
  {
    id: 'financial_inclusion',
    category: 'people',
    title: "Financial inclusion",
    what: "Who has a bank or mobile money account (World Bank Global Findex, latest survey), the gaps between women and men and between poorer and richer households in the same survey, bank branches and cash machines per 100,000 adults, and credit to households and firms as % of GDP.",
    sources: "World Bank Global Findex and WDI (IMF Financial Access Survey, IMF IFS)",
    target: { area: 'country', tab: 'history', anchor: 'tool-financial-inclusion' },
  },
  {
    id: 'population_outlook',
    category: 'history',
    title: "Population outlook",
    what: "Population now, in 2030 and in 2050 (UN projections), the shares of children, working-age people and people aged 65 and over, when the working-age share peaks, fertility against the 2.1 replacement rate, the urban share and net migration.",
    sources: "World Bank Population estimates and projections (UN World Population Prospects)",
    target: { area: 'country', tab: 'history', anchor: 'tool-population-outlook' },
  },
  {
    id: 'poverty_detail',
    category: 'history',
    title: "Poverty detail",
    what: "Poverty at the country's own national line, how far below the international lines the average poor person lives, people on less than half the median income, average daily income of everyone and of the poorest 40%, whether the poorest 40% are catching up, and the income shares of the richest and poorest tenth.",
    sources: "World Bank Poverty and Inequality Platform (WDI)",
    target: { area: 'country', tab: 'history', anchor: 'tool-poverty-detail' },
  },
  {
    id: 'health_education',
    category: 'history',
    title: "Health, education and basic services",
    what: "Life expectancy, child and maternal deaths, stunting, measles vaccination, essential health service coverage, health spending and what households pay out of pocket; school completion, children out of school, children who cannot read by age 10, adult literacy and education spending; electricity, drinking water and toilets. Latest year against about ten years earlier.",
    sources: "World Bank WDI (WHO, UNICEF, UN IGME, UNESCO UIS, WHO/UNICEF JMP, SDG 7 tracking)",
    target: { area: 'country', tab: 'history', anchor: 'tool-health-education' },
  },
  {
    id: 'displacement',
    category: 'history',
    title: "Displacement",
    what: "Refugees and asylum seekers the country hosts (and per 1,000 residents), people displaced inside the country, and the country's refugees and asylum seekers abroad, each against about five years earlier; refugees who returned and stateless people.",
    sources: "UNHCR Refugee Population Statistics Database",
    target: { area: 'country', tab: 'history', anchor: 'tool-displacement' },
  },
  {
    id: 'commodity_terms',
    category: 'markets',
    title: "Commodity prices and terms of trade",
    what: "What the country sells and buys in fuel, ores and metals and food, how World Bank monthly prices of those moved over 1 and 12 months, the rough effect on income as % of GDP if prices hold for a year, whether it is commodity-dependent by UNCTAD's 60% line, and its terms of trade index.",
    sources: "World Bank Pink Sheet and WDI (UN Comtrade, WTO); IMF WEO",
    target: { area: 'country', tab: 'history', anchor: 'tool-commodity-terms' },
  },
  {
    id: 'aid_received',
    category: 'people',
    title: "Aid received",
    what: "Net development aid the country receives (World Bank, from OECD DAC): latest year in US dollars, as % of GNI, of central government spending, of imports and of investment, per person, from six large donors with their share, and the last ten years.",
    sources: "World Bank WDI (OECD DAC)",
    target: { area: 'country', tab: 'history', anchor: 'tool-aid' },
  },
  {
    id: 'wb_projects',
    category: 'people',
    title: "World Bank projects",
    what: "Active World Bank projects in the country (roads, schools, clinics, power, budget support): amount committed, approval and closing dates, share of each project's planned time gone, and for IDA credits and grants the share paid out, with projects paying out slowly for the time gone flagged.",
    sources: "World Bank Projects & Operations; Finances One IDA statement of credits",
    target: { area: 'country', tab: 'history', anchor: 'tool-wb-projects' },
  },
  {
    id: 'regional',
    category: 'people',
    title: "Regional figures",
    what: "How far apart the regions of the country are: output per person in each region against the national figure, the gap between the richest and poorest regions and whether it has narrowed; GDP per person and unemployment for EU regions; and the Human Development Index by region from your own Global Data Lab file.",
    sources: "DOSE (Zenodo); Eurostat regional accounts; Global Data Lab (your file)",
    target: { area: 'country', tab: 'history', anchor: 'tool-regional' },
  },
  {
    id: 'food_prices',
    category: 'markets',
    title: "Food prices and food security",
    what: "Food price inflation against all prices (FAOSTAT, from the file you save in data/local/fao-cpi/), undernourishment and food insecurity (World Bank, from FAO), net food imports as % of GDP, and world prices of rice, wheat, maize, soybeans, palm oil and sugar.",
    sources: "FAOSTAT (your file); World Bank WDI and Pink Sheet; IMF WEO",
    target: { area: 'country', tab: 'history', anchor: 'tool-food-prices' },
  },
  {
    id: 'disasters',
    category: 'climate',
    title: "Natural disasters",
    what: "Floods, storms, droughts, earthquakes and other natural disasters since 2000 from the EM-DAT file you save in data/local/emdat/: events, deaths and people affected by type, the last ten years with damage as % of GDP, and the largest events.",
    sources: "EM-DAT (your file); IMF WEO; World Bank WDI",
    target: { area: 'country', tab: 'history', anchor: 'tool-disasters' },
  },
  {
    id: 'parametric_trigger',
    category: 'climate',
    title: "Parametric insurance trigger designer",
    what: "Design a parametric cover on season rainfall, temperature or a world food price: pick the season, trigger, exit and cover, and see what it would have paid in every past season, how often, and the average yearly payout (burn cost).",
    sources: "World Bank climate portal (CRU TS); NASA POWER; World Bank Pink Sheet",
    target: { area: 'country', tab: 'history', anchor: 'tool-parametric-trigger' },
  },
  {
    id: 'storm_tracks',
    category: 'climate',
    title: "Tropical cyclones",
    what: "Hurricanes, typhoons and cyclones since 1980 whose centre passed within 50, 100 or 200 km of the country: how many by strength, each season, the share of seasons with a hurricane or a major hurricane, and the strongest storms. From NOAA's IBTrACS tracks, downloaded when you ask or from a copy in data/local/ibtracs/.",
    sources: "NOAA IBTrACS v04r01; Natural Earth country outlines",
    target: { area: 'country', tab: 'history', anchor: 'tool-storm-tracks' },
  },
  {
    id: 'policy_incidence',
    category: 'people',
    title: 'Who pays for a policy',
    what: "Who carries a tax or spending change in the open country, by fifth of people from poorest to richest: you type the change and the share each fifth carries from a published incidence study you name, and the panel sets it beside each fifth's share of income, the Gini index, the tax split and poverty rates. Starts empty; no built-in incidence shares.",
    sources: 'Your incidence shares and their source; World Bank WDI (household surveys, IMF Government Finance Statistics)',
    target: { area: 'country', tab: 'history', anchor: 'tool-policy-incidence' },
  },
  {
    id: 'cb_word_count',
    category: 'history',
    title: 'Central bank word count',
    what: "How hawkish or dovish the open country's central bank statements read: phrases such as \"higher inflation\" or \"weaker growth\" counted with a fixed, published dictionary (Apel and Blix Grimaldi 2012), statement by statement, with a net index over time and a box to count any text you paste. The statements are the ones you save in data/local/cb-statements/; no AI scoring.",
    sources: 'Statements you save; dictionary from Apel and Blix Grimaldi (2012), Sveriges Riksbank',
    target: { area: 'country', tab: 'history', anchor: 'tool-cb-words' },
  },
  {
    id: 'book',
    category: 'portfolio',
    title: 'Book and client briefs',
    what: 'Concentration, figures by country and dates to watch across your holdings, or your watchlist at equal weight.',
    sources: 'Your holdings file, your CDS file, official yields',
    target: { area: 'portfolio' },
  },
  {
    id: 'holdings_signals',
    category: 'portfolio',
    title: 'Signals on your holdings',
    what: 'Each imported holding beside the signals that bear on it (the interest-rate rule check, the economic cycle, big moves in the 10-year yield, shock alerts), marked as leaning with or against the position. Each signal shows its test result; none is advice.',
    sources: 'Your holdings file, BIS policy rates, OECD leading indicator, official 10Y yields',
    target: { area: 'portfolio', anchor: 'tool-holdings-signals' },
  },
  {
    id: 'reports',
    category: 'write',
    title: 'Reports',
    what: 'Country note, debt and financing note, sustainability assessment, portfolio and client reviews, and the council brief, as Markdown or PDF.',
    sources: 'The briefs above',
    target: { area: 'reports' },
  },
  {
    id: 'notebooks',
    category: 'write',
    title: 'Research notebooks',
    what: 'Saved council conversations and documents grouped by topic, with your notes, downloaded as one Markdown file with every source and reference.',
    sources: 'Your saved research (data/local/research.json)',
    target: { area: 'reports', anchor: 'tool-notebooks' },
  },
  {
    id: 'teaching_episodes',
    category: 'write',
    title: 'Teaching episodes',
    what: 'A country, a past rate decision and your questions; a student handout with the data the week before and a teacher copy with what the bank did.',
    sources: 'BIS policy rates, monthly inflation, OECD leading indicator, central bank targets',
    target: { area: 'reports', anchor: 'tool-episodes' },
  },
];

export interface HiddenDesk {
  id: string;
  label: string;
  /** The data it would need to run on real figures. */
  needs: string;
  /** A ready tool that answers the same question today, by READY_TOOLS id. */
  coveredBy?: string;
}

export interface HiddenGroup {
  title: string;
  desks: HiddenDesk[];
}

export const HIDDEN_GROUPS: HiddenGroup[] = [
  {
    title: 'Markets and trading',
    desks: [
      { id: 'quant_nss_yield_curve', label: 'Yield curve and carry', needs: 'Government yields at every maturity (an official curve file or a licensed feed).' },
      { id: 'quant_cds_basis', label: 'CDS curve and basis', needs: 'A CDS curve by tenor and bond prices (licensed).' },
      { id: 'quant_trade_blotter', label: 'Trade blotter and DV01', needs: 'Bond-level positions with prices.' },
      { id: 'market_maker_alpha', label: 'Order book depth', needs: 'Dealer quotes and order book data (licensed).' },
      { id: 'decision_prediction_markets', label: 'Prediction markets', needs: 'Kalshi prices; Polymarket is connected for the council only.' },
      { id: 'quant_macro_catalyst_calendar', label: 'Event volatility calendar', needs: 'Option-implied volatility (licensed).', coveredBy: 'calendar' },
      { id: 'persona_cross_hub_signal_scanner', label: 'Signal scanner', needs: 'Live inputs for every signal it combines.', coveredBy: 'divergences' },
      { id: 'decision_dislocation_screener', label: 'Model against market', needs: 'Live CDS for every country.', coveredBy: 'divergences' },
      { id: 'risk_analytics', label: 'Peer z-score matrix', needs: 'Live risk inputs for a full peer set.', coveredBy: 'marketedge' },
    ],
  },
  {
    title: 'Portfolio',
    desks: [
      { id: 'quant_portfolio_stress_lab', label: 'Portfolio stress lab', needs: 'Your holdings plus live CDS and yields for every holding.', coveredBy: 'book' },
      { id: 'embi_portfolio_pair_book', label: 'EMBI pair book', needs: 'EMBI index weights and bond prices (licensed).' },
      { id: 'portfolio_risk_desk', label: 'Contagion and CVaR', needs: 'Price history for each holding, to estimate correlations.' },
      { id: 'quant_alpha_correlation', label: 'Correlation matrix', needs: 'Daily price history across countries.' },
      { id: 'persona_strategy_backtester_lab', label: 'Strategy backtester', needs: 'Historical price series.' },
      { id: 'decision_premortem_killswitch', label: 'Pre-mortem and stop levels', needs: 'Staged trades priced off live markets.' },
      { id: 'decision_ledger_brier', label: 'Decision record', needs: 'Covered by Track record under Research > One country > Charts and tools: the rule call on each saved pull and what the bank did 90 days later.', coveredBy: 'track_record' },
    ],
  },
  {
    title: 'Debt and policy',
    desks: [
      { id: 'forecasting_lab', label: 'Debt fan charts', needs: 'Historical shock series for the fan; the central path is in the sustainability brief.', coveredBy: 'sustainability' },
      { id: 'taylor_rule_fiscal_dominance', label: 'Taylor rule', needs: 'Its sliders ran on built-in inputs; the live rule check is on the country MarketEdge tab and in the Central Bank agent.', coveredBy: 'country_marketedge' },
      { id: 'dmo_treasury_auction_sim', label: 'Auction simulator', needs: 'The debt office auction calendar and results.' },
      { id: 'ratings_shadow_fallen_angel', label: 'Shadow rating', needs: 'Ratings history (licensed).' },
      { id: 'debt_investor_base_doom_loop', label: 'Investor base and banks', needs: 'Holders of government debt by sector.', coveredBy: 'bank_sovereign' },
      { id: 'restructuring_npv_cac_waterfall', label: 'Restructuring waterfall', needs: 'Bond terms and creditor composition.' },
      { id: 'quant_restructuring_npv', label: 'Haircut and exit yield', needs: 'Bond cash flows and prices.', coveredBy: 'restructuring_calc' },
      { id: 'ngfs_climate_slb_greenium', label: 'Climate stress', needs: 'NGFS scenario data and green bond prices.' },
    ],
  },
  {
    title: 'Macro',
    desks: [
      { id: 'charts_watchlists', label: 'Macro map and horizon charts', needs: 'Live history for each charted series.', coveredBy: 'what_is_live' },
      { id: 'global_liquidity', label: 'Global liquidity', needs: 'Cross-currency basis and funding spreads (licensed).' },
      { id: 'decision_quadrant_stress', label: 'Regime quadrant', needs: 'Its stress grid ran on built-in inputs; the live growth and inflation quadrant is under Research > Compare countries.', coveredBy: 'regime_quadrant' },
      { id: 'fx_beer_feer_equilibrium', label: 'FX equilibrium models', needs: 'Productivity and terms-of-trade series.', coveredBy: 'country_marketedge' },
      { id: 'quant_matrix_econometrics', label: 'Econometrics', needs: 'Historical series for the regressions.' },
      { id: 'quant_macro_surprise', label: 'Data surprises', needs: 'Consensus forecasts (licensed); free survey and market expectations are under Research > Charts and tools.', coveredBy: 'surprises' },
    ],
  },
  {
    title: 'Geopolitics',
    desks: [
      { id: 'geopolitical_desk', label: 'Wargaming', needs: 'Conflict event data beyond GDELT (ACLED is not connected).', coveredBy: 'scenarios' },
      { id: 'supply_chain_matrix', label: 'Supply-chain matrix', needs: 'Product-level trade flows.', coveredBy: 'scenarios' },
      { id: 'geopolitical_reserves_chokepoints', label: 'Reserve custody', needs: 'Reserve holdings by custodian, which countries do not publish.' },
      { id: 'backtest_engine', label: 'Crisis replay', needs: 'A historical crisis data set.' },
    ],
  },
  {
    title: 'Documents and council',
    desks: [
      { id: 'mpc_imf_document_ai', label: 'Policy document reader', needs: 'Covered by Policy documents in Council chat: add a PDF or text file there.', coveredBy: 'ask_council' },
      { id: 'policy_doc_lab', label: 'Document and CSV lab', needs: 'A CSV upload, not built yet. Documents are covered by Policy documents in Council chat.' },
      { id: 'council_debates', label: 'Council debate', needs: 'Covered by Run the full council in Council chat: the agents debate, then it waits for your approval.', coveredBy: 'ask_council' },
      { id: 'cro_reports', label: 'Risk sign-off dossier', needs: 'Covered by the approval step in Council chat.', coveredBy: 'ask_council' },
      { id: 'persona_guided_playbook_cockpit', label: 'Guided playbooks', needs: 'Covered by the report templates.', coveredBy: 'reports' },
      { id: 'ic_pitchbook_dossier_exporter', label: 'Pitchbook export', needs: 'Covered by Reports.', coveredBy: 'reports' },
      { id: 'persona_academic_latex_csv_exporter', label: 'LaTeX and CSV export', needs: 'Covered by the Markdown export in Reports.', coveredBy: 'reports' },
    ],
  },
];

export const READY_BY_ID = Object.fromEntries(READY_TOOLS.map((t) => [t.id, t])) as Record<string, ReadyTool>;
