# User manual

How to use EconQuest, page by page. For setup see the [README](../README.md); for every data
source and its settings see [DATA_SOURCES.md](./DATA_SOURCES.md); for what each source's terms allow
see [DATA_LICENCES.md](./DATA_LICENCES.md); for how each model and signal works and its backtest
verdict see [METHODS.md](./METHODS.md); for plain-language explanations of every term see the
[Glossary](./GLOSSARY.md).

**New to economics?** Every figure in the Research tables has a *What is this?* link under its name:
tap it for what the figure is, why it matters and how to read it (what a higher or lower value
means). Each panel opens with a sentence or two on what it tells you. The full list of terms is in
Menu > User manual > *Glossary*, and *Explain* on any figure asks the council what it means for that
country.

**How much is explained.** The help button at the top of the page (next to the light and dark
switch) sets the level. Pressing it opens the four levels, each with one line on what it explains;
press one to choose it:

- *Key help* (the default): a guide on every chart (how to read it, and what it means in real life),
  a short introduction on each panel, a "What it means" line under each brief observation, and
  *What is this?* on the main figures, about half of them.
- *Full help*: everything in Key help, plus *What is this?* on every figure and term.
- *Expert*: like Help off, but forecast ranges stay on screen. Explain answers are written for a
  reader who knows the terms.
- *Help off*: figures, sources and observations only; the reason a figure is missing stays as hover
  text. Explain answers are then written for a reader who knows the terms. Forecast ranges are hidden
  too (see *Uncertainty ranges* below).

The level is kept in this browser.

**Keyboard, screen reader and reduce motion.** Every page works with the keyboard alone (Tab moves
between controls and the one in focus shows a ring; `?` lists the shortcuts). With the computer's
"reduce motion" setting on, spinners and transitions stop and the page jumps instead of scrolling
smoothly. The automated checks cover WCAG 2.2 A and AA on the main pages; what has been checked and
what is known not to work yet is in [ACCESSIBILITY.md](./ACCESSIBILITY.md).

**Language.** The *EN* / *ES* / *FR* / *PT* button beside the help button switches the app between
English, Spanish (español), French (français) and Brazilian Portuguese (português); each press moves
to the next language, and the choice is kept in this browser. Each language downloads only when you
pick it, so English readers download none of them and a reader of one language downloads no other.
Spanish, French and Portuguese cover the whole app. Spanish
and French use the formal "you" (usted, vous); Portuguese uses the polite "você", as Brazilian
software and official sites do. The council's agents still read questions in English, so in the other
languages the chat asks you to type questions in English for now, and the suggested questions stay in
English. With Spanish, French or Portuguese picked, the AI model writes Council chat answers, the
Supreme Council, what-ifs and policy reviews in that language; figures, source names and series names
are never translated. No translation has yet been checked by a native speaker, and the button's
hover text says so; the review steps are in [TRANSLATION_REVIEW.md](./TRANSLATION_REVIEW.md).

