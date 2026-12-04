# EconQuest Terminal: Methodology

**Version 1.16, 29 November 2026** (changes since version 1.0 are listed at the end). Describes the software as of the main branch on 29 November 2026 (after release 0.3.0, through pull request #771, with Quests ready to try and Quests in the classroom, the council call record, prediction-market scoring, the Data files page and the features for policy offices: the Markets and trading switch, the AI lock, full citations, the options brief, replication files and case studies).
Licensed under [CC BY 4.0](../LICENSE-docs.md). Research, not validated advice.

This document sets out how EconQuest, an open-source AI platform for economic and policy research
and analysis, sources its data, how its council of agents answers questions, how its models and
signals are tested and labelled, and what it does not do. It is written for the people the platform
serves (students, academics and professors; policymakers and economists at central banks, finance
ministries and international institutions; sovereign, credit and country-risk analysts; macro and FX
investors; journalists; and everyone in between) and for anyone who wants to check or reproduce its
results.

Every statement here is meant to be checkable against the open code. Where a claim depends on a
file, the file is named. The per-model detail (rule, inputs, limits, pre-registered tests and
recorded verdicts for each of some 65 entries) is in the companion [Methods note](./METHODS.md),
generated from the code; this document explains the framework those entries sit in.

---

## The short version, in plain words

EconQuest is a free, open-source platform for economic and policy research and analysis. It gathers public figures about countries (growth, prices,
interest rates, government debt, trade, politics and conflict), helps people understand them, and
tests whether simple rules built on them say anything useful about what comes next.

- **Every number has a source.** Each figure on screen names where it came from and when. If no real
  source provided it, the app shows "Missing" and says why. It never fills a gap with a guess, a
  sample number or an estimate from an AI model.
- **The AI explains; it does not invent figures.** The council's agents, each covering one area (the
  central bank, the budget, politics and so on), are fixed code that read the figures and state what
  they show. An AI model only writes the short summary on top, and may quote only the agents'
  figures. The app checks that every number in the summary appears in those figures, and labels it
  as written by an AI model. It is an interpretation, not advice.
- **Rules are tested before they are trusted.** A signal is a rule that claims to say something
  about the future, for example that currencies paying high interest tend to earn more than they
  lose. Before a rule is tested, its details and pass mark are written down and locked with a digital
  fingerprint, so any change made after seeing the result would show. The test uses only figures
  that had been published at the time, counts trading costs, and the rule must beat the simplest
  possible guess.
- **Luck is counted.** When many rules are tested, some pass by chance. The app applies a standard
  correction (the Holm method) across every test on record and says which passes survive it.
- **Failures are kept.** Most rules tested so far failed (27 of 43 on 29 November 2026; 13 passed
  and 3 had too few cases). Their results stay on the record,
  unchanged, beside the few that passed, in the [Track record](./TRACK_RECORD.md).
- **Labels say how much weight a reading can bear:** Validated, Provisional, Under review,
  Withdrawn and Review due (section 9).
- **What it does not do.** It does not give investment advice, does not promise any forecast, and
  does not replace assessments by the IMF, the World Bank or credit rating agencies.

Every technical term used here and in the app is explained in the [Glossary](./GLOSSARY.md). A longer
companion guide, [How EconQuest works, in plain words](./HOW_IT_WORKS.md), explains the same framework
without jargon, with one result read step by step. This document is the exact technical statement;
where the two seem to differ, this one governs.

---

## Contents