**Shortcuts.** **/** jumps to the council question box, **Cmd+K** (Ctrl+K) opens Tools with its
search box, **Cmd+,** (Ctrl+,) opens Settings, **Esc** closes a window and **?** shows the list.
/ and ? do nothing while you type in a box or while a window is open.

**Dark and light.** Until you press the dark-mode switch, the app follows your computer's own
setting and changes with it; from then on your choice is kept in this browser.

**Research, not validated advice.** The app is a research workspace. No model in it has been
independently validated, each signal shows its pre-registered backtest verdict (Menu > Models &
validation), and nothing in it is a recommendation to buy or sell. Every export ends with that line.

## Start here: a first hour

On a first start, the chat shows a short **New here? Three steps** card under the welcome: ask a
question, open Research to study one country, and, if you like, add an AI model. *Choose an AI model*
opens Settings; *Got it* hides the card for good in this browser. Until a model works, Settings shows
no AI option picked and the Menu says *AI: not set*: the app works without one.

1. **Start the app** and open it in the browser: with the ready-made app, `docker compose up -d` in
   your `econquest` folder, then http://localhost:3737 ([INSTALL.md](./INSTALL.md) has every step;
   from the code, `npm run dev` and http://localhost:3000). Menu > Settings > AI model > *Test* checks the model; the Supreme Council and summaries use
   the referee model (qwen2.5:32b by default, `ollama pull qwen2.5:32b` first).
   On a smaller computer you can tick *Allow a 14B referee* there instead and pick a 14B model
   (`ollama pull qwen2.5:14b`). It needs about half the memory of the 32B model, but its judgements
   are less reliable, so every answer it judges says "Small referee". With the box unticked, a 14B
   setting is ignored and the 32B model is used. A model of 8B or less is never a good referee.
   On a modest laptop, light mode (`LIGHT_MODE=on`, docs/INSTALL.md "On a modest laptop") runs no
   model on the computer: the council uses your own Gemini key or stays off, Settings > AI model
   says light mode is on, the GDELT news files are not downloaded, and only your watchlist countries
   are fetched.
2. **Check the data.** Menu > Tools > *Data connections* shows each source as Connected, Needs setup
   or No answer. Add the free keys you want (FRED, EIA, UN Comtrade) under Menu > Settings.
3. **Save it for offline use.** Menu > Offline data > *Download all country data*. After that the app
   works without a connection and each figure shows the date it was saved.
4. **Try a worked example.** Menu > Worked examples walks through five case studies (debt,
   inflation, the currency, a policy review, a commodity price fall) with the open country's figures, from the question to a
   memo draft.
5. **Ask the council.** On Workspace, type a question ("Is Brazil's policy rate too tight?"). Each
   agent answers with its figures, sources and dates; open a document for the full working, or
   *Explain* on any figure for where it came from and what moves it.
6. **Look closer.** Research > one country: Summary, Markets & signals, Charts and tools (output gap,
   debt sustainability, fiscal multipliers), Sources.
7. **Write it up.** Save the answer to Reports, start a Policy review, or build a report. Download as
   Markdown or PDF.
8. **Before you share.** Check the badge on each signal (Menu > Models & validation) and the terms of
   each source in the figures (Menu > About & data licences): some ask for a credit line, a few need
   the provider's permission before figures go to clients or into a paid product.

The header has four pages: **Workspace · Research · Policy review · Reports**. **Tools** is inside the **Settings**
window (Menu > Tools, or the Tools tab in Settings). Workspace is the daily start; Research is where
you look into one country, the watchlist side by side, or your own holdings.

**Reading any figure.** A figure is shown only when a real source supplied it. Hover it for the
source and date. A dash or **Missing** means no source answered, and the note beside it says why:

- *Needs setup*: a key or file is missing (Menu > Settings says which).
- *Feed did not answer*: the source was down or unreachable on the last pull; it is retried within
  the hour.
- *No source yet*: no free official source is wired in for that figure and country.
- *kept from the <date> pull*: the latest pull failed for that source, so the last good figure is
  shown with its original date.

Figures worked out by the app from live inputs (debt paths, policy rule gaps, currency valuation) are
labelled with the agent or rule that made them, for example "Fiscal & Debt Agent", and are never
shown when an input is missing.

---

## 1. Workspace

The page the app opens on is a chat page, laid out like an AI chat app: the conversation with the
council fills the screen and the question box sits at the bottom. **Briefing** (top right of the
chat; an amber dot means an input needs setup) opens a side panel with Your inputs, the watchlist,
What moved, Next two weeks and Watch alerts; on a phone it covers the screen, and *Close* hides it.
The app remembers whether you left it open.

**Your inputs.** One chip for each thing you set that changes what Workspace shows: watchlist, open
country, data feeds, free keys, AI model, holdings and saved research. Each chip shows its state
(green set, amber needs setup with the reason, grey optional and not used yet), names the panels it
feeds, and opens the place where you change it. On a new install, the amber chips are the setup
steps. Point at a chip to outline the panels it feeds. Under each panel title a *Uses:* line names
the inputs behind it, marks any that are Missing or need setup, and opens one when you press it.

**Since your last visit.** What moved on the watchlist since you last opened the app: policy rate
moves (BIS), new monthly inflation prints, turns in the OECD leading indicator, 10Y yield moves of 25
bp or more, and watch alerts that started firing. Each line has its date and source. On a first
visit it lists policy moves from the last 30 days. Your last visit is remembered in this browser only.
When no feed has answered for the watchlist it reads Missing with that reason, not "Nothing moved".

**Watchlist.** A compact card with your list, under Your inputs; the open country is marked *Open* and countries in your imported holdings are marked *Held*. *Pop out* opens the full table in its own window,
with your choice of columns; *Edit* adds or removes countries and switches lists.
The ready-made lists are the G20 members (the one the app opens with), an emerging-market fiscal
watch, shipping chokepoints, a carry monitor, countries with an official 10Y yield, and
*Lower-income countries*: fifteen of the most populous countries the World Bank classes as low or
lower-middle income (India, Pakistan, Nigeria, Bangladesh, Ethiopia, Egypt, the Philippines, DR
Congo, Viet Nam, Tanzania, Kenya, Myanmar, Uganda, Ghana and Bolivia). Fewer sources cover these
countries, so more of their figures read Missing, each with the reason.

**Council chat.** A chat with the council. Type a question in the box at the bottom, or pick one of
the suggestions. Your question appears as a message, and the council answers in the chat: the
summary first, then the documents (the synthesis and one per agent, with how many agents answered
with figures), the agent debate, and one row of actions on each answer: *Save to Reports* (keeps the
answer as the council brief and every document under Reports > Council documents; it then reads
*Saved to Reports* with a link to open Reports), *Copy*, and *Download* (Markdown or PDF). Earlier answers stay in
the chat above the newest one. *New conversation* clears it (saved conversations stay in Saved
research).

The chat is one conversation across the whole app. On Research and Reports, *Council chat* in the
header opens the same chat in a panel on the right (full screen on a phone); questions asked there
show on Workspace too, and an answer that is still being written keeps going when you change page.
*Close* hides the panel; the header button brings it back.

**Without an AI model**, each answer opens with a *Short answer, by the app's stated rules (not AI)*:
for a question about central banks behind the curve, *No*, *Possibly* or *Not clearly* for each
country, from the Central Bank Watcher's call and the gap to a simple Taylor rule; for other
questions, each country's calls and debt path in one line. *What the agents found* follows. The
Missing list under the answer drops repeats, puts figures that are only older than usual under their
own heading and folds what no source the app reads publishes for the country into one line; its count
shows only what could be filled. The *Agents* panel stays closed until you open it, a reason shared by
every agent is said once, *What changed* since a saved question is one line when nothing moved, and
follow-up suggestions sit under the answer.

Under the question box, *Options* holds the rest: the countries to ask about, policy documents, the
full council and saved research.

- *Countries*: as named in the question, otherwise the whole watchlist. A country not on the
  watchlist is named as not covered rather than answered for the list without saying so; *Add … for this
  question* pulls its live figures (any country, up to five at a time) and asks again, without
  changing your watchlist.
- *Agents*: chosen from the question's topic (or by the AI model, if set up). Each answers with
  figures and their sources: Central Bank (policy rate, stance, cycle), Fiscal & Debt (debt path,
  stabilising primary balance, reserves against debt due), Politics & Events (GDELT tone, weekly
  event counts and economic news themes from the GDELT raw files, World Bank stability rank,
  Polymarket odds), Relative Value (cheap or rich against peers), FX (real exchange
  rate against its history), Global Spillover (Hormuz, Taiwan, Russia, commodity prices), Calendar
  (dates in the next 60 days), Timing (catalysts, cycle clock, positioning, tone shifts; dates,
  never probabilities) and Behavioural Finance (herding and sentiment: CFTC positioning with the
  crowding rule's badge, Polymarket crowd odds as market prices, EU consumer confidence, economic
  sentiment and households' expected prices each placed against its own history, with their
  12-month change; survey against market inflation expectations reads Missing, since breakevens
  are saved for the US only and the survey covers EU members only; Kalshi reads Missing. Every
  reading not covered by a tested rule says "Description, not a tested signal"; the claim that
  rising household expectations come before higher inflation waits for its pre-registered test,
  `inflation_expectations_lead`, in Models & validation).
- *Policy documents*: add a PDF or text file, or paste text. The Document agent quotes passages, and
  figures in the document are checked against the app's own figures.
- *Brief*: with Gemini or Ollama set up, a summary agent writes a short brief from the agents'
  answers only. A number check marks any figure it cannot trace to an agent.
- *Follow-up*: once a conversation has started, the box asks follow-ups. "and the currency?" or
  "what about Egypt?" keeps the last question's countries or agents. Asking the same question later shows what changed since last time.
- *Explain*: ask why ("why is Brazil's real rate so high?"), what something means ("what does a weak
  lira mean for households?") or how it feeds through, and the council explains instead of ranking.
  The answer is split into **Data** (what the figures are, each with a numbered source) and
  **Interpretation** (why it is where it is, what it means through each lens: monetary policy,
  public finances, households and firms, trade and external, conflict and politics, markets, and
  what would change the reading). Name a lens ("for the budget", "for households") to get just that
  one; otherwise every lens the agents have figures for is covered. A lens with no figures reads
  *Missing* with the reason. Households and firms are read from inflation, rates and the currency;
  there are no surveys in the app. The same number check applies: a sentence with a number not in
  the agents' figures is removed.
- *What if*: ask what a change would do ("what would happen to Turkey if the Fed raised rates by 1
  point and the dollar strengthened 5%?"). Above the answer, *Scenario read from your question*
  lists each change the app read, with its size: a central bank or Fed rate, government borrowing
  costs, the dollar, the country's currency against the dollar, oil, food or export commodity
  prices, financial stress, supply chain pressure, growth or inflation. Sizes are read only from
  your words ("by 200 basis points", "by 20%", "oil at $150"); "2%" on a rate is read as 2 points
  and says so. A change with no size reads *size not stated*, and the app asks you for one rather
  than picking one. The agents that hold the figures each change moves are always asked (for a Fed
  move: Central Bank, FX, Global Spillover and Relative Value), even when the AI model picks the
  agents. A change to a spending line ("halve defence") gets the scenario card further down.
  The **Scenario Agent** then puts today's figures beside what they would be after the change, for
  up to four countries: for a Fed, dollar, financial stress or supply chain change, the currency
  and policy rate on 15 years of monthly co-movement (scenario engine, with a 90% band, flagged when
  the shock is larger than any month on record); for a rate change, inflation 6, 12 and 24 months
  on from local projections (co-movement, not the effect of the rate alone) and the real rate on
  impact; for borrowing costs, growth or inflation, government debt at the end of the IMF's
  five-year inputs against the baseline; for a currency fall, the rise in debt from government bonds
  owed abroad (a lower bound); for oil, food or commodity prices, the first-round change in the trade
  balance from the country's net trade in that group. A level ("oil at $150", "rates to 45%") is
  measured against today's figure. A part with no inputs on file reads *Missing* with the reason;
  when you gave no size, the answer offers the largest monthly move on record, with its month.
  The agent also says what history shows: what the country's currency, 10-year yield and USD bond
  spread did in past episodes of the same kind of shock (for a Fed rise: the 2013 taper tantrum and
  2022; for financial stress: 1998, 2008 and 2020; a fixed list for each kind of shock, and each
  episode is named in the answer), read from the saved monthly series; for a change in growth, inflation or the
  currency, how many times since 1980 a country's figure moved that far in one year, the medians of
  what followed over the next three years (growth, inflation, debt, currency), and the eight cases
  that started closest to where the country is now; and where the policy rate, inflation or the
  10-year yield would sit in the country's own record after the change ("the highest since June
  2024"). These describe the past; they are not a forecast.
  Last, the agent sets the app's numbers beside **published research** for that kind of shock, from
  a short list of peer-reviewed studies kept in the app (src/data/shockResearch.ts): for a Fed
  rise, Iacoviello and Navarro (2019) on GDP abroad; for a currency move, Ha, Stocker and
  Yilmazkuday (2020) on how much reaches consumer prices; for oil, Kilian (2009) on why the cause of
  a price rise matters; for financial stress, Reinhart and Rogoff (2009) on what followed banking
  crises and Cerra and Saxena (2008) on lost output that does not come back. Each figure names the
  paper, its DOI and the page the number is from, and the finding shown is the one for advanced or
  emerging economies as the country is classed by the IMF. A study's number is an average over the
  countries it covers, not an estimate for the country you asked about. No study is cited that is
  not on the list.
  For Bolivia, Croatia, Iraq, Nepal, Pakistan and Turkiye, when the World Bank country models are
  turned on, an oil, food or policy rate change is also run in the World Bank's own model for the
  country, and the answer adds *World Bank model* figures: the difference from the model's own
  baseline in year 1 and year 3 (see *World Bank country model* under One country). A change the model
  cannot take (a policy rate in Bolivia, Nepal or Croatia) reads Missing with the reason.
  When the Scenario Agent has answered, the AI model writes the answer in ten parts, in this
  order: *Where things stand now*, *The change*, *First effects*, *How it spreads*, *Who gains and
  who loses* (from inequality, poverty, tax mix, jobs and pay figures), *How it would be carried out*
  (tax collected against peers, budget execution, informal work), *What history shows*, *What research finds*, *Trends now* and *What would change the answer*. Each part is marked
  with the kind of evidence it rests on: *Data* (today's figures), *App calculation* (the app's own
  sum on your change; the scenario engine and local projections show co-movement, not cause),
  *Past* (what happened before), *Published study* (an average over many countries) or
  *Interpretation* (the AI model's reading). The model writes a part only from the figures that
  belong to it, and every sentence goes through the same number check as any summary. A part with
  no figures reads *Missing* with the reason; the model is not asked to fill it. Sentences that
  quote a figure carry its reference number, and a study links to its DOI. Pressing *Explain* on a
  figure still gives an explanation, not this layout.
  The *Scenario read from your question* box can be edited: press *Change the sizes*, change a size
  or a level, or take a change out, and press *Ask again with these changes*. The app writes the new
  question in plain words (shown before you send it) and asks it as a follow-up, so you can compare
  the two answers in the conversation. A debt path the Scenario Agent worked out (for borrowing
  costs, growth or inflation) has *Keep for the trade-off chart*, which puts it on the chart under
  Debt sustainability beside the costed options, as one point (the debt identity gives no range).
  Kept items stay only in this browser tab.
  *What happened when others did this*, in the same box, starts a policy review on the question
  (for the country, when the question names one). Once the frame is saved, its Precedents step lists
  the changes the country made and shows how it went against a twin (What happened after). The
  council's answer does not change.
- *Explain on a figure, chart or panel*: an *Explain* link sits beside every figure in an agent
  document and on the Research pages (point at a row on a wide screen to see it), at the top of
  each Research panel, and on every chat chart. It sends that exact figure, with its source and
  date (or the chart's latest points and test results), to Council chat and asks the council to
  explain it; on Research the chat opens in its side panel. Follow up with "and for households?" to
  narrow it.
- *Chat charts: Image and CSV*: each chart the Chart Agent draws in the chat has *Image* (an SVG
  file) and *CSV*. The image carries the title on top and, under the chart, its sources, the credit
  each source's terms ask for (from the licence register), the dates, the day it was made and the
  research notice, so it keeps them wherever it is pasted. The CSV lists the same credits as `#`
  lines. With Sharing mode on, both buttons are off for a chart that uses a source whose terms do
  not let its figures be passed on, and the card says which.
- *Chat charts: Replication pack*: a zip with the chart's data (`data.csv`), the same tests written
  out in Python (`replicate.py`, numpy, pandas and scipy), R (`replicate.R`, base R) and Stata
  (`replicate.do`) with the settings the app used, and a README listing each column with its
  source and credit and the app's own figures to check against. The scripts do the arithmetic by
  hand (OLS, the Granger F test, the ADF lag search, the HP filter), so they match the app rather
  than a package default. Sharing mode turns it off like the CSV. The pack also holds
  `data-manifest.csv` (each column's label, unit, dates, source, licence row and the day the pack was
  made) and a `CITATION.cff` file for citing the pack.
- *Suggested questions*: the empty chat offers up to four questions picked from your own data, no
  AI: one on your largest holding (asked the way its asset class is judged), up to two on what moved
  on your watchlist (a BIS policy-rate move in the last three months, a 10Y yield change of half a
  point or more over three months, a debt path rising five points of GDP or more) and your last
  saved question (asking it again shows what changed). Point at one to see why it is offered. The
  fixed examples fill the rest.
- *Charts and statistical tests*: ask for a chart in words, for example "chart Brazil's policy rate
  against inflation and test which moves first". The Chart Agent draws the series the app holds
  (series it does not hold are listed as Missing, with the reason), puts them on their common
  frequency, and runs the tests asked for: correlation, regression (scatter with the line), lead/lag
  (which moves first), Granger (does one help predict the other), stationarity (ADF) and trend and
  cycle (HP filter). Each test comes with a plain-English reading and a caution when the sample is
  short. The HP smoothing follows the series' frequency (6.25 yearly, 1,600 quarterly, 129,600
  monthly, 6.25 × 52⁴ weekly, 6.25 × 252⁴ daily), and the ADF lag is picked by AIC, then the test
  is run at that lag on every usable row. Year-on-year on a daily series compares each day with the
  last day on or before the same date a year earlier, at most a week older.
  - *Econometrics lab*: on two series, also ask for "Newey-West errors" (the regression with
    errors robust to autocorrelation), "a VAR" or "impulse responses" (lag by AIC, the first
    series ordered first, 90% bootstrap band), "local projections", "cointegration" (Johansen
    trace test) or "structural breaks" (the largest Chow statistic over dates, then Bai-Perron's
    break dates by BIC). They are also switches in *Open larger*. The larger view draws the
    response paths. All are descriptions of the sample, not forecasts or causal estimates. Ask for "year-on-year", "changes", "indexed" or "z-scores" to show the lines another way.
  - *Ready-made charts*, asked for by name or from *Charts and statistical tests* under the welcome
    line: Phillips curve, Taylor rule gap (the policy rate against r* 2% + inflation + 0.5 x
    inflation gap + 0.5 x output gap, with the central bank's own target), real policy rate, real 10Y
    yield, yield curve slope (10Y minus policy rate), r minus g (10Y yield minus inflation minus real
    growth) and leading indicator vs policy rate. Worked-out lines show where they stand against
    their own history.
  - *Across countries*: "scatter government debt against bond yields across countries" puts one point
    per country at its latest figure, fits a line, and names the countries furthest above and below it.
  - *Talk about it*: follow-ups such as "is that relationship stable over time?", "what about Mexico?"
    or "what does this mean for the next policy move?" keep the chart and add the test or the desk
    agents; with an AI model, the summary agent writes from the chart's test results like any other
    agent's figures.
  - *Open larger* shows the lead/lag and rolling-correlation charts, and lets you show the lines
    another way or switch tests on and off. *CSV* downloads the figures with their sources and credits (for a cross-country scatter, one row per country). *Save to
    Reports* keeps the chart with the Chart Agent's document under Reports > Council documents.
- *Saved research*: every brief and document is kept on this computer
  (`data/local/research.json`). Open, copy, send to Reports or delete from the list.
- *Run the full council*: nine desk agents debate the open country, then pause in the chat for your
  approval before the final report, which also appears in the chat. It needs Gemini or Ollama (Menu > Settings > AI model). If no model answers, the
  council gives no assessment and no verdict and says so; a desk whose model did not answer is left
  empty. Agent confidence is shown only when the model gave one.
- *Pin this conversation to the figures held now*: answers in the conversation keep using those
  figures even if the feeds refresh. *Use the latest figures* under the box unpins it.

**Snapshots and Re-run.** Every AI summary or explanation is pinned to a snapshot, shown folded
under the answer (`Snapshot 715d5502 · latest data · qwen2.5:32b`). Open it to see when the
question was asked, which data it used, the AI model, the temperature (0) and seed (42), short
hashes of the instructions, the prompt, the inputs and the answer, each agent document read, and
every figure with its source and period. *Re-run on this snapshot* sends exactly the same inputs
to the model set now and says whether the answer is the same word for word, or what changed and
why (a different model, changed app instructions, or the model itself). Snapshots are kept in
`data/local/snapshots/`, named in Menu > Audit log, written into saved and downloaded briefs
(under Method), and included in Menu > Settings > Backup. A snapshot edited after it was saved is not
re-run.

**Regression check.** `npm run council:regress` (with the app running) sends a fixed set of
questions with frozen agent answers (`docs/validation/council-regression/cases.json`) through
the same summary step, on your AI model, and checks each reading: for example that Brazil's
policy is read as tight, or that Egypt's debt is not called sustainable when its debt figures are
missing. It prints PASS or FAIL per case with the reason and saves the report in
`data/local/validation/council-regression.json`; each case is a snapshot you can re-run. When a
recorded baseline exists it also says whether the answers match it.

**Recorded baseline (real-model regression in CI).** `npm run council:record` runs the same set
on your referee model (qwen2.5:32b) on a private copy of the server and records every model
reply. Once those are committed, CI replays them and fails when a code change alters what the
model is asked or what the checked answers say. See
`docs/validation/council-regression/README.md`.

**Watch alerts.** Rules you set on the timing figures, for example "CFTC positioning percentile at
or above 90 for any country". There are no built-in thresholds, and a missing figure never
triggers. Rules are kept in `data/local/watch-rules.json`.

**Next two weeks.** Official rate decisions, CPI and GDP releases, elections, budget deadlines and IMF
reviews, each linked to its source. Below it, the next three elections, budgets and IMF dates in the
coming year (*Show all* for the rest), with countries where data and price disagree first.

**Release calendar.** Each country's brief shows *Next CPI release* and *Next GDP release*: the date of
the next inflation figure and of the next first estimate of quarterly growth, from the statistics
office's own published calendar, with the source. On 9 November 2026 the dates were read for the
United States, Canada, the United Kingdom, China (inflation only; its 2027 calendar is not out),
Japan and Australia; Mexico's inflation dates come from a secondary source. For the other G20
countries the row reads *Missing* with the reason: the office's calendar refused an automated reader,
builds its dates in the browser, asks readers to stay away (Turkey and Russia), or gave an error. A
date is never estimated from the usual release pattern. Menu > Data health > Calendar flags these
schedules too when they are running out.

---

## 2. Research

One page, three scopes, chosen at the top: **One country: <name>**, **Compare countries** and **My
holdings**. Every scope has the same four sections, so you learn the page once:

| Section | One country | Compare countries | My holdings |
| --- | --- | --- | --- |
| **Summary** | The brief | Where data and price disagree; growth and inflation | Book brief; the book |
| **Markets & signals** | MarketEdge | MarketEdge table; scenarios | Signals on your holdings |
| **Charts and tools** | Charts, As of, Replicate, Track record | Compare countries table | Import and edit holdings |
| **Sources** | What is live for the country | Each key figure, Live or Missing, per country | The same, for the countries you hold |

The section stays when you switch scope: from Brazil's *Markets & signals*, *Compare countries* opens
on markets for the whole watchlist. Click a country in Compare or My holdings to open it on its own;
*Back to Compare countries* (or *My holdings*) returns you. Research opens on the scope you used last.
On a phone the scopes read *<country> · Compare · Holdings*.

To keep each section to a screen or two, long sections are split up. **Summary**, **Sources** and **My
holdings** show one figure group at a time from a row of buttons; *Show all* shows every group.
**Markets & signals** for one country is in three parts: *Economy and policy*, *Markets and
positioning*, and *Risks and links*. **Compare countries** shows MarketEdge, scenario exposure and the
Fed balance sheet as parts, and *Where data and price disagree* lists four countries until you press
*Show all*. In **Charts and tools** for one country, the history chart comes first, figures with no
history fold into one line (*No history yet*), and the tools sit in a menu, *Tools for <country>*, in
eight groups: Debt and budget, Rates and prices, External and currency, Growth and forecasts, People
and development, Risks and shocks, Look back, and Learn and convert. Pick one tool and it opens below
the chart; the menu becomes a *Tool* list to switch tools, and *All tools* brings the menu back. Links
from Menu > Tools open the tool straight away. Nothing was taken out: every panel described below is
one of these tools.

### Compare countries

Your watchlist side by side. Opening it does not count as a visit for *Since your last visit*.
**Summary** holds the first and third panels below, **Markets & signals** the second, fourth and fifth,
**Charts and tools** the table, and **Sources** a grid of every country and key figure, each Live or
Missing with its reason.

**Where data and price disagree.** One line per country, biggest gap first: cheap or rich spread
against peers, policy rate against inflation, carry and currency valuation. Built from live figures
only. Stated rules for discussion, not trade advice.

**MarketEdge.** Your watchlist plus the US, China, Russia, UK, EU and India. Columns: 10Y yield,
spread over the US 10Y, 3-month and 12-month changes, CDS (your own data only), real FX
against its 10-year average, OECD leading indicator and last policy move. Sort by *Widest spread*
or *Moving most*. The screen makes no cheap or rich call: the old fit against the app's composite
risk score was never tested and has been removed.

**Growth and inflation.** Each country placed by the 6-month change in its OECD leading indicator
(right = picking up) and the 3-month change in its monthly inflation (up = rising), with a line on what
that quadrant means for policy. A country without both figures is listed with what is missing.

**Scenarios.** Who is most exposed to a Hormuz closure, a Taiwan blockade, tighter Russia
sanctions, and the last 12 months of commodity prices, from UN Comtrade trade shares, World Bank
Pink Sheet and EIA prices.

**Fed balance sheet.** The dollar liquidity backdrop from the Federal Reserve's weekly H.4.1 release
and the NY Fed, via FRED (no key needed): total assets, bank reserves, the Treasury General Account
and overnight reverse repos, in billions, each with its own date, its change over 4 and 52 weeks and
a two-year line. *Net liquidity* (total assets less the Treasury account less reverse repos) is a
market shorthand, not an official series; it shows only when all three have a value on the same
Wednesday. A series FRED does not answer for uses the last saved pull, with its dates, or reads Missing.

**Compare countries.** Tick countries and figures, then *Build table*. *Latest values* gives one cell per
country and figure, with its period underneath; hover for the source, or for the reason when it reads
Missing. *Full history* counts every observation; *Download CSV* saves either view, with unit, period,
source and the reason for every missing cell, ready for Excel, R or Stata.

---

### One country

Pick a country from the list at the top. **Refresh now** pulls every source for it again at once.
The sections are Summary (the brief), Markets & signals (MarketEdge), Charts and tools and Sources.

**Summary (the brief).** Three views of the open country, each a list of observations with the rule behind it:

- *Economist*: growth, inflation, debt, reserves and the external position. For EU members it also
  lists the latest European Commission business and consumer surveys (economic sentiment, industry,
  services and consumer confidence, employment expectations), each marked "EU business survey, not a
  PMI": the indexes are read against their long-term average of 100 and the confidence balances
  against three months earlier, from the copy the daily download saves (via Eurostat). The same
  surveys chart under Charts and tools.
  The group *Distribution and taxes* shows inequality (the Gini index), central government tax
  revenue as % of GDP, the split of revenue between taxes on income and profits, on goods and
  services and on trade, and the applied tariff on all products (weighted by imports, and a simple
  mean), all from the World Bank. Each shows its year. The Gini comes from household surveys run only
  every few years: the app looks back 15 years, says whether the survey measured income or
  consumption when the World Bank states it (a consumption Gini usually reads lower), and adds how
  old the survey is when it is more than five years old; with no survey in that time it reads
  Missing. Tax revenue is central government only, so it is lower than the IMF revenue figure under
  Fiscal and debt. Tariffs are yearly, so changes made since that year are not in them. All seven
  chart under Charts and tools, and the Fiscal & Debt Agent quotes them when they are live.
  The group *People* shows the share of people below the World Bank's three international poverty
  lines (the lowest line for extreme poverty, and the higher lines used for lower-middle-income and
  upper-middle-income countries), with the dollar amount a day as the World Bank names it, the survey
  year and whether the survey measured income or consumption. Like the Gini, poverty rates come from
  household surveys: the app looks back 15 years and reads Missing when there is no survey in that
  time. It also shows remittances received (money sent home by people working abroad, % of GDP),
  labour force participation and youth unemployment (the International Labour Organization's modelled
  estimates, which fill years without a survey with a model, and are labelled so), and the age
  dependency ratio (children and older people per 100 people of working age). All seven chart under
  Charts and tools. The Politics & Events Agent quotes the extreme poverty rate and youth unemployment;
  the FX Valuation Agent quotes remittances.
  Under *Fiscal and debt* the brief also shows interest payments as % of central government revenue
  (World Bank, with its year), the currency mix of the government's debt to foreign lenders and the
  average maturity of new loans from abroad (World Bank International Debt Statistics, which cover
  low- and middle-income countries only; the maturity is for loans taken that year, not the debt
  already owed). *Who holds government debt* splits general government debt between foreign official
  lenders, foreign banks, other foreign investors, the central bank, local banks and other local
  investors, from the IMF Sovereign Debt Investor Base for Emerging Markets and Developing Economies
  (about 136 countries, yearly, the latest year preliminary). The app does not ship this file:
  download wp1439.zip from
  https://www.imf.org/-/media/websites/imf/imported-datasets/external/pubs/ft/wp/2014/data/wp1439.zip
  and add it in Menu > Settings > Data files (saved in `data/local/imf-investor-base/`), which says at once whether it was read. For the United
  States, which it does not cover, the Treasury's figures on foreign holders (TIC) are in the FX
  Valuation Agent and Charts and tools.
  The *Trade* group shows what the country sells and buys abroad: the shares of goods exports and
  imports in fuel, ores and metals, food and manufactures (World Bank, with the year; the four groups
  leave out farm raw materials and unclassified goods, so they do not add up to 100%), net energy
  imports as % of energy use (a net exporter shows how many times its own use it produces; the World
  Bank stopped updating this for some countries, so an old year is said to be old), export
  concentration and the top five export markets (UN Comtrade). Export concentration is the app's own
  calculation, the Herfindahl index: the squared share of each of the 97 HS chapters in exports,
  added up, from near 0 (spread out) to 1 (one chapter), with the number of equal-sized product groups
  that would be as concentrated. The Hormuz scenario's working names the energy position, and the
  Global Spillover Agent quotes these figures.
  Under *Growth and inflation*, four rows show how pay and house prices are moving. *Wage growth,
  nominal* is the change in average monthly earnings of employees on the year before (ILOSTAT, the
  International Labour Organization's statistics); *Wage growth, real* takes out consumer price
  inflation for the same year (World Bank), so it shows whether pay buys more or less than a year
  earlier. The real figure is the app's own calculation and is labelled so. Many countries outside
  the OECD publish earnings only every few years, so the year can be old; growth reads Missing when
  the year before is not published or the ILO marks a break in the series. *House prices, real* and
  *nominal* are the BIS residential property price series, change on the same quarter a year
  earlier, for about 60 countries.

  The group *Sector balances and private debt* shows who in the economy is borrowing. Each part
  of the economy either saves more than it invests (a surplus) or the reverse (a deficit), as % of
  GDP. By accounting the three always add up: government balance + private balance = current
  account, and the rest of the world lends the country minus the current account. *Government
  balance* is the IMF figure for general government. *Private sector balance (remainder)* is
  households and firms together, worked out as the current account minus the government balance;
  because it is what is left over, it also takes in statistical errors, so read it as a rough guide.
  *Foreign balance* is the current account with its sign turned: positive means the rest of the
  world is lending to the country. All three use the same IMF year, or read Missing. *Household
  debt* and *Company debt* are credit from all lenders as % of GDP from the BIS (Bank for
  International Settlements), for about 40 economies, with the quarter.

  The group *Monthly activity* shows how the economy did last month, well before the quarterly
  GDP figure. *Industrial production* is the output of mines, factories and utilities; *Retail
  sales* is what shops sold; both show the change on a year earlier and on the month before.
  *Unemployment rate, monthly* gives the latest month and the rate a year earlier. The figures come
  from Eurostat (EU members and Turkey), the US Federal Reserve, Census Bureau and BLS, the UK
  Office for National Statistics and Brazil's IBGE; other countries read Missing. US retail sales
  are in dollars, so they include price rises. For Brazil the source does not say whether the
  series are seasonally adjusted, so no change on the month is shown. *Next monthly activity
  release* gives the next date from the office's own calendar where it could be read.

  Under *Fiscal and debt*, *Spending by level of government* and *Revenue by level of government*
  show how much goes through central government, state or regional governments, local governments
  and social security funds, each as % of GDP, and the share done by state and local governments.
  Money passed from one level to another is counted at both, so the levels add up to more than the
  general government total; the share is worked out from that sum and labelled so. The figures come
  from Eurostat and the IMF and are usually two or three years old. Countries that report only
  central government read Missing.
  The *Climate and energy* group shows greenhouse gas emissions per person (World Bank, from the EU's
  EDGAR database, leaving out land use and forests) and the renewable share of final energy use
  (World Bank), each with its year, and the energy mix: the shares of coal, oil, gas, nuclear and
  renewables in the country's energy supply, from Our World in Data's energy file, which uses the
  Energy Institute's Statistical Review. The Energy Institute allows private, non-commercial use
  only, so the daily run downloads the file to your computer once a week and the app never ships it;
  do not pass these figures on or use them commercially without the Energy Institute's permission.
  *Physical climate risk (ND-GAIN)* reads Missing: ND-GAIN states no licence for its scores.
- *Issuer*: market access, external debt falling due in the next 12 months (World Bank/IMF QEDS and
  IDS, BIS debt securities), distress tests and pricing against peers. For the United States it also
  lists the latest Treasury auctions (13- and 26-week bills, 2-, 5- and 10-year notes, 30-year bond):
  bid-to-cover, high yield, the indirect bidders' share and whether demand was stronger or weaker
  than the previous six auctions of the same term, from the copy the daily download saves (US
  Treasury Fiscal Data). The same auctions chart under Charts and tools as "Treasury auction
  bid-to-cover" and "Treasury auction high yield" for each term.
  The group *Debt relief and lending from China* shows, for every country: the IMF/World Bank risk
  of debt distress (low, moderate, high or in debt distress) with the date of the latest debt
  sustainability analysis, typed from the IMF's list (low-income countries only; others read "Not
  on the IMF low-income list"); whether it took part in the 2020-21 Debt Service Suspension
  Initiative (Missing until the World Bank's country table is typed in); whether it applied for a
  debt treatment under the G20 Common Framework (Chad, Zambia, Ethiopia and Ghana as of 2024); and
  official loan commitments from China's government and state banks, 2000-2021, from AidData's free
  Global Chinese Development Finance Dataset (version 3.0, summed per country and shipped with the
  app in `datasets/aiddata/`). The amounts are commitments when each loan was signed, not money paid
  out or still owed; short-term central bank swap drawdowns, refinancing and pledges are left out so
  a loan is not counted twice. For a newer AidData version, add its file (or .zip) in
  Menu > Settings > Data files (saved in `data/local/aiddata/`): it is read on this computer and wins over the shipped summary
  (`npm run aiddata:summary` rewrites the shipped file from it).
- *Official sector*: debt sustainability. Debt path under a baseline and standard shocks, the
  stabilising primary balance and r minus g. Run only when debt, primary balance, growth, inflation
  and the official 10Y yield are all live; otherwise it lists what is missing.

**Markets & signals (MarketEdge).** Under three headings, *Economy and policy*, *Markets and positioning* and *Risks and
links*. The country against its peers: policy
stance (tight, neutral or loose), the cycle clock (hiking, cutting or on hold and for how long; the
leading indicator phase and last turning point; next decision date), a policy rule check (the policy rate against a simple
Taylor rule: r* of 2%, inflation, half the gap to the bank's own target and half the IMF output gap
where the IMF publishes one; the term is left out and said so elsewhere), FX valuation, carry per unit of
volatility, CFTC futures positioning, US Treasury TIC holdings, IMF reserves and balance of payments,
world reserve currency shares (COFER), shock early warning and the signal track record. The same
readings across the watchlist are under Compare countries.

**Charts and tools.** Every figure that has a run of real observations, as a chart with its source, how often it
comes, the pull date and any gaps (named, never filled). Under the title each series says what it
measures and whose figure it is ("What it measures: General government gross debt...; Whose figure:
General government"), so two figures with the same name, such as government debt and public external
debt, are not mistaken for each other. It also says whether the series is seasonally adjusted and,
where it matters, how its points are formed (for example "Monthly average of daily spreads", or, for
the monthly activity index and the OECD leading indicator, that the GDP nowcast averages the three
months of each quarter and flags a month it had to forecast), whether it is real or nominal, its base
year where it has one, and its currency, including whether dollar amounts use market exchange rates or
purchasing power parity. Downloads carry the same labels as columns. Policy rate (BIS), monthly inflation, the OECD
leading indicator, CFTC positioning and TIC holdings come with their own history. The exchange rate
per US dollar comes daily from 1999 for the about 30 currencies the ECB publishes (ECB reference rates
via Frankfurter; first download in the background, also a step in Menu > Offline data); other
currencies keep the saved-pulls run and say why. Government debt,
primary balance, growth, IMF inflation, output gap, reserves (months of imports and USD), current
account, external debt, short-term debt and political stability come with every year the World Bank
or IMF WEO publish (saved in data/history/, refreshed weekly); IMF years from the current one on are
marked "IMF projection" and never shown as the latest figure. Any other figure gains one point per
weekly pull from the pull archive, each with what the source said that day. Click
a figure in the country header to open its history. *Show the numbers* lists every observation.
*Download this series* and *Download every series* save CSV files in long format (one row per
observation, with unit, frequency, source, the source that day and the pull date).
Figures with no history yet are listed with the reason.

**Gross financing need.** Research > Charts and tools shows, year by year, the deficit plus external public debt falling due, as % of GDP (IMF Fiscal Monitor, World Bank IDS and QEDS, IMF WEO GDP in dollars). Domestic debt falling due has no free source, so the total is labelled "at least": a lower bound. Years at or above 15% of GDP, the IMF market-access flag for emerging markets, are highlighted.

**Reserve adequacy.** Research > Charts and tools shows reserves in months of imports, against short-term external debt and against broad money, and reserves as a share of the IMF's reserve adequacy (ARA) metric for emerging markets. One term of that metric, other portfolio liabilities, has no free source, so the share shown is an upper bound: under 100% means short of the IMF floor for certain, above 100% does not prove adequacy. Both the floating and the fixed exchange rate weightings are shown.

**External sustainability.** Research > Charts and tools (G24) asks whether the country can keep paying what it owes abroad, from yearly figures the app already saves: external debt as % of GDP (World Bank International Debt Statistics over IMF GDP in dollars), a year of external debt service (principal and interest actually paid) against reserves and against exports, and the non-interest current account that would hold external debt steady, d × (i − g) ÷ (1 + g), using five-year averages of the interest rate actually paid on external debt and of the growth of GDP in dollars. The actual non-interest current account (the current account plus interest paid) is set beside it: below the level needed, the debt ratio would rise on those averages. Two parts read Missing with the reason: the current account norm (the IMF External Balance Assessment coefficients have no confirmed reuse terms) and the net international investment position (no cross-country series is downloaded yet). The World Bank's debt statistics cover low- and middle-income countries only; others read Missing. A description, not a forecast.

**Yield curve and financial conditions.** Research > Charts and tools (G25) shows the 10-year government bond yield (OECD monthly average, read from FRED) minus the central bank policy rate (BIS) for each month since 1990. Below 0 the curve is inverted: long-term rates sit under the policy rate, which has often come before recessions. The panel lists past inverted spells (start, end, lowest point) and, under Show years, the calendar-year average spread. The financial conditions index puts four figures on one scale: the policy rate, the 10-year yield, the 10-year spread over US Treasuries (left out for the United States) and the BIS real effective exchange rate. Each is a z-score against its own monthly history since 1990 and they are averaged with fixed equal weights, so a positive reading means conditions are tighter than the country's own average. The index is a description: the weights are not fitted and no forecast is made from it. Whether an inverted year comes before a fall in real GDP more often than usual is the pre-registered test yield_curve_recession (Menu > Models & validation); until it passes the panel shows no recession figure, and after it passes it shows only that test's historical hit rate. FRED covers OECD members and India; other countries read Missing with the reason.

**Full yield curves.** Research > Charts and tools (R11) shows every maturity of two government curves each day: the US Treasury par yield curve (1 month to 30 years; a par yield is the coupon at which a new bond of that maturity sells at face value) and the ECB euro area curve for all euro area central government bonds (3 months to 30 years; spot rates, the yield on a single payment at that date). Euro members open on the euro area curve, other countries on the US curve; the two buttons switch. The chart shows the published yields as dots, the app's fitted curve (Nelson-Siegel-Svensson: a level, a slope and two humps) and the curve about a month earlier. A table gives the level (10-year yield), the slope (10-year minus 2-year; below 0 the curve is inverted) and the curvature (twice the 5-year minus the 2-year and the 10-year) with their moves over one day and about one month in basis points (0.01 percentage points), and a chart their path over the saved year. For each maturity the last table gives the yield, its move on the day, and over three months the carry (the yield above the 3-month rate for a quarter) and the roll-down (the price gain if the curve stays where it is and the bond slides to a shorter maturity, from the fitted curve). Carry and roll-down are before costs and financing; a description, not a trade signal. The daily step world:curves downloads both curves (at most every 6 hours) and keeps about 320 business days in data/live/yield-curves.json.

**Data surprises.** Research > Charts and tools (R9) sets each release against an expectation that was published before it came out, so the gap is what forecasters or the market did not know. Brazil: the IPCA on the month against the median of the BCB Focus survey for that month, from the last survey dated on or before the 7th of the following month (IBGE publishes around the 10th). Euro members: euro area HICP inflation on the year against the ECB Survey of Professional Forecasters' one-year-ahead mean, for the month that forecast is for (the January round targets December of the same year, April March of the next year, July June, October September). United States: CPI on the month (BLS, to one decimal) against the mean the Kalshi CPI market implied in the last snapshot the daily run saved before the day the BLS figure first appeared; snapshots start with your first daily run, so US surprises build up from then, and Kalshi's terms allow only personal, non-commercial use. For the United States the panel also races the market against the simplest rule, the previous month's BLS figure carried on: the root mean square miss of each and how often the market was closer; under 12 scored months it says there are too few to lean on. Countries whose GDP nowcast is on the forward record: published GDP growth against the app's own nowcast recorded before it. The surprise is the outturn minus the expectation; the scaled figure divides it by the spread (standard deviation) of the earlier surprises in the same series, and reads Missing until there are 8. A description, not a trading signal. The daily step world:surprises downloads the inputs (at most every 6 hours) into data/live/surprise-inputs.json.

**Inflation surprise index.** Under the data surprises, and as a card on Today for Brazil, the euro area and the United States (R10), one number sums up recent inflation surprises: the scaled surprises released by each month end, averaged with each counting half as much every 90 days, none older than a year, at least 3 needed (otherwise Missing). Above 0 means inflation has lately come in above what forecasters or the market expected. It is a description, not a signal. Its test was written and locked on 17 November 2026, before the index was shown or run (`docs/validation/pending/surprise_index.json`): whether a reading above +0.5 is followed by a policy rate rise within three months more often than usual. It runs only once 60 month ends qualify, which with three central banks will take years.

**Inflation drivers.** Research > Charts and tools (G26) sets headline inflation (everything people buy) beside core inflation (everything except food and energy) and the annual change in food and energy prices, with the same month a year earlier. Food and energy swing with harvests and world oil prices; core moves more slowly and shows the trend central banks watch. The panel says whether core is rising, easing or steady (a change of 0.5 points or more over 3 months counts as a move). For EU members it also shows roughly how many points food, energy and the rest add to headline: Eurostat's item weight for that year divided by 1000, times each part's annual rate. This is an approximation of Eurostat's exact method, so the small gap to headline is shown. Sources: Eurostat HICP for EU members, BLS consumer prices (read from FRED) for the United States, and OECD consumer prices for other OECD members. The BLS and OECD series come without weights, so contributions read Missing there; countries none of these sources cover read Missing with the reason. Show the last 24 months lists every part month by month. A description, not a forecast.

**Growth accounting.** Research > Charts and tools (G27) splits real GDP growth over each ten-year period into four parts: more capital (machines, buildings, roads), more hours worked, a better-educated workforce (the Penn World Table's human capital index, from years of schooling and what schooling earns), and the rest, called total factor productivity (TFP): how well all of these are used. The split is GDP growth = α × capital growth + (1 − α) × (hours growth + human capital growth) + TFP, where α is the share of income that goes to capital (one minus the labour share). TFP is what is left over, so it also holds measurement error. The chart stacks the four parts for each period with a dot at GDP growth; the table gives the numbers and the capital share, and Download CSV saves them. The figures come from the Penn World Table (CC BY 4.0, Groningen Growth and Development Centre), read once per edition into data/local/pwt/: the app downloads the edition's workbook the first time, or you can put the .xlsx there yourself. Where the table has no hours, labour is persons engaged and the row says so. A description of the past, not a forecast.

**Banks and the government.** Research > Charts and tools (G28) shows how tied a country's banks and its government are to each other. The link runs both ways: if the government gets into trouble, banks that hold much of its debt lose money; if banks get into trouble, the government may have to rescue them. The table gives each figure with its year and source: bank assets in % of GDP (how big banks are against the economy), bank claims on the central government in % of GDP and as a share of bank assets, domestic banks' share of government debt (from the IMF investor base workbook you put in data/local/imf-investor-base/, which covers emerging and developing economies only) and that share in % of GDP, bank capital to assets (how much loss banks can take) and non-performing loans (loans unlikely to be repaid). The bank figures come from the World Bank, which takes several of them from the IMF Financial Soundness Indicators; they are yearly and often a year or two behind, and they also show under Charts and tools. The share of bank assets in state-owned banks and the government's contingent liabilities (guarantees, public-private partnerships, state firms) read Missing with the reason: no free source the app may use publishes them for every country. A description, not a score.

**Debt restructuring calculator.** Research > Charts and tools (G29). When a government cannot pay its bonds, it usually offers bondholders a new bond in exchange for the old one: a smaller face value, a lower coupon, more years to maturity, or years at the start when only coupons are paid (grace years). You type both bonds (face value, coupon, years to maturity, grace years) and one to three discount rates, for example the yield the new bond is expected to trade at. The table shows what each bond is worth today at each rate and two measures of the investors' loss: the NPV haircut, 1 − value of the new bond ÷ value of the old bond at the same rate (Sturzenegger and Zettelmeyer 2008), and the market haircut, 1 − value of the new bond ÷ face value of the old one (also used by Cruces and Trebesch 2013). The face cut is shown beside them. Payments are once a year, with principal repaid in equal parts after the grace years; grace one year short of maturity makes a bullet bond. Past-due interest, fees and extras such as GDP warrants are not counted. Show the payments lists what each bond pays each year, and Download CSV saves the terms, the haircuts and the payments. Every field starts blank and nothing comes from data: the result is the arithmetic of the terms you type, and it moves a lot with the discount rate you choose. The smaller calculator that used to sit in Model sandboxes now points here.

**Who pays for a policy.** Research > Charts and tools (G30) shows who carries a tax or spending change, split into five groups of people of equal size (fifths), from the poorest to the richest. You choose whether households pay (a tax rise or a spending cut) or gain (a tax cut or a spending increase), type the size in % of GDP, the share of the change each fifth carries (they must add up to 100) and where those shares come from: a published incidence study, such as a CEQ Institute assessment for the country. The app has no incidence shares of its own, so the panel starts empty. For each fifth it shows the amount in % of GDP, the share of income that fifth holds (World Bank household surveys, the latest year with all five shares) and the ratio of the two: 1 means the fifth carries the same share of the change as of income. A payment that takes a bigger multiple of the poorest fifth's income share than of the richest's is regressive (it weighs more on poorer people); the opposite is progressive; within 0.1 it is about proportional. For a gain the reading flips. Beside the table are the Gini index, tax revenue and its split by type, and poverty rates. Some surveys measure consumption rather than income, and the result covers only who pays at first, not how people change what they do.

**Central bank word count.** Research > Charts and tools (G31) shows how hawkish (leaning towards higher interest rates) or dovish (leaning towards lower ones) a central bank's statements read. It counts two-word phrases from a fixed, published dictionary: Apel and Blix Grimaldi (2012, Sveriges Riksbank Working Paper 261). A phrase is a hawkish word (increasing, increased, faster, stronger, higher, or fast, strong, high) or a dovish one (decreasing, decreased, slower, weaker, lower, or slow, weak, low) directly followed by inflation, cyclical position, growth, price, wage, oil price or development, with any ending ("higher inflation expectations" counts). The net index is (hawkish − dovish) ÷ (hawkish + dovish) + 1: 0 when every phrase is dovish, 1 when they balance, 2 when every phrase is hawkish. The same text always gives the same count, and no AI reads it. The app downloads no statements: save each one yourself as a text, Markdown or web page file whose name starts with its date (for example 2026-10-29.txt) in data/local/cb-statements/ followed by the country code (data/local/cb-statements/USA/). The panel lists each statement with its counts and most frequent phrases and draws the net index over time; the box below it counts any text you paste, without saving or sending it. The dictionary was built for the Riksbank's minutes, it reads English only, and it counts words, not meaning ("not higher inflation" still counts as hawkish), so it describes wording and is not a tested signal.

**Dollar funding stress.** Research > Charts and tools (PB4) shows two signs that a country may have trouble getting US dollars. The first is the US dollar loans and bonds owed by its companies, government and households (everyone except banks), from the BIS global liquidity indicators, in US$ billions and as a change on a year earlier. The second is the Federal Reserve's dollar swap lines, from the New York Fed: dollars the Fed has lent to foreign central banks so they can lend them on to their banks, added up each Wednesday for all central banks, and for the country's own central bank when it has used one. Heavy use marks acute stress, as in late 2008 and March 2020. The cross-currency basis, a market measure, is not included because it needs paid data. Data health rows bis_usd_credit and nyfed_swaps show whether the sources answered.

**Weather at the capital.** Research > Charts and tools (W1) shows monthly weather at the country's capital from NASA POWER, from 1981 to the latest month NASA has published: the average temperature in °C, how much warmer or colder each month was than the same month averaged over 1991-2020, the month's rainfall in mm, and rainfall as a % of that month's 1991-2020 average (100 is normal, 50 half the usual rain). Each figure is for one grid cell about 50 km across at the capital, not an average over the whole country, and the source line names the city and its coordinates. A month needs 25 of the 30 years 1991-2020 for an average; otherwise the comparison reads Missing. NASA asks to be cited with the service, version and date of access; no key is needed. Data health row nasa_power.

**Weather across the country.** Beside the capital series, Charts and tools (W2) shows temperature and rainfall averaged over the whole country, month by month since 1901, from the World Bank Climate Change Knowledge Portal (CRU TS data from the Climatic Research Unit, University of East Anglia; CC BY 4.0). The same comparisons are shown: degrees warmer or colder than the same month's 1991-2020 average, and rainfall as a % of normal. CRU TS is built from weather station and rain gauge records and published once a year, so the latest year comes later than the capital series; where stations are few it is filled from nearby ones, so remote areas carry more error. The source line names the CRU version. Data health row wb_cckp.

**Long food price history.** Charts and tools (W3) charts the World Bank Pink Sheet monthly prices of rice (Thai 5%), wheat (US hard red winter), maize and soybeans back to 1960, in US dollars per tonne as published (not adjusted for inflation), so food price spikes can be set beside the weather series. Other Pink Sheet prices keep the last 60 months.

**Parametric insurance: trigger designer.** Charts and tools (I5) lets you sketch a parametric cover, the kind that pays from a measured number instead of an assessed loss, and see what it would have paid in the past. Pick an index (rainfall or temperature averaged over the country since 1901 or at the capital since 1981, or the world price of rice, wheat, maize or soybeans since 1960), the season (the months it covers; a season across the new year counts in the year it ends), whether it pays when the index is low (drought) or high (heat, flood, price spike), the trigger where payment starts, the exit where it reaches the full cover, and the cover amount. The panel opens on the wettest four months (hottest three for temperature, the whole year for prices) with a trigger passed about 1 year in 5 and an exit about 1 in 20; *Set from history* puts those back after you change the season. The payout rises in a straight line from the trigger to the exit. The panel then replays the design over every complete past season: how many paid (about 1 year in how many), the average yearly payout as % of the cover (the burn cost), its standard deviation, the largest payout and its year, the same since 1991, and a table of the years that paid (or every season). When the years since 1991 differ a lot from the whole record it says so, since a changing climate or market makes old years a weaker guide. Burn cost is the expected payout before any loading for costs and capital, so it is not a premium; the index is also not the loss a farmer or government suffers (basis risk). Under the burn analysis, *Fair price* (I6) turns the burn cost into a price: pick the loading as a % of the expected payout (30% to start) or as k standard deviations of the yearly payout (k = 0.5 to start; this charges more for covers that pay rarely but in full), and whether to price on the whole record or the years since 1991. It shows the price as % of the cover a year (the rate on line) and in money, the multiple of the burn cost, and a 90% range for the burn cost from the number of seasons in the record. A price above the whole cover is capped at 100% with a note, and a design that never paid says that a price of 0 does not mean no risk. It is a teaching price from the record alone; real quotes also reflect reinsurance markets, taxes, brokerage and the insurer's own models. Below the price, *How rare is it?* (I3 and I4) says how often the trigger and the exit are passed, both from the record (the r-th most extreme of n seasons counts as about 1 year in (n + 1)/r) and from an extreme value curve (a GEV distribution fitted by L-moments, on the low tail for a cover that pays when the index is low). A table gives the season passed about 1 year in 2, 5, 10, 20, 50 and 100 from the record and from the curve, with a 90% range from refitting on resampled records; levels longer than the record are marked as extrapolation. It also gives the burn cost from the fitted curve, which gives weight to bad years the record may be too short to hold, and a check of how many past seasons passed the fitted 1-in-10 level against the number expected. The fit needs at least 20 complete seasons. Last, *Basis risk* (I7) asks whether the cover pays in the bad years. With no farm or budget loss records in the app, a second measure of the same weather stands in for the loss: rainfall over the whole country for a cover on the capital, and the other way round (temperature the same; world prices have no second series). Over the seasons both hold, the worst 1 in 5 of the second series count as bad years; the panel shows how many the cover paid in, how many it missed (the case that hurts the insured most), how many payouts came in years that were not bad, the rank correlation of the two indexes, the average payout gap against the same design on the second series, and the missed years. It is a lower bound on basis risk: real losses also depend on crops, timing, prices and local conditions.

**Tropical cyclones.** Charts and tools (I8) shows the hurricanes, typhoons and cyclones (the same kind of storm, named by ocean) that passed near the country since 1980, from IBTrACS, NOAA's archive of every tropical cyclone track in every ocean, merged from the regional warning centres (for the North Atlantic and East Pacific these are the US National Hurricane Center's HURDAT2 tracks). The file is large, so nothing is downloaded until you press *Download storm tracks from NOAA*; the app keeps only the tracks it needs in data/live/ibtracs/ and offers a new download after 30 days. You can instead save an IBTrACS v04 CSV from https://www.ncei.noaa.gov/products/international-best-track-archive in data/local/ibtracs/, and the app reads that. Pick a distance (50, 100 or 200 km): a storm counts when its centre passes within that distance of the country's borders with tropical storm winds (34 knots) or more there, and its strength is the highest wind within that distance on the Saffir-Simpson scale (hurricane strength from 64 knots, major from 96). The panel gives the number of storms, hurricanes and major hurricanes, how many crossed the country, the share of seasons with at least one of each (about 1 season in how many), the strongest storms with their closest distance, and every season. The distance of the centre is not the reach of the winds (large storms do damage much further out), wind at sea is not damage on land, and about 45 seasons is a short record for the rarest storms. IBTrACS is open for research; cite Gahtan et al. (2024), IBTrACS v04r01, NOAA NCEI, doi:10.25921/82ty-9e16. Data health row ibtracs.

**Central bank assets.** Research > Charts and tools (PB3) shows the total assets of the country's central bank from the BIS: as % of a year of GDP, which lets you compare countries, and in US$ billions. A fast rise usually means the bank is buying bonds (quantitative easing), lending to banks in a crisis or building reserves; a fall means it is shrinking its balance sheet. The dollar figure also moves with the exchange rate. Data health (row bis_cb_assets) shows whether the BIS answered.

**Exchange rate regime.** Research > Charts and tools (PB1) shows how a country's currency is run in fact, month by month, as classified by Ilzetzki, Reinhart and Rogoff from market and parallel exchange rates: the coarse code (1 peg, 2 crawling peg or narrow band, 3 managed floating or wide band, 4 freely floating, 5 freely falling, 6 dual market with no parallel data) and the fine code (1 to 15). It can differ from what the central bank announces. The authors ask for a citation and state no licence, so the app ships none of it: download the monthly "Exchange rate regime classification" workbook from www.ilzetzki.com/irr-data and add it in Menu > Settings > Data files (saved in `data/local/irr/`), which says at once whether it was read (Data health row irr_file too).

**Fiscal rules.** Research > Charts and tools (G35) shows the fiscal rules that bind a country. A fiscal rule is a lasting limit on the government's budget, such as a ceiling on debt or a floor under the deficit. Two kinds are shown. *Limits set by treaty*: for the 27 EU members, a deficit of at most 3% of GDP and debt of at most 60% (Treaty on the Functioning of the European Union, Protocol 12); for the eight WAEMU members in West Africa, an overall balance including grants of at least −3% of GDP and debt of at most 70%; for the six CEMAC members in Central Africa, debt of at most 70%. Each is checked against the latest year before the current year in the saved IMF figures (IMF projections are never used), with the room left: the limit minus debt, or the balance minus the limit; negative room means the limit is missed. The treaty bodies test their own figures (Eurostat, WAEMU, CEMAC), which can differ a little from the IMF ones, and the EU debt rule also accepts debt above 60% that is falling at a satisfactory pace, which the app does not judge. CEMAC's balance rule uses a reference balance that sets aside part of oil revenue; no series the app reads measures it, so it reads Missing. *National rules* come from the IMF Fiscal Rules Dataset, 1985-2024: which kinds of rule are in force (expenditure, revenue, budget balance, debt) and since when, plus the file's other columns as written. The IMF has not confirmed reuse terms, so the app ships none of it: download the Dataset (XLSX) from the IMF's Fiscal Rules Dataset page and add it in Menu > Settings > Data files (saved in `data/local/imf-fiscal-rules/`), which says at once whether it was read. Their numeric limits are described only in the IMF's text, so national rules are listed, not checked against figures. A description, not a score.

**Remittances.** Research > Charts and tools (PA1) shows the money people working abroad send home. For many lower-income countries it is the largest money coming in from outside. The panel gives the latest year the World Bank publishes, in US dollars and as % of GDP, and sets it beside exports of goods and services, net foreign direct investment inflows and net development aid received in the same year, saying how many times larger or what share it is (no comparison when investment was a net outflow). A table shows the last ten years of all four. *Years exports fell* lists each saved year exports dropped and how remittances moved the same year; moving together is not proof that one caused the other. *Cost of sending* is the World Bank's average total cost of sending the equivalent of US$200 to the country, against the UN goal of below 3% by 2030; countries the World Bank's survey does not cover read Missing. For countries many migrants work in, the money they send abroad is shown too. All figures are World Bank World Development Indicators (CC BY 4.0), saved with the country's history; money sent outside banks is often not counted.

**Financial inclusion.** Research > Charts and tools (PA5) shows who has an account at a bank, another financial institution or a mobile money service, from the World Bank's Global Findex survey (about every three years): all adults, women and men, and the poorest 40% and richest 60% of households, as bars, with the gap in points between each pair in the same survey and the change since the previous survey. Below, bank branches and cash machines per 100,000 adults (IMF Financial Access Survey) and credit from domestic banks and other lenders to households and firms as % of GDP. Where few people have accounts or loans, interest-rate changes reach fewer households and cash transfers are harder to pay out. Mobile money accounts count, so a country can have many accounts and few branches. World Bank figures (CC BY 4.0) saved with the country's history; countries the survey has not covered read Missing.

**Population outlook.** Research > Charts and tools > People and development (PP1) shows how many people live in the country and how its age mix is changing: population, children under 15, people of working age (15-64), people aged 65 and over, births per woman and the share living in towns and cities, for the latest year and for 2030 and 2050. Below the table: how much the population grows or shrinks by 2050, whether the working-age share is still rising (more workers for each child and older person, which helps growth if there are jobs) or already past its peak, the year people aged 65 and over reach 14% of the population (what the UN calls an "aged" population), when fertility falls to 2.1 births per woman (the rate that keeps a population the same size, before migration), and net migration with its five-year average. The figures come from the World Bank's Population estimates and projections, which republish the UN World Population Prospects (CC BY 4.0), and are saved with the country's history. 2030 and 2050 are UN projections (medium variant), not counts, and are marked "UN projection" in charts and downloads.

**Poverty detail.** Research > Charts and tools > People and development (PP2) adds what the three international poverty rates leave out. Below the national poverty line: the share of people under the line the government itself uses, with the previous survey (each country sets its own line, so compare countries with the international lines). How far below the line: how far short of the lowest international line the average poor person lives, worked out as the poverty gap divided by the poverty rate of the same survey; the deeper the shortfall, the more it costs to lift people out. People on less than half the median income (relative poverty). Average daily income or consumption per person for everyone and for the poorest 40%, in 2021 purchasing power parity dollars. Whether the poorest 40% are catching up: their yearly income growth over about five years against everyone's. And the shares of income going to the poorest and richest tenth, with how many times more the richest tenth gets (household surveys miss most of the very highest incomes, so the true gap is usually wider). All from the World Bank Poverty and Inequality Platform (CC BY 4.0), saved with the country's history; each line names its survey year and says when the survey is more than five years old.

**Health, education and basic services.** Research > Charts and tools > People and development (PP3) shows three short tables. Health: life expectancy at birth, children who die before age 5 (per 1,000 births), mothers who die in pregnancy or childbirth (per 100,000 births), children under 5 who are too short for their age (stunted, a sign of long-term undernutrition), children vaccinated against measles, the WHO index of essential health services (0 to 100), health spending as % of GDP and the share of it households pay out of their own pocket. Education: primary and lower secondary completion, children of primary age out of school, children who cannot read a simple text by about age 10 (learning poverty), adults who can read and write, and government spending on education. Basic services at home: electricity, basic drinking water (a protected source within 30 minutes) and a basic toilet not shared with other households. Each row shows the latest year, the year closest to ten years earlier, and the change, marked better or worse for people; spending is shown but not judged, since more spending does not always mean better results. Figures older than 15 years are listed as Missing. All from the World Bank's copies of WHO, UNICEF, UN and UNESCO figures (CC BY 4.0), saved with the country's history.

**Displacement.** Research > Charts and tools > People and development (PP4) shows, from UNHCR, the refugees and asylum seekers the country hosts and how many that is per 1,000 residents, people forced from their homes who stay inside the country (internally displaced people UNHCR protects or assists; people displaced by floods or storms are often not counted), and the country's own refugees and asylum seekers living abroad. Each line shows the end-of-year count and the count about five years earlier; refugees who returned home and stateless people are listed when UNHCR reports them. Large numbers put pressure on budgets, jobs, housing and services, and often bring aid. The figures download for each country when the panel opens (UNHCR updates them yearly; the app asks again after a week) and are saved in data/live/unhcr.json. UNHCR publishes them under CC BY 4.0 and asks that its terms page be linked when the data is shared; the link is under the panel.

**Commodity prices and terms of trade.** Research > Charts and tools (PA3) shows how the latest world prices of oil, metals and food bear on the country, given what it sells and buys abroad. A table gives, for fuel, ores and metals, and food, the share of goods exports and of goods imports (World Bank, from UN Comtrade, latest year with all three), and how the World Bank's monthly Pink Sheet prices for that group moved over 1 and 12 months. Each group uses a simple average of a few world prices: fuel the average crude oil price; ores and metals copper, iron ore, aluminium and nickel; food maize, wheat, soybeans, palm oil, sugar, coffee and cocoa. *Effect, % of GDP* is the app's calculation: the export share times goods exports as % of GDP times the 12-month price move, minus the same for imports, all trade figures from one year. It says roughly how much more or less money comes in over a year if prices stay where they are and quantities do not change; it is not a forecast, and the country's own basket can differ. The panel also says whether these three groups make up more than 60% of goods exports, the line UNCTAD uses for a commodity-dependent country (farm raw materials and gold are left out, so the true share can be higher), and shows the World Bank terms of trade index (export prices over import prices, 2015 = 100) with its change over one and five years. Countries with no figures read Missing with the reason.

**Aid received.** Research > Charts and tools (PA4) shows the development aid the country receives from other governments and international bodies: grants and loans on easy terms, less repayments, so a year can be negative. It gives the latest year the World Bank publishes, in US dollars and against national income (GNI), central government spending, imports and investment, and per person, all for that same year; the change on the year before; a table of the last ten years; and how far the latest year is below the highest of them. *Six large donors* lists net aid from the United States, Germany, the United Kingdom, France, Japan and EU institutions in the latest year with a figure, with each one's share of all aid received that year; other donors, the World Bank, regional development banks and UN agencies are not listed one by one. The figures come from the OECD Development Assistance Committee as the World Bank republishes them (CC BY 4.0) and are published a year or more late, so a recent cut by a donor may not show yet. Countries that do not receive aid read Missing.

**World Bank projects.** Research > Charts and tools (R5) lists the World Bank projects under way in the country, largest first: roads, schools, clinics, power, budget support. For each it gives the amount committed in US$ millions, the board approval and planned closing dates, and how much of that planned time has gone. For IDA credits and grants (the World Bank's fund for the poorest countries) it also gives the share of the committed amount paid out so far, after cancellations, and a total paid out and still to pay. A project is marked *paying out slowly* when a quarter or more of its time has gone and the share paid out is more than 25 points behind; budget support loans pay out in one or two parts and are never marked. Projects often pay out slowly in their first years, so the mark is a reason to look closer. IBRD loans to middle-income countries have no paid-out figure yet, and other donors are not included. Both lists come from the World Bank (CC BY 4.0) with the daily download once a week; until the first download the panel reads Missing.

**Budget execution.** Research > Charts and tools (R4) is for ministry and treasury staff who track spending during the year. Load a CSV file with one row per budget line and month: the line name (a ministry or programme), the approved budget for the year, the month (YYYY-MM) and the amount spent that month. Click *Download the template* for an example. Say which month the fiscal year starts in, the unit (for example "KES million") and where the figures come from. The panel takes the fiscal year that holds your latest month and shows, for each line, the share of the approved budget spent so far next to the share of the year gone. A line more than 10 points behind is marked *behind*, more than 10 points ahead *ahead*. Months with no figure are listed, never filled in. The year-end figure assumes spending carries on at the same pace and is shown only when no month is missing; it is a straight line, not a forecast. Your file stays on this computer in data/local/budget-execution/ and is never sent anywhere; you can replace or delete it at any time.

**Regional figures.** Research > Charts and tools (R6) shows how far apart the regions of a country are, because a country can grow while some regions fall behind. The first table gives output per person in each region (from DOSE, a dataset of figures published by national statistics offices, in US dollars at 2015 prices) and how far each region sits above or below the national figure. The summary says how many times richer the richest region is than the poorest, how far regions differ from the national figure on average, and whether that gap has narrowed over ten years. For EU and EFTA countries a second table gives Eurostat's GDP per person in purchasing power standards and the unemployment rate for each region. GDP is counted where people work, so capitals with many commuters look richer than the income of those who live there. A third table gives the Human Development Index by region if you download the subnational HDI CSV from globaldatalab.org and add it in Menu > Settings > Data files (saved in data/local/gdl/); its terms allow non-commercial use only, so the app never downloads or ships it. Regional figures come out late, so read them as a picture of a few years ago; regions with no figure are left out, never filled in.

**Start here (Markets and trading off).** When Markets and trading is switched off in Settings > On and off switches, a country's Charts and tools shows four buttons above the tool menu: Growth, Inflation, Government debt and Exchange rate. Each opens that history chart with its source. The full list of tools is folded under *All tools*, one click away.

**Can it be carried out.** Research > Charts and tools > Debt and budget sets out, before a tax or spending measure, what a public finance economist asks first: how much tax the central government collects in % of GDP and how that compares with the figure the World Bank publishes for countries at the same income level; what the tax falls on (income and profits, goods and services, trade); whether the government spends the budget it approves (PEFA PI-1); and how much of the workforce is informal (ILOSTAT, UN goal 8.3.1), and so hard to tax or to reach through payrolls. Each row shows its source and year, or Missing with the reason. Revenue and spending by level of government, and tax administration, read Missing until their sources are checked or their terms are confirmed. It describes; it does not estimate how much more the country could collect.

**Budget credibility.** Research > Charts and tools (R3) shows whether the government spends the budget parliament approved. For each year it gives spending as % of the budget first approved for that year, with interest and spending paid for by outside project loans and grants left out, and how far that is from 100%. Each year gets a PEFA band: A within 5% of the budget, B within 10%, C within 15%, D further. When the latest three years are all published, a grade on the PEFA rule follows (the best band reached in at least two of the three years); the app works it out from the published figures, so it is not the official PEFA score. The figures come from PEFA assessments as the World Bank publishes them for UN goal 16.6.1 (CC BY 4.0), so most countries have only the years an assessment covered, and countries never assessed read Missing.

**Food prices and food security.** Research > Charts and tools (PA2) shows four things. *Food price inflation*: how much food prices rose against the same month a year earlier, beside all prices, the gap between them, the last twelve months and the highest food rate of the last two years. It comes from the FAOSTAT Consumer Price Indices (FAO), which the app reads only from a file you save: FAO's statistical databases are CC BY 4.0 by default, but this table is built from IMF, OECD and national figures, so the app ships none of it until its terms are confirmed. Open https://www.fao.org/faostat/en/#data/CP, choose Bulk downloads, "All Data" (or "All Data Normalized"), and add the .zip in Menu > Settings > Data files (saved in data/local/fao-cpi/). Values FAO flags as estimated or imputed are left out. *Hunger and food insecurity*: undernourishment, moderate or severe and severe food insecurity (FAO estimates as the World Bank publishes them, three-year averages). *Food bought from and sold abroad*: food as a share of goods imports and exports, and net food imports as % of GDP for the same year; a net importer pays more when world food prices rise. *World prices of staple foods*: World Bank monthly prices of rice, wheat, maize, soybeans, palm oil and sugar over 1 and 12 months; local prices also move with the exchange rate, transport and harvests. Gaps read Missing with the reason.

**Natural disasters.** Research > Charts and tools (PA6) shows how often floods, storms, droughts, earthquakes and other natural hazards have hit the country since 2000, from EM-DAT, the international disaster database of CRED at UCLouvain. EM-DAT's terms do not allow the data to be passed on, so the app ships none of it and downloads none of it: create an EM-DAT account at https://public.emdat.be (free for non-commercial use by universities, non-profit research bodies, public bodies and the media; other users need a paid licence from CRED), download the public table as .xlsx and add it in Menu > Settings > Data files (saved in data/local/emdat/). The panel shows the number of events, deaths and people affected by type, yearly averages (with people affected as a share of the population), the last ten years with damage as % of GDP that year, and the five events that affected the most people. EM-DAT lists an event only when 10 or more people died, 100 or more were affected, a state of emergency was declared or international help was requested, so smaller events are not counted; many events report no damage figure, so the damage shown is lower than the real cost. Years before 2000 are left out, as EM-DAT advises. Cite it as the panel shows, for example "EM-DAT data, 2026, www.emdat.be". Under the tables, *Loss model* (I1 and I2) works on one type of disaster at a time (or all of them): it lists every year since 2000 with the events, the events that report damage, damage at today's prices and damage as % of GDP that year, then splits the yearly loss the way insurers do, into how many damaging events happen in a year (frequency) and how large each one is (severity). The count is a Poisson count, or a negative binomial when the yearly counts vary more than 1.5 times their mean, which means bad years come in clusters; the panel gives the chance of at least one damaging event in a year. Damage per event is a lognormal curve, with the median, the average, the event passed 1 time in 10 and 1 in 100, and a check of the curve's 1 in 10 event against the record's. 20,000 simulated years then give the average yearly loss and the loss passed 1 year in 10, 50 and 100, in money and as % of the latest GDP. The model needs at least 5 events with a damage figure. Because many events report no damage, the losses are understated, and 1 year in 100 is far beyond a record of about 25 years, so read it as a rough size, not a forecast.

**Crisis early-warning.** Research > Charts and tools (G23) shows where the country stands on the measures that have often come before banking crises, from the BIS figures the app already downloads: the credit-to-GDP gap against the Basel III lines (a countercyclical capital buffer starts above 2 points and is full at 10), the spells when the gap was above 10 points (start, end and peak), the change in private credit to GDP over three years, and the private debt service ratio and real house price growth against their own average over every quarter the BIS publishes (no threshold is set for these two). It gives no probability. It reads *Not validated*: whether a gap above 10 points comes before a systemic banking crisis more often than usual is the pre-registered test `crisis_warning` (written 11 November 2026, docs/validation/pending/), and its runner waits until the licence for the crisis dates (Laeven and Valencia, IMF) is confirmed. Countries the BIS does not cover read Missing with the reason.

**Debt fan chart.** Under Debt sustainability, a fan shows where debt could go over five years if the past shocks to growth, inflation, interest and the primary balance repeat: 2,000 paths drawn from whole past years around the IMF baseline, with the 10-90 and 25-75 percentile bands, the median and the share of paths ending above today's debt. It needs 10 past years with all four figures; otherwise it says what is missing. One sentence under the chart says how often the 10-90 band held the outcome when the fan was rebuilt on past IMF editions: from this computer's coverage test when it has run, else from the project's published run (66% at 1 year down to 48% at 5 years, against about 80% if the band were right; most misses above the band).

**Inflation after rate changes.** Research > Charts and tools shows how inflation has moved in the 0 to 24 months after a one-point policy rate change, estimated by local projections on the monthly CPI and BIS policy rate history, with 90% bands. It is a record of co-movement, not the effect of policy: central banks raise rates when they expect inflation to rise, so the first months often show inflation going up.

**Policy rules.** Research > Charts and tools sets the policy rate against five standard rules on the same inputs (Taylor 1993, balanced approach, inflation only, inertial, first difference), with each rule's formula and prescription, the range they span and whether the policy rate sits above, below or inside it. The neutral real rate is fixed at 2% (Taylor's), and the panel says how each rule shifts if it is lower.

**Costed options.** Under Debt sustainability, a table shows four stated options (tighten 0.5, 1 or 2 points of GDP, or loosen 1 point) against the baseline: debt five years out, the change against the baseline and the output lost, each on the low and high end of the IMF's multiplier range for the country's group. When a tightening would push debt/GDP up in the first year because output falls faster than debt, the row says so.

**Trade-off chart.** Below the costed options, a chart puts the options, and any what-if results you kept from Council chat, on two axes you pick: debt at the horizon, debt against the baseline, output lost, first-year growth change or the change in the primary balance. Each item is a line from the lowest published multiplier (open circle) to the highest (filled circle), so a long line means the published evidence leaves a wide range. To add a what-if result, ask a what-if question in Council chat (for example "what if Brazil cut defence spending by 10% and spent it on investment?") and press **Keep for the trade-off chart** under the result; kept results stay until you reload the page. An item with no figure for an axis (the costed options do not keep first-year growth) is left off with the reason, and the chart says when items end in different years. These are the app's own calculations on stated assumptions, not a forecast or a recommendation.

**BEER fair value.** Research > Charts and tools sets the BIS real effective exchange rate against the level its fundamentals have gone with in the country's own history: terms of trade, GDP per head at PPP against the US, and the current account summed over the years (standing in for net foreign assets, which have no free source). The chart shows the yearly rate and the fitted level, the table the coefficients (flagged when the sign is opposite to theory), and the sentence how far the latest month sits from the latest fair value. A yardstick fitted on 20-30 years, not a forecast; marked Not validated because it implies the gap closes.

**Currency around rate decisions.** Research > Charts and tools shows how the currency has moved against the dollar in the 10 business days before and 20 after each policy rate change, its own central bank's or the Fed's (switch at the top): the average path after hikes and after cuts, with 90% bands and the number of events, from the BIS daily policy rates and ECB reference rates. A description of the past, not a forecast: many decisions were expected, so the move on the day is only the surprise part.

**Idea journal.** Menu > Idea journal (or Log idea under a Council chat answer, which fills in the country and the question) records a trade idea: a currency against the dollar or a policy rate, the direction, a horizon of 7 to 730 days, an optional invalidation for currency ideas, the thesis and a type. The entry level is the latest ECB or BIS figure on the day, the record is hashed and added to data/local/ideas.jsonl, and nothing in it can be edited from the app. At the horizon it is scored from the same feeds, and the journal shows the hit rate and average currency move by idea type. Scoring, not a signal.

**Global shock scenarios.** Research > Charts and tools asks: if the Fed moves or the dollar swings, how have this country's currency and policy rate moved with it? Pick a preset (Fed +1 point, dollar +5%, both, or the reverse) or type your own moves; the implied currency and policy rate moves update as you type, with 90% bands, the size of a typical unexplained month and a warning when your shock is bigger than anything in the sample. Fitted on the last 15 years of monthly moves; co-movement, not a forecast.

**Fiscal reaction (Bohn test).** Research > Charts and tools asks whether the government has raised
its primary balance when debt was higher: the IMF primary balance regressed on last year's IMF debt
and the app's output gap, outturn years only, with Newey-West errors. A positive, significant
response is Bohn's sufficient condition for sustainability; the panel says "responds", "weak" or
"no response found", shows the years used and has Explain. A record of past behaviour, not a
forecast.

**Uncertainty ranges.** Forecasts show a range, not just one number. The nowcast gives its 70% band;
the forecast chart shades 50, 70 and 90% bands, and a line under it says what they mean: the figure
should land inside each band about that often, judged by the model's own past misses (its typical miss
is shown). The bands leave out doubt about the model itself, so real misses can be larger. The debt
fan chart shades the 10-90 and 25-75 percentile bands of its 2,000 paths. Where a method has no sound
range the app says *No range available* and why, and never makes one up: IMF projections (the IMF
publishes one figure per country), projection years in the gross financing need table, and the small
gap model (it runs on your own numbers). The fiscal what-if gives each result as a range from the
lowest to the highest published multiplier, which is not a probability band. Ranges show at *Key help*,
*Full help* and *Expert*; at *Help off* they are hidden from the screen and a short line says so. Downloads,
the data API and *Explain* keep the ranges at every level. Bands on estimates of the past (inflation
and the currency after rate changes, the output gap) and on the global shock scenarios always show.

**Nowcast and forecasts.** Research > Charts and tools shows, for GDP growth, inflation, the policy
rate and government debt, the app's nowcast of periods not published yet and its forecast of the
next quarters with 50, 70 and 90% bands, beside the IMF projection where the IMF makes one. Each
model was scored out of sample before use, under a test fixed in advance
(`docs/validation/forecasts/`, run with `npm run forecast:evaluate`). The result shows above the chart:
*Evaluation passed*, *Evaluation failed*, *Too few cases* or *Not validated* (not run yet). A
forecast that failed is not drawn: the panel says so and *Show it anyway* draws it, labelled "failed
test", as an illustration. In its place the panel shows the simple rule the forecast was tested
against (the last value carried on, or the average of all past figures for GDP growth), worked out on
the same data, as a green dotted line with one sentence; a failed inflation nowcast says the last
published figure did at least as well. On the last run (6 November 2026) only the GDP nowcast passed; the GDP,
inflation, policy rate and debt forecasts and the inflation nowcast failed. A failed model is never
tuned and run again under the same name; a new method is a new test. The Nowcast and Forecast agent
in Council chat gives the same figures with the same verdicts. `npm run forecast:worst` lists the
series where a model missed most.

For countries the OECD, national and BIS series do not cover (for example the lower-income
watchlist), the inflation nowcast and forecast use the IMF's monthly consumer prices, and the policy
rate forecast uses the IMF's monthly policy rate when its latest month is four months old or less;
otherwise the panel says why. Each path names the IMF series it came from. The model and its
verdict are the same as for every other country, so a forecast whose model failed is still not drawn
unless you press *Show it anyway*; the evaluation itself scored only the OECD and BIS series.

*Ranges from past misses* (R8). Below the chart, with ranges shown (Help level), a table puts a
range on each tested step of the forecast built only from how far that forecast missed for this
country in its out-of-sample test: the 70% range runs from the 15th to the 85th percentile of the
past misses added to today's figure, the 90% range from the 5th to the 95th, with the average miss
(above 0 means outcomes tended to come in higher) and the number of past cases. Fewer than 8 past
cases, a forecast whose test has not run on this computer, or a test result saved before this
feature (run `npm run go -- --validate` again) reads Missing with the reason.

**Historical context.** Under each History chart a line puts the latest figure in its own
history: a record or "highest since" (only when that date is far enough back to matter), where it
sits among all the saved observations, and the change on a year earlier. IMF projections are left
out.

**Claim check.** Type a sentence with a figure or a ranking into Council chat, such as "Turkey's
inflation is 33%" or "Is it true Turkey's inflation is the highest in the G20?", and the Claim Check
answer puts it next to the app's own figure, with the source and date: matches, differs (by how
much), or a different period when the sentence names another year. A ranking is ranked among the
G20, G7 or watchlist countries the app holds a figure for; a higher figure elsewhere disproves it,
and members with no figure are named, since the app cannot rule them out.

**Story leads.** Research > Compare countries > Summary opens with a short list of places to look:
official yearly figures at a record or their highest or lowest in ten years or more, values the IMF
or World Bank revised by a lot in the last 30 days, and what moved since your last visit. Countries
with no saved yearly history are named; open their History once to download it.

**Cite this.** A *Cite* button on each Chart Agent chart, each History series and each council
answer (in its Sources fold) gives a citation ready to paste: the app with its version and the date
you cite it, then each data source with the credit its terms ask for and the date the figures were
read. It comes as plain text, BibTeX and RIS (for Zotero, EndNote or Mendeley), to copy or download.
Figures the app works out itself, such as ratios, are not listed as a source; the citation says so.

**Flag a figure or an answer.** A *Flag* button on each History series, each figure in a council
answer's snapshot and each council answer lets you say what looks wrong. The note is saved on this
computer in `data/local/feedback.jsonl` with the figure, its source and the app version. The app then
offers *Open a GitHub issue*, filled in for you; nothing is sent until you send it on GitHub, and a
figure from a paid subscription leaves its value out of the issue.

**Rate an answer.** Thumbs up or down under each council answer, with a reason if you like, saved in
the same file. A rating never changes an answer. Menu > Data health counts flags and ratings, and
`npm run feedback:export` writes the rated questions (question, rating, reason; no figures) to
`data/local/feedback-export.json` for adding to the council test set.

**Publish a chart.** Under each History chart, Publish chart downloads it as PNG or SVG with
the title, source, period, the date and a credit line taken from the licence register (you can edit
it). Sources whose terms restrict free sharing, such as Kalshi or OECD yields served through FRED,
block the download until you tick that you hold permission.

**Unit converters.** Research > One country > Charts and tools turns an amount in the country's
currency into real terms (prices of another year), US dollars, purchasing power parity and per
head, each line with the World Bank figure it used and its year. A year with no figure reads
Missing; the nearest year is never put in its place.

**Exercises.** Research > One country > Charts and tools sets up to four questions for the month you
pick (the real policy rate, the Taylor rule, r minus g and the change in the debt ratio), each
worked out from the app's own figures. Type an answer and press Check; it counts as right within
the stated tolerance. The answer key shows the workings and every figure used with its source. In
exam mode the key is held back and answers are only marked right or not.

**Model sandboxes.** Research > One country > Charts and tools has sliders on three of the app's
formulas, starting from the country's latest figures: the debt identity (debt, interest rate,
growth, inflation, primary balance and years ahead give the debt path and the balance that holds
debt steady), the Taylor rule (neutral rate, inflation, target, output gap and both weights) and
the output-gap filters (HP with any lambda against Hamilton with any horizon). A figure the app
does not have reads Missing until you type one. Illustration of the formulas, not a forecast.

**Small gap model.** Under the sandboxes, Research > One country > Charts and tools has four plain
equations that play out one quarter at a time: the output gap (how far the economy runs above or
below its normal level), inflation, the policy rate and the exchange-rate gap. Open "The
equations" to read them in full. The model comes with no numbers: you type every parameter
(how persistent each variable is, how strongly the central bank reacts, the inflation target, the
neutral real rate and the foreign rate) and every starting value. "Fill starting point from latest
data" copies the country's latest saved output gap, inflation and policy rate into the starting
boxes and shows each one's source and period; a figure the app does not hold stays empty with the
reason, and the exchange-rate gap is always your own judgement. You can add shocks (for example
+1 point to inflation in quarter 2). Once every box holds a number the chart and table appear, and
"Download the path (CSV)" saves the path with your settings written at the top. If your settings
explode (usually a persistence near or above 1) the path stops with a warning. It shows your own
assumptions played out, not a forecast. "Ask the council about this run" opens Council chat and
asks the council to explain the run; it sends your numbers labelled "Your model", so the answer treats
them as your assumptions and not as published figures.

**Event history.** Research > Charts and tools shows protests and violence as a share of the
country's events each month, from the GDELT 1.0 daily event files (shares, not counts, because
GDELT's volume grew many times over the years). It is empty until the files are pulled with
`npm run gdelt:daily` (below); before that it says Missing and how to fill it.

**Unrest spikes.** Under the same panel, a month is a spike when protests or violence, as a share
of the country's events, stand 3 or more standard deviations above the country's previous 24
complete months (with a floor of 0.25 points on the deviation, so a flat history does not turn a
small move into a spike). Only past months enter the baseline, so each reading is what could have
been said at the time. The first month of a run is an episode. Whether a spike episode in a
country without armed conflict is followed by conflict the next year is the pre-registered test
`unrest_onset` (Menu > Models & validation), run with the other backtests once the GDELT files and
the UCDP files are on disk. UCDP is yearly, so the test can only ask about the next calendar year.
Until it passes, the badge says it is not validated.

**Country risk scorecard.** Research > Charts and tools puts six sets of figures side by side, each
with its source and year: the six World Bank governance indicators (0 is the world average, 1 is one
standard deviation, with the change over five years), armed conflict and deaths from UCDP for the
latest year it has coded, this month's unrest reading from the GDELT files, the Caldara-Iacoviello geopolitical risk
index for the country and the world (the daily start-up run fetches their monthly file into `data/local/gpr/`),
how open the capital account is in law (the Chinn-Ito index, 0 closed to 1 open, credited to Chinn and Ito 2006;
the daily start-up run fetches it into `data/local/chinn-ito/`), and the economy (debt,
growth, inflation, current account, reserves, external debt). There is no overall score, because
any weighting of them would be a guess. A figure that is not on file is listed as Missing with
the reason. The six governance indicators download with the rest of the country's official history,
so a history saved before this version downloads once more the next time the page is opened online.

**Geopolitical risk VaR.** Under Global shock scenarios, once the Caldara-Iacoviello file is saved
in `data/local/gpr/` (see the scorecard above), the panel shows how far the currency fell in its
worst months (95% VaR and expected shortfall) when geopolitical risk was in its top tenth, against
all months, using the world index and the country index where there is one. Beside it is the move
the US rate and dollar shifts of those months alone imply, from the scenario model. It is a record of
the past, not a forecast, and high-risk months come in runs, so there are fewer separate episodes than
months.

**Sanctions lists.** Research > Charts and tools counts the people, firms, vessels and aircraft on
the OFAC and UN sanctions lists with an address or nationality in the country, by programme, and
has a name search across the lists. Run `npm run sanctions:pull` to save the lists in
`data/local/sanctions/` (or download them by hand: see docs/DATA_SOURCES.md). This is not a
compliance screen: aliases are not searched, there is no fuzzy matching, and firms owned by listed
people are not counted. A name that is not found is not cleared.

**Armed conflict (UCDP).** The Uppsala Conflict Data Program's yearly files (armed conflicts,
battle deaths, non-state and one-sided violence, CC BY 4.0) ship with the app in `datasets/ucdp/`. A
newer release (CSV or zip, from ucdp.uu.se/downloads) added in Menu > Settings > Data files or saved in
`data/local/ucdp/` is read in their place. They feed the Politics & Events agent, the full council and the Sources tab. No key is needed.

**Past IMF WEO editions (real-time vintages).** To see a figure as the IMF published it at the time
(for example the October 2018 forecast of Turkey's 2019 growth), download past editions of the WEO
database from the IMF site (the tab-delimited "By Countries" file for each edition, named like
WEOOct2018all.xls) and add them in Menu > Settings > Data files (saved in `data/local/weo-vintages/`). The app fetches nothing by itself;
`npm run weo:pull` tries to download every April and October edition from 2005 into that folder
(each URL layout the IMF has used is tried in turn, and anything that does not read as a WEO table
is dropped), and lists any edition it could not get so you can save that one by hand. `npm run
weo:vintages` lists what it read and any file it skipped with the reason;
`npm run weo:vintages -- --country TUR --code NGDP_RPCH --as-of 2019-06-01` shows the edition that
was out on that date, each year tagged actual, estimate or projection. An edition counts as
published on the last day of its month, so a test never sees it early. The same files feed Research > History &
data > IMF forecasts by edition: pick an indicator and a year to see every edition's figure for it,
each marked data, IMF estimate or IMF projection at the time. They also feed the pre-registered
debt fan coverage test (`docs/validation/forecasts/debt_fan_coverage.json`, run by `npm run
forecast:evaluate`): at each past October edition the fan is rebuilt as the panel builds it today,
on that edition's actual years and projections, and the test checks that later debt outturns fall
inside the 10-90 band between 70% and 90% of the time at every horizon from 1 to 5 years.
Under the table, *Range from past IMF misses* (R8) puts a range around the latest saved edition's
projections for this year and the next two: each past edition's projection for the same year, one
or two years ahead, is set against the figure the newest saved edition gives as data for that year,
for this country only. April-type editions (January to June) and October-type ones are kept apart,
because an April projection knows less. The 70% range is the projection plus the 15th to 85th
percentile of the past misses, the 90% range the 5th to 95th; the table shows the average miss, the
number of past editions and which editions were used. Fewer than 8 past editions with an outturn
reads Missing.

**World Bank country model.** For Bolivia, Croatia, Iraq, Nepal, Pakistan and Turkiye, the same tool
(after *Official forecasts side by side*) shows the World Bank's own macro-fiscal model (MFMod) for
the country, once the optional models service is turned on ([INSTALL.md](./INSTALL.md#add-the-world-bank-country-models-optional));
otherwise it says how to turn it on. The table gives the figures stored in the World Bank's public
copy of the model for real GDP growth, consumer price inflation, the government budget balance and
debt (% of GDP), the current account (% of GDP) and the policy rate where the model has one, for the
model's own years. A measure the model does not have reads Missing. Pakistan's inflation comes from
the private consumption deflator, because its file stops filling the consumer price index after
2017; Croatia's model is quarterly and is turned into years (flows summed, prices and rates
averaged, debt at the end of the year). The public copies are teaching versions with old data, so
these are not a forecast: compare recent years with the official forecasts above.
*Try a shock in the model* runs the model again with one change: the world oil price or world food
prices (maize, rice, wheat and soybeans) by a percentage, government purchases by a share of GDP,
or the policy rate by percentage points (Pakistan, Turkiye and Iraq only; the other three models
have no policy rate rule). Pick the shock, give a size other than 0 and press *Run*. The table
shows, for year 1 onward from the shock, how far each figure moves from the model's own baseline:
real GDP and the currency per US dollar in % (+ = weaker currency), the rest in points. Prices and
purchases are held for six years and the rate for two, then the model's own equations take over. The
first run for a country takes a few seconds while its model loads. Every figure is labelled as the
app's run of the World Bank's public model, not a World Bank forecast. `npm run mfmod:validate`
runs the pre-registered check that the service reproduces the World Bank's own results
(`docs/validation/models/mfmod_reproduction.json`).

**Figures as first published.** Research > Charts and tools shows, for the United States (with your
FRED key), every release of real GDP growth, CPI inflation and unemployment from ALFRED. Euro
members' pages show the same for the euro area (GDP growth on the quarter, HICP inflation,
unemployment) from the ECB real-time database, with revisions as far back as the ECB recorded
them; the euro area counts the members it had at each release. The UK page shows quarterly GDP
growth as each ONS publication since 1992 printed it, from the ONS revision triangle. Pick a figure
and a period to see every release, or a day to see what was known then. The ONS file gives the
month of each publication, not the day, so each is dated the last day of its month. If the ONS
refuses the download (it sometimes turns programs away), open
https://www.ons.gov.uk/economy/grossdomesticproductgdp/datasets/revisionstrianglesforukgdpabmi in
your browser, download the latest abmi.zip and save it in `data/local/ons-triangles/`; the app
reads it from there. Both are downloaded weekly by the daily run.

**Sources.** Every figure the country pages use, with its source and date, or why it is missing and
what would fill it. *Download these figures* saves them as CSV: value, unit, period and source for each live
figure; "Missing" and the reason for the rest, never a number.

*Older than usual* lists any dated figure that is older than its source normally runs (how often it
comes out plus its usual delay: a daily yield more than 7 days old, a monthly CPI more than 2 months
back, a weekly CFTC report more than 14 days old), with why it runs behind and the fresher source that
would replace it, if there is one. Annual IMF and World Bank figures are not judged; their year is
shown beside them. When the Central Bank, Fiscal & Debt, Relative Value, FX or Timing agent answers
with such a figure, it says so under what it could not answer.

Every download (series, figures, *As of* figures, Compare countries) also comes as an Excel workbook:
the *Excel* button next to each CSV button. The workbook holds the same rows and columns as the CSV on a
*Data* sheet (bold, frozen header with filters; numbers stored as numbers, text as text so nothing runs as
a formula) and an *About* sheet naming the file and when it was made. Missing values stay Missing.

Every figures download also has a *licence* column, and every References list in a brief or note ends each source with *Licence:*. It gives the licence class of the figure's source from the licence register (Menu > About & data licences): open with attribution, allowed with conditions, permission needed for client or commercial use, or terms not confirmed. A figure worked out from several sources takes the strictest class among them; a source the register does not name says so.

*As of a past day* (below the chart): pick a date and see every figure the app held on that day,
from its saved pulls, beside today's, with the change where both sides are live. A day without a pull
uses the pull before it. Each value keeps its own source and period; hover for them, or for the
reason a value reads Missing. *Download these figures* saves that day's figures as CSV. The archive
gains a day with each pull, so the choice of dates grows from the day you install this version.

*Replicate a rate decision* (below that): pick one of the central bank's moves from the BIS series, or
any date, and see the policy rate the week before, the latest monthly inflation before the decision
month, the bank's target, the OECD leading indicator, what a simple Taylor rule pointed to (raise,
cut, or hold within 1 pt) and what the bank did. Two caveats are always shown: today's series may hold
revised figures rather than the first release, and the output gap is left out because the IMF's is
revised every vintage. A teaching and checking tool, not a model of how the bank decides.

*Track record* (below that): the Taylor rule signal on each saved pull (raise, cut or hold within 1 pt)
and what the central bank did in the 90 days after it. The policy rate and the IMF output gap are read
from that day's saved pull, as the app held them; monthly inflation uses only months at least 45 days
old on the pull day. A run of weekly pulls with the same signal counts as one call. Each call stays
*pending* until 90 days have passed and the BIS series reaches that day. The line on top counts calls
followed and says when there are too few (under 5) to lean on. No odds are given. *Download log* saves
every pull as CSV or Excel. The log starts with the archive, so it fills in week by week.

The older desks (Debt & fiscal, Markets, Politics & geo, Scenarios, Restructuring) ran on built-in
figures, so they have been removed from the app.

---

### My holdings

Import your holdings as CSV under **Charts and tools** (a template is provided), or add positions one at
a time. **Summary** shows the book brief and the book, **Markets & signals** the signals on your
holdings, and **Sources** what is live for each country you hold. Holdings, watchlists,
countries you added and the AI model settings are kept in `data/local/workspace.json`, so the app
shows the same ones under Docker and `npm run dev`, and clearing the browser does not lose them. Without holdings the
page uses your watchlist at equal weight. The book brief shows concentration, where the risk sits,
the DV01 cost of a 10 bp move and dates to watch. The client brief says the same in plain language.

Another program with an API token that may send positions can fill Holdings too. Its positions show
"Sent by" and the token's name, and can be named by ISIN, LEI, CIK or ticker plus the program's own
entity ID. Names on the hidden-names list (Menu > Settings > Hidden names) are left out, with a count.

*Signals on your holdings* lays each imported holding over the app's signals that bear on it and marks
each signal as leaning with or against the position. Local-currency bonds get the Taylor rule check, the
policy cycle and the 3-month move in the 10Y yield (25 bps or more counts): lower rates lean with a long
bond and against a short. Every credit holding gets the shock early warning: an alert leans against a
long bond or sold protection and with bought protection. FX and other holdings are listed but not
marked, since the holdings file does not say which leg is long. The top line splits the gross notional
into against, mixed, with and nothing either way. Missing inputs are named; built-in figures never
count. A signal against a position is a reason to look, not a call to trade.

---

## 3. Reports

Reports holds notes, briefs and teaching material to download or share, in four tabs, each shown on
its own: **Write a note** (the report builder: country note, debt and financing note, sustainability, portfolio
and client reviews, and the council brief), **Council documents** (agent and synthesis documents saved from Council chat), **Notebooks**
(saved research grouped by topic, pinned figures and the working-paper bundle) and **Teaching** (a past
rate decision as a student handout and a teacher copy). Links from Tools, worked examples and Council
chat open the right tab. In Write a note, the text and the preview scroll inside a fixed height; on a
phone they take turns.

**Policy reviews.** On their own page, **Policy review** in the header (next to Reports); links from
Tools and *Start a policy review* in Council chat open it there. A step-by-step case file for a principal, economist or
politician looking for ways to improve policy in one country, with the council's help. Start one with
*New policy review*, or with *Start a policy review* under any Council chat answer (the question
becomes the problem). Six steps, in order:

1. **Frame.** Country, the problem in a sentence or two, the goal (which indicator, lower / higher /
   stable, optional target and month), constraints, who it is for, and the **As of** day. Every later
   step reads the data the app had saved on or before that day.
2. **Diagnose.** Twelve standard indicators from that saved pull, each numbered [1] to [12] with its
   source and period, or Missing with the reason, plus the real policy rate and r minus g when their
   inputs are live.
   **Peers** (PC2), shown after Diagnose: tick up to six countries from your watchlist (or press
   *Same region*) and press *Compare*. The table sets each diagnosis figure for this country beside the
   same figure for each peer, each read from that peer's saved figures on or before the review's As of
   day, so every column shows the data as it stood on the same day. It adds the peers' median (when
   two or more peers have the figure) and this country's rank among all the countries that have it (1
   is the highest). A peer with no saved figures on or before that day shows an empty column and says
   so. The choice of peers is remembered in this browser; nothing is saved in the review, and the memo
   does not change. A figure above or below its peers is not good or bad by itself.
   **Precedents** (G34), shown after Diagnose: other countries whose yearly figures were closest to
   this country's, and what followed in the next three years. Pick at least two figures (debt, inflation,
   reserves in months of imports, current account, growth, primary balance) and press *Find
   precedents*. The app takes the newest year before the As of year in which this country has every
   picked figure, then compares it with every other country and year from 1980 that has them all and
   at least three later years before the As of year. Each figure is clipped at the 1st and 99th
   percentile, so a hyperinflation does not swamp the scale, and put in standard units; the distance is
   the root mean square of the differences. Each country appears once, in its closest year; ties go by
   country code, then year. The eight closest are shown with average growth over the next three years,
   inflation, current account and reserves three years later, the change in debt and in the primary
   balance, and the change in the currency against the dollar, each read from that country's saved
   history (a gap reads Missing), with the median and how many precedents had the figure. IMF programme
   dates (MONA) and crisis dates (Laeven and Valencia) read Missing until the IMF confirms their terms.
   Nothing is saved and the memo does not change. This is a description, not a tested signal.
   **What happened after** (SC1 to SC6), under Precedents: pick a change this country made before the
   As of year and a figure to compare, then press *Show what happened after*. The list has changes
   found by a rule on the figures (a primary balance move of 1.5% of GDP or more in a year; a fall of
   the currency of 25% or more against the US dollar), changes from files you saved (exchange rate
   regime from IRR, national fiscal rules from the IMF Fiscal Rules file, Chinn-Ito capital account
   moves) and changes you add yourself under *Add your own change*, each with a year, what changed
   and a source link (kept in `data/local/policy-events.json`, and in Backup). The app builds a
   "twin": a mix of other countries whose yearly figure moved like this country's in the ten years
   before, leaving out countries that made the same kind of change. The card says in one sentence how
   far the country was above or below its twin three years on and how many placebo countries showed a
   gap that large (the p-value), with the chart, *Show the numbers*, what the twin is made of, a
   warning when one country carries more than 80% of it, and the checks (fit before the change,
   without its largest part, the change moved three years earlier). With too few years or countries,
   or a loose fit, it reads Missing with the reason. *Keep for the policy brief* adds the result to
   the one-page brief (up to five; *Take out* removes one); *Cite* gives a citation.
   *Show every country that made this kind of change* fits a twin for each change of the same kind
   before the As of year and shows the middle gap with the middle 80% of changes, year by year, and
   how many were left out as Missing. The whole card is Not validated until its pre-registered
   false-alarm test passes (`npm run synth:validate`). It describes one country against a constructed
   comparison; it does not show that the same change would work elsewhere.
3. **Options.** Add up to four options of your own if you like, then *Ask the council*. It ranks
   options for the goal from the frame and diagnosis only, at temperature 0, each with how it works,
   time to effect, trade-offs, who bears the cost, what must be true and risks, and one sentence from
   each council lens. Sentences with numbers that are not in the diagnosis are removed and listed. No
   AI model? *Save my options only* keeps yours, marked not assessed.
   Each option also gets a **pre-mortem**: how it most likely failed, supposing it had, and one to
   three diagnosis figures that would show that first, each with whether it would rise or fall. An
   option without one is flagged.
   **Political feasibility** (G36), shown beside the options: how hard any option may be to pass and
   keep, with three descriptions cut at the As of day. *Elections*: the next election on file in the
   official calendar and how many days after the As of day it falls (a date marked as the legal
   deadline can come earlier), and the last one before it. *Checks and balances* from the Database of
   Political Institutions (DPI2020, Inter-American Development Bank): the political system, the
   number of veto players (people or bodies that can block a decision; 1 = none beyond the
   executive), fractionalisation of the legislature, polarisation and years left in the executive's
   term, for the latest year before the As of year. The DPI's reuse terms are not confirmed, so the
   app ships none of it: get the DPI2020 data file (.csv or .xlsx) from the IDB and add it in
   Menu > Settings > Data files (saved in `data/local/dpi/`), which says at once whether it was read. *Unrest*: protests and violence as a
   share of the country's GDELT news events in the latest complete month before the As of month,
   with the percentile against every earlier month saved (24 months needed). GDELT counts news
   reports, so a month with more coverage can look busier. Each part reads Missing with the reason
   when it has no data. Nothing is saved and the memo does not change; a description, not a score.
4. **Evidence.** Charts and tests (Taylor gap, real rate, does the policy rate lead inflation, r minus
   g, leading indicator), past policy-rate moves with inflation a year later, and the validation status
   of each signal the options lean on. Every series is cut at the As of day.
   **Behavioural check** (G33), shown under Evidence: for each option, where it depends on how people
   behave: take-up of a benefit, the response to a tax change, trust in an inflation target, defaults
   and automatic enrolment, removing something people already have (losses and framing), and acting
   now for a gain later. Fixed word rules read the option's saved text, so the same options always
   give the same flags; no AI writes them. Each flag asks the question to check and cites published
   studies and official reviews from a fixed list (for example the World Bank's World Development
   Report 2015 "Mind, Society, and Behavior" and the OECD's 2017 "Behavioural Insights and Public
   Policy"), with full citations and links. The app holds no effect sizes: add one only from a source
   you can cite, with the page or table. Sizes are saved beside the steps (hashed and written to the
   audit log); they do not change the memo, and they read Out of date when the options are run again.
   *Copy as text* copies the flags, citations and your sizes. Description, not a tested signal. The
   terms are explained in the glossary group Behavioural economics.
5. **Recommendation memo.** Pick the option, add your reasoning, what to watch and a review date. The
   memo is assembled from the steps above with no AI, cites every figure by number, and opens with
   "Research, not validated advice" until the signals behind it pass their backtests. Mark it Reviewed
   and Approved (with your name and the memo's hash); download Markdown or PDF.
   **One-page brief (PDF)** (G39) turns the memo into a single page for readers who are not
   economists: the question and goal, the option chosen and why, the figures it rests on with their
   sources (a published low and high end, such as the fiscal multiplier, shown as one range), what to
   watch and when to look again. The fixed wording follows the language you are using (English,
   Spanish, French or Portuguese); text written in the review is shown as it was saved. The text gets
   smaller to fit one page; if it still does not fit, the end is cut and the page says so. No AI.
   **For people** (R7) gives a plain summary for constituents and other readers: what changes, what
   it costs per person (the council cost table divided by the population, and by GDP for a table in
   % of GDP, as they stood before the As of year), who gains and who pays (as entered in the council),
   the regions furthest behind (Regional figures) and what three countries in a similar position saw
   next (the precedent finder). Fixed sentences in the language you are using, Missing with the reason
   where a figure is not there, no AI. The same section is added to the one-page brief, after what to
   watch and before the council parts.
   Results kept from **What happened after** add a section after that one: each kept change with its
   sentence, the largest parts of its twin and the source, and a Not validated line until the test
   passes.
   For a policy or market council review (PK8), the brief ends with the council parts that are up to
   date with the frame: present values at each rate you ticked and the rate at which the net turns,
   who gains and who loses, how many links in the chain rest on a figure, a source or an assumption,
   and each case with its net (or, for a market, the readings and each case's change in value) with
   the odds-weighted result. Parts not entered or out of date are named. These lines come last, so
   on a long brief they are the first to be cut.
   **Policy review watch** (PC1). Give a watched figure a trigger the app can read, such as "above 8",
   "below 3", "target 4", "rises" or "falls" (or the same in Spanish, French or Portuguese), and the
   start page (Today) checks it against the latest saved figures for the country each time it opens.
   It lists each watched figure as Crossed or Not crossed, with the figure now and when the review
   started, and *Open review* takes you to the review. "Rises" and "falls" compare with the figure the
   review started from; "target" counts as met when the figure reaches it in the goal's direction.
   Other wording stays in the memo but is not checked, and the panel says so. A crossed trigger is a
   reason to look again before the review date, not a verdict. The panel shows nothing until a memo
   has a trigger.
6. **Track outcomes.** On the review date, *Check outcomes* sets the latest saved figures beside the
   ones the review started from and says whether the goal indicator moved the right way. *Review
   again* starts a new review with the same frame on today's data, linked to this one.
   On the new review, **What changed since the earlier review** (PC3) opens to show what you changed
   in the frame (problem, goal, constraints, audience), the option each memo recommended, each
   diagnosis figure in the earlier review and now with the change, and whether the goal indicator
   moved the way the goal wants between the two. What moved is not what the earlier recommendation
   caused, and the app does not know whether it was followed. Nothing is saved.

**Policy council** (PK1 to PK7). A review can weigh one measure (a tax change, a subsidy reform, a
spending programme) instead of a broad goal. In the frame, tick *Policy council question*, pick
*One measure* and describe it; its size, start month and years ahead are optional. You then fill in the council
parts, each saved with its own hash and marked Out of date when the frame changes:
- *Costs and benefits*: one line per cost or benefit with a value for each year and its source. Tick
  the official discount rates to use (HM Treasury, US OMB, European Commission, Asian Development
  Bank, each with the passage it comes from) or add your own with a reason. The app shows the present
  value of costs and benefits at each rate, the net, the year it pays back, how far costs would have
  to rise to flip the answer and the rate at which the net turns.
- *Who gains and who loses*: one row per group, gains or loses and why, a size only with a source
  (otherwise Missing), and optionally the share each fifth of people carries from a published
  incidence study, set against its share of income.
- *What follows*: a chain of second-order effects, each link resting on a Diagnose figure, a named
  source or marked as an assumption; the app counts each kind.
- *What could go differently*: two to five cases scaled from the costs and benefits, with odds for
  all or none; the app shows each case's net present value, the odds-weighted net and the chance of a
  negative net.
Then run the Options step: option 1 is the measure, and the council ranks alternatives against it,
using only numbers from the diagnosis and your entries.

**Market council** (PK7). Instead of a measure, pick *What an event means for a market*, choose the
currency, local-currency bonds or US-dollar bonds and describe the event. *Copy in the market
readings* takes the policy rate, carry against the US, exchange rate, yields, spreads, positioning,
Fed swap lines, dollar credit and central bank assets from the app's own history as they stood on
the As of day, each with its date and source or Missing. Your cases are the change in value for a
holder in US dollars, with odds. In the Options step, option 1 is keeping the current stance and the
council ranks responses against it. Present value, discount rate, incidence and second-order effect
are explained in the glossary. Full detail: docs/POLICY_REVIEW.md.

**Expert review** (P4). At the bottom of a review whose memo is written, *Fill in an expert review*
gives a pilot economist or professor a short form on the memo: how clear it is and how well it uses
evidence (each 1 to 5), whether the sources are correct (yes, some are wrong, or not checked), whether
they would act on it (as written, with changes, or not), and an optional comment. They also choose
whether it may go in the published summary: not at all, without their name, or with their name and
role; the choice can be changed later. Each review is saved with the policy review on this computer
(data/local/reviews.json), tied to the hash of the memo it read (it says so if the memo has changed
since), hash chained and written to the audit log. It does not change the review or its sign-off.
*Download all expert reviews (CSV)* gives every review saved here. `npm run reviews:summary` writes
docs/validation/expert-reviews.md with only the reviews whose reviewer agreed, the means and the
counts. The app does not score reviewers or reviews.

**Automatic outcome checks.** Every saved review is also checked on its own 12 and 24 months after
its As of day, from the pull saved on or before that day. Each check reads **Hit** (the target was
met, or with no number in the target, the figure moved the way the goal wants), **Miss**, **Too
early** (no newer figure than the one the review started from) or **Missing**, with the reason.
Each check also looks at the early-warning figures from the recommended option's pre-mortem: warning
shown, no warning, too early or missing. For a market council on the currency, it also
sets the change in value for a holder in US dollars against your cases and names the closest one;
for bonds it records how the yield or spread moved (turning that into a change in value needs the
bonds' duration, which the app does not have). The
results show under step 6 and in **Menu > Models & validation > Track record > Policy track record**.
They record only whether the goal was met, not whether the advice was followed or caused it.

Changing an earlier step marks later ones **Out of date** until they are run again. Every step is
saved with a hash and written to the audit log. Kept in `data/local/reviews.json`; see
[POLICY_REVIEW.md](./POLICY_REVIEW.md) for the method.

Templates built on the briefs: country note, debt and financing note, sustainability assessment, portfolio
review, client portfolio review and the council brief. Each shows its sources, and missing inputs
are named rather than filled. Sourced figures carry a reference number, and a **References** list at
the end names each source once with the publisher's page and the date the app read it; figures
worked out by a stated rule keep their method beside them. Download as Markdown or PDF.

**Research notebooks.** Below the templates. Start a notebook for a topic ("Brazil fiscal"), or pick
a suggested country where you have two or more saved conversations. Tick the saved council
conversations and documents that belong in it and write your own notes. *Download notebook* gives one
Markdown file: your notes, each conversation as its full council brief with sources and references,
and the opening of each document. Deleting a notebook keeps the conversations and documents; deleting
a conversation takes it out of every notebook. Kept in `data/local/research.json`.

*Working-paper bundle* (R1). On any Chart Agent chart in Council chat, *Pin to notebook* keeps the
chart in the notebook you pick, with the last date its figures run to (As of) and a fingerprint of
the figures (SHA-256, a short code that changes if any figure changes). A notebook holds up to 20
pinned figures. *Working-paper bundle (.zip)* downloads one zip: `draft.md` (your notes, the
conversations and documents, and each pinned figure with its As of day and fingerprint), a folder
under `figures/` for each pinned figure with its data and the Python, R and Stata scripts that redo
its tests (the same as the chart's replication pack), `CITATION.cff`, and `MANIFEST.txt` with the
fingerprint of every file. Nothing new is downloaded; a pinned figure keeps the latest 600 points of
each line, like a saved chart.

*Replication check* (R2). *Check it still holds* on a pinned figure reads the same series again from
the feeds and compares every figure up to the As of day with the pinned one. It answers *Same*
(every pinned figure has the same value today), *Revised* (up to 10 changed figures, each with the
old and new value, or "no longer in the figures" when a date was dropped) or *Source no longer
answers* (a line came back with no figures). It also counts newer figures added since the As of day.
A chart across countries, or one pinned without its request, reads *Cannot check* with the reason.
`npm run notebook:check` does the same for every pinned figure in every notebook while the app runs
(`--url` for another address, `--token` when the app asks for one, `--json` for machine output); it
exits with 1 when anything was revised or no longer answers, and 2 when the app does not answer.

**Replication file.** Under a council or what-if answer (open its snapshot details) and beside the options brief in a policy review, *Download replication file* saves one zip with every figure used as stored, the app version, the stated rules and the AI text marked with its model. Anyone with a copy of the app can run `npm run replay -- file.zip`: it recomputes every number the app works out without AI and says Same or Different, and for a policy review, with the app running, reads the figures again and says Same, Revised or No longer answers. It exits with 1 when anything recomputed is Different. AI text is not recomputed; use *Re-run on this snapshot* for that.

**Teaching episodes.** Below the notebooks. Give an episode a title, a country and a past decision
date (the moves listed under *Replicate a rate decision* make good dates), and write the questions,
one per line. *Student handout* is a Markdown file with the data as it stood the week before (policy
rate, latest inflation, target, leading indicator, each with its source and the replay's caveats) and
the questions. *Teacher copy* adds what the bank did, the Taylor rule reading and your notes. Episodes
hold no figures of their own; the handout reads them from the app's series when you download it.

---

## 4. Tools (Menu > Tools, or Cmd+K / Ctrl+K)

- **Search**: type a word (for example debt, inflation or storms) to narrow the list.
- **Groups**: every working tool, grouped by use (Council chat, Keep up, Screen and compare
  countries, Study one country, Debt and the budget, Rates, prices and trade, Growth, people and aid,
  Disasters and climate, Look back, Your portfolio, Write and share). Click a group to open it;
  *Open all* opens every group and *Show sources* lists each tool's sources.
- **Data connections** (under *Set up*): the same check as `npm run check:data`, one line per source.
  *Show every source* lists them; *Check again* re-runs it.
- **Hidden desks**: each older desk, what live input it would need to come back, and which ready
  tool already covers it.

---

## 5. Menu

- **The Menu** is in three groups after **Tools**: *Set up* (Settings, Account, Offline data, Your
  data, Sharing mode, Exam mode, Find data), *Check the data* (Data health, Models & validation, Audit
  log, Idea journal) and *Learn* (What this means for you, User manual, Worked examples, About & data
  licences, Report a problem, Quests). Settings shows *AI: not set* until a model works.
- **Report a problem**: opens a new GitHub issue with the app's version filled in; you read it and
  send it yourself. When a panel cannot be drawn, its note has *Copy details* (version, where, the
  error and the first lines of the component stack; no figures or saved data) and *Report this
  problem*. Until the public copy opens, Report a problem and Flag open issues on
  github.com/smcarus/econquest (`ISSUE_REPO` in `src/utils/problemReport.ts`); sending one needs a
  free GitHub account.
- **What this means for you** (B4): your own inflation rate and your loan payment, for the country
  open in Research. *Your inflation rate*: the official price groups (for EU members Eurostat's main
  groups, 13 from 2026, with the official basket weights and their year; elsewhere food, energy and
  everything else, with no official weights) with each group's price change over the year. Enter
  your share of spending in each; the split starts from the official weights where there are any.
  The app scales the shares to 100 if they do not add up and says so, then shows your rate for the
  newest month every group you spend in has, against the published headline, with the biggest push,
  a chart of the last 24 months (Show the numbers), Cite, how it is worked out and what is Missing. A
  group you spend in with no figures makes your rate Missing with the reason. *Your loan*: the
  balance still owed, the yearly rate, the years left, variable or fixed (with the years left at the
  fixed rate), capital and interest or interest only, and a rate change to try (1 point to start).
  It shows your payment now and with the change (for a fixed loan, from the end of the fixed period),
  and for a variable loan the payment if your lender passed on the central bank's last move in full,
  with its date and source (BIS, else the IMF monthly series), or Missing with the reason. What you
  enter stays in this browser only: it is not sent to the app's server and is not in Backup, the
  audit log or For people. *Clear what I entered* removes it. To see another country, open it in
  Research first. In English, Spanish, French and Portuguese. Method: Methodology 5.8.
- **Worked examples** (W1): five guided case studies for the country open in Research, each going
  from a question to a short memo with the app's own screens: debt sustainability ("Is government
  debt on a path the country can keep up?"), inflation and interest rates ("Is the central bank's
  policy tight or loose?"), the currency ("How exposed is the currency if foreign money stops coming
  in?"), a policy review ("Can the government afford to spend 1% of GDP more each year?") and a
  commodity price fall (added 23 November). Each
  example lists the figures saved on this computer for that country, with source and year; a figure
  no source has filled reads Missing, and nothing is built in. A short working follows (for example
  the primary balance that holds debt steady, or the real policy rate), done only when every figure
  it needs is live; otherwise it names the missing ones. Each step says where its screen is, and
  *Open this screen* goes there. The last step is a memo draft with the question, the figures, the
  working and space for your own answers: *Copy* or *Download (.md)*, then write the conclusion in
  your own words. To work an example for another country, open that country in Research first. In
  English, Spanish, French and Portuguese.
  Below them, **Case studies from past decisions**: Indonesia's fuel subsidy reform (2014-15),
  Kenya's Finance Bill 2024 and Ghana's debt default and IMF programme (2022-23). Each tells what
  happened in plain words, then lists the figures of the time, each quoted word for word from an
  IMF, World Bank or government document with its printed page and a link; nothing is worked out
  and no figure comes from the app's feeds. The steps open the same country at today's screens
  (*Open Ghana at this screen*), and a short list of points says what to take from the case.
  *Download (.md)* saves the case with every quote and citation. Quotes stay in English, as
  published; the rest is in four languages.
- **Quests** (switched off until an administrator turns them on in *Menu > Settings > On and off
  switches*, or with `QUESTS_ENABLED=on` in `.env`; until then
  the item is greyed and reads *Not yet available*): open economics and policy questions anyone can
  answer, argue and check, in English, Spanish, French and Portuguese. There are four kinds:
  *Forecast* (will a published figure be higher or lower, above or below a line, or what will it
  be, on a date fixed in advance), *Debate* (pick a position and give your argument; never scored),
  *Replication* (reproduce a figure the app shows with your own script, for example the Bohn (1998)
  fiscal reaction estimate for Brazil, with a guide and starter scripts in `quests/replications/bohn/`)
  and *Signal* (propose a test of one of the app's rules, run once after entries close). How to use it:
  - *Pack*: choose *Starter pack* to see 25 problems grouped by topic (Start here, inflation and
    interest rates, debt and budgets, currencies, growth and jobs, trade and commodities,
    lower-income countries). Quests marked *Practice now* can be tried at once on past data.
  - Open a Quest to read the question, the rule that settles it in words, the latest figure of each
    series it reads (or Missing with the reason), and what it cannot tell you.
  - *Practice*: a past window of the same length with the answer hidden; your answer is scored at
    once against how often that happened before, and nothing is saved.
  - *Log privately*: keeps your forecast on this computer only (`data/local/quest-entries.jsonl`),
    with a fingerprint so it cannot be changed later; *My entries* shows them with their scores once
    the result is in.
    A draft Quest takes private entries only until the first Quest is approved; after that only
    approved Quests do.
  - *Enter publicly*: prepares an entry file and opens GitHub's ready-made page, so your score can
    count on the public tables. It needs a free GitHub account and is public for good (see
    [PRIVACY.md](./PRIVACY.md#quests)).
  - *Report a data problem* on each Quest opens a new GitHub issue with the Quest and the figures
    its page showed filled in; you add what is wrong and send it yourself.
  - *Results* shows every recorded result and whether the record of results is intact; the same view
    is in Models & validation, beside Track record. *Scoreboard*, *Health* and *Stances* follow the
    rules in [QUESTS.md](./QUESTS.md).
  - *Maintainer* (for whoever runs the project's Quests): what needs doing now, such as results due
    to record, drafts ready to approve, files with problems or missing translations, each with the
    command that does it. With sign-in on, only administrators see it.
  - *Replays*: questions about the past, in packs of four weeks for the start of a term. Press *Try*,
    give your answer, and see at once what happened and how you did against the base rate (or against
    "no change" for a number). Your results are kept on this computer.
  - *Classes* (only when the administrator turns classes on in *Menu > Settings > On and off switches*
    or with `CLASSES_ENABLED=on`, and only with
    sign-in, which starts when the first administrator account is made in *Menu > Account*): join a class with the code your teacher gives you, or, with an Analyst or Admin account,
    make a class for a term. The teacher sees the join code, adds markers and students, makes student
    accounts from nicknames (each password is shown once) and archives the class. Students see the
    class, its term and who teaches it, not the other students.
    The teacher sets Quests for the class with a due date and time in the class's time zone and a
    rule on AI tools; students hand in a forecast before their due time and see the others' entries
    only after the last due time. The teacher can give one student more time, show entries early and
    copy last term's assignments; *Add the due times to your calendar* downloads a calendar file.
    The teacher can also *Write a class Quest* for that class only: a forecast settled by the app
    from a public series, or a debate, with a level (intro, intermediate or advanced). The Quest list
    has a *Level* filter.
    Under *Show entries*, the teacher and markers write feedback on each entry with an optional
    mark; a student presses *Feedback* to read the notes on their own entry. On a debate the teacher
    can turn on *peer review*: after the due time each student reviews two classmates' arguments
    without names. *Mark as a sensitive topic* hides names from students and markers and keeps those
    entries on this computer.
    *Class table* shows how each student's forecasts scored; the teacher chooses what students see
    of it and makes teams of 3 to 5 that share a row. *Report* opens a printable page for one
    student (students press *My report*), with a calibration chart after 10 settled answers.
    *Gradebook* (teacher) sets the weights and downloads the marks as a CSV file; students use
    *Download my record*. A class is archived 30 days after its term ends and deleted after the
    keeping period the teacher sets; everyone sees the deletion day, with a warning 30 days before.
    A student who works on their own copy of the app instead of the class's copy hands in by file:
    the teacher presses *Download hand-in sheet* on the assignment and sends it; the student opens it
    under *Menu > Quests > Hand in*, answers and presses *Seal and save the file*, and sends the file
    back; the teacher picks it with *Load sealed files*. Both see the same fingerprint.
  - Country pages and Council chat answers show up to three *Quests about this country*; a link
    opens that Quest. Researchers can read settled forecasts and their scores from R, Python or Stata
    ([DATA_API.md](./DATA_API.md)).
  A forecast is scored with the Brier score (a probability; lower is better) or the distance from the
  outcome (a number), against a benchmark: how often it happened in past periods of the same length,
  or no change from the last value. Results come only from the published figures named in the rule;
  a figure that never comes makes the Quest Unresolvable, never a guess.
- **Tools**: opens the Tools page (section 4). Opening a tool goes to it.
- **Settings** (⌘, or Ctrl+,): free keys (FRED, EIA, UN Comtrade, Turkey EVDS), your own paid data
  (CDS source Off, My CSV or My LSEG), and the Gemini key. Each key has a Test button. Keys are
  saved on this computer, shown masked, and can be changed only from this computer.
- **Data files** (Settings > Data files): the datasets the app may not download or ship, so it waits
  for a file you download from the source yourself: the IMF Fiscal Rules Dataset, the IMF investor
  base (wp1439.zip), the Ilzetzki-Reinhart-Rogoff regime classification, DPI2020, EM-DAT, FAOSTAT
  consumer prices, past IMF WEO editions, ACLED regional files, a newer UCDP release, the AidData
  file, the Global Data Lab HDI table and the Philadelphia Fed forecasts. Each card says what the
  dataset feeds, where to get it and its licence. *Add file* saves the file in the folder under
  data/local/ that the app reads and checks it at once: *Read* with what it found, or why it did not
  read. *Remove* takes a file out. Files stay on this computer and are left out of downloads and
  backups. Only this computer, or an administrator when sign-in is on, can add or remove files.
  Data connections rows for these files link here.
- **Your subscriptions** (Settings > Your subscriptions; off unless you switch it on): for a data
  service you already pay for: Macrobond, Trading Economics or EODHD (Haver and Moody's later). One
  service at a time. Pick the service, enter your sign-in details (Macrobond: Web API client ID and
  secret; Trading Economics: API key; EODHD: API token), then under *Your series* map each series you
  want: the vendor's own code,
  the country (or WLD), what it is, its unit and how often it comes out. Mapped series show under
  Research > One country > History labelled "Your subscription: <vendor>", next to the free ones.
  Their figures stay on this computer: downloads, backups, sharing mode and the public copy say
  "Withheld: your subscription data", the History page offers no download or Publish chart for them,
  and the council's AI model is never sent them. The app fetches your mapped series in the daily run,
  or straight away with *Fetch now*; the note under the switch says when it last fetched, how many
  series it read, and which ones the service could not give (those keep their last saved copy).
  Codes look like this: for Trading Economics, a ticker for an economic series (for example
  `GHGDPYY`) or a market symbol with a colon for a bond yield, stock index or currency (for example
  `ngseindx:ind`); for EODHD, a daily price code as `SYMBOL.EXCHANGE` (for example `GSPC.INDX` or
  `EURUSD.FOREX`) or `macro:` and an EODHD indicator name for the country you pick. A code or label
  that names a credit default swap (CDS) is refused while CDS is hidden. Without a key, mapped
  series read Missing with the reason. Haver and Moody's are not built yet, so their mapped series
  read Missing with that reason. Check that your own agreement with the service lets you keep a copy
  on your computer; [DATA_LICENCES.md](./DATA_LICENCES.md) quotes each one's terms.
- **AI model**: Ollama (local), Gemini, hybrid, or an OpenAI-compatible server such as LM Studio.
- **API tokens** (Settings > API tokens): lets another program, such as a portfolio console, use the
  app over HTTP without your password. Give each token a name, tick only what it may do (read figures
  and series, read council runs, receive events and set watches, send positions, set hidden names, run
  scenarios on a portfolio) and press *Make token*. The token is shown once, to copy; the app keeps only
  a fingerprint of it. The list shows who made each token and when, when it was last used, and
  *Revoke*, which stops it at once. Every use is in the audit log. The same tokens can be listed, made
  and revoked with `npm run tokens`. The older integration key in `.env` (`SMCR_INTEGRATION_API_KEY`)
  still works, with the three read scopes only. What a program can do with each scope is in
  `docs/DATA_API.md`.
- **Hidden names** (Settings > Hidden names): countries (by ISO code), tickers or your own entity IDs
  that must never appear. A hidden name is left out of Holdings, the watchlist, country pages, events,
  webhooks and every API reply; screens show only how many items are hidden (for example "2 items
  hidden" under Holdings). The app stores a fingerprint of each name, not the name, so the list itself
  does not reveal what is hidden. *Show again* removes one; *Clear the list* removes all. Each change
  is written to the audit log as counts. A program with a token that may set hidden names can change
  the list too.
- **On and off switches** (Settings > On and off switches): turns Quests, Classes and the markets
  and trading screens on or off for everyone using this copy, with no restart. Each has *On*, *Off*
  and *Follow .env* (which goes back to `QUESTS_ENABLED`, `CLASSES_ENABLED` and `MARKETS_ENABLED` in
  `.env`). Only the computer running the app, or an administrator when sign-in is on, can change them;
  each change is written to the audit log.
  - **Markets and trading** is on unless `MARKETS_ENABLED=off`. Turn it off for policy work, so trade
    ideas do not sit beside policy analysis. Off hides the full council run and its trade verdict
    (Council chat keeps working), the Markets & signals section, My holdings, the investor and client
    memo templates, Data surprises, the surprise index card on Workspace, and the trader tools on the
    Tools page. Nothing is deleted, and track records (including the scored Polymarket and Kalshi
    prices in Models & validation) stay. `MARKETS_LOCK=on` in `.env` fixes it at the `.env` value,
    so an office can keep the trading screens off and nobody can turn them on in the app.
- **Your data**: load your own series from a CSV file, for figures the app does not have (for
  example a series from your country's statistics office or a central bank report). Pick the file,
  give it a name, unit, frequency, country (or *Not about one country*) and say where the figures came
  from; the terms of use and a note for readers are optional. *Check* reads the file and lists every
  problem by line, or shows how many figures it found and the first rows; *Save* opens only after a
  clean check. The file needs a header row and two columns, the date and the value (with more
  columns, name the two to use `date` and `value`). Commas, semicolons or tabs separate columns; with
  semicolons or tabs a decimal comma (3,5) is fine. Dates: daily and weekly `YYYY-MM-DD`, monthly
  `YYYY-MM`, quarterly `YYYY-Q1`, annual `YYYY`; dates such as 03/04/2025 are refused because they
  could mean March or April. An empty value, `NA` or `..` means no figure for that date: the row is
  counted and skipped, never filled in. Your figures are kept exactly as given and labelled
  *Your file* with your source wherever they show; the app has not checked them. Each series keeps
  the SHA-256 of the file you loaded and of the figures read from it, and the list says *Changed
  outside the app* if the saved copy no longer matches. Saving and deleting go to the audit log;
  viewers can look but not load or delete. Kept in `data/local/own-series/` (one file per series, up
  to 200 series, 2 MB and 50,000 rows per file).
  Saved series join the country's series (or the world list for *Not about one country*): they
  show in the History tab, the Chart Agent and the econometrics lab, and download with the other
  series, with *Your file* as their source. Sharing mode holds their values back, because the app
  cannot check their terms. The council does not read them yet.
- **Offline data**: downloads every free feed for every country for fast, offline use (below). Shows
  countries ready, size on this computer, an estimate for what is left, and anything not saved with
  the reason.
- **Sharing mode**: for downloads that will be passed on (a public note, a chart in a write-up). The app is free, open-source research, so the only question is whether a source's terms let its figures be passed on for free (the *Free sharing* column of the licence register). On, every table download (figures, series, Compare countries, As of; CSV and Excel) holds back each value whose source is marked *Do not pass on* or *Sharing unclear*: the row stays with its source, and the value reads *Withheld* with the reason. Figures the app works out itself without naming an outside source pass. A *Sharing mode* pill in the header shows it is on; click it to turn it off. References in briefs and notes always end with which ones cannot be passed on. Saved in `data/local/workspace.json`.
- **Exam mode**: for a class or an exam, one switch for everyone using this app. On, no AI model writes anything: Council chat gives the agents' figures and sources with no summary (agents are picked by the words in the question, and they do not debate), Explain shows the data only, and the other AI steps (policy review diagnosis, options and memo, the morning brief, Try model) are refused. Every question asked and every country page opened goes to the audit log (Menu > Audit log), so the teacher can see what was looked at. Only the computer running the app, or an admin when sign-in is on, can switch it. An *Exam mode* pill in the header shows it is on; pages already open pick it up when reloaded. Saved in `data/local/exam-mode.json`.
- **Server alerts** (Settings > Server alerts): a webhook (Slack, Discord, Google Chat, ntfy.sh or
  your own) and/or email for when something breaks while nobody is looking: a data source that
  worked at the last nightly check fails now, a scheduled job fails, or a backtest that passed fails
  on its next run. *Test* sends a real message. Nothing is sent until one is set. Details and the
  `.env` names are in [HOME_SERVER.md](./HOME_SERVER.md#server-alerts).
- **Research tools** (Settings > Research tools): the address and token of a research-tools server
  you run yourself (backtests, volatility and price forecasts, nowcasts, option prices), a time
  limit (20 seconds) and the tool calls one chat question may make (4). Off until the address and
  token are both set. *Test connection* lists the tools the token can see. Only Council chat uses
  it, through the **Quant desk**: a desk agent that joins a chat question about a backtest, forecast,
  volatility, nowcast, option price, drawdown or Sharpe ratio, and shows each figure from the server
  with its link, data-through date and label ("Hypothetical, past performance; not a
  recommendation"). If the server refuses or does not answer in time, a "Research tools unavailable"
  line says why and the other desks still answer. Every call goes in the audit log, never the token.
  Details in [RESEARCH_TOOLS.md](./RESEARCH_TOOLS.md).
- **Morning brief** (Settings > Morning brief): at a time you set, the council answers your standing
  questions (up to four; three starting ones on policy stance, cheap or rich, and coming dates) about
  the watchlist you pick, your AI model writes each summary, and each is saved to Reports > Saved
  research as "Morning brief: <question>", with what moved since the same question last ran. *Run
  now* runs it at once. The time is read in your browser's time zone (right under Docker too). The app
  must be running; a brief missed while it was closed runs when it next starts that day. Without an AI
  model the agents' answers are saved with no summary. Settings are kept in
  `data/local/morning-brief.json`.
- **Models & validation**: every rule in the app that turns figures into a call (policy rule check,
  leading-indicator turns, CFTC crowding, CDS cheap/rich, real exchange rate gap, shock early
  warning, the disagreement ranking, and the descriptive ones), with what it says, its rule, inputs,
  limits and status. The same status shows as a badge beside each panel; click it to open its row.
  *Not validated* stays until a backtest passes. *Run backtests* (or `npm run backtest`) runs the
  pre-registered tests in `docs/validation/preregistered/`: each file fixes the rule, the sample, the
  outcome window and the pass mark (enough cases, a lift over the base rate, a p-value) before any
  run, and its SHA-256 is listed in `manifest.json`; a file that no longer matches its hash is refused.
  The tests pull the long free histories (BIS policy rates since 1990, the OECD leading indicator,
  CFTC since 2006, OECD consumer prices), so they need a connection. A verdict (passed, failed, too few cases) replaces the
  badge and is saved in `data/local/validation/results.json` and in the audit log. A pass shows an
  evidence grade instead of plain *passed*: *Validated* (still holds after correcting for every test on
  record, or 24 months of forward record that beat its base rate), *Provisional pass* (passed alone,
  not after the correction), *Under review* or *Withdrawn* (the forward record falls below the base
  rate, Withdrawn when significantly below), or *Review due* (last run more than 12 months ago). The
  rules and the practice they follow are in `docs/METHODS.md` under Evidence grades. Tests: leading-
  indicator turn to policy move, CFTC crowding to unwind, and the policy rule check (Taylor gap:
  does a tight reading come before a cut, and a loose one before a hike, within 6 months, judged
  against each bank's inflation target as it stood at the time, from `src/data/inflationTargetHistory.ts`).
  Beside every verdict the dialog shows a **Holm-adjusted p** across all pre-registered tests on
  record (every version run of every backtest and nowcast/forecast evaluation, failed ones too) and
  the number of tests, with whether the verdict still holds at its own pass mark after the
  correction. The recorded verdict itself is not changed. Once a backtest passes, each run also
  keeps its **forward record** (`data/local/validation/forward.jsonl`): every new call the rule
  makes is written down while its window is still open, before anyone knows the outcome, and scored
  by the same rule when the window ends. The dialog shows, under Forward record, how many calls,
  how many followed against the base rate, and the latest calls. Lines are never edited, and each
  carries a hash over the line before it, so the dialog says if the file was changed. The server runs
  all the pre-registered tests by itself every Sunday at 03:30 (Menu > Data health > Scheduled), so
  the forward record grows without anyone pressing a button; `SCHEDULE_BACKTESTS=off` stops it and
  `SCHEDULE_BACKTESTS="wed 01:00"` moves it. A passing
  currency factor test (`npm run signals:evaluate`) does the same with its book: the long and short
  currencies at the latest complete month-end are recorded before that month's return exists, and
  scored as recorded (net of the same flat cost) once the month ends. A passing nowcast
  (`npm run forecast:evaluate`) records its figure for each quarter that has ended but is not
  published, with the benchmark beside it, and scores both on the first published figure. Panels that describe the past or apply a
  stated what-if (fiscal reaction, gross financing need, reserve adequacy, inflation after rate
  changes, costed options, global shock scenarios) carry the badge *Description, not a tested
  signal*; the policy rule family and the debt fan chart make forward claims and read *Not
  validated* until their pre-registered tests run. **Currency carry, value and momentum** are
  pre-registered in `docs/validation/signals/` and run with `npm run signals:evaluate` (results in
  `data/local/validation/signals.json`): each month the top third of 25 floating currencies by the
  signal is held long and the bottom third short against the dollar, the monthly return is taken
  net of a flat 0.25% cost per unit traded, and it must beat holding dollars with whole years
  resampled (p at most 0.05). Policy rates stand in for money-market rates. A failed factor stays
  failed; it is not re-tuned.
  Every verdict also carries a *stricter check* (method 2). Method 1 counts each case as independent;
  but turns and policy moves bunch in global cycles, and CFTC entries in several USD crosses land in
  the same weeks, so method 1 overstates how sure a result is. Method 2 redraws whole calendar years
  of cases together 4,000 times (fixed seed, so the same data give the same answer), reports a 90%
  range for the lift and a p-value (how often the lift vanishes when the years are redrawn), and asks
  that the lift is positive in at least half the series with five or more cases. It also shows the
  lift by series and what is left when any one series is dropped. A test registered under method 1
  keeps its verdict; when it passed but fails method 2 the badge reads *Passed, fails stricter check*.
  A test file with `"framework": 2` is judged by method 2. A new version of a failed rule carries
  `retestOf` (the earlier version, its verdict and what changed) and is shown as a re-test.
  Later versions sit beside the first as `<id>.v2.json`, `<id>.v3.json`; every version runs, the
  badge shows the latest, and the row lists the earlier versions' verdicts. Registered so far:
  `cftc_crowding.v2.json`, the same rule as v1 judged by method 2, and `taylor_gap.v2.json`, a
  re-test of the failed Taylor gap that adds the output-gap term (0.5 x the app's real-time output
  gap from IMF real GDP growth, year t used from April of t+1), judged by method 2. The Taylor v2 run
  also pulls IMF real GDP growth for each country with a dated target.
  Also registered (method 2): the growth and inflation quadrant (`regime_quadrant.json`: both up
  before a hike, both down before a cut, within 6 months), the cycle clock (`cycle_clock.json`: once
  it reads hiking or cutting, another move the same way within 6 months) and the Timing Agent's one
  call (`timing_agent.json`: crowded and already turning before a further 3-point unwind within 8
  weeks). Until they are run these three read *Not validated*.
  Tougher rivals (registered 28 November 2026, `rivalOf` in the file): `cycle_clock.v2.json` (against
  persistence: another move the same way after any hike or cut), `cftc_crowding.v3.json` (against
  weeks far from the middle but not crowded) and `timing_agent.v2.json` (against weeks that turned the
  same way without crowding). Same calls and samples, pass mark a 5-point lift; the verdict sentence
  names the rival. On the maintainer's computer on 29 November 2026, cftc_crowding v3 passed (lift
  9.3 points, p 0.0005) and timing_agent v2 passed (25.5 points, p 0.00025); cycle_clock v2 failed
  (lift -0.6 points, p 0.62), so the cycle clock no longer shows *Validated* there.
  *Track record* also has two tables that are not the app's rules: the **council call record** (each
  full council report written by a model states the chance the currency is weaker against the US
  dollar in 91 days; kept in `data/local/validation/council-calls.jsonl`, one per country per day,
  chained by hash, and scored with a Brier score against the five-year base rate when the 91 days
  are up) and **prediction-market calibration** (the daily step `world:market_odds` saves each open
  Polymarket contract's price once a day in `data/local/validation/market-odds.json`; each settled
  contract is scored on its price from at least 7 days before, with a Brier score against a flat 50%
  and a table of price bands against the share that happened). Both stay on this computer.
- **Your tests** (in Models & validation): register a test of your own before you see any result.
  Give it a name, write what you expect to find, pick one of the app's backtest methods (for
  example the policy rate against a Taylor rule, or crowded currency positioning) and type every
  threshold, the sample start and the pass mark: the fewest cases, the smallest lift over the base
  rate and the largest p-value that counts as a pass. Every box starts empty; the value the app's own
  test uses is shown beside each one only as a reference. *Save and freeze* writes the test to
  `data/local/validation/user-tests/` with today's date and its SHA-256 fingerprint in the folder's
  `manifest.json`. It can never be edited or removed, and a file changed by hand is refused; a
  changed idea is a new test with a new name. Your tests are kept apart from the app's, so neither
  changes the other's correction for multiple tests. *Run my tests* runs every registered test that
  has no verdict yet, in the background, on the same long free histories as the app's own backtests
  (so it needs a connection and a minute or two). Each verdict shows under its test with the cases,
  hit rate, base rate and p-value, and a Holm-adjusted p across your own tests only. A recorded
  verdict is never run again, so it can never change; verdicts are kept in
  `data/local/validation/user-results.json` and in the audit log.
- **About & data licences**: the standing research notice and the licence register. One row per
  source: what the app reads from it, what its terms say about showing figures to others and about
  commercial use, the credit to print, quotes from the terms page with links, and the open questions
  (rows marked *Permission needed* or *Terms not confirmed*). The *Data licences* button on a
  country's Sources tab opens it too. The same register is in [DATA_LICENCES.md](./DATA_LICENCES.md).
  It also has a short Privacy section ([PRIVACY.md](./PRIVACY.md)) and says when a newer release is
  out, with a link to what changed and the update steps; the Menu then shows *New version* beside
  About. The check asks GitHub once a day at most, only while the app is open, and sends nothing
  about you (`UPDATE_CHECK=off` turns it off).
- **Sign-off on saved research**: each saved council conversation (Saved research) shows Draft,
  Reviewed or Approved. *Mark reviewed*, then *Approve*, each with your name; the step records the
  SHA-256 of the report's content. If the report changes afterwards (a follow-up saved over it) it
  reads *Changed after sign-off* until reviewed again. While you are the only user the approval says
  "self-approved, no second reviewer". An approved report cannot be deleted until the approval is
  withdrawn. Steps are kept in `data/local/signoffs.json` and in the audit log.
- **Account**: with sign-in off it says so and, on the computer running the app, offers to make the
  first administrator account; from then on everyone signs in (`docs/HOME_SERVER.md`). Classes need
  this account. A password must be at least 12 characters (a short sentence is easiest to remember),
  may not contain the user name and must use at least 5 different characters. With sign-in on it
  shows your name, user name and role (admin, analyst or viewer), sign-out and a password change
  (changing it signs you out in every other browser). If the server is set
  up for single sign-on, the sign-in page shows *Sign in with* and the provider's name (Google,
  Microsoft, Okta, Keycloak or another OpenID Connect provider) above the password form, and such users
  are listed with their email and have no password in the app (`docs/SECURITY.md`).
- **Audit log**: every council answer (the question, the AI model that wrote the summary or "none",
  and each figure the agents used with its source and period, plus what was missing) and every save,
  delete, download, settings, key and AI model change, newest first. Search it or pick a kind, and
  download it as CSV or as the log file itself. Kept in `data/local/audit/audit-log.jsonl`; lines are
  only added, each chained to the one before by a SHA-256 hash, and the window checks the chain each
  time it opens: an entry changed or removed after it was written shows as "Check failed". Someone who
  rewrites the whole file could rebuild the chain, so keep the latest hash or an export elsewhere if
  that matters. Keys, document text and holdings amounts are never logged. The log is not in backups.
- **Data health**: whether the data is still coming in, and whether any of it changed under you.
  The menu shows how many sources failed at the last check and how many watchlist figures are
  missing now. Tabs:
  - *Sources*: every source's state at the last check, failing first, with "No answer since <date>
    (n checks in a row)", how many of its last checks connected, and its last 14 checks as dots. The
    app checks every source once a night after 05:30 (`DATA_CHECK_TIME`, `DATA_CHECK_TZ` in `.env`;
    a Mac asleep then checks when it wakes, an offline one waits for the connection). *Check now*,
    *Check again* under Tools and `npm run check:data` add to the same history.
  - *Figure alerts*: each watchlist figure is compared with the last reading at every rebuild. An
    alert is kept when a figure went missing (and stayed missing 30 minutes), came back, got older
    than its source usually runs, jumped more than that kind of figure plausibly moves in one step,
    left its plausible range (a units slip, most likely), or came back with a new value for a period
    already read (a revision). *Open now* lists what is missing or old at this moment. Alerts never
    change a figure; they say what to check.
  - *Revisions*: IMF and World Bank yearly values that changed between full-history downloads, with
    the old value, the new one and the date the change was seen. Revised IMF projections are hidden
    unless you tick *Include IMF projections* (every WEO revises them). The History tab shows the same
    as "Revised from X on <date>" beside the year.
  - *Daily download*: the daily download in its five parts (free feeds, files, long histories and
    forecasts, weekly tests, connection check): which parts are done, which failed and why, how much
    came down, which sources need a key or a file from you, and what must be downloaded by hand. It
    reads the run's file as it goes, so it shows progress on the first start too. While the run is
    going, a line at the top of the screen says which part it is on, with *See progress*.
  - *Scheduled*: jobs the server runs by itself and how each run ended.
  - *Inflation*: every country's monthly inflation figure with its source, month and age in days.
    Each country uses the freshest source that answered (its own statistics office or central bank,
    Eurostat, IMF monthly consumer prices, then the OECD copy on DBnomics, which stopped updating in
    June 2026); a figure more than 90 days old is flagged, and an old OECD copy says a fresher source
    replaces it as soon as one answers. A country's series always comes whole from one source.
  - *Calendar*: the official calendar (central bank decisions, CPI and GDP releases, elections, budget
    deadlines) is typed in by hand from each source page, so it goes out of date unless someone
    reads the pages again. This tab lists, for each country and kind of date, the next date, the last
    one on file and when the source was last read, and flags a source read more than 30 days ago, a
    schedule whose last date is within 60 days, and one whose dates have all passed. It also names
    the countries with no central bank decision dates on file. It never adds or moves a date.
  Kept in `data/local/data-health/` and in `data/history/` (never keys).
- **Backup** (Settings > Backup): *Download backup* saves one file with your saved research
  (briefs, documents, notebooks, teaching episodes), policy reviews, the changes you added for What
  happened after, watch alerts, holdings, watchlists, added countries and AI model settings. API keys are never in it. *Choose a backup file* shows what a
  file holds, then *Restore this backup* replaces what is saved here with it; a copy of what was
  here is saved first in `data/local/backups/`, and AI keys already on this computer are kept. Use it
  to move to another computer or to keep a copy.

### Reading the data from R, Python or Stata

Your own scripts can read the same series, panel tables and figure tables the screens show, with the
unit, source and date on every value and "Missing" with its reason where the app has no figure. Three
small helper files, one each for Python, R and Stata, are in `scripts/data-api/`; none needs anything
installed beyond the language. For example, in Python `eq.series("BRA", "policy_rate")` gives
Brazil's policy rate one row per month. The full guide, with every address and what comes back, is
`docs/DATA_API.md`. Downloads follow Sharing mode. A copy with sign-in on lets scripts read these
addresses only with an API token that has the `read:data` scope (Settings > API tokens) or the older
integration key, sent in a header (the guide says how).

### Download all country data (for offline use)

One pass over every free feed for every country the app covers: the world feeds once (BIS policy
rates, OECD leading indicators and inflation, national inflation, CFTC, TIC, IMF reserves and COFER,
commodity prices, UN Comtrade), then for each country its latest figures from every feed and the full
World Bank and IMF history, and last the GDELT raw files (see *GDELT events and news themes* below). Everything is saved under `data/` (live, history, archive), so pages,
charts and the History tab then load from disk and keep working without a connection. Screens still
show only the newest value; the full runs are behind Charts and tools and the downloads.

Countries you added (Menu > Add a country) are part of this pass and of the daily run, like the
built-in ones, so they also get saved history, the As-of day and alerts. At most 25 added countries
are taken, in the order you added them; any beyond that are named on the Offline data page and are
still fetched live when you open them.

The 59 countries on the IMF and World Bank low-income debt list that were added to the built-in list
on 25 November 2026 (src/data/lowIncomeCatalog.ts) join this pass only once they are on a saved
watchlist. They do not count toward the 25. Until then they are fetched live when you open them.

In the app: Menu > Offline data > *Download all country data*. The window shows the step running,
countries ready, the size on disk and an estimate for what is left (the average of the countries
already saved; "known after the first country" until then). You can close it; the download carries
on. *Stop after this step* stops it; *Carry on downloading* picks up where it stopped.

**How big it is.** The first full download is about 3.6 to 3.8 GB, most of it the GDELT news files,
which are read and then thrown away; what stays on disk is about 150 MB after the first few days. A
daily run after that downloads roughly 150 to 200 MB (an estimate). The full tables, and how each
figure was found, are in INSTALL.md under "What you need".

**Offline.** When the free feeds cannot be reached from this computer, an *Offline* pill appears in
the top bar with the date of the saved data. Pages, History and downloads keep working from disk; the
app does not try its background refreshes until the feeds answer again (checked every minute).

From a terminal in the app folder:

```bash
npm run preload                        # every country
npm run preload -- --countries=BRA,TUR # only these
npm run preload -- --fresh             # download everything again, even what was saved today
docker compose exec econquest npm run preload   # when the app runs in Docker
```

Each step prints one line (ok, FAIL with the reason, or needs setup when a key is needed). Ctrl+C stops after
the current step; the next run skips every step saved within the last day and carries on. Progress is
kept in `data/local/preload.json`. A step that takes longer than 3 minutes (`PRELOAD_STEP_TIMEOUT_S`
in `.env` changes it; a country's full history, about 100 downloads made four at a time, gets twice
that) is recorded as not saved and the run moves on. GDELT allows few requests: the
run does not wait out its 15-minute pause; GDELT news tone fills in on a later hourly refresh. A feed that fails leaves its figures Missing with
the reason; nothing is filled in.

### GDELT events and news themes (raw files)

GDELT publishes its data as files every 15 minutes, free to download. The app reads two tables:

- **Events**: who did what to whom, coded by type (protest, sanction, assault and so on), with an
  intensity score (Goldstein: -10 most conflictual, +10 most cooperative) and a place. An event
  counts for a country when it happens there or the country is one of the two actors.
- **Global Knowledge Graph (GKG)**: one row per news article, with its themes, the places, people and
  organisations it names, and its tone. An article counts for a country when it names a place
  there. Themes are grouped: inflation and prices, central bank and interest rates, debt and default,
  currency and reserves, taxes and spending, IMF and other lenders, markets, jobs, trade, sanctions,
  protests.

Where it shows: Research > one country > Markets & signals > *News and events* (the latest complete
week against the weeks before, theme shares, the most-named people and organisations, and a
week-by-week table), the Politics & Events Agent, and the figures sent to the full council. Before
the files are pulled, all three say Missing.

How it is pulled: the last step of *Download all country data*, or from a terminal:

```bash
npm run gdelt:pull -- --estimate   # files left and download size, downloads nothing
npm run gdelt:pull                 # pull (Ctrl+C stops; the next run carries on)
```

The first pull covers `GDELT_RAW_WEEKS` weeks (default 8: about 5,400 events files and 450 GKG
files, roughly 3.4 GB to download). Each file is read and then thrown away; only a small summary per
day is kept in `data/live/gdelt-raw/`. GKG files are large, so one every `GDELT_GKG_EVERY_HOURS`
hours is read (default 3); theme figures are then shares of the articles read, and the panel says
so. After the first pull the app tops it up once a week by itself (only the new files). Run either
the app's download or the terminal pull, not both at once.

**Long history (GDELT 1.0 daily files).** The Event history panel and the Politics & Events agent's
long-run reading use GDELT's older daily event files, which go back to 1979. They are pulled
separately and kept as small monthly totals in `data/live/gdelt-daily/`:

```bash
npm run gdelt:daily -- --estimate   # files left and download size, downloads nothing
npm run gdelt:daily                 # pull from GDELT_DAILY_FROM (default 2016-01)
npm run gdelt:daily -- --from 1979  # the whole archive
```

From 2016 on is tens of gigabytes to download; `--estimate` says how much is left. Each zip is read
and thrown away. Ctrl+C stops it; the next run carries on.

---

## Checking the council on your own AI model

Two commands check that the council still answers the fixed test questions in
`docs/validation/council-regression/cases.json` correctly on your model:

- `npm run council:regress` runs the cases through the running app (Docker on port 3737, `npm run
  dev` on 3000, or `APP_URL`) on the model under Menu > Settings > AI model, prints each case and
  compares it with the recorded baseline. It warns when the running app is older than the folder:
  after `git pull`, rebuild the Docker app first.
- `npm run council:record -- --model qwen2.5:32b` records a new baseline on a private copy of the
  server (your data is not touched), at temperature 0 and seed 42. Read the answers it prints; if
  they are right, commit `tests/fixtures/council-recorded/` (or send `data/local/council-recording.zip`).
  CI then replays it on every change. A model of 8B or less is refused as referee.

## Checking everything on your Mac in one command

`npm run mac:validate` runs, one after the other: the data source check, the pre-registered
backtests, the saved WEO editions, the forecast evaluations, the currency signal tests, the World
Bank country models reproduction check (when the models service is set up), the What happened after
false-alarm test, and (when the app is running) the council regression. Each step saves its own results as usual, and one report is
written to `data/local/validation/mac-validate-<time>.md`, with the commit, Node, the running app and
the Ollama models at the top, a summary row per step and each step's output. Keys never reach the
report. Run `npm run update` first so the Docker app runs the code you pulled.

Leave steps out with `-- --skip council,backtest`, or pick them with `-- --only data,signals`
(steps: data, backtest, weo, forecast, signals, models, synth, council). A FAILED verdict inside a test is a result,
not a fault; a step is marked failed only when its command stops with an error (the data check also
does so when a source is down).

---

## Sharing your work

Every export ends with the same notice: *Research, not validated advice*, that no model has been
independently validated, where to see each signal's backtest verdict, and that each source's own
terms still apply. That covers council briefs and documents (Markdown and PDF), policy review memos
(Markdown and PDF, under the memo's own banner), reports from Reports, research notebooks, teaching
handouts, chart CSVs, the model register CSV, the About sheet of every Excel download, and backups.
Plain CSV tables of figures (*Download these figures*, series) keep their rows clean for other tools,
so the notice is not inside them; it is on the Excel version's About sheet.

Before figures leave your computer, open Menu > About & data licences. Most sources ask only for a
credit line (shown on each row). Kalshi, Polymarket, ExchangeRate-API, UN Comtrade, the IMF, the OECD
yields on FRED and the Turkish central bank need the provider's permission for client or commercial
use; a few could not be confirmed and are marked so.

---

## 6. When something looks wrong

- **Everything reads Missing.** Open Menu > Tools > Data connections. If every source fails, the computer
  is offline or a VPN or firewall blocks it; figures fill in within the hour once it is back.
- **One panel shows "could not be drawn".** The rest of the app still works. Press Try again; if it
  keeps failing, the error text under it helps find the cause.
- **GDELT says it is paused.** GDELT allows few requests; after a refusal the app waits 15 minutes.
  Its figures are pulled weekly and show their pull date. The raw-file pull (events and news themes)
  is not limited this way; if it stops part way, run it again and it carries on.
- **"This app only answers on localhost".** You opened it by a name other than localhost or
  127.0.0.1. Use `http://localhost:<port>`, or list the name in `ALLOWED_HOSTS` in `.env` if you
  opened the app to your network on purpose.
- **The full council says no AI model answered.** Same check as below; nothing is filled in for it.
- **The AI summary does not appear.** Menu > Settings > AI model: check Ollama is running, or a Gemini key is
  saved. Every figure and agent answer works without it.
- **Ollama answers with errors, is very slow, or lacks your models.** Another Ollama, often one in
  Docker, may be holding port 11434 in front of the Ollama app. Check with `docker ps | grep ollama`;
  stop it (`docker stop ollama`) and open the Ollama app (`open -a Ollama` on a Mac). `ollama list`
  should then show your models. Starting that container again puts it back in front.
- **The full council is slow on Ollama.** Ollama answers one request at a time per model by default,
  so the nine desks queue behind each other. To let it answer several at once, quit the Ollama app
  and start it with `OLLAMA_NUM_PARALLEL=3` (on a Mac: `launchctl setenv OLLAMA_NUM_PARALLEL 3`, then
  open Ollama again). Each parallel slot needs its own memory for the context, so with a 32B model
  start at 2 or 3 and watch memory use; answers stay the same, only the wait changes.
- **Ollama is running but the app cannot reach it.** Use `http://127.0.0.1:11434` rather than
  `localhost` under Menu > Settings > AI model: on some Macs `localhost` goes to IPv6 first and fails.
- **A change you pulled does not show in the Docker app (port 3737).** `git pull` updates the folder,
  not the Docker image. Rebuild it: double-click `start-mac.command`, or run
  `docker compose up -d --build econquest`. After a pull that changed `package.json`, run
  `npm install` too (for `npm run dev` and the terminal commands). `npm run council:regress` warns when
  the running app is older than the folder.
- **`git pull` stops on files the app wrote itself** (`docs/METHODS.md`, `docs/TRACK_RECORD.md`,
  `docs/validation/recorded-verdicts.json`, files under `tests/fixtures`). `npm run go` and
  `npm run update` handle this by themselves: they copy those files to
  `data/local/backups/before-pull-<time>/`, put them back to the repo version and pull. To do the same
  on its own: `bash scripts/safe-pull.sh`. A file you changed by hand is never touched; if it blocks
  the pull, the message names it.
- **A script you run is older than the fixed one on GitHub.** `npm run check:data`,
  `npm run oecd:vintages`, `npm run mac:validate` and `npm run council:record` check first: when this
  folder is behind GitHub they update it (as `npm run go` does) and run again on the new code. Offline
  they say so and run the code that is here. To skip the check once: `ECONQUEST_NO_UPDATE=1 npm run check:data`.
- **Port 3000 is busy** (often another Docker container). `npm run go` starts the dev server on the next
  free port, names what holds 3000, and lists the port under "Notes" at the end; this alone does not
  make the command fail.
- **Gemini stops working after Google renames a model.** Set `GEMINI_MODEL` in `.env` to the new name
  and restart.