- [Why EconQuest exists](#why-econquest-exists)
1. [What the terminal is](#1-what-the-terminal-is)
2. [Principles](#2-principles)
3. [Data](#3-data)
4. [The council of agents](#4-the-council-of-agents)
5. [The model and signal register](#5-the-model-and-signal-register)
6. [The signal standard](#6-the-signal-standard)
7. [Testing methods](#7-testing-methods)
8. [Multiple testing](#8-multiple-testing)
9. [Evidence grades](#9-evidence-grades)
10. [The forward record](#10-the-forward-record)
11. [Results on record](#11-results-on-record)
12. [Quests (built, off by default)](#12-quests-built-off-by-default)
13. [Reproducibility](#13-reproducibility)
14. [Limitations and what stays Missing](#14-limitations-and-what-stays-missing)
15. [Changing the methodology](#15-changing-the-methodology)
16. [References](#16-references)
- [Version history](#version-history)

---

## Why EconQuest exists

> *"In 2026 we feel and see the economic effects of poor economic policies. I wanted to see if I could
> make a tool that could assist people in learning and understanding economics, finding multiple and
> optimal financial and policy options, and attempting to bring the best tools to the most
> underserved countries."*

In the maintainer's words.

Sovereign and macroeconomic risk analysis is concentrated in expensive, closed systems. Commercial
terminals and rating data are priced for large institutions, which leaves students, teachers,
journalists, smaller institutions and many analysts in the countries being assessed without
comparable tools. Many tools fill data gaps with estimates without saying so, and the forward claims
behind their signals are seldom tested in public: models that stop working tend to be retired
without a report. Large language models add a further risk, fluent commentary with plausible but
untraceable figures.

The terminal was built to show that the work can be done on free public data under stricter rules
than are common in the industry: every figure traceable to its source, gaps shown as gaps, every
forward claim tested against a specification fixed before the run, every verdict published and never
edited, and AI confined to explaining figures it is given, with automatic checks on what it writes.
Its aims are to help people learn and understand economics, to set out several costed financial and
policy options rather than a single answer, and to bring research-grade tools to the economies least
served by commercial ones. It
began as a geopolitical-risk desk built around a geopolitical risk VaR measure (section 5.1), grew
into a terminal for sovereign and macroeconomic risk, and is now a research and analysis platform for
economics and economic policy, used for teaching as well as analysis. It is a non-commercial, open-source research
project; its methods and results cannot be bought or changed for money (see `GOVERNANCE.md`).

## 1. What the terminal is

The EconQuest Terminal is an open-source research and analysis application for economics and
economic policy, with its deepest coverage in emerging-market sovereign and macroeconomic risk and in
lower-income economies. It runs on the user's own computer (or a server they control). It:

- pulls free public data from official and open sources, country by country, and shows each figure
  with its source and the period it describes;
- lets the user ask a council of desk agents about a watchlist, with every agent answering only from
  those figures, and an automatic check that removes any summary sentence whose numbers cannot be
  traced back to them;
- runs a register of models and signals, each with a stated rule, its inputs and limits, and a
  status earned only through tests that were fixed and hashed before they ran.

It is a research and teaching tool. It does not place trades, size positions, issue ratings or give
investment advice, and nothing it shows has been independently validated by a third party. Every
export carries the notice "Research, not validated advice" (`src/utils/disclaimer.ts`).

For offices that must keep market work apart from policy work, the market and trading screens can be
switched off for everyone using a copy (Menu > Settings > On and off switches, or `MARKETS_ENABLED=off`;
`MARKETS_LOCK=on` fixes the `.env` value). Off hides the full council run and its trade verdict, the
Markets & signals section, holdings, the investor and client memo templates, data surprises and the
trader tools (`src/utils/marketsSwitch.ts`). It changes no method: the scored council calls and
prediction-market prices in section 10.1 stay on record. With it off, a country's Charts and tools opens
on four charts (growth, inflation, government debt, the exchange rate) with every other tool one
click away. Menu > About states who builds the app, who funds it (no one yet), that it is neutral and
how errors are corrected; the commitments are in [NEUTRALITY.md](./NEUTRALITY.md), every confirmed
error is logged in [CORRECTIONS.md](./CORRECTIONS.md), and the terms for an outside advisory board are
in [ADVISORY_BOARD.md](./ADVISORY_BOARD.md).

### 1.1 Where it runs

There is no EconQuest website to sign up to and no hosted copy run by the project. Each person runs
the terminal themselves: on their own computer through Docker Desktop (a ready-made app image is
built from the public repository for Apple Silicon and ordinary Intel or AMD computers), from the
code with Node.js, or on a server they control. The terminal fetches figures straight from the public
sources; it only reaches out, and nothing has to be opened to the internet. Setup is explained step
by step for non-technical readers in [INSTALL.md](./INSTALL.md).

This is a deliberate choice, for three reasons:

- **Source terms.** Several free sources allow personal or research use but not redistribution to
  others (section 3.7). When each person fetches their own figures, no one redistributes them.
- **Keys and saved work stay with the user.** Keys for sources such as FRED, saved research, uploaded
  documents and the audit log live on the user's computer. A shared copy would have to hold everyone's
  keys in one place.
- **The AI model is the user's choice.** The council's AI model can run on the user's own computer
  through Ollama, so questions never leave it, or through a service the user picks with their own key.
  A shared copy would need one paid model for everyone.

The consequence for this document: every verdict in section 11 came from a run on the maintainer's
computer, and anyone can rerun the same tests on theirs (section 13).

What leaves the user's computer is stated in one place, [PRIVACY.md](./PRIVACY.md): requests for
figures to public sources, questions to an online AI provider only if the user picks one, and
alerts, outside audit copies or sign-in only if set up. The screens ask no outside server for
anything: the fonts (SIL Open Font License 1.1, credited in NOTICE), icons and scripts ship with the
app. The built app (`NODE_ENV=production`, as Docker and the start scripts run it) sends a full
Content-Security-Policy, so a browser runs only the app's own scripts and connects only to the app's
server (`PRODUCTION_CSP` in `src/utils/requestLimits.ts`; [SECURITY_REVIEW.md](./SECURITY_REVIEW.md),
second review of 25 November). Once a day, while
the app is open, the server asks GitHub for the newest release number of the public repository so
Menu > About can say when a newer version is out (`src/server/updateCheck.ts`; nothing about the user
is sent; `UPDATE_CHECK=off` turns it off). There is no tracking, usage counting or crash reporting; a
problem report is a GitHub issue the user fills in and sends themselves (`src/utils/problemReport.ts`;
until the public repository opens, on github.com/smcarus/econquest).

## 2. Principles

Seven rules govern everything below. They are enforced in code and in tests, not only stated.

1. **Only real figures.** A number appears only when a live feed, an official series or the user's
   own file supplied it. There are no built-in, sample, placeholder or AI-estimated figures.
2. **Missing, with a reason.** Where no source answered, the figure reads **Missing** with the reason
   ("Needs setup", "Feed did not answer", "No source yet"). A gap is never filled by interpolation,
   a default or a model's guess.
3. **Source and date on every figure.** Each value carries the source that supplied it and the
   period it describes, through to exports, briefs and the audit log.
4. **Free and open by default; paid data only from the user's own account.** The terminal works on
   free sources. Licensed data can be used only through the user's own account or file, behind a
   switch that is off by default.
5. **Tested before it is trusted.** A rule that turns figures into a call carries a status. A "passed"
   label comes only from a test whose rule, sample and pass mark were written down and hashed before
   the run. A failed rule is shown as failed and never tuned until it passes.
6. **Accurate labels.** Each output says what it is: live figure, official series, the user's document,
   a model reading, a description that makes no forward claim, or an AI-written answer.
7. **Open and reproducible.** The code, the test specifications, their hashes and the recorded
   verdicts are public. Anyone can rerun the tests.

## 3. Data

### 3.1 Sources

The terminal reads only sources that are free to access. They fall into four groups. The full list,
what each fills, its address, how long it is cached and how to set it up is in
[DATA_SOURCES.md](./DATA_SOURCES.md); what each source's terms allow is in
[DATA_LICENCES.md](./DATA_LICENCES.md).

| Group | Examples |
| --- | --- |
| Free feeds, no key | World Bank (indicators, governance, debt statistics, Pink Sheet commodity prices, remittances and remittance prices, Global Findex, aid received as republished from the OECD DAC, food security), IMF (World Economic Outlook, reserves and balance of payments, COFER, monthly exchange rates and monthly policy rates where no daily or BIS figure exists), BIS (policy rates, real exchange rates, debt securities, credit gap, central bank total assets, US dollar credit to non-banks), OECD (via DBnomics), ECB reference rates, Eurostat, CFTC Commitments of Traders, US Treasury, New York Fed (rates and dollar swap lines), NASA POWER (weather at each capital since 1981), World Bank Climate Change Knowledge Portal (CRU TS country weather since 1901), UN Comtrade, WITS, national central banks (for example BCB, BCRP), GDELT, Polymarket and Kalshi odds (Kalshi CPI market snapshots saved before each US CPI release for the data surprises), World Bank Projects and Operations API and the IDA statement of credits, World Bank budget outturn from PEFA assessments (GF.XPD.BUDG.ZS), the DOSE regional output dataset (Zenodo, CC BY 4.0), Eurostat regional accounts and labour force survey (NUTS 2), the US Treasury daily par yield curve, the ECB euro area government yield curve, BLS consumer prices, IMF Monetary and Financial Statistics market rates (Treasury bill, government bond and money market rates), IMF International Trade in Goods by partner (trade weights for the global VAR), World Bank Global Economic Prospects, OECD Economic Outlook, OECD Main Economic Indicators original-release editions since 1999, the ECB Real-Time Database, the World Bank Documents and Reports API and BIS central bankers' speeches (titles and links only), the DBnomics, IMF DataMapper, World Development Indicators and Eurostat catalogues (search only, each with its licence note), and the World Bank's six public MFMod country model files (downloaded once by the optional models service, section 5.6) |
| Free with the user's own key | FRED and ALFRED (St. Louis Fed), US EIA |
| Free files the user downloads | IMF WEO past editions, Caldara-Iacoviello Geopolitical Risk index, Chinn-Ito capital account openness index, OFAC and UN sanctions lists, UCDP conflict data (one release ships with the code under CC BY 4.0), ACLED aggregated files, NOAA IBTrACS tropical cyclone tracks (downloaded only when the user presses the button, or read from a file the user saves). Read from `data/local/` and never shipped, because their terms are unconfirmed or forbid passing them on: FAOSTAT Consumer Price Indices, EM-DAT disasters (each user's own account), IMF Fiscal Rules Dataset, Database of Political Institutions 2020, IMF investor base workbook, the Ilzetzki-Reinhart-Rogoff exchange rate regime workbook, the Global Data Lab subnational Human Development Index (non-commercial terms), central bank statements the user saves, the Philadelphia Fed Survey of Professional Forecasters (medianLevel.xlsx in `data/local/philly-spf/`; no terms of use found, so never downloaded), and the user's own budget execution file. Twelve of these (the IMF Fiscal Rules Dataset and investor base, the IRR workbook, DPI2020, EM-DAT, FAOSTAT consumer prices, past WEO editions, ACLED, a newer UCDP release, AidData, the Global Data Lab table and the Philadelphia Fed workbook) can be added from Menu > Settings > Data files, which saves the file in its folder under `data/local/`, reads it at once with the same reader the panels use and writes each add or remove to the audit log with the file's SHA-256 (`src/data/dataFiles.ts`, `src/server/routes/dataFiles.ts`); only this computer, or an administrator when sign-in is on, may change them. The full table is in [INSTALL.md](./INSTALL.md#files-you-save-yourself) |
| The user's own paid data (off by default) | Their own CDS file, their own LSEG account, or live prices from their own Interactive Brokers account through the IBKR Client Portal Gateway they run (held in memory for 10 seconds, shown on screen only, never saved, downloaded, backed up, shared, served to scripts or sent to the AI model) |

Prediction-market odds (Polymarket, Kalshi) are shown as market prices, labelled as such, and are
never treated as official statistics.

### 3.2 Provenance and labels

Every figure the agents and screens use carries one of four tags: **Live data** (a feed answered),
**Official** (a published official series), **Your document** (a file the user supplied) or a
**model reading** (the output of a rule in the register, applied to tagged inputs). A figure without
one of these never reaches the council: its finding is dropped and the gap is stated
(`src/utils/askCouncil.ts`).

The daily download runs in the background at most once every 20 hours and refreshes each feed whose saved copy is older than that feed's own interval ([DATA_SOURCES.md](./DATA_SOURCES.md)); each country's snapshot is refreshed weekly, and pages read the saved copy. If a source fails during a pull, the last good figure from
that same source is kept, with "kept from the *date* pull" on its label, and the pull is retried
within the hour. A built-in value is never kept in its place.

Several feeds that would otherwise drop to Missing while a source does not answer (external debt
falling due, the BIS credit cycle, World Bank creditors, BIS daily policy rates and the long BIS real
exchange rate) serve their last good answer with its own dates from `data/live/last-good/`, asking
the source again after 15 minutes, 1 hour and then every 4 hours. A saved answer older than its limit
(14 days for daily rates, up to 400 days for yearly data) is not served. The connection check tries a
source up to three times after a timeout, a cut connection, 429 or 500-504, following the server's
Retry-After; refusals (401, 403, 404) and bot-check pages are not retried. Download steps that fail
in the daily run get a second try at the end of the run and, once 2 hours have passed, up to three
later tries at start-up before the next daily run. On a day the official calendar lists a CPI or
monthly activity release, the running app re-reads that country's source about once an hour, up to 12
times, until a newer month arrives (`RELEASE_WATCH=off` turns it off).

Every pull is archived by day (`data/archive/`), so the terminal can show what it held on any past
date (**As of a past day**), and a nightly source check records which sources answered, which need
setup and which failed, with failure streaks (`data/local/data-health/`).

### 3.3 Missing rather than estimated

The rule is applied without exception. Examples of what reads Missing today, and why:

- **Sovereign CDS** has no free source. It is hidden from screens and prompts
  (`src/utils/cdsHidden.ts`); the USD bond spread over Treasuries (J.P. Morgan EMBI Global as
  published by BCRP) stands in, and is labelled "a bond spread, not CDS".
- **Credit ratings, PMIs, government bond auction results outside the United States and consensus
  forecasts** have no free source that the terminal can use, so they read Missing. (US Treasury
  auction results come from the Treasury's Fiscal Data API.) Official forecasts from the IMF, the
  World Bank and the OECD are shown side by side as a free stand-in, labelled as official forecasts,
  never as a market consensus.
- **Local market rates for lower-income countries** come from the IMF's monthly Monetary and
  Financial Statistics (Treasury bill, government bond and money market rates). A latest month more
  than two years old reads Missing with that month; the history stays in Charts and tools. Stock
  indices and USD bond spreads for these countries have no free source and read Missing.
- **Policy rates outside the BIS dataset** (for example Egypt, Nigeria, Kenya) come from the IMF's
  monthly Monetary and Financial Statistics, labelled "IMF, monthly" with the month. The series is
  found by the IMF's code names and every figure carries its IMF series key. When the IMF has no
  figure, or the latest is more than four months old, the rate reads Missing. Signals and tests
  registered on BIS policy rates keep reading the BIS only, so their registered inputs do not change.
  The policy rate forecast uses the IMF monthly rate for these countries when its latest month is
  four months old or less, and the inflation nowcast and forecast use the IMF monthly consumer
  prices where no OECD or national series exists. The registered forecast evaluations score only
  the OECD and BIS series, so these paths are not part of any recorded verdict.
- **Inflation targets and central bank decision dates** are filed only where the bank's own page
  states them, with the page and the date it was read. A range stated over several years or a figure
  in a summary is not filed as a target.
- **The 59 countries added from the IMF and World Bank low-income debt list** on 25 November 2026
  (`src/data/lowIncomeCatalog.ts`: every country on `DSA_LIST` in `src/utils/lowIncomeDebt.ts` that was
  not yet built in) carry only a name, a region and an ISO 4217 currency code. No figure, focus line
  or baseline is written for them; each figure comes from a feed or reads Missing. The daily download
  saves one only once it is on a saved watchlist or added list, so saved history, the As-of day and
  alerts start from that day; otherwise figures are fetched live when the country is opened. Add a
  country covers every ISO 3166 country except uninhabited territories (`src/utils/countryNames.ts`),
  with names from the browser's own country names in the page's language.

Where an AI model writes the council's final report and leaves a field empty, the field reads
Missing; template text is never shown as a result (`src/utils/councilResult.ts`).

### 3.4 No AI-generated figures

No figure in the terminal comes from an AI model or from an AI web search. Models write prose from
figures the terminal already holds; they do not supply numbers. The full council can optionally run
a web search (when the user has a Gemini key and has not switched search off): it returns links
only, labelled "link not checked", and no figure from those pages enters the analysis.

### 3.5 Paid data behind the user's own account

Licensed data is read only from the user's own file or own account, set under Settings and off by
default. Keys are stored on the user's computer only, sent only to their own source, masked on
screen, and kept out of the audit log, backups and source checks. No licensed data is redistributed
with the software.

**The data subscription** (Settings > Your subscriptions) connects one paid data service at a time:
Macrobond (Web API licence), Trading Economics (any paid plan's API key) or EODHD (API token; its
personal plans are for the user's own non-commercial use). Haver and Moody's are planned. The app
ships no vendor codes or figures: the user maps each series they want (the vendor's code, the
country, what it is, its unit and frequency). Mapped series are fetched in the daily run or with
*Fetch now* and shown under History labelled "Your subscription: <vendor>". Their figures stay on
the user's computer: downloads, backups, Sharing mode, answers to scripts and the public copy say
"Withheld: your subscription data", and the council's AI model is never sent them. A mapping whose
code or label names a CDS is refused for every vendor while CDS is hidden. The connection check reads
the first mapped series and reports only how many values came back and their first and last dates.
None of the three connections has yet been tried against a live key. Each vendor's terms are in
[DATA_LICENCES.md](./DATA_LICENCES.md) and the request details in [DATA_SOURCES.md](./DATA_SOURCES.md).

### 3.6 Real-time data and release lags

A test that uses data nobody had at the time overstates what a rule could have done. The terminal
reduces this in three ways:

- **Release lags.** Every pre-registered test states how long after the period each input could be
  used (for example, monthly inflation lagged two months; an annual output gap usable only from April
  of the following year). These lags are part of the hashed specification.
- **Real-time vintages where they exist.** The OECD's Main Economic Indicators original-release
  editions since 1999 (GDP volume and consumer prices for all 38 members) are saved by
  `npm run oecd:vintages` in `data/local/oecd-vintages/`, fetching only new editions on later runs.
  IMF World Economic Outlook figures can be read edition by
  edition from the IMF's published past databases (`src/utils/weoVintages.ts`), each edition counted
  as published at the end of its month so a backtest never sees it early. US GDP, CPI and
  unemployment can be read as first published, or as known on any date, from ALFRED
  (`src/utils/alfredVintages.ts`).
- **The pull archive.** The track-record log scores the policy-rule signal only from what the
  terminal held on each saved pull day (`src/utils/trackRecord.ts`).

Where a test still uses today's revised data, its specification says so in its stated limits.

### 3.7 Licences and credit

A licence register (`src/data/dataLicences.ts`, generated into [DATA_LICENCES.md](./DATA_LICENCES.md))
classifies every source: open with attribution, allowed with conditions, permission needed for client
or commercial use, or terms not confirmed. Every figures download carries a licence column, and every
reference list in a brief ends each source with its licence class. A figure worked out from several
sources takes the strictest class among them.

### 3.8 Figures served to outside systems

Another program, such as a portfolio console, can read the terminal's figures over HTTP with a named
API token limited to the scopes the user ticks ([DATA_API.md](./DATA_API.md)). The same rules hold
there as on screen:

- **Same figures, same labels.** A country snapshot returns only saved figures, each with its source,
  date, model register badge and whether its licence allows passing it on; a figure with no source is
  Missing with the reason. In sharing mode, figures whose terms do not allow passing them on (for
  example the Chinn-Ito index, whose authors give no licence) are withheld, as in downloads.
- **Stable names.** Countries are named by both ISO 3166 codes; positions by ISIN, LEI, CIK or ticker
  plus the caller's own entity ID, returned unchanged, so the two systems can match records without
  guessing.
- **Hidden names.** Countries and securities on the user's hidden-names list are removed before
  anything is shown, replied or sent, and only a count is reported. The list is stored as keyed
  fingerprints, so the file does not reveal the names.
- **Scenario estimates are hypothetical.** A shock (emerging-market currencies against the US dollar,
  US rates, per-country currency, spread and yield moves) or a replay of a past episode (1997, 1998,
  2001, 2008, 2013, 2020, 2022) is applied to a portfolio sent in the request. The estimate is first
  order: duration times the yield or spread move, and notional times the currency move.
  Carry, convexity, roll-down and the path inside the window are left out, so it is neither a
  forecast nor a valuation (`src/utils/scenarioReplay.ts`). A replay's move is the change between the
  monthly averages of the last calm month and the stress month, from OECD 10-year yields and Federal
  Reserve H.10 exchange rates (FRED, from 1990) and J.P. Morgan EMBI Global spreads (BCRP, from 2016),
  so it is smaller than the worst day inside the window. A move with no source (for example spreads
  before 2016, or CDS) is Missing with the reason, and that position's total is left blank rather
  than filled with a proxy.
- **Events, not judgements.** Events report what changed (a badge, a revision, a stale feed, a
  threshold crossed); indicator watches are set by the caller, and none is built in.
- **Council chat questions over the API.** With the `ask:council` scope, a program can ask Council
  chat a new question (`POST /api/v1/council/ask`). It runs the same code as the chat in the app: the
  same agent choice, desk agents (including the Scenario Agent for a what-if question), synthesis and
  checks (4.3). Only real figures whose licence allows passing them on are used; the rest are left out
  with their findings and counted. Hidden names never appear, only a count. A cost limit can refuse a
  model call before it is made. The Quant desk (3.9) never runs for a program.

### 3.9 Figures from an outside research-tools server

The user may connect Council chat to a research-tools server they run themselves (MCP, JSON-RPC 2.0
over HTTP; contract in `docs/contracts/research-tools.json`, guide in
[RESEARCH_TOOLS.md](./RESEARCH_TOOLS.md)). It is off until an address and a token are set.

- **Chat only.** The Quant desk calls the server for a chat question that asks for a backtest, a
  forecast, volatility, a nowcast, an option price, a drawdown or a Sharpe ratio, or when the AI model
  picks it. Scheduled council runs, the daily download, briefs, the pre-registered tests, the data API
  and every score, badge and signal never call it.
- **Labelled as the server's.** Each figure is taken from the reply with its link, its data-through
  date and the server's label ("Hypothetical, past performance; not a recommendation"); a result
  without that cite block is not used. The server's models and data are not checked by the app. The
  register lists the desk as Description, not a tested signal.
- **Bounded and logged.** Only tools the server lists for the token are called, at most four per
  question by default, within a time limit (20 s by default). Every call goes in the audit log with
  the tool, a correlation ID and the outcome; the token never does. A refusal or time-out reads
  "Research tools unavailable" and the other desks still answer.

## 4. The council of agents

### 4.1 Council chat

A user asks a question about their watchlist. Desk agents that cover the question answer it: Central
Bank, Fiscal & Debt, Politics & Events, Relative Value, FX, Global Spillover, Calendar, Timing,
Nowcast & Forecast, Behavioural Finance, a Chart Agent for charts and statistical tests, a Document
agent for policy files the user uploads, the Scenario Agent for what-if questions (5.4) and, only when
the user has set up outside research tools, the Quant desk (3.9). The AI model chooses
which agents to ask when one is set up; otherwise stated keyword rules do. Either way the reason each
agent was asked is shown.

The **agents themselves are deterministic code**, not language models. Each reads the tagged figures
and the register's rules and returns findings, each with its source and tag. A summary agent, which
is a language model (a local model through Ollama, Google Gemini, or any OpenAI-compatible server the
user chooses), then writes a short brief from the agents' findings alone. Every AI-written answer is
labelled as such in the terminal, with the model that wrote it.

When no AI model answers, the chat opens with a **short answer by the app's stated rules**, labelled
"not AI" (`src/utils/noModelDigest.ts`): a question about a central bank being behind the curve gets
No, Possibly or Not clearly per country from the Central Bank agent's policy call and the gap to a
simple Taylor rule; other questions get each country's fixed calls and debt path in one line. The
Missing list under the answer drops repeats, puts figures that are only older than usual under their
own heading and folds what no source the app reads publishes for the country into one line.

With Spanish, French or Portuguese picked, the summary agent, the Supreme Council, what-if answers and
policy reviews write their text in that language; field names, stances, ratings, numbers, units and
source names stay as given, so the checks in 4.3 read every answer the same way. English sends
nothing extra, so the English prompts and the recorded council replay are unchanged.

For a what-if question the summary agent follows a separate instruction and writes ten sections in
a fixed order: where things stand now, the change, first effects, how it spreads, who gains and who
loses, how it would be carried out, what history shows, what research finds, trends now, and what
would change the answer (`src/utils/whatIfAnswer.ts`). Who gains and who loses reads only the
inequality, poverty, tax mix, jobs and pay figures the agents brought; how it would be carried out
reads only tax collected against countries at the same income level, the tax mix, budget execution
and informal employment (the same figures as the Can it be carried out panel).
Each section is written only from the findings that belong to it and is marked with its kind of
evidence (data, app calculation, past, published study, interpretation). A section with no findings
reads Missing with the reason; the model is not asked to fill it. Every sentence goes through the
same checks (4.3).

### 4.2 The referee model

Steps that judge or sum up (the council summary, the agent debate, the full council's final report
and the ranking of policy options) run on the larger "referee" model the user sets. A referee of
8 billion parameters or fewer is flagged in Settings and under every answer it writes, so a small
model never referees unnoticed (`src/utils/refereeModel.ts`).

### 4.3 The automatic traceability check

Two checks run on every summary before it is shown:

- **Number check.** Each sentence of the summary is scanned for numbers. A number traces back when
  one of the agents' figures, rounded to the digits written, gives it. Labels that contain digits but
  are not figures (tenors such as 10Y, quarters, years, agent names) are excluded first. Any sentence
  with a number that does not trace back is removed, and the removed sentences are listed under the
  answer.
- **Stance check.** Some agents state their call in fixed words: policy tight, neutral or loose
  against a rule; the real exchange rate strong, near average or weak against its own history. A
  summary sentence that describes the same thing for the same country in an opposing word is removed
  and shown beside the agent's call (`src/utils/stanceCheck.ts`).

The number check catches invented figures; the stance check catches wrong words about real ones. Neither
checks wording or emphasis, which remain the model's. The same number check is applied to the full
council's free text (`src/utils/runFigureCheck.ts`).

### 4.4 The full council

For a deeper view of one country, the full council runs nine agents in three desks (Geopolitical
Risk, Sovereign Credit, Macroeconomic). Each desk debates in proposer and challenger rounds, a
cross-desk cascade carries findings between desks, and the run **stops for the user's approval** of
the risk assumptions before the final report is written. If no desk model answers, the run stops
with an error rather than showing template output. Every number in the debates and the report goes
through the number check.

The final step also states one forecast that can be scored: `currencyWeakerChancePct`, the chance
(0 to 100%) that the country's currency is weaker against the US dollar 91 days later. Section 10.1
describes how it is recorded and scored. Agent stances are kept with each call but not scored.

### 4.5 Audit log

Every council answer (the question, the AI model, each figure with source and period, and what was
missing), and every save, delete, download, settings change, backtest and sign-off, is written to a
local audit log. Each line is chained to the one before by SHA-256, and the chain is checked when the
log is opened (`src/utils/auditLog.ts`). This detects a changed or removed line; it cannot stop
someone who rewrites the whole chain, which the risk and compliance note states
([RISK_AND_COMPLIANCE.md](./RISK_AND_COMPLIANCE.md)). Two optional settings close that gap. With a
seal key held outside the data folder, every entry also carries an HMAC-SHA256 of its hash, which a
rewritten chain cannot reproduce without the key; and each entry can be copied, in order, to an
S3-compatible bucket with object lock, where it cannot be changed or deleted before its retention
date ([SECURITY.md](./SECURITY.md), "Audit seal and locked copies"). A call from another program may
carry a correlation ID, which is written into the entries it causes, so a decision in that program can
be traced to the figures it read.

### 4.6 Regression testing of the council

A fixed set of council questions with frozen inputs, and the reading a good answer must give, is run
on the referee model at temperature 0 with a fixed seed. The model's replies are recorded, and the
automated test suite replays them through the real server. The build fails if a prompt changed
without a new recording, if the checked answers differ from the baseline, if a case that passed now
fails, or if any answer contains a number that no input gave. Cases that failed when recorded are
listed as known failures, not edited to pass
([council-regression/README.md](./validation/council-regression/README.md)).

### 4.7 Explanations and help levels

Plain-language help is shown at one of three levels, set with the help button at the top of the page
and kept in the user's browser. **Key help**, the default, puts a guide on every chart (how to read
it, and what it means in real life), a short introduction on each panel, a "What it means" line under
each brief observation, and *What is this?* on the main figures. **Full help** adds *What is this?* on
every figure and term. **Help off** shows figures, sources and observations only. **Expert** shows figures, sources and
forecast ranges, without plain-language explanations.

These guides, introductions, "What it means" lines and glossary entries are fixed text, written in
advance and stored in the code (for example `src/data/chartGuides.ts` and the [Glossary](./GLOSSARY.md)).
They describe standard economics in general terms, contain no figures of their own and are not written
by an AI model at the time of reading. The one exception is **Explain** on a figure, which asks the
council what the figure means for that country: that answer is written by the AI model, labelled as
such, and goes through the same number check as any council answer (section 4.3).

### 4.8 The AI lock

An office with rules on AI tools can limit every AI step for everyone using a copy
(`src/utils/aiAllowed.ts`, `src/server/aiLock.ts`). The choice is made in Menu > Settings > AI model by
the computer running the app, or an administrator when sign-in is on, is saved in
`data/local/ai-lock.json` and written to the audit log; `AI_ALLOWED` in `.env`, when set, wins and
cannot be changed from the screens.

- **any** (default): every provider chosen in Settings.
- **local**: only Ollama or an OpenAI-compatible server at localhost, a loopback or private (RFC 1918)
  address, `*.local` or a Docker host name. Google Gemini and the council's web search are refused,
  and a refused call is named in the answer's "no AI" note.
- **none**: no model is asked at any step; every answer falls back to the stated rules, exactly as when
  no model is set up (4.1).

The policy brief and the options brief carry a line saying whether AI drafted the options and, if so,
whether it ran on the computer or online. The lock changes which model may write text; it changes no
figure, test or check.

## 5. The model and signal register

Every rule that turns figures into a reading is listed in the register (`src/data/modelRegister.ts`,
shown under Menu > Models & validation and as a badge beside each panel). Each entry states what it
says, its rule, what it reads, where it shows, its intended use (decision input or research), how it
is tested, its limits and its code.

Each entry carries one status:

| Status | Meaning |
| --- | --- |
| Backtest / forecast evaluation / signal test **passed** | Met a pass mark fixed and hashed before the run |
| **Failed** | Did not meet it. Shown as failed; never tuned afterwards |
| **Too few cases** | The registered minimum sample was not reached; no verdict |
| **Not validated** | Makes a forward claim, or has a forward test registered, that has not yet been run or passed (for example, the country risk scorecard, whose test that weak governance comes before a sovereign default was fixed and hashed on 13 November 2026, before any run) |
| **Description, not a tested signal** | Shows published figures or past co-movement and makes no forward call (for example, gross financing need, geopolitical risk VaR, sanctions list counts) |
| **Model-assisted, not validated** | AI-written output with automatic checks (the council summary); not testable as a rule |
| **Stated method, no call to test** | A calculation or teaching tool with a published method and no forward claim |

### 5.1 Geopolitical risk VaR

The project began from the question of how much a country's markets can lose in periods of high
geopolitical tension. The *Geopolitical risk VaR* panel (Country Research > Charts and tools > Global
shock scenarios; `src/utils/grVar.ts`) answers it for the currency, from public data only.

- **Stress months.** Months in which the Caldara and Iacoviello (2022) Geopolitical Risk index (world,
  and the country index where the file has one) is at or above its 90th percentile, computed over the
  months that also have the currency. At least 100 overlapping months and 20 stress months are
  required; otherwise the panel reads Missing.
- **VaR and expected shortfall.** The 95th percentile of the monthly currency change against the US
  dollar (100 × log change of units per dollar, month-end ECB rates; positive means weaker), and the
  mean change at or beyond it, each computed in stress months and in all months.
- **Global channels.** The mean US policy rate and dollar moves of the stress months are put through
  the country's fitted scenario model (Global shock scenarios), with a 90% band from Newey-West
  coefficient standard errors.
- **Status.** Description, not a tested signal: it measures past co-movement with a news-based index
  and makes no forward call.
- **Limits.** The index is persistent, so stress months are fewer independent episodes than their
  count, and a 95% tail read from 20 to 40 months is imprecise. Currency only; no bond or equity
  prices. The index counts newspaper coverage, a proxy for risk rather than risk itself.

A plain-language account, with a worked reading, is in [How EconQuest works](./HOW_IT_WORKS.md#10-geopolitical-risk-var-explained).

### 5.2 The policy council

A policy review can weigh one measure (a tax change, a subsidy reform, a spending programme) or what
an event means for one market of the country (the currency, local-currency or US-dollar government
bonds). The parts are arithmetic on what the user enters, and the AI step sees only those entries and
the review's diagnosis (`src/utils/policyCouncil.ts`, `src/data/discountRates.ts`).

- **Costs and benefits.** The user enters each year's costs and benefits with a source. Present values
  are discounted sums at the official rates the user ticks (HM Treasury Green Book, US OMB Circular
  A-4 at 3% and 7%, the European Commission's 3%, the Asian Development Bank's 9% and 6%, each with the
  document, passage and the day it was checked) or at the user's own rate. The app reports the net,
  benefits per unit of cost, the pay-back year, how far figures would have to move to flip the sign
  (switching values) and the flat rate where the net is zero, found by bisection.
- **Who gains and who loses.** One row per group, with a size only when it has a unit and a source;
  otherwise Missing. Optional by-fifth shares are set against each fifth's share of income from World
  Bank household surveys and read as regressive, progressive or about proportional.
- **What follows.** Each link of a second-order chain rests on a figure from the review's Diagnose
  step (with source and period), a source the user names, or is marked as an assumption; the panel
  counts each kind.
- **Scenarios.** Two to five cases scale the cost-benefit table by the user's percentages, with
  optional odds; the panel gives each case's net present value and, with odds, the odds-weighted net
  and the chance of a negative net. For a market, the app copies in its own readings as they stood on
  the review's As of day, and cases are a change in value for a holder.
- **The council step.** In the Options step the council ranks alternatives against the measure (or,
  for a market, against keeping the current stance), using only numbers from the diagnosis and the
  entries. The same traceability checks as Council chat apply (4.3), and the council regression set
  (4.6) carries one policy and one market case. Outcome checks at 12 and 24 months set a currency
  market council's cases against the change in value for a holder in US dollars.
- **Options brief.** For offices that must stay neutral, a one-page export sets up to four options
  side by side with the same rows for each, sorted alphabetically, with no rank, score or
  recommendation (`src/utils/optionsBrief.ts`). It is built from the saved steps by fixed text, with no
  AI step, in English, Spanish, French and Portuguese.
- **Citations.** The policy brief and the options brief end with a Sources list: each cited figure's
  publisher, period, series code where the app reads one exact code, a link to the publisher's page,
  the day the app read it and its licence class (`src/utils/figureCitations.ts`). The memo's
  references give the same citation after "Cite as:" (memo template v3).
- **Offline page.** The options brief (or the policy brief) and the country's figures, each with its
  citation, can be saved as one HTML file with no scripts (`src/utils/offlineReport.ts`).
- **Status.** Description, not a tested signal: arithmetic on stated figures, not a forecast or a
  recommendation. Sums of % of GDP across years treat each year's GDP as the same size.

### 5.3 Weather, disasters and parametric insurance

These tools describe past weather and losses and replay simple insurance designs over the record.
None makes a forward call; all are listed as Description, not a tested signal. The full rules are in
the [Methods note](./METHODS.md).

- **Weather.** Monthly temperature and rainfall at the capital's grid cell from NASA POWER (MERRA-2
  reanalysis, since 1981) and averaged over the country from CRU TS through the World Bank climate
  portal (since 1901). Each month is compared with the same calendar month's 1991-2020 average in the
  same series; a month needs 25 of the 30 base years, otherwise the comparison reads Missing.
- **Trigger designer and burn analysis.** A season index (rainfall summed; temperature and prices
  averaged) pays in a straight line from the trigger to the exit. Burn cost is the mean yearly payout
  as % of the cover over every complete past season, with its standard deviation, and the same since
  1991.
- **Fair price.** Burn cost × (1 + loading %), or burn cost + k × the standard deviation of the yearly
  payout, as the user picks; capped at 100% of the cover; a 90% range from the length of the record.
  A teaching price from the record alone, not a market quote.
- **Return periods and extreme values.** From the record, the r-th most extreme of n seasons counts as
  about 1 year in (n + 1)/r. A generalised extreme value (GEV) curve is fitted by L-moments (Hosking
  1990), on the low tail for low-index covers, with a 90% range from 400 bootstrap resamples at a fixed
  seed; levels beyond the record are marked as extrapolation. At least 20 seasons are needed.
- **Basis risk.** With no loss records in the app, the other weather series (capital against country)
  stands in for the loss: the worst 1 in 5 of its seasons count as bad years, and the panel counts
  bad years paid and missed, payouts in other years and the Spearman rank correlation. It is a lower
  bound on basis risk.
- **Disaster loss model.** From the EM-DAT file the user saves: events per year as a Poisson count, or
  negative binomial when the yearly variance is more than 1.5 times the mean; damage per event as a
  lognormal, checked against the record's 1-in-10 event; 20,000 simulated years give the average
  annual loss and the loss passed 1 year in 10, 50 and 100. At least 5 events with a damage figure are
  needed. Damage is understated because many events report none.
- **Tropical cyclones.** IBTrACS tracks since 1980 whose centre passes within 50, 100 or 200 km of the
  country with winds of 34 knots or more there; strength on the Saffir-Simpson scale from the highest
  wind within that distance. The distance of the centre is not the reach of the winds, and wind is
  not damage.

### 5.4 What-if questions: the Scenario Agent

Council chat reads the changes a question states (a central bank or Fed rate, government borrowing
costs, the dollar, the currency, oil, food or commodity prices, financial stress, supply chain
pressure, growth, inflation), each with the size in the user's words; a change with no size is asked
for and never filled in (`src/utils/scenarioQuestion.ts`). The agents holding the figures each change
moves are always asked. The Scenario Agent (`src/utils/scenarioAgent.ts`, register `scenario_agent`)
then sets today's figures beside the figures after the change, for up to four countries:

- **Fed, dollar, financial stress, supply chains:** the currency and policy rate from 15 years of
  monthly co-movement in the scenario engine, with a 90% band, flagged when the shock is larger than
  any month on record.
- **A rate change:** inflation 6, 12 and 24 months on from local projections, and the real rate on
  impact. Local projections show co-movement, not the effect of the rate alone.
- **Borrowing costs, growth, inflation:** government debt at the end of the IMF's five-year inputs
  against the baseline, from the debt identity.
- **A currency fall:** the rise in debt from government bonds owed abroad, a lower bound.
- **Oil, food or commodity prices:** the first-round change in the trade balance from the country's
  net trade in that group.
- **History:** moves of the currency, 10-year yield and USD bond spread over a fixed list of past
  episodes of the same kind (`episodeMove`, shared with the crisis replays); for growth, inflation or
  the currency, the cases since 1980 with a move as large in one year and the medians of what
  followed over three years, with the eight closest starting points; and where the new level would
  sit in the country's own record.
- **Published research:** a fixed list of peer-reviewed studies by kind of shock
  (`src/data/shockResearch.ts`: Iacoviello and Navarro 2019; Ha, Stocker and Yilmazkuday 2020; Kilian
  2009; Reinhart and Rogoff 2009; Cerra and Saxena 2008), each number checked against the paper with
  its page and the paper's own words, and the finding shown for the country's IMF group (advanced or
  emerging). It is labelled as a published average, not an estimate for the country.

A part with no inputs reads Missing with the reason. A debt path can be kept for the trade-off chart
under Debt sustainability, in the browser tab only. Status: Description, not a tested signal.

### 5.5 Tools for five kinds of users

On 17 November 2026 the app was checked against what a policy researcher, a public administrator, a
politician, an economist and a market trader need, and eleven tools were added (group R in the
[roadmap](./ROADMAP.md)). All are listed in the register; the rules are in the
[Methods note](./METHODS.md).

| Tool | What it does | Status |
| --- | --- | --- |
| Budget credibility | Spending as % of the budget first approved (World Bank GF.XPD.BUDG.ZS from PEFA assessments, UN goal 16.6.1), the PEFA PI-1 band of each year and a grade on the PEFA rule over the latest three years, labelled as the app's, not the official score | Description |
| Can it be carried out | Central government tax revenue % of GDP (WDI GC.TAX.TOTL.GD.ZS) beside the World Bank's own published aggregate for the country's income group (not a peer median the app computes), tax mix by type, budget execution (GF.XPD.BUDG.ZS) and informal employment (ILOSTAT SDG 8.3.1); revenue by level of government and tax administration Missing with the reason | Description (no tax effort or tax gap estimated) |
| Budget execution | The user's approved budget and monthly spending by line, against the share of the fiscal year gone; behind or ahead by more than 10 points; a same-pace year-end figure only when no month is missing. The file stays in `data/local/budget-execution/`; the audit log keeps its SHA-256, never its contents | Description |
| World Bank projects | Active projects, amounts committed, share of planned time gone, and for IDA credits and grants the share paid out; a project a quarter or more through its time and more than 25 points behind is marked as paying out slowly (budget support never marked) | Description |
| Regional figures | DOSE output per person by first-level region (constant 2015 US$), the gap to the national figure, the richest-to-poorest ratio and the spread against ten years before; Eurostat NUTS 2 GDP per person in PPS and unemployment; the Global Data Lab subnational HDI from the user's file | Description |
| For people | A plain summary of a policy review for constituents (cost per person, who gains and who pays, regions furthest behind, precedents) from fixed sentences, no AI | Description |
| Working-paper bundle and replication check | Pinned Chart Agent figures with their As of day and a SHA-256 fingerprint; a zip with the draft, data, Python, R and Stata scripts, `CITATION.cff` and a manifest; a later check reads the series again and reports Same, Revised or Source no longer answers (`npm run notebook:check`) | Stated method |
| Replication file | A zip per council answer, what-if answer or policy review: figures as stored, stated rules, AI text marked with its model, SHA-256 manifest; `npm run replay` recomputes step hashes, readings, brief lines and answer hashes (Same or Different), checks every number in AI text traces to a figure, and reads review figures again (Same, Revised, No longer answers) | Stated method |
| Ranges from past misses | 70% and 90% ranges from the 15th-85th and 5th-95th percentiles of past misses: IMF WEO editions (same season, same horizon) against the newest edition's outturn, and the app's forecasts against their out-of-sample misses for the country; fewer than 8 cases reads Missing | Description |
| Full yield curves | US Treasury par curve and ECB euro area spot curve each day; a Nelson-Siegel-Svensson fit (decay times on a grid, weights by least squares); level, slope, curvature and their moves; three-month carry and roll-down before costs | Description |
| Data surprises | Each release against an expectation published before it (BCB Focus for Brazil's IPCA, ECB SPF for euro area HICP, the Kalshi CPI market for US CPI, the app's own GDP nowcast on the forward record), scaled by the spread of earlier surprises once there are 8. For US CPI, each scored month also sets the Kalshi market-implied mean against the previous month's BLS figure carried on, with the root mean square error of each and the share of months the market was closer; under 12 months it is labelled too few to lean on (`src/utils/dataSurprises.ts`) | Description |
| Inflation surprise index | The scaled inflation surprises with a 90-day half-life, a year at most and 3 needed. Its test (a reading above +0.5 followed by a policy rate rise within three months more often than usual) was registered and hashed before any run (`docs/validation/pending/surprise_index.json`) and runs once 60 month ends qualify | Not validated |

### 5.6 World Bank country models

The World Bank publishes the macro-fiscal models (MFMod) its country economists use for six
countries: Bolivia, Croatia (quarterly), Iraq, Nepal, Pakistan and Turkiye (github.com/worldbank/
MFMod-ModelFlow, folder `models/`, CC0 1.0). Each is a full model of one economy: national accounts,
prices, the government budget and debt, the balance of payments and, for Pakistan, Turkiye and Iraq,
a central bank rule. An optional service (`models/`, Docker profile `models`, turned on by
`MFMOD_URL`, off by default) runs them on the user's computer with ModelFlow (MIT-based licence),
the toolkit the World Bank's manual uses. The app shows the model in two places:

- **Baseline.** Research > Charts and tools > IMF forecasts by edition shows the figures stored in the
  public model file: real GDP growth, consumer price inflation (for Pakistan the private consumption
  deflator, because its file stops filling the consumer price index after 2017), the government
  balance and debt as % of GDP, the current account as % of GDP and the policy rate where the model
  has one. Croatia's quarters are summed or averaged to years. The public files are teaching copies
  with old data (Pakistan's model solves from 2016, Turkiye's exchange rate is 6.7 per dollar), so
  the panel says the levels are not a forecast, names the year the model works out from, and points
  to the official forecasts above it for recent years.
- **Shocks.** "Try a shock in the model" on the same panel, and the Scenario Agent (section 5.4) for
  an oil, food or policy rate question in one of the six countries, run the model twice, with and
  without one change, and show only the difference, year by year from the year the shock starts.
  The shocks are: the world oil price (WLDFCRUDE_PETRO) or the four world food prices (maize, rice,
  wheat, soybeans) by a percentage; government purchases (GGEXPGNFSCN) by a share of nominal GDP;
  and the policy rate by percentage points in the three models with a rate rule (held with the
  model's own `_D`/`_X` switch). Prices and purchases are held for six years and the rate for two,
  then the model's own equations take over again. Results are the model's levels in % (real GDP,
  currency per dollar) or points (growth, inflation, budget balance, debt, current account, rate).
  Bolivia, Nepal and Croatia have no policy rate rule, so a rate shock there reads Missing.

Every result is labelled as the app's run of the World Bank's public model, not a World Bank
forecast. A pre-registered reproduction check (`docs/validation/models/mfmod_reproduction.json`,
hash in `docs/validation/models/manifest.json`, `npm run mfmod:validate`) states before any run on
the developer's computer what "the service runs the models as the World Bank does" means: (A) each
of the six files, solved again with no change, gives back its stored values within a relative
difference of 0.00001, and (B) the oil example in the World Bank's manual (oil +$25 a barrel in
2025 to 2027 in Pakistan) gives the manual's 64 published figures within 0.006 points. A dry run in
the build environment on 26 November 2026 passed both (largest differences 0.00000034 and 0.0050
points). The run that counts, on the developer's computer on 26 November 2026 (ModelFlow 2.97),
passed both: largest relative difference 0.000000342 (Croatia's government debt) and largest
difference 0.0050 points of the 0.006 allowed (Pakistan's real GDP, 2033). The verdict is kept in
`docs/validation/models/results.json`, apart from the track record of signals and forecasts. Status:
Description, not a tested signal (register `wb_mfmod`; rules in the [Methods note](./METHODS.md)).

### 5.7 What happened after: a country against its twin

Policy review > Precedents asks a narrower question than the precedent finder: for one change a
country made in one year, how differently did one of its figures go afterwards compared with
countries that did not make it? The answer is a synthetic control (Abadie, Diamond and Hainmueller
2010): a "twin" made of other countries, weighted so that its yearly path of the figure in the ten
years before the change is as close as possible to the country's.

- **Changes.** Found by a rule on the figures and labelled as such: the primary balance moving
  1.5% of GDP or more in one year (IMF Fiscal Monitor), and devaluations of 25% or more against the
  US dollar in a year that are also 10 points more than the year before (World Bank; Frankel and
  Rose 1996). From files the user saves: exchange rate regime changes in the coarse IRR class
  (December to December), the first year of each national fiscal rule still in force (IMF Fiscal
  Rules), and moves of 1 point or more in the Chinn-Ito index. The user's own changes, each with a
  source link. A rule on the data is not a measure of what a government intended. Policy rate moves
  are not used: the saved policy rate history covers about two years.
- **Twin.** Weights are zero or more and add up to 1. They minimise the squared distance over the
  pre-change years plus a fixed penalty of 0.1 times each donor's own distance (Abadie and L'Hour
  2021), so that there is one answer when there are more donors than years; an exact active-set
  solver finds them. Countries that made the same kind of change in the ten years before or five
  after are left out of the twin. The gap is the country minus its twin, from the change year to
  five years after, read only from years before the review's As of year.
- **Checks.** Placebo in space: the same steps for every donor as if it had made the change; the
  p-value is the share of all runs whose after-to-before ratio of root mean square gaps is at least
  the country's. Leave-one-out: the gap without the largest donor. In time: the change moved three
  years earlier, whose gaps before the real change should be small. A donor with more than 80% of
  the weight is flagged.
- **Missing.** With fewer than 8 of the 10 years before, no year after, fewer than 10 donors, a
  pre-change average outside every donor's, or a fit before the change looser than half the
  country's own standard deviation; each with its reason.
- **Pooled.** Every change of one kind before the As of year (the newest 300), each against its
  own twin without placebo runs; the middle gap and the 10th to 90th percentile across changes each
  year, shown when at least five changes reach that year. The band says how much countries differ,
  not whether the middle gap is more than chance.
- **Brief.** A result can be kept on the review for the one-page brief; the server works the twin
  out again when it is kept, and keeps at most five.

Status: Not validated. A false-alarm test was registered and hashed before any run
(`docs/validation/models/synthetic_control.json`, `npm run synth:validate`, also a step of
`npm run mac:validate`): on 100 country-years per outcome (inflation, growth, debt) where the rules
found no change, the placebo p-value must be at or below 0.10 in 5% to 15% of cases. Power with a
made-up jump of one standard deviation is reported but is not a pass condition. It needs the saved
yearly histories, so it runs on the developer's computer. Register `synthetic_control`; rules in the
[Methods note](./METHODS.md).

### 5.8 What this means for you: your own inflation rate and your loan

Menu > What this means for you turns two published figures into one household's terms, for the
country in view. It is arithmetic on official figures, not a model, and it is not in the register.

- **Price groups.** One source per country, never mixed. EU members: Eurostat HICP annual rates by
  main group (COICOP divisions). From January 2026 Eurostat publishes the 2018 classification
  (`prc_hicp_minr`, 13 groups); the older classification (`prc_hicp_manr`, 12 groups, to December
  2025) is used only when the newer one does not answer. The official basket weights
  (per mille, set each year; `prc_hicp_iw` for the 2018 classification, `prc_hicp_inw` for the older
  one) are read in the same classification as the rates and
  shown as % of the basket with their year; when that classification has no weights they read
  Missing and are not borrowed from the other one, because some groups changed content. Other
  countries: food, energy and everything else (core) from the sources the inflation drivers tool
  reads (BLS for the United States, the OECD for its other members), which publish no weights. The
  IMF CPI dataset's groups for other countries are matched by name in the dataset's own structure,
  as for the IMF headline CPI, and are read only when `IMF_CPI_GROUPS=on` is set after
  `npm run check:imf` shows the match is right on a computer that reaches the IMF.
- **Your rate.** Your rate = Σ (your share of spending in a group ÷ 100) × the group's annual rate,
  for the newest month every group you spend in has. Shares are scaled to add up to 100, and the app
  says when it scaled them. Each group's term in the sum is its push. A group you spend in with no
  figures makes the whole rate Missing with the reason; nothing is filled in. The split starts from
  the official weights (scaled to 100) where there are any, otherwise empty.
- **Against headline.** The published all-items rate is shown beside yours. The same sum with the
  official weights is shown too: it differs a little from the published headline because the
  published index is chain-linked and weights change each year, so that gap comes from the method,
  not from your spending.
- **Loan payment.** A loan repaid in equal monthly amounts: payment = balance × r ÷ (1 − (1 + r)^−n),
  with r the yearly rate ÷ 12 and n the months left (balance ÷ n at a zero rate); interest-only
  loans pay balance × r. A variable loan's payment changes at once with the rate change you enter. A
  fixed loan's payment does not change until the fixed period ends; then it is worked out on the
  balance still owed and the months left (at an unchanged rate it is the same payment).
- **The central bank's last move.** For a variable loan, the payment if the lender passed on the
  central bank's last move in full, with its date and source: the BIS policy rate series first, else
  the IMF monthly policy rate; when neither has a move, Missing with the reason. Lenders do not always
  pass on the full move, and the screen says so.
- **Privacy.** The groups, weights and the central bank's move come from the server
  (`GET /api/your-prices/:iso3`); your split and your loan are worked out in the browser and kept
  only in its local storage. They are never sent to the server and are not in data/, the audit log,
  Backup or For people. *Clear what I entered* removes them.

## 6. The signal standard

Every signal that makes a forward claim is held to the same standard. It applies to new signals and
was applied retroactively to existing predictive tools.

1. **Published ideas only.** Each signal comes from published or academic work (for example the
   Taylor rule, currency carry, value and momentum). No rule is found by searching the data.
2. **Pre-registration with a hash.** Before any run, the specification is written down: hypothesis,
   rule, universe, sample dates, release lags, rebalancing, cost, benchmark, pass mark and known
   limits. Its SHA-256 hash goes into a manifest (`docs/validation/*/manifest.json`). The runner
   refuses a specification whose hash no longer matches until it is registered again.
3. **Pseudo real time.** Inputs respect publication lags, stated in the specification (section 3.6).
4. **Net results against a naive benchmark.** Trading signals pass on returns net of a flat,
   conservative cost (no free bid-ask), against doing nothing. Forecasts must beat a naive benchmark
   (the last value carried forward, or the historical mean). Event signals must beat the base rate of
   the same outcome in the same sample.
5. **Block bootstrap and multiple-testing correction.** Cases close in time are resampled together,
   and each verdict is shown with a Holm-adjusted p-value across every test on record, beside the
   number of tests (section 8).
6. **Failed means failed.** A failed signal is shown failed and never tuned. A new version is allowed
   only to fix a stated data or design flaw; it is registered as a labelled re-test, says what changed
   and why, and counts as one more test in the correction.
7. **Forward record.** Once a test passes, every later call is written down before its outcome is
   known and scored when its window closes (section 10).

## 7. Testing methods

All tests are run by the open code (`npm run backtest`, `npm run forecast:evaluate`,
`npm run signals:evaluate`; all three by `npm run mac:validate`). Resampling uses fixed seeds, so the
same data give the same verdict on any computer.

### 7.1 Event backtests (hit rate against base rate)

The question is whether the signal was followed by what it points to more often than that outcome
happened after any period in the same sample. For example: does a "tight" reading against a Taylor
rule come before a rate cut within six months more often than a cut follows any month?

- **Method 1** counts each case as independent and applies a one-sided binomial test.
- **Method 2**, the stricter check, recognises that cases cluster in time (policy moves come in global
  cycles; positioning in several currencies moves in the same weeks). It resamples whole calendar
  years of cases together 4,000 times, reports a 90% range for the lift and a p-value, and requires
  the lift to be positive in at least half of the series with five or more cases. With 4,000 redraws,
  the smallest p-value it can report is 0.00025.

A test passes only with at least the registered number of cases (and years, for method 2), a lift of
at least the registered number of points over the base rate, and a p-value at or below the registered
level. Below the minimum sample, the verdict is "too few cases", not a pass or a fail
(`src/utils/backtest.ts`).

**Tougher rivals.** "After any period" is the weakest base rate: part of what a rule catches may be
something any forecaster already expects. A passed rule can therefore get a new pre-registered version
whose base rate is a named rival, with the same calls, sample and window, and only the base rate
changed. Three such versions were registered on 28 November 2026: `cycle_clock.v2` (rival: another
move the same way after *any* hike or cut, that is, persistence), `cftc_crowding.v3` (rival: weeks
far from the middle but not crowded, the 75th to 90th or 10th to 25th percentile) and
`timing_agent.v2` (rival: weeks that turned by the same amount without being crowded). Their pass
mark is a 5-point lift rather than 10, because the rival already holds most of what the earlier
version measured. Earlier versions keep their recorded verdicts; once a new version has run, its
verdict sets the grade, and the verdict sentence names the rival.

### 7.2 Signal tests (portfolio returns net of costs)

Currency factor signals (carry, value, momentum) are tested as monthly long-short portfolios against
the US dollar: the third of currencies with the highest score held long and the lowest third short,
equal weights, rebalanced monthly. Returns are net of a flat 0.25% cost per unit of weight traded.
The test asks whether the mean net return is above zero (the return of holding dollars), with whole
years resampled together, over at least 120 months and 10 years. The universe is fixed before the
run and excludes pegged and tightly managed currencies. Gross and net returns, the 90% range and the
Sharpe ratio are all reported. These are hypothetical results and are labelled so.

### 7.3 Forecast evaluation (rolling origin)

Nowcasts and forecasts are evaluated out of sample with a rolling origin: at each origin the model is
fitted only on what came before, forecasts each registered horizon, and is scored against the value
that later came out. The benchmark is fitted the same way. The score is the relative root mean square
error (model RMSE divided by benchmark RMSE, all series pooled), where below 1 means the model beat
the benchmark. As in method 2, whole calendar years are resampled to give a 90% range and a one-sided
p-value, and the model must also beat the benchmark in a registered share of series. The
Diebold-Mariano test with the Harvey-Leybourne-Newbold small-sample correction is reported per series
for reference, and the coverage of the 70% and 90% bands is reported beside the verdict
(`src/utils/forecastEval.ts`). A forecast that fails is not drawn by default in the terminal.

Two further sets of figures are reported beside the verdict and never change it. First, the relative
RMSE against every simple benchmark, not only the registered one: the last value carried on (random
walk), the historical mean, the random walk with drift, and, for monthly and quarterly targets, the
seasonal naive (the same period a year earlier), following Hyndman and Athanasopoulos, *Forecasting:
Principles and Practice*, section 5.2. Second, how good the whole band is, not only its middle
(Gneiting and Raftery 2007): the mean continuous ranked probability score (CRPS) of the model's normal
band, divided by the registered benchmark's mean absolute error (a single number's CRPS), so below 1
means the band beats the benchmark; the 90% interval score (band width plus 20 times any miss outside
it); and the mean pinball loss over the 5th, 25th, 50th, 75th and 95th percentiles. A new benchmark
can be made the registered one only in a new spec version.

**Real-time tests (data as first published).** The tests above use today's figures with each
series' release lag, so the model never sees a period early but does see it as later revised. Four
further tests (`docs/validation/forecasts/*_realtime.json`, `src/utils/realTimeEval.ts`) rebuild the
series as it was published on each origin day, fit the same rule on it, and score the forecast
against the target period's first published figure (Croushore and Stark 2001). Quarterly GDP and
monthly inflation use the US vintages in ALFRED (the user's FRED key) and the euro area vintages in
the ECB Real-Time Database; the origins are the days a new period was first published. Yearly GDP
growth and inflation use the past IMF WEO editions saved in `data/local/weo-vintages/`, for every
country they cover: at each edition the series is the years it marks as actual data, and the target
year's figure is taken from the first edition that marks it as actual. The IMF's own projection in
the origin edition is reported beside the verdict, not used for it.

**How the app compares with the IMF WEO.** Two further tests, registered on 29 November 2026 and not
yet run (`gdp_weo_vs_imf.json`, `cpi_weo_vs_imf.json`), make that IMF projection the benchmark. They
fit the same AR as `gdp_weo_realtime` v1 and `cpi_weo_realtime` v2 at each saved WEO edition and
score it, and the IMF's projection for the same country and target year in the same edition, against
the first edition that marks the target year as actual. The pass mark is the same as the source
tests' (relative RMSE at most 0.95, p at most 0.1, better in at least half the countries). The
comparison favours the IMF, whose staff see the year in progress and country information the AR does
not, so a failure is the expected result. The value of the test is the relative RMSE itself: how much
the WEO projection adds over a simple model on the same actual years, read beside the historical mean
and the last value. A case the edition gives no projection for is left out. Like the other WEO
real-time tests they run on a computer with the past editions saved (`npm run go -- --validate`).

First run (30 November 2026, 14 saved editions, October 2009 to April 2020): both failed. For growth
the AR's errors were 2.9 times the IMF's one year ahead and 1.8 times two years ahead; it beat the
IMF in 9 of 164 countries and 33 of 160. For inflation the verdict stands but its relative RMSE (94.1
and 0.069) is set by a few hyperinflation cases (one Venezuelan miss of about 6.8 million points);
the AR beat the IMF in 5 of 169 and 22 of 167 countries. A labelled re-test, `cpi_weo_vs_imf` v2
(registered 30 November 2026, before any run), leaves out a case when the last actual year at the
origin or the outturn is above 40% a year (Bruno and Easterly 1998), for both forecasts alike. It
also failed (30 November 2026): relative RMSE 11.7 one year ahead and 15.9 two years ahead, the AR
better than the IMF in 5 of 168 and 23 of 166 countries. The IMF's RMSE was 1.4 and 2.9 points; the
AR's was 15.8 and 46.2, because its 18-year window still holds earlier high-inflation years that pull
some forecasts far up. The AR beat the historical mean but not the last value carried on.

**The IMF projection plus a correction.** After those results, two tests registered on 30 November
2026 and not yet run (`gdp_imf_adjusted.json`, `cpi_imf_adjusted.json`, `src/utils/weoAdjusted.ts`)
stop competing with the IMF from scratch. Two months after each saved edition, the forecast for the
year in progress is the edition's own projection plus a correction, `a + b × w × gap`. The gap is the
year so far, from figures published after the edition (quarterly real GDP growth chained into a
year-to-date growth rate, or the average of the monthly year-on-year inflation rates out), minus the
IMF projection. w is the share of the year already out (quarters out / 4, months out / 12). a and b
are least squares of the IMF's past misses on `w × gap`, pooled over all countries and fitted at each
origin only on outturns published by that day. The benchmark is the same IMF projection, which is
still the IMF's latest number on the origin day. The pass mark is the usual one (relative RMSE at most
0.95, p at most 0.1, better in at least half the countries). Inflation leaves out cases above 40% a
year as in `cpi_weo_vs_imf` v2. Limits: only the roughly 45 countries in the OECD quarterly accounts
and consumer price feeds, mostly higher-income; the monthly figures are today's vintage; one horizon
(the year in progress).

**A combination built on the IMF projection.** Two more tests registered on 30 November 2026 and not
yet run (`gdp_imf_combined.json`, `cpi_imf_combined.json`, `src/utils/weoCombined.ts`) average four
forecasts at the same origins, one and two years ahead: the IMF projection, the corrected IMF
projection above (where the country is in the OECD feeds), the yearly AR, and the random walk with
drift. Each part is weighted by 1 / its mean squared error on earlier cases of the same horizon,
pooled over all countries and counting only outturns published by the origin day (Bates and Granger
1969; Sam's choice over equal weights, because the AR's errors were about three times the IMF's).
The equal-weight average is reported beside the verdict. Polymarket and Kalshi have no past prices for
yearly country GDP or inflation, so they cannot be part of the backtest.

**Nowcasting the year in progress.** `gdp_year_nowcast_vs_imf.json` (registered 30 November 2026,
not yet run; `src/utils/weoNowcast.ts`) gives the app the IMF's edge of seeing part of the year. Two
months after each edition, the dynamic factor model of `gdp_nowcast_dfm` is read from the monthly
indicators published by then, each quarter of the year not yet published is nowcast in turn, and the
published and nowcast quarters are chained into the year's growth. It is judged against the same
edition's projection for that year. Only the roughly 40 countries with quarterly GDP and a monthly
activity index or OECD leading indicator in the feeds; the single-quarter factor nowcast failed its
own test against the historical mean (23 November 2026).

**High-inflation history.** `cpi_weo_log_vs_imf.json` (registered 30 November 2026, not yet run) is
a new model, not a re-test: the inflation AR of `cpi_weo_vs_imf` v2 with each training year capped at
40% a year and fitted on inflation in logs, 100 ln(1 + inflation/100), the forecast turned back into a
rate. Scored against the IMF on the same cases as v2, with the plain AR's relative RMSE reported
beside the verdict so the effect of the cap and the logs can be read on its own. WEO real-time specs
may set `params.trainCap` and `params.logTransform`.

**Pooling across neighbouring countries.** `gdp_weo_pooled_vs_imf.json` and
`cpi_weo_pooled_vs_imf.json` (registered 30 November 2026, not yet run; `src/utils/weoPooled.ts`)
let a country with a short or noisy record borrow strength from its UN M49 sub-region (or its region
when the sub-region has fewer than 8 countries in an edition; `src/data/unRegions.ts`). The model is
an AR(1) around a mean whose mean and persistence are the country's own estimates shrunk towards the
group's, with weight n / (n + 10) on the country's own n years (partial pooling; Efron and Morris
1975). Every country with at least 5 actual years takes part. Inflation uses the cap and the logs of
`cpi_weo_log_vs_imf`. Geography is used instead of income groups because income groups change over
time and today's list would leak hindsight. Judged against the IMF, the country's own plain AR
reported beside.

**After the first run (30 November 2026).** Only `cpi_imf_adjusted` passed (relative RMSE 0.86,
better than the IMF in 38 of 47 countries, holds after Holm). The lesson of the run: only the models
that read figures of the year in progress came close to the IMF; the models using only past yearly
figures (logs, pooling) were 1.6 to 3 times worse. Three new tests were registered the same day, with
those results in view, so the editions added after April 2020 are their cleaner evidence:
`gdp_imf_adjusted_combined` and `cpi_imf_adjusted_combined` average only the IMF projection and the
corrected projection (inverse-MSE weights, countries with the correction only; `params.imfAdjustedOnly`
in `src/utils/weoCombined.ts`); `gdp_imf_nowcast_adjusted` is the IMF projection plus `a + b ×
(nowcast − IMF)`, a and b least squares of the IMF's past misses on past gaps, fitted at each origin
only on published outturns (`weoNowcastAdjustedCases` in `src/utils/weoNowcast.ts`). The failed tests
stay on record unchanged.

**The corrected projection in the app.** When a corrected-IMF test passes, the run stores its rule
(a and b fitted on every past case) and each country's year so far on the run day
(`weoCorrectionRule`, `src/utils/weoAdjusted.ts`). Country Research > Official forecasts then shows,
under the table, the IMF's latest projection for this year corrected by that rule, for the countries
the test covered, with the test's name and run date. It is not an official forecast and is never part
of the spread; it disappears when a later run fails or the year changes.

**After the run with 29 editions (30 November 2026).** With the OECD series read from the app's saved
copies, `gdp_imf_nowcast_adjusted` (relative RMSE 0.871), `gdp_imf_adjusted` (0.911) and
`gdp_imf_adjusted_combined` (0.935) passed; `cpi_imf_adjusted` slipped to 0.949 (p 0.32) once the
2021-23 inflation surge was in the sample, so its first verdict stays on record but the app no longer
shows the inflation correction. For GDP, the app shows the nowcast-adjusted projection while its test
passes (`weoNowcastRule`, `src/utils/weoNowcast.ts`: a and b fitted on every outturn out by the run
day, and each country's nowcast of the year from the figures out that day), in place of the corrected
one. Two tests were registered on 1 December 2026 with these results in view: `debt_fan_imf_errors`
(a debt band from the edition's projection widened by the 10th-90th percentile of the IMF's earlier
misses at the same horizon, measured as ln(outturn / projection) with the origin edition's own figures;
`imfErrorBandCases` in `src/utils/fanCoverage.ts`) and `cpi_weo_realtime` v3 (training years capped at
40%, cases above 40% left out).

**Currency volatility (GARCH).** `docs/validation/forecasts/fx_vol_garch.json` tests a GARCH(1,1)
(Bollerslev 1986, `src/utils/garch.ts`), fitted by Gaussian maximum likelihood on the last 1,000 daily
returns of each currency against the US dollar at each month-end, against the three-month realised
volatility the app shows. The outcome is the realised variance of the next 21 trading days, and the
loss is QLIKE (Patton 2011), which still ranks forecasts correctly when realised variance is a noisy
stand-in for the true variance. The fit uses the same variance start as the Python `arch` package and
matches its estimates in the tests. The app shows a GARCH forecast only if this test passes.

**Many predictors (ridge and lasso).** `gdp_nowcast_ridge.json` and `gdp_nowcast_lasso.json` test a
GDP nowcast that uses up to ten published predictors at once (GDP growth in the four quarters before,
the activity index and OECD leading indicator in the quarter and the one before, and the changes in
average inflation and the average policy rate in the quarter), with ridge (Hoerl and Kennard 1970) or
lasso (Tibshirani 1996) shrinkage on standardised predictors (`src/utils/penalized.ts`,
`src/utils/penalizedNowcast.ts`). The penalty is chosen in time order only: the first 80% of past
quarters are fitted, the last 20% scored, and the chosen penalty is refitted on all of them. Release
lags, countries, quarters, benchmark and pass mark are those of the bridge nowcast, so the three
compare like for like. The fits match scikit-learn's in the tests.

**Moving-average terms (ARMA, SARIMAX-style).** `src/utils/arima.ts` fits ARIMA models with
moving-average and seasonal terms and outside predictors (regression with ARIMA errors) by exact
Gaussian maximum likelihood through the Kalman filter (`src/utils/kalman.ts`, Durbin and Koopman
2012), with the stationary start and the stationarity and invertibility transform statsmodels uses
(Monahan 1984); estimates, log-likelihoods and forecasts match statsmodels' ARIMA in the tests.
`gdp_forecast_arma.json` and `cpi_forecast_arma.json` test ARMA(p, q) forecasts, p and q 0 to 2 by
BIC chosen once a year, on the data, samples, benchmarks and pass marks of the AR tests. They are
separate tests of a different model class, not versions of the failed AR tests, whose verdicts stand.

**Dynamic factor nowcast (Kalman filter).** `gdp_nowcast_dfm.json` tests a nowcast built on one
common factor of the monthly indicators a country publishes (activity index, leading indicator,
inflation and policy-rate changes), with the two-step method of Doz, Giannone and Reichlin (2011):
principal components on the months where every indicator is published give the loadings and the
factor's AR(1), and a Kalman filter and smoother then read the factor in every month, skipping the
figures not out yet (`src/utils/dynamicFactor.ts`). GDP growth is bridged on the quarter's average
factor and last quarter's growth. The free data give two to four monthly series per country, far
fewer than central bank factor models use; the test has the bridge nowcast's lags and pass mark.

**Tree ensemble and quantile bands.** `gdp_nowcast_forest.json` tests a random forest (Breiman 2001,
`src/utils/randomForest.ts`) on the ridge and lasso nowcasts' predictors, with settings fixed before
the run (300 trees, depth at most 6, leaves of at least 5 quarters, a third of the predictors per
split, fixed seed), because 30 to 70 past quarters per country are too few to tune a forest.
`gdp_forecast_quantile.json` tests lopsided bands: linear quantile regressions (Koenker and Bassett
1978; the algorithm of statsmodels QuantReg, matched in the tests) of growth one and four quarters
ahead on growth now and a quarter ago, for the 5th to 95th percentiles, sorted if they cross
(Chernozhukov, Fernandez-Val and Galichon 2010). It is scored by mean pinball loss against the same
percentiles of the AR forecast's normal band (`src/utils/lossEval.ts`, years resampled).

**What is shown when a forecast fails.** A forecast whose pre-registered evaluation failed is not
drawn as a forecast. The panel shows instead the registered benchmark it lost to (the last value
carried on, or the historical mean for GDP growth), computed on the same data, as a dotted line and
one sentence; a failed CPI nowcast names the last published figure. Council chat gives the same
benchmark beside a failed forecast. A test checks that every spec file's benchmark has a match
(`src/utils/forecasts.ts`). No verdict or model changes.

### 7.4 Conventions in the charts and tables

These settings apply wherever the terminal computes a statistic (`src/utils/stats.ts`), and the
replication packs use the same ones.

- **Unit-root test (ADF).** The lag is chosen by AIC, with every candidate lag fitted on one common
  sample; the test statistic is then refitted at the chosen lag on every usable row, as statsmodels
  `adfuller` does.
- **Stationarity test (KPSS).** Shown beside ADF. KPSS starts from the opposite assumption (the
  series is stationary around its mean), with the Newey-West long-run variance and the lag picked by
  Hobijn, Franses and Ooms (1998), as statsmodels `kpss(regression='c', nlags='auto')` does; critical
  values from Kwiatkowski et al. (1992). The two are read together: both say stationary, both say a
  unit root, or mixed.
- **Year-on-year change of a daily series.** Each point is compared with the last observation on or
  before the same date a year earlier, at most 7 days older; 29 February compares with 28 February.
  With no observation in that window the change is left out.
- **Hodrick-Prescott smoothing.** The trend on a chart uses a smoothing parameter that follows the
  Ravn-Uhlig rule: 6.25 for annual, 1,600 for quarterly, 129,600 for monthly, 6.25 × 52⁴ for weekly
  and 6.25 × 252⁴ for daily data. The output gap panels set their own (100 and 6.25 on yearly GDP,
  [METHODS.md](./METHODS.md)).
- **US dollar amounts.** World Bank dollar series (reserves, external debt, debt service, exports,
  balance of payments flows, trade totals) are kept in billions to six decimals, the nearest $1,000,
  so small economies do not round to zero. Ratios built from them use the unrounded inputs and round
  only the result.
- **Watch triggers.** A policy review trigger is read only when its number is unambiguous: "2,5" and
  "0,750" read as 2.5 and 0.75, but a thousands separator such as "above 1,500" reads as "cannot read"
  rather than being guessed.

## 8. Multiple testing

The more rules are tried, the more likely one passes by chance. Each verdict is therefore shown with
a Holm (1979) adjusted p-value, computed across **every version of every test that has been run**:
backtests, forecast evaluations and signal tests, failed ones and earlier versions included (a rule
tried twice is two tests). Holm's step-down procedure controls the family-wise error rate without
assumptions about how the tests depend on each other. A verdict "holds after correction" when its
adjusted p-value is at or below that test's own registered pass mark. The correction never changes a
recorded verdict; it determines the evidence grade (`src/utils/multipleTesting.ts`). The public
track record (docs/TRACK_RECORD.md) also counts the tests people enter to Signal Quests
(docs/QUESTS.md), so every outside test tried raises the bar for the app's own passes too.

## 9. Evidence grades

A recorded verdict is never changed. A test that passed also carries an **evidence grade**, shown as
a badge beside the panel and under Menu > Models & validation (`src/utils/evidenceGrade.ts`):

| Grade | Colour | Rule |
| --- | --- | --- |
| **Validated** | Green | Passed its pre-registered test and still holds after the Holm correction across every test on record; or, failing that, at least 24 months of forward record with at least 12 scored calls beat the test's own base rate (one-sided binomial p ≤ 0.05) |
| **Provisional pass** | Amber | Passed on its own but not after the correction |
| **Under review** | Amber | 12 or more forward calls scored, and the forward hit rate is below the base rate |
| **Withdrawn** | Red | The forward hit rate is significantly below the base rate (one-sided p ≤ 0.05). Stays withdrawn until a new pre-registered version passes |
| **Review due** | Amber | The test last ran more than 12 months ago |

"Validated" here is a research label with a defined meaning: a pre-registered test survived a
multiple-testing correction, or a forward record confirmed it. It is not independent model
validation in the regulatory sense, and it is not investment advice.

**What "pre-registered" means here.** Each test's rule, data, pass mark and costs were written down
and hashed before it was run, so the rule cannot have changed after the result was seen. The tests
on record so far were written down on the day they ran or the day before, on data that was already
public. For those the hash does not show that the rule was fixed before anyone looked at the data,
so read them as specified and hashed before the run. Only a test written down before its data exist
(the forward record, below) rules out both. docs/TRACK_RECORD.md gives the registration and run
dates of every test.

### 9.1 Industry grounding

The grades follow practices used by model-validation and quantitative research teams:

| Practice | Source | Where it appears here |
| --- | --- | --- |
| Pre-registration; no re-tuning after a fail | Standard research practice against data mining | Signal standard rules 2 and 6 |
| A single-test p of 0.05 is too lax once many rules have been tried | Harvey, Liu and Zhu (2016) | Holm correction; Provisional versus Validated |
| Traffic-light zones for ongoing backtesting | Basel Committee on Banking Supervision (1996) | Green, amber and red grades |
| Ongoing monitoring, outcomes analysis, periodic revalidation | Federal Reserve and OCC, SR 11-7 (2011) | Forward record; Under review; Withdrawn; Review due after 12 months |
| Hypothetical performance labelled as such, net of costs | SEC Marketing Rule (2020); GIPS standards | Every backtest figure is labelled hypothetical and stated net of the registered costs |

The terminal is not a regulated entity and these frameworks do not apply to it formally. They are
followed because they are the best available public statements of how to keep model claims accurate and checkable.

## 10. The forward record

The in-sample verdict says how a rule did on the past. The forward record says how it does on calls
nobody could have tuned. Once a test passes, each run appends to a local file: a *call* line for
every open call of a passing test not yet on record, and an *outcome* line for every recorded call
whose window has closed, scored by the same rule (hit or miss, with the base rate of that outcome in
that series). Lines are never edited. Each carries a SHA-256 over the previous line's hash and its
own content, so a changed, removed or reordered line breaks the chain from that point
(`src/utils/forwardRecord.ts`). The forward record feeds the Validated, Under review and Withdrawn
grades.

### 10.1 Calls that are not the app's rules: the council and prediction markets

Two more records are kept the same way, on the user's computer only, and shown in Models &
validation > Track record. Neither feeds a grade.

- **The council call record.** Each full council report written by a model is appended to
  `data/local/validation/council-calls.jsonl`, at most one per country per day, each line chained by
  SHA-256 to the one before (`src/utils/councilCalls.ts`, `src/utils/councilCallsStore.ts`). When
  91 days have passed, the stated `currencyWeakerChancePct` is scored with a Brier score and set
  against the Brier score of the base rate: the share of 91-day windows in the previous five years in
  which the currency weakened against the US dollar (skill = base-rate Brier minus council Brier). The
  chance shows under the report with one line on the
  council's record so far. The prompt change that added this forecast required a new council
  recording (section 4.6), made on 29 November 2026.
- **Prediction-market calibration.** The daily step `world:market_odds` saves one price per open
  Polymarket contract on the events list per day, in `data/local/validation/market-odds.json`, and
  asks Polymarket's Gamma interface which saved contracts have settled (`src/server/feeds/marketOdds.ts`,
  `src/utils/marketOdds.ts`). Each settled contract is scored on its price from at least 7 days
  before settlement, with a Brier score against a flat 50% and a calibration table of price bands
  against the share that happened. The first run on the maintainer's computer, on 29 November 2026,
  saved 384 contracts.

## 11. Results on record

The verdicts below were recorded from runs of the open code on the maintainer's computer between
5 and 29 November 2026 and copied by `npm run track-record:import`, never by hand
([recorded-verdicts.json](./validation/recorded-verdicts.json); every row, with its p and Holm p, is
in the [Track record](./TRACK_RECORD.md)). Live verdicts on any computer that reruns the tests are
shown in the terminal and take precedence. Results are hypothetical and, for trading signals, net of
the registered costs.

**43 tests on record: 13 passed, 27 failed, 3 too few cases.**

**Passed (8 backtests or signal tests, 5 forecast evaluations)**

| Test | Result |
| --- | --- |
| Crowded futures positioning to unwind (CFTC), v2, method 2 | Lift 19.8 points over the base rate (90% range 15.7 to 23.8), p 0.00025, positive in 6 of 6 currencies |
| Timing Agent, method 2 | Lift 21.4 points (90% range 13.4 to 29.0), positive in 6 of 6 currencies |
| Cycle clock, method 2 | Lift 35.8 points, positive in 24 of 24 countries. It confirms that rate moves come in runs; it is not an edge over a forecaster who already expects the next move, and version 2 (below) failed against that forecaster |
| Crowded futures positioning (CFTC), v3, against weeks far from the middle but not crowded (29 November) | Lift 9.3 points (90% range 5.4 to 13), p 0.0005 |
| Timing Agent, v2, against weeks that turned the same way without crowding (29 November) | Lift 25.5 points (90% range 17.1 to 33.1), p 0.00025 |
| Currency carry (25 currencies, 2000 to 2026) | 3.34% a year net of costs (3.65% gross), 90% range 0.58% to 6.04%, Sharpe 0.45, p 0.026. Carry is known for crash risk, which the average does not show |
| GDP nowcast (bridge equation), 1 quarter ahead | Relative RMSE 0.896 against the historical mean (90% range 0.876 to 0.924), better in 28 of 35 series |
| Governance reading and sovereign default (scorecard_default), method 2 | Lift 25.7 points (90% range 20.2 to 31.4), p 0.00025 with whole years resampled, positive in 8 of 10 series with 5 or more cases. As registered, a pass does not turn the scorecard into an overall score |
| GARCH(1,1) currency volatility (fx_vol_garch) | QLIKE loss ratio 0.846 against the three-month realised volatility (90% range 0.769 to 0.933), p 0.001, over 6,003 month ends, better in 19 of 23 currencies |
| Quantile-regression growth bands (gdp_forecast_quantile) | Mean pinball loss ratio 0.923 one quarter ahead (90% range 0.907 to 0.947) and 0.945 four quarters ahead, against the AR forecast's normal band; better in 35 and 29 of 44 series |
| Ridge GDP nowcast (gdp_nowcast_ridge) | Relative RMSE 0.889 (90% range 0.864 to 0.996), p 0.044, better in 27 of 35 series |
| Lasso GDP nowcast (gdp_nowcast_lasso) | Relative RMSE 0.872 (90% range 0.836 to 1.025), p 0.09, better in 25 of 35 series |

**Failed**: Taylor-rule gap (v1, and v2 with a real-time output gap), leading-indicator turn to policy
move, growth and inflation quadrant, unrest spikes to conflict onset, inflation expectations lead, yield
curve and recession, currency value, currency momentum, CPI nowcast and forecast (both versions), GDP
forecast (AR), policy rate forecast, debt forecast (both versions), ARIMA growth and inflation
forecasts, the random forest and dynamic factor nowcasts, the cycle clock v2 against persistence (29 November: lift -0.6 points, p 0.618; the clock adds nothing to expecting the last move to repeat, so it no longer shows Validated), the three-equation gap model's inflation forecast (cpi_gap_model, 29 November: relative RMSE 2.2 at 4 quarters and 7.6 at 8 against last quarter's inflation carried on), and the four tests on data as first
published (GDP and CPI from ALFRED and the ECB, and the IMF WEO editions; cpi_weo_realtime v2 failed on
its first run and stays failed).

**Too few cases**: policy rule family; debt fan chart coverage (its bands held the outcome less often
than their nominal 80%, 66% at 1 year down to 48% at 5 years, with misses mostly above the band, but
the registered minimum sample was not reached; the fan chart now states this measured coverage under
the chart); cpi_weo_realtime v1 (15 years with 2 lags left the AR with too few rows; version 2 widened
the window).

**After the multiple-testing correction.** Not every pass survives. Across all 43 tests, ten passes
hold at their own pass mark: the CFTC positioning test (all three versions), the Timing Agent (both
versions), the cycle clock v1, the bridge GDP nowcast, GARCH volatility, the quantile growth bands and
the governance default test. Currency carry (Holm p 0.822) and the ridge and lasso nowcasts do not, so their grade is
Provisional pass, and the terminal shows the adjusted p-value beside the verdict.
The grade shown in the terminal is computed from all tests on record at the time it is read.

A failed result is a result. Most of the forecasting models fail to beat naive benchmarks, which is
consistent with the wider literature on macroeconomic forecasting, and they are shown that way.

### 11.1 Which countries the results rest on

A result says something only about the countries and years it was tested on. The terminal's default
watchlist is the 19 member countries of the G20 (Argentina, Australia, Brazil, Canada, China, France,
Germany, India, Indonesia, Italy, Japan, Korea, Mexico, Russia, Saudi Arabia, South Africa, Turkey,
the United Kingdom and the United States; the European Union and the African Union are not countries
and are left out). The tests do not all cover the same countries, because each uses only the series a
free source publishes over a long enough history. The coverage below is copied from the
pre-registered test files and the recorded runs.

| Test | What it covered |
| --- | --- |
| Crowded futures positioning (CFTC) and Timing Agent | 6 currency futures traded in Chicago: Mexican peso, Brazilian real, South African rand, Japanese yen, British pound and euro; June 2007 to September 2026 |
| Cycle clock | 24 countries' policy rates (BIS), from January 1995 |
| Currency carry, momentum | 25 currencies against the US dollar: Australian, Canadian and New Zealand dollars, Swiss franc, British pound, Japanese yen, Norwegian and Swedish kronor, euro, Czech koruna, Hungarian forint, Polish zloty, Israeli shekel, Korean won, Mexican peso, South African rand, Brazilian real, Indian rupee, Indonesian rupiah, Philippine peso, Thai baht, Malaysian ringgit, Turkish lira, Romanian leu and Icelandic krona; January 2000 to September 2026 |
| Currency value | The same list, of which 20 currencies had the price data, January 2004 to February 2026 |
| GDP nowcast | 35 countries' quarterly GDP, fourth quarter 2007 to fourth quarter 2025 |
| Taylor-rule gap | 13 countries, February 2000 to February 2026 |
| Unrest spikes to conflict onset | 113 countries, 2018 to 2024 |
| CPI, GDP, policy rate and debt forecasts | Between 24 and 184 series, from 2008 (each count is in the [Track record](./TRACK_RECORD.md)) |

Pegged and tightly managed currencies are left out of the currency tests by rule. Several G20
countries (China, Saudi Arabia, Argentina, Russia) are therefore absent from some tests, and a result
from mostly advanced and large emerging economies may not carry over to smaller or frontier ones.
The 59 low-income countries added to the lists on 25 November 2026 (section 3.3) are in no recorded
test; a test that covers them needs a new pre-registration.

## 12. Quests (built, off by default)

**Status: built and tested, off by default.** Quests are not open to the public yet: they stay off for
everyone until every item on the go-live checklist in [QUESTS.md](./QUESTS.md) is ticked. Whoever runs
a copy can turn them on for that copy in Menu > Settings > On and off switches (only the computer
running the app, or an administrator when sign-in is on; the choice is kept in
`data/local/features.json`, wins over `QUESTS_ENABLED` in `.env`, and is written to the audit log).
While they are off, the menu item is greyed and every Quests route answers only that they are off.
They are described here because their method is fixed in code and should be open to criticism before
launch. As of 28 November 2026, 118 Quests are on file and all are approved, each with its text in
English, Spanish, French and Brazilian Portuguese (the English is the rule).

A Quest is an open question about an economy, a sovereign or geopolitical risk that anyone can answer,
argue and check, for example "Will Brazil's policy rate be above 14% on 31 March?". Each Quest is one
file in the public repository (`quests/`) with a fingerprint, like a pre-registered test, and states in
advance exactly which feed and which value will settle it.

- **Settled from the feeds, by a stated rule.** When a Forecast Quest's date passes, the app reads the
  answer from the named feed exactly as the rule says: for daily and weekly series, the first value
  published on or after the date; for yearly IMF and World Bank figures, the value as first published,
  with later revisions undone. A missing value is never settled automatically. A Quest may settle only
  on a source whose terms allow its figures to be shown with credit.
- **A tamper-evident results file.** Each result is one line in `quests/resolutions.jsonl`, chained to
  the line before by a SHA-256 fingerprint, like the forward record (section 10). Anyone may dispute a
  result within 7 days; a disputed result can only stand or become "unresolvable", never be replaced by
  a different answer.
- **Scored against the simplest guess.** A forecast is scored by how much better it did than the base
  rate (for yes-or-no questions, the Brier score of the base rate minus the person's Brier score) or
  than assuming nothing changes (for number questions). Each statistic is shown only once a person has
  enough settled forecasts for it to mean something (12 for skill, 30 for calibration), with a 90%
  bootstrap range. Rankings need 12 settled forecasts and a GitHub account at least 90 days old.
- **Debate Quests are never scored.** Some questions have no single figure that settles them ("What
  would most reliably rebuild Egypt's foreign reserves?"). A Debate Quest lists two to four positions;
  people argue them, and nobody is called right. While an argument is typed, Claim Check compares each
  figure it states with the app's own figure, by fixed rules and no AI. After entries close, an
  evidence map shows each argument with its Claim Check readings and the results of related Forecast
  Quests.
- **The opening brief is labelled AI-written and states no figures.** Before a debate opens, the
  app's AI model (the referee model, at least 32 billion parameters, temperature 0, fixed seed) writes
  the strongest case and the weakest point of each position. The script refuses any brief that states
  a number not already in the Quest, so no figure comes from a model. The brief is saved with its model
  and settings and never replaced.
- **Practice is scored the same way, on what was known then.** *Practise on the past* and the
  *Replays* packs (`quests/replays/`) pick a past start date with at least 30 weeks of history before
  it, hide the outcome, and score the answer at once: a probability by its Brier score against the base
  rate from windows that ended before the start date, a number by its error against "no change".
  Practice is never counted on the scoreboard.
- **Replication Quests give the data and no answer.** The Bohn (1998) fiscal reaction Quest for Brazil
  ships a download of the rows the app used, a guide and R, Python and Stata starter scripts
  (`quests/replications/bohn/`) that only load the data. An entry reproduces the app's coefficient if
  it falls within the Quest's stated tolerance.
- **Settled results are open to scripts.** `GET /api/quests/settled` and the CSV and Excel export give
  one row per counted public entry with the recorded result and its score, read by the R, Python and
  Stata helpers ([DATA_API.md](./DATA_API.md)); they answer only while Quests are on.
- **Classes: the app scores, the teacher grades.** Classes have their own switch and need sign-in,
  because each role (teacher, marker, student) belongs to an account. A class's entries are scored from
  the same feeds and recorded results as every other Quest. The gradebook combines four parts out of
  100 (participation, the share of assignments handed in; accuracy, 100 × (1 − average Brier score),
  where always saying 50% gives 75; calibration, once a student has 10 settled probability answers; and
  the teacher's and markers' own marks) with weights the teacher sets; a part with no figure yet shares
  out its weight. Withdrawn or unresolvable Quests drop out of the marks, and Quests on a sensitive
  topic never leave the class's copy. Sealed hand-in files for students on their own copy lock the
  answer in the browser (AES-256-GCM, with the key sealed by the class's RSA-OAEP public key); the time
  inside comes from the student's computer and the screen says so. Details: QUESTS.md, Classes, and
  [TEACHING.md](./TEACHING.md).

## 13. Reproducibility

- **Open code and specifications.** All code, every pre-registered specification and the manifest of
  their hashes are public. A specification changed after registration is refused by the runner, and
  the history of every specification is visible in version control.
- **Deterministic runs.** Bootstrap resampling uses seeds fixed in the specification. Rerunning a test
  on the same data gives the same verdict.
- **Recorded feeds.** The test suite can replay the real replies of every free feed, recorded on a
  given date, through the real server, and fails if a source that connected then no longer connects or
  a figure filled then is now Missing. (The recordings themselves are not distributed with the public
  release, because some sources' terms do not allow redistribution; anyone can record their own with
  `npm run record:feeds`.)
- **Replication packs.** A chart result can be downloaded as a zip containing the data it drew
  (`data.csv`), the same statistical tests written out in Python, R and Stata with the settings the
  terminal used, and a README listing each column's source, licence and the terminal's own figures to
  check against. The scripts implement the arithmetic directly (OLS, Granger F test, ADF with the lag
  chosen by AIC on one common sample and the test refitted at that lag on every usable row,
  Hodrick-Prescott filter) so they match the terminal's statistics rather than a
  package's defaults (`src/utils/replicationPack.ts`).
- **Model runs checked against the source.** The World Bank country models are checked against the
  World Bank's own stored results and its manual's published example by a pre-registered check
  (section 5.6, `npm run mfmod:validate`).
- **Builds that can be checked.** Every build step and base image is pinned to a fixed version, each
  release carries a software parts list (SPDX and CycloneDX), `SHA256SUMS` and build proof signed by
  GitHub, and code scanning (CodeQL) and the OpenSSF Scorecard run on every change
  ([SECURITY.md](./SECURITY.md#build-safety-and-checking-a-download)). Anyone can confirm that a
  release was built from the published code.
- **Replication files.** Each council answer, what-if answer and policy review can be downloaded as
  one zip (`src/utils/replicationFile.ts`, format `econquest-replication-v1`): every figure used as
  stored (source, period, the day it was read), the app version with its commit, the stated rules,
  the AI text marked with its model name, and a manifest of SHA-256 hashes. `npm run replay -- file.zip`
  (`scripts/replay.ts`) checks every file against the manifest and recomputes, without AI, the step
  hashes, the readings worked out by rule (the real policy rate, r minus g), every line of the policy
  brief and options brief, the answer hashes, and whether each number in the AI text traces to a
  figure; each check reads Same or Different, and the command exits with 1 if any is Different. For a
  policy review, with the app running, it reads the figures again and reports Same, Revised or No
  longer answers. AI text is not recomputed; *Re-run on this snapshot* sends the same figures to the
  model again.
- **Case studies checked against their quotes.** The three case studies in Menu > Worked examples
  (Indonesia 2014-15, Kenya 2024, Ghana 2022-23; `src/data/caseStudies.ts`) quote every figure word
  for word from an IMF, World Bank or government document with its printed page and a link; a test
  fails if any number shown does not appear in its quote (`tests/caseStudies.test.ts`). Nothing in them
  is worked out or read from the app's feeds.
- **Point-in-time views.** *As of a past day* shows every figure the terminal held on a date;
  *Replicate a rate decision* shows the inputs a simple rule would have had before a central bank
  move, with its caveats.
- **Exports.** Every brief, note, memo and figures download carries its sources, periods, licence
  classes and the research notice.

## 14. Limitations and what stays Missing

The terminal states what it cannot do. In particular:

- **No free source, so Missing:** sovereign CDS (hidden; a USD bond spread stands in, labelled as
  such), credit ratings, PMIs, government bond auction results outside the United States, consensus
  forecasts, and some countries' series (for example inflation targets and decision dates for many
  lower-income countries; policy rates for these countries are monthly, from the IMF).
- **Your own inflation rate** (5.8) treats each group's annual rate as fixed-weight and adds it up,
  so it is close to, not the same as, an index built for your basket; groups within a group (rent
  against energy inside housing, for example) are not split further; and outside the EU there are
  only three parts, with no official weights to start from.
- **Revised data.** Where real-time vintages are not available, tests use today's revised data and
  say so. OECD figures obtained through DBnomics can lag the official release by about five months.
- **Small samples.** Many emerging-market series are short and stress episodes cluster. Results from a
  few dozen independent episodes are rough, and the specifications state this.
- **In-sample verdicts.** A pass is evidence about the past under one fixed specification. It is not a
  forecast of future performance; only the forward record speaks to that.
- **AI-written text.** The traceability checks catch untraceable numbers and contradicted stances, not
  emphasis, omission or poor reasoning. A different model can lean differently on the same figures.
- **Descriptive tools make no forward claim.** Geopolitical risk VaR, gross financing need, reserve
  adequacy and similar panels describe; they are not tested signals. The country risk scorecard also
  gives no overall score; its registered default test passed on 23 November 2026, but as registered a
  pass does not turn the readings into a score, so the scorecard reads Not validated.
- **The forward record is young.** Calls written down before the figure exists started in November
  2026; too few are scored to read anything into them.
- **The global VAR is small.** Sixteen economies plus the country, annual IMF figures from 1996 and
  trade weights from the latest three years; it shows past co-movement through trade, not a
  structural model of the world economy.
- **Official forecasts are not a consensus.** The IMF, World Bank and OECD publish on their own
  calendars, so the three can be months apart in vintage.
- **Scenario estimates are first order.** Shock and replay results on a portfolio leave out carry,
  convexity and the path inside the window, and replays use monthly averages; they understate the
  worst day and are labelled hypothetical.
- **Weather and insurance tools rest on short records.** About 45 seasons of NASA POWER, 25 years of
  EM-DAT damage and 45 seasons of storm tracks are short for 1-in-50 or 1-in-100 events; fitted
  levels beyond the record assume no trend in climate or markets. The index of a parametric cover is
  not the insured loss, and the fair price leaves out reinsurance, taxes, brokerage and the insurer's
  own models.
- **What-if answers are arithmetic on stated changes.** The scenario engine and local projections
  show past co-movement, not cause; the debt identity leaves out feedback from the shock to growth and
  rates; a published study is an average over its sample. None is a forecast for the country.
- **The World Bank country models are teaching copies.** Only six public models exist, their data
  are old, and only one shock is run at a time. The app shows differences from the model's own
  baseline, which depend less on the old data than levels do but still carry the model's starting
  point. ModelFlow can solve a model; the app does not re-estimate one.
- **The five-roles tools rest on what is published.** Budget credibility has only the years a PEFA
  assessment covered; regional figures come out years late and GDP is counted where people work; IBRD
  loans have no paid-out figure yet; US data surprises build up only from the user's first daily run,
  and the surprise index's test needs years of releases before it can run.
- **Outside research tools are not checked.** Figures from the user's own research-tools server are
  shown with the server's label and link; the app does not check that server's models or data.
- **Not a compliance tool.** The sanctions panel counts entries on official lists; it does no alias
  or fuzzy matching and does not apply ownership rules. EU and UK lists are not yet read.
- **Single-user controls.** On a single-user installation, a report "approved" by its author is
  labelled self-approved. Audit-log integrity relies on a hash chain, which detects edits but not a
  full rewrite of the chain, unless the optional seal key and locked bucket copies are set up.
- **Source terms.** Some free sources require permission for client or commercial use. The licence
  register states each case; users are responsible for respecting the terms of the sources they use.

## 15. Changing the methodology

Changes to rules, specifications, the register or this document go through public pull requests with
a sign-off under the Developer Certificate of Origin (see `CONTRIBUTING.md`). A new or changed test is
a new registered version with its own hash; a recorded verdict is never edited, and a new row is added
only from a real run. Material changes to this document are listed in the project changelog with a new
version number.

## 16. References

- Abadie, A., Diamond, A. and Hainmueller, J. (2010). Synthetic control methods for comparative
  case studies: estimating the effect of California's tobacco control program. *Journal of the
  American Statistical Association*, 105(490), 493-505.
- Abadie, A. and L'Hour, J. (2021). A penalized synthetic control estimator for disaggregated data.
  *Journal of the American Statistical Association*, 116(536), 1817-1834.
- Basel Committee on Banking Supervision (1996). *Supervisory framework for the use of "backtesting"
  in conjunction with the internal models approach to market risk capital requirements.* Bank for
  International Settlements.
- Board of Governors of the Federal Reserve System and Office of the Comptroller of the Currency
  (2011). *Supervisory Guidance on Model Risk Management* (SR 11-7 / OCC 2011-12).
- Bollerslev, T. (1986). Generalized autoregressive conditional heteroskedasticity. *Journal of
  Econometrics*, 31(3), 307-327.
- Breiman, L. (2001). Random forests. *Machine Learning*, 45(1), 5-32.
- Caldara, D. and Iacoviello, M. (2022). Measuring geopolitical risk. *American Economic Review*,
  112(4), 1194-1225.
- Chinn, M. D. and Ito, H. (2006). What matters for financial development? Capital controls,
  institutions, and interactions. *Journal of Development Economics*, 81(1), 163-192.
- Cerra, V. and Saxena, S. C. (2008). Growth dynamics: the myth of economic recovery. *American
  Economic Review*, 98(1), 439-457. doi:10.1257/aer.98.1.439.
- Chernozhukov, V., Fernandez-Val, I. and Galichon, A. (2010). Quantile and probability curves
  without crossing. *Econometrica*, 78(3), 1093-1125.
- CFA Institute. *Global Investment Performance Standards (GIPS)*, 2020 edition.
- Croushore, D. and Stark, T. (2001). A real-time data set for macroeconomists. *Journal of
  Econometrics*, 105(1), 111-130.
- Diebold, F. X. and Mariano, R. S. (1995). Comparing predictive accuracy. *Journal of Business &
  Economic Statistics*, 13(3), 253-263.
- Frankel, J. A. and Rose, A. K. (1996). Currency crashes in emerging markets: an empirical
  treatment. *Journal of International Economics*, 41(3-4), 351-366.
- Doz, C., Giannone, D. and Reichlin, L. (2011). A two-step estimator for large approximate dynamic
  factor models based on Kalman filtering. *Journal of Econometrics*, 164(1), 188-205.
- Durbin, J. and Koopman, S. J. (2012). *Time Series Analysis by State Space Methods*, 2nd ed.
  Oxford University Press.
- Gahtan, J., Knapp, K. R., Schreck, C. J., Diamond, H. J., Kossin, J. P. and Kruk, M. C. (2024).
  International Best Track Archive for Climate Stewardship (IBTrACS) Project, Version 4r01. NOAA
  National Centers for Environmental Information. doi:10.25921/82ty-9e16.
- Gneiting, T. and Raftery, A. E. (2007). Strictly proper scoring rules, prediction, and estimation.
  *Journal of the American Statistical Association*, 102(477), 359-378.
- Ha, J., Stocker, M. and Yilmazkuday, H. (2020). Inflation and exchange rate pass-through. *Journal of
  International Money and Finance*, 105, 102187. doi:10.1016/j.jimonfin.2020.102187.
- Harvey, C. R., Liu, Y. and Zhu, H. (2016). ... and the cross-section of expected returns. *Review of
  Financial Studies*, 29(1), 5-68.
- Harvey, D., Leybourne, S. and Newbold, P. (1997). Testing the equality of prediction mean squared
  errors. *International Journal of Forecasting*, 13(2), 281-291.
- HM Treasury. *The Green Book: Central Government Guidance on Appraisal and Evaluation* (edition
  and discount rate schedule as cited in the app).
- Hobijn, B., Franses, P. H. and Ooms, M. (1998). Generalisations of the KPSS-test for stationarity.
  Econometric Institute Report 9802, Erasmus University Rotterdam.
- Hoerl, A. E. and Kennard, R. W. (1970). Ridge regression: biased estimation for nonorthogonal
  problems. *Technometrics*, 12(1), 55-67.
- Holm, S. (1979). A simple sequentially rejective multiple test procedure. *Scandinavian Journal of
  Statistics*, 6(2), 65-70.
- Hosking, J. R. M. (1990). L-moments: analysis and estimation of distributions using linear
  combinations of order statistics. *Journal of the Royal Statistical Society, Series B*, 52(1),
  105-124.
- Hyndman, R. J. and Athanasopoulos, G. (2021). *Forecasting: Principles and Practice*, 3rd ed.
  OTexts. https://otexts.com/fpp3/
- Iacoviello, M. and Navarro, G. (2019). Foreign effects of higher U.S. interest rates. *Journal of
  International Money and Finance*, 95, 232-250. doi:10.1016/j.jimonfin.2018.06.012.
- Ilzetzki, E., Reinhart, C. M. and Rogoff, K. S. (2019). Exchange arrangements entering the
  twenty-first century: which anchor will hold? *Quarterly Journal of Economics*, 134(2), 599-646.
- Kilian, L. (2009). Not all oil price shocks are alike: disentangling demand and supply shocks in the
  crude oil market. *American Economic Review*, 99(3), 1053-1069. doi:10.1257/aer.99.3.1053.
- Koenker, R. and Bassett, G. (1978). Regression quantiles. *Econometrica*, 46(1), 33-50.
- Kwiatkowski, D., Phillips, P. C. B., Schmidt, P. and Shin, Y. (1992). Testing the null hypothesis of
  stationarity against the alternative of a unit root. *Journal of Econometrics*, 54(1-3), 159-178.
- Monahan, J. F. (1984). A note on enforcing stationarity in autoregressive-moving average models.
  *Biometrika*, 71(2), 403-404.
- Nelson, C. R. and Siegel, A. F. (1987). Parsimonious modeling of yield curves. *Journal of
  Business*, 60(4), 473-489.
- Patton, A. J. (2011). Volatility forecast comparison using imperfect volatility proxies. *Journal
  of Econometrics*, 160(1), 246-256.
- PEFA Secretariat (2016). *Framework for assessing public financial management* (PI-1, aggregate
  expenditure outturn). Washington, DC.
- Reinhart, C. M. and Rogoff, K. S. (2009). The aftermath of financial crises. *American Economic
  Review*, 99(2), 466-472 (NBER Working Paper 14656). doi:10.3386/w14656.
- Svensson, L. E. O. (1994). Estimating and interpreting forward interest rates: Sweden 1992-1994.
  NBER Working Paper 4871.
- Taylor, J. B. (1993). Discretion versus policy rules in practice. *Carnegie-Rochester Conference
  Series on Public Policy*, 39, 195-214.
- Tibshirani, R. (1996). Regression shrinkage and selection via the lasso. *Journal of the Royal
  Statistical Society, Series B*, 58(1), 267-288.
- US Office of Management and Budget (2003). *Circular A-4: Regulatory Analysis.*
- US Securities and Exchange Commission (2020). *Investment Adviser Marketing* (Rule 206(4)-1, the
  Marketing Rule). Release No. IA-5653.

- World Bank. *The World Bank's MFMod Framework in Python with Modelflow* (online manual, read 26 November 2026).
  https://worldbank.github.io/MFMod-ModelFlow/. Model files and notebooks:
  github.com/worldbank/MFMod-ModelFlow (CC0 1.0).

- Wenz, L., Carr, R. D., Kögel, N., Kotz, M. and Kalkuhl, M. (2023). DOSE: global data set of reported
  sub-national economic output. *Scientific Data*, 10, 425. Data on Zenodo,
  doi:10.5281/zenodo.20035157.

Per-model references are given in the [Methods note](./METHODS.md).

## Version history

| Version | Date | Changes |
| --- | --- | --- |
| 1.0 | 7 November 2026 | First version |
| 1.1 | 8 November 2026 | Opening section on why EconQuest exists; a plain-language companion, [How EconQuest works](./HOW_IT_WORKS.md); where it runs (1.1), explanations and help levels (4.7), geopolitical risk VaR (5.1), which countries the results rest on (11.1) and Quests (12). Published on the project website; joined the repository with version 1.2 |
| 1.2 | 13 November 2026 | Sources and the files you save (3.1), statistics conventions in the charts and tables (7.4), figures served to outside systems and hypothetical scenario estimates (3.8), the audit seal and locked copies (4.5), the country risk scorecard listed as Not validated with its registered default test (5, 14), scenario limits (14). The short version corrected: the council's chat agents are fixed code, and only the summary writer is an AI model |
| 1.3 | 14 November 2026 | New sources in 3.1 (BIS central bank assets and dollar credit, New York Fed swap lines, NASA POWER, the World Bank climate portal, IBTrACS, the exchange rate regime workbook); the policy council (5.2); weather, disasters and parametric insurance (5.3); short-record limits of those tools (14); references for L-moments, IBTrACS, the exchange rate regime classification and the official discount rates |
| 1.4 | 17 November 2026 | New sources in 3.1 (World Bank projects and IDA credits, PEFA budget outturn, DOSE and Eurostat regional figures, the Global Data Lab file, US Treasury and ECB yield curves, BLS prices, Kalshi CPI snapshots, the user's budget file); Council chat questions over the API and figures from an outside research-tools server (3.8, 3.9); the Chart Agent, Scenario Agent and Quant desk in 4.1, with the eight-section what-if answer; the Scenario Agent (5.4); the tools for five kinds of users (5.5); limits of what-if answers, the new tools and outside figures (14); references for the shock studies, DOSE, PEFA and the Nelson-Siegel-Svensson curve |
| 1.5 | 17 November 2026 | Release 0.2.0. IMF monthly exchange rates and policy rates where no daily or BIS figure exists (3.1, 3.3); inflation targets and decision dates filed only from banks' own pages (3.3); countries the user adds are part of the daily download; limits for lower-income countries (14) |
| 1.6 | 24 November 2026 | New sources in 3.1 (IMF market rates and trade by partner, World Bank GEP, OECD Economic Outlook and original-release editions, official documents and speeches, catalogue search, the Philadelphia Fed survey file, the user's own Interactive Brokers prices); last good answers, retries and release-day re-reads (3.2); official forecasts as a labelled stand-in and local market rates (3.3); OECD editions (3.6); what leaves the computer and the update check (1.1); the short answer without an AI model and answers in the chosen language (4.1); results on record brought to 39 tests, 11 passed (11); limits of the forward record, the global VAR and official forecasts (14). The forecasting methods added on 22 November (KPSS, tests on data as first published, GARCH, ridge and lasso, ARIMA, the dynamic factor model, quantile bands and the random forest) were written into 7.3 with each change |
| 1.7 | 25 November 2026 | What leaves the computer corrected: the screen fonts ship with the app and no longer come from Google Fonts; the built app's Content-Security-Policy (1.1). The 59 countries from the low-income debt list and Add a country with every country (3.3); those countries are in no recorded test (11.1) |
| 1.8 | 26 November 2026 | The World Bank country models (5.6): the public MFMod models for six countries run on the user's computer, their stored baseline, one-shock runs shown as differences, and the pre-registered reproduction check, which passed on the developer's computer the same day; the model files as a source (3.1), the check in reproducibility (13) and their limits (14) |
| 1.9 | 26 November 2026 | Builds that can be checked (13): pinned build steps, software parts lists, checksums and signed build proof on each release, code scanning; where problem reports go until the public repository opens (1.1) |
| 1.10 | 27 November 2026 | What happened after (5.7): a country against a synthetic twin after a change it made, the changes found by rules, files and the user, placebo and other checks, the pooled view, the brief section and the pre-registered false-alarm test; references for synthetic control and devaluations |
| 1.11 | 27 November 2026 | Paid data behind the user's own account (3.5): the data subscription with Macrobond, Trading Economics and EODHD, each off by default and used only with the user's own key; figures kept on the user's computer; CDS mappings refused while CDS is hidden |
| 1.12 | 27 November 2026 | What this means for you (5.8): your own inflation rate from your split over the official price groups (Eurostat main groups and weights in one classification, food, energy and the rest elsewhere, IMF groups after a check), the gap to headline and its part that comes from the method, loan payments with your own rate change and the central bank's last move, and entries kept only in the browser; the limits of the personal rate (14) |
| 1.13 | 28 November 2026 | Quests (12): the switch in Settings that turns Quests and Classes on for one copy, all 118 Quests approved and translated, practice and replays scored on what was known then, the Bohn replication with data and starter scripts only, settled results for scripts, and classes (roles, the gradebook's four parts, sealed hand-in files) |
| 1.14 | 28 November 2026 | Introduction, the short version and section 1: EconQuest described as an open-source AI platform for economic and policy research and analysis, for students, academics, professors, policymakers, economists and everyone in between. No method changed |
| 1.16 | 29 November 2026 | Features for policy offices: the Markets and trading switch, the four starting charts and who stands behind the app (1); the AI lock (4.8); the what-if answer in ten sections with who gains and who loses and how it would be carried out (4.1); the options brief, citations and offline page (5.2); Can it be carried out (5.5); replication files with `npm run replay` and the case studies checked against their quotes (13); two tests registered, not yet run, that score the app's yearly AR against the IMF's own WEO projection (7.3). No verdict changed |
| 1.15 | 29 November 2026 | Tougher rivals for passed rules (7.1) and the 29 November results, imported: cycle_clock v2 and cpi_gap_model failed, cftc_crowding v3 and timing_agent v2 passed, 43 tests on record (11); the benchmark shown when a forecast fails (7.3); the debt fan's measured coverage on the chart (11); the council's scored currency forecast (4.4) and the council call record and Polymarket calibration (10.1); the Kalshi CPI race against last month's figure (5.5); the Data files page for files the user downloads (3.1) |

---

*EconQuest Terminal methodology, version 1.16 (29 November 2026). Text licensed under CC BY 4.0: you may
share and adapt it with credit to "EconQuest Terminal contributors". Research, not validated advice.*
