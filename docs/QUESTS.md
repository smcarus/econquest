# Quests

Status: **switched off.** Quests are not yet available to users. The menu shows "Quests: Not yet available", greyed out, and every Quests route answers only `{ "enabled": false }`.

Quests are open questions about economies, sovereigns and geopolitical risk that anyone can answer, argue and check. Each Quest is one JSON file in `quests/` with a stated rule for how it is settled from the app's own feeds. The file format and its rules are in [quests/README.md](../quests/README.md).

## Turning Quests on

Quests stay off until every box in the checklist below is ticked. Only the project maintainer turns them on for a release.

- **For testing on your own computer:** open **Menu > Settings > On and off switches** and choose *On* (only the computer running the app, or an administrator when sign-in is on). No restart is needed. The choice is kept in `data/local/features.json` and wins over `.env`; *Follow .env* goes back to `QUESTS_ENABLED=on` in `.env` (or the environment), which works as before. Any other value, or none, keeps them off. Classes have the same switch on the same page.
- **For a release:** the maintainer ticks the checklist, then changes this page's status line and the default in `.env.example` in the same pull request.

## What works today

| Part | State |
| --- | --- |
| Quest file format, settle rules, licence check (`npm run quests:check`) | Built and tested |
| Menu > Quests, read only: list, filters, Quest page with rule, live figures and known limits | Built and tested, switched off |
| Log privately (hashed, append-only, `data/local/quest-entries.jsonl`), My entries, scoring of daily and weekly series against base rate or no change | Built and tested, switched off |
| Practice on past data (answer hidden, scored at once, not saved) | Built and tested, switched off |
| Class table for a class code (private to the server it runs on) | Built and tested, switched off |
| Resolver: results worked out from the feeds, recorded by `npm run quests:resolve` in the hash-chained `quests/resolutions.jsonl`; yearly figures read as first published; disputes, withdrawals and notes; Results tab and result on each Quest page; recorded results used for scores | Built and tested, switched off |
| Quests tab on Menu > Models & validation, beside Track record: the recorded results and the chain check, shown only while Quests are on | Built and tested, switched off |
| Links to Quests about a country under the country header and under each Council chat answer (up to three, open ones first, with See all Quests); a link opens the Quests screen on that Quest | Built and tested, switched off |
| Report a data problem on every Quest page: a new GitHub issue with the Quest and the figures the page showed filled in, read and sent by the person | Built and tested, switched off |
| Maintainer tab: what needs doing now (file problems, the results record, results due, tests to run, drafts ready to approve, missing translations), each with its command; administrators only with sign-in on | Built and tested, switched off |
| Public entries by pull request (`quests/entries/<id>/<login>.<n>.json`): Prepare entry in the app opens GitHub's prefilled page; the entry checker (`npm run quests:entries`, CI job `Quest entries`); replacements numbered and kept; emailed entries posted by a maintainer; entries hidden in the app until close, then shown with scores and the spread | Built and tested, switched off |
| Contributor statistics and scoreboard: skill with a 90% range, beat no change, calibration, sharpness, record against the crowd, fields, streak, each shown only above its minimum; rankings after 12 settled forecasts and a 90-day-old GitHub account; seasons, all-time and field tables (`npm run quests:stats`, Scoreboard tab) | Built and tested, switched off |
| Quest generator (`npm run quests:generate`: weekly Brent and currency Quests, monthly policy-rate Quests, as drafts), batch approval (`npm run quests:approve`), weekly digest (`npm run quests:digest`) and "This week" on the Quests page | Built and tested, switched off |
| Debate Quests: pick a position and argue it (privately, by pull request or by email); Claim Check reads each argument as it is written; an opening brief written once by the app's AI model (`npm run quests:brief`), which may state no figures of its own; an evidence map after close with the results of related Forecast Quests, exported as Markdown; debates argued listed on each contributor's page, never scored | Built and tested, switched off |
| Replication Quests: an entry gives the figure a person's script produced and a public link to the script; after close the maintainer records the app's own figure (`npm run quests:resolve -- --replicate`); each entry reproduces it if within the Quest's tolerance; listed on contributor pages, never ranked | Built and tested, switched off |
| Signal Quests: an entry is a pre-registered test on one of the app's test rules, entered in public only (pull request or email); the app checks it as it is written; after close every test is run once (`npm run quests:run-tests`), recorded in `quests/test-verdicts.json` and counted in the Holm correction in docs/TRACK_RECORD.md; tests listed on contributor pages, never ranked | Built and tested, switched off; no test has been run on real data yet |
| Public board: one static page (`npm run quests:board`, default `docs/quests/index.html`) built only from the files in `quests/`, with the ranked table and its rules, seasons, the crowd, each approved Quest and its result, every contributor and signed-up stances; no scripts, readable on a phone, light and dark | Built and tested; not published yet |
| Stance profiles: eight economics questions set in the app (kept in the browser); a public profile only by the person's own pull request (`quests/profiles/<login>.json`, checked by the `Quest entries` CI job); shown on the Stances tab and contributor pages; group tables of stance against skill not shown | Built and tested, switched off |
| Health measures for the six-month review: people per month, entries per Quest, results recorded on time, crowd against the base rate (Health tab, `/api/quests/health`, and on the public board) | Built and tested, switched off |
| Yearly open dataset (`npm run quests:dataset -- --year <YYYY>`): CSV tables of Quests, entries, results, test verdicts and scores with a README, citation file and checksums, ready to deposit for a DOI; stance profiles left out | Built and tested; no dataset released yet |
| Settled forecasts for scripts: `GET /api/quests/settled` and `GET /api/export/quests/forecasts.csv` (also .xlsx), one row per counted public entry with the recorded result and its score, read by the Python, R and Stata helpers in `scripts/data-api/` ([DATA_API.md](./DATA_API.md)); answers only with Quests on | Built and tested |
| Translated Quest text: each Quest's title, question, known limits and positions (or idea to test, or figure to reproduce) in Spanish, French and Brazilian Portuguese, from separate files in `quests/translations/`, checked by `npm run quests:check`; the Quest page says it is a translation and offers the English, which is the rule. Every Quest on file is translated | Built and tested, switched off |

## How a Quest is settled

When a Forecast Quest's date has passed, the app reads the answer from the feed exactly as the Quest's rule says, and the maintainer records it.

1. Start the app with `QUESTS_ENABLED=on` (Docker on port 3737, or `npm run dev` on 3000).
2. Run `npm run quests:resolve -- --by <your GitHub login> --dry-run` to see what is due. Each Quest shows one of:
   - a result in plain words, for example "Yes, it happened (74.1 on 2026-12-11, then 75.3 on 2026-12-18)";
   - "wait": the value is not published yet, or the feed did not answer; run it again later;
   - "check": the feeds give Unresolvable (the series has no value and the fallback, if any, has none either). This is never recorded automatically, because a missing value can be a passing fault. If it is right, run again with `--unresolvable <id>`.
3. Run it again without `--dry-run` to write the results, then commit `quests/resolutions.jsonl` in a pull request.

How values are read:

- **Daily and weekly series** (policy rates, exchange rates, oil prices, CFTC positions): the first value published on or after the date in the rule.
- **Yearly figures** (IMF and World Bank): the value as the source first published it in the first download on or after the date. Sources often revise these figures months later; the app keeps a list of every change it sees between downloads (`data/history/<country>.json`), and the resolver undoes changes made after that first download. A later revision can be added as a note; it never changes the result.

The record, `quests/resolutions.jsonl`, has one line per event, and lines are never edited. Each line holds the SHA-256 fingerprint of the line before it, so if any old line is changed, removed or moved, the check fails from that line on (`npm run quests:resolve -- --verify`, and the Results tab in the app) and the script refuses to write until the file is restored from git. The script also skips a Quest whose file in the running app differs from the one in this folder.

### Disputes, withdrawals and notes

- **Dispute.** Anyone may dispute a result within 7 days of it being recorded, in the Quest's Discussion thread, saying which part of the rule was not followed. The maintainer answers there and records the decision: `npm run quests:resolve -- --by <login> --decide <id> stands "reason"`, or `... --decide <id> unresolvable "reason"` when the result was wrong and the Quest is Unresolvable after all. The original result stays visible, with the decision below it. A wrong result is never replaced by a different answer: it can only stand or become Unresolvable.
- **Withdrawal.** A Quest with no result yet can be withdrawn, for example because its source stopped publishing: `--withdraw <id> "reason"`. Entries on it are not scored.
- **Note.** `--note <id> "text"` adds information, for example that the source later revised the figure.

## Public entries

A public entry is a small file in the public repository, `quests/entries/<quest id>/<GitHub name>.<n>.json`, added by a pull request. It holds the Quest's id, version and file fingerprint, the person's GitHub name, the answer (a probability from 0 to 1, or a number), an optional reason of up to 2,000 characters, and how it came in.

How someone enters, in plain steps:

1. Open the Quest in Menu > Quests, type a GitHub name and an answer under **Enter publicly**, and press **Prepare entry**.
2. The app shows the file and opens GitHub's "new file" page with it already filled in. GitHub makes a personal copy of the repository for anyone who cannot write to it.
3. Press "Commit changes", then "Create pull request". Within a few minutes the **Quest entries** check says pass, or gives the exact problem.

What the check enforces (`src/utils/questPublicEntries.ts`):

- **Before close only.** The time is when GitHub runs the check, which nobody can set. A push to the pull request after entries close runs it again, and it fails.
- **Only for yourself.** The name in the file must be the GitHub account that opened the pull request.
- **One counted entry per person.** A replacement is the next number (`alice.2.json`); earlier entries are never changed or removed, and the highest number counts.
- **Entries only.** A pull request with entries holds nothing else, and one entry per Quest.
- **Approved Quests only**, and the answer must be in range.
- **The checker cannot be changed by the pull request it checks:** it runs from the base branch and only reads the entry files from the pull request.

Hidden until close: the app shows only how many entries there are until entries close; after that it lists each counted entry with its score, and the middle answer and middle half of the answers. Pull requests on GitHub are public, so someone determined could read open entries there; the docs and the app say so. Copying gains little, because scores are against the base rate and rankings need many settled Quests.

Emailed entries: GitHub blocks some countries. Someone there can email their entry to a maintainer before entries close; the maintainer posts it within 7 days of close with `npm run quests:entries -- --by <login> --email ~name --quest <id> --received <time the email arrived> --probability 0.6`, in a pull request of its own. It shows as "(emailed)" under a ~name, which can never be a GitHub account. Only logins in the repository variable `QUESTS_MAINTAINERS` (default `smcarus`) may post them.

For the maintainer:

- Merge entry pull requests as soon as their check passes, so a replacement finds the earlier entry and takes the next number.
- Never press "Re-run" or "Update branch" on an entry pull request after entries close: that runs the check again with today's time, and it fails.
- A pull request that only adds entries skips the full CI and runs only the short `Quest entries` job.
- Set `QUESTS_REPO` (owner/name of the public repository) for Prepare entry to work; without it the app offers only Log privately.

## Debate Quests

Some questions have no single figure that settles them: "What would most reliably rebuild Egypt's foreign reserves?" A Debate Quest lists two to four positions. Nobody is scored and no position is ever called right. The point is to argue in public with the evidence, and to see afterwards what the figures showed.

How it works, step by step:

1. **The question.** A maintainer approves the Debate Quest like any other (`npm run quests:approve`). It can name related Forecast Quests in a `related` list, for example a Quest on whether reserves rise by a date; their results are shown with the debate later.
2. **The opening brief.** Before entries open, the maintainer runs `npm run quests:brief -- --by <login> <id>` on the computer with Ollama. The app's own AI model (the referee model, 32B or larger, at temperature 0 and seed 42) writes, for each position, its strongest case, its weakest point and which figures in the app to check. The brief may not state any number of its own (a word with a digit that is not already in the Quest's own words makes the script refuse it, and nothing is written), because every figure in the app comes from a feed, never from a model. The brief is saved in `quests/briefs/<id>.<version>.json` with its model, settings, date and fingerprint, labelled as written by the model, and never replaced. Commit it in a pull request.
3. **Entries.** Anyone picks a position and writes an argument of at least 40 characters, citing the app's figures: privately in the app, by pull request (the entry file holds `"answer": { "position": 2 }` and the argument as `rationale`), or by email through a maintainer (`npm run quests:entries -- --email ~name ... --position 2 --rationale "..."`). The rules for public entries (above) apply unchanged: replacements are numbered and kept, the last one counts, entries are checked by CI.
4. **Claim Check while writing.** As the argument is typed, Claim Check compares every figure it states (policy rate, inflation, government debt, primary balance, reserves, growth) and every ranking ("the highest in the G20") with the app's figure for the Quest's country, by fixed rules and no AI, so a wrong figure can be fixed before it is sent.
5. **The evidence map.** Arguments are hidden in the app until entries close. Then the Quest page shows how many argued each position, each argument with its Claim Check readings, how many stated figures match or differ from the app's, and the results of the related Forecast Quests. **Export evidence map** downloads it as Markdown with the app's standing notice. Claim Check uses the app's figures on the day the map is opened, which may be newer than the argument.
6. **Contributor pages** list the Debates a person argued. Debates never count towards any score or ranking.

Conflict, unrest and casualty questions run only as Debate Quests.

## Replication Quests

A Replication Quest asks people to rebuild a figure the app shows, for example the Bohn fiscal reaction coefficient for Brazil, from the same public data with their own code. It checks the app: if many people get the same figure, readers can trust it; if a careful script gets something else, the app may be wrong.

1. **Enter.** Write a script in any language, put it where anyone can read it (a GitHub repository or gist; the link must start with https://), and enter the figure it gives: privately in the app, by pull request (the entry file holds `"answer": { "value": 0.061 }` and `"code": "https://..."`), or by email through a maintainer (`--value` and `--code`). Notes are optional: say which data vintage and settings you used, and any difference you found.
2. **Entries close.** Figures are hidden in the app until then.
3. **The app's figure is recorded.** The maintainer opens the panel the Quest names, with the settings it states, and records what the app shows: `npm run quests:resolve -- --by <login> --replicate <id> <figure> "panel, settings, date read"`. This is a line in the results record like any other result, and is never changed (a dispute is decided with `--decide`).
4. **Matching.** An entry reproduces the figure when it is within the Quest's tolerance of the app's figure. An entry that differs is not "wrong": if its notes show the app made a mistake, the maintainer opens a bug against the app and records a note naming the entry (`--note`), and that entry solves the Quest.
5. **Contributor pages** list each replication and whether it reproduced the app's figure. Replications are never ranked.

**The first challenge: Bohn (1998).** `bra-bohn-replication` asks for the app's fiscal reaction coefficient for Brazil. The Fiscal reaction panel (Research > Charts and tools) has **Download these rows (CSV)** (`/api/bohn/<ISO3>.csv`): the exact years, primary balance, last year's debt, output gap and the method the app states. `quests/replications/bohn/` holds a step-by-step guide in English, Spanish, French and Portuguese, and R, Python and Stata starters that load that file and print it. The starters stop before the regression, by the maintainer's choice, so a match is still an independent check of the app.

## Translations

A Quest can be read in Spanish (usted), French (vous) and Brazilian Portuguese (você). The English Quest file is always the rule that settles it; a translation only helps people read it.

- **Where.** Each translation is its own file, `quests/translations/<Quest file name without .json>.<lang>.json`, for example `arg-debt-2026.es.json` or `tur-policy.v2.fr.json`. Keeping it apart from the Quest file means an approved Quest's fingerprint never changes when a translation is added or corrected, so anyone can add or fix one by pull request at any time.
- **What it holds.** The Quest's `quest` id and `version`, the `lang`, the `translator`'s GitHub name, and the same text as the Quest: `title`, `summary` and `knownLimits`, plus `positions` for a Debate, `hypothesis` for a Signal Quest or `target` for a Replication. Each list has one line for each English line, in the same order.
- **Checked.** `npm run quests:check` checks every translation against its Quest: the right file name, every field the Quest has and none it lacks, lists of the same length, and **no new figures**: a translated field may only use numbers that appear in the same English field (dates, years, thresholds). A translation that fails is not shown.
- **In the app.** When the app is set to Spanish, French or Portuguese, the list and the Quest page show the translation, with a line naming the translator, saying the English is the rule, and a button to show the English. A Quest with no translation in that language shows in English.
- **The screen itself.** Every part of Menu > Quests is in the chosen language too: the tabs, buttons and tables, the rule and the result (put together in that language from the same parts as the English, in `src/i18n/messages/quests.ts`), and the reasons, notes and errors the server sends in English (series names, why a figure or score is missing, test verdicts, stance questions), which are swapped at display time from `src/i18n/<lang>/questText.ts`. The public board page and the files in `quests/` stay in English.

The translations are not yet checked by native speakers, like the rest of the app's Spanish, French and Portuguese.

## Packs

A pack is a ready list of Quests grouped by topic, so a newcomer has a set of economic and policy problems to work through. Menu > Quests has a **Pack** choice above the list; pick a pack to see its Quests under their topic headings.

- **Where.** `quests/packs/<id>.json` holds the pack's `id`, its `title` and `summary`, and its `groups`, each with an `id`, a `title` and the Quest ids in order. Titles and summaries carry English (required) and Spanish, French and Portuguese. A pack only lists Quest ids, so it never changes a Quest or its fingerprint.
- **Checked.** `npm run quests:check` checks each pack: the file name matches the id, every Quest it lists is on file, no Quest is listed twice, and English is present. A Quest that is not served (a draft, before drafts are shown) drops out of the pack on screen.
- **Practice now.** A Quest you can practise on past data straight away (a daily or weekly series, higher or lower after close) is marked "Practice now" in the list.

**The starter pack** (`quests/packs/starter.json`, 25 Quests, approved by the maintainer on 28 November 2026): Start here (the Brent tutorial); Inflation and interest rates; Debt and budgets (including the Bohn 1998 replication); Currencies; Growth and jobs; Trade and commodities; Lower-income countries (Kenya, Ghana, Zambia and a debate on what their central banks should aim at). It mixes forecasts settled from the IMF, World Bank, BIS, ECB, CFTC and EIA series, debates checked by Claim Check, a Signal Quest and two replications. Every forecast compares one published value with another (higher or lower), so no figure is typed into a Quest file.

## Making new Quests

A steady flow of Quests keeps people coming back, so the app drafts routine ones for the maintainer to approve in a batch (`src/utils/questGenerator.ts`):

- **Weekly**: Brent crude, and seven currencies against the US dollar (Brazilian real, Mexican peso, South African rand, Turkish lira, Indian rupee, Indonesian rupiah, Japanese yen): higher or lower one week after entries close. Entries open a week before they close, on a Friday.
- **Monthly**: whether eleven central banks (the United States, Brazil, Mexico, Chile, Colombia, South Africa, Turkey, Poland, Hungary, India, Indonesia) will have cut their policy rate by the end of the next month. Entries open two weeks before the end of the month.

Quests for the spring 2027 term are on file and approved (28 November 2026): a one-week Brent Quest closing each Friday from 15 January to 7 May 2027, a four-week Brent Quest each week (and an eight-week one each month), and monthly policy-rate Quests for the eleven central banks, 93 in all, each in four languages. Setting one weekly and one four-week Quest from week 3 gives each student the 10 settled answers the calibration chart needs by about week 10.

Every generated Quest asks "higher or lower than on the day entries close", so no figure is ever written into a Quest file, and each passes the same checker as a hand-written Quest. The app has no calendar of data releases or central-bank meetings yet; when it gets one, Quests dated to those events can be added here.

1. `npm run quests:generate -- --weeks 4` lists what it would draft; add `--write` to write the drafts into `quests/drafts/`.
   To draft a whole term ahead, give its first day and the kinds wanted: `npm run quests:generate -- --from 2027-01-08 --weeks 17 --kinds brent,brent-long,policy --write` (kinds: `brent`, `brent-long`, `fx`, `policy`; up to 26 weeks). `--write` also writes Spanish, French and Portuguese text for each draft into `quests/translations/`.
2. Read them, edit or delete any you do not want.
3. `npm run quests:approve -- --by <your login> <id> <id> ...` moves each to `quests/`, sets you as approver and records its fingerprint in `quests/manifest.json`. It refuses a draft that fails the checker or whose entries have already closed.
4. Commit `quests/` in a pull request.

Each week, `npm run quests:digest` prints a short post for the Quests category in GitHub Discussions: what closes and opens in the next 7 days, results recorded in the last 7, and results still due. The same list shows as **This week** at the top of the Quests page.

## Contributor statistics

Statistics come only from the public entries and the recorded results, so anyone can recompute them. The app works them out each time the Scoreboard tab opens; `npm run quests:stats` writes the same figures to `quests/stats.json` for the public record (the public board, `npm run quests:board`, works them out the same way), and looks up each new contributor's GitHub account creation date (kept in `quests/accounts.json`, which is public data). Commit both files after a run.

What is shown, and when (a figure resting on too few cases says how many more it needs instead of showing a number):

| Figure | What it means | Shown after |
| --- | --- | --- |
| Skill | How much better (+) or worse (-) the person's probabilities were than the base rate, averaged: base-rate Brier score minus their Brier score | 12 settled forecasts with a base rate |
| 90% range | A bootstrap range around the skill score; if two people's ranges overlap, they may not really differ | with skill |
| Beat no change | Share of number forecasts closer than assuming nothing moves | 12 settled |
| Calibration | When they said 70%, how often it happened, in 10% steps, and the average gap | 30 settled |
| Sharpness | How far from 50% their probabilities sit (0 to 1); only useful with skill | 12 settled |
| Against the crowd | Skill on Quests where they called the other outcome from the crowd's middle answer | 12 such Quests |
| Fields | Skill by topic and by region | 8 settled in the field |
| Streak | Settled Quests in a row with positive skill; shown, never ranked | 5 settled |

Rankings use skill only. To be ranked a person needs 12 settled forecasts with a base rate and a GitHub account that was at least 90 days old when the first Quest they entered closed, which makes throwaway accounts useless. Emailed entries, checked by a maintainer, need no account. Seasons run by the calendar year a Quest settles in, with an all-time table that never resets; field tables rank only within a field. Nobody is ranked on how many Quests they enter.

## Public board

For people who never install the app, `npm run quests:board` builds one static web page from the files in `quests/` (Quests, public entries, the results record, Signal Quest verdicts and stance profiles), by default at `docs/quests/index.html`, which GitHub Pages can serve. It shows what the Scoreboard tab shows: the ranked table with 90% ranges and the rules for being ranked, seasons, the crowd against the base rate, each approved Quest with its status and result, every contributor with their settled count, debates, replications and tests (listed, never ranked), the health measures below, and the stances of people who signed up with a profile. Drafts are left out. The page has no scripts and makes no network calls, and anyone can rebuild it from the same files and get the same page. Run `npm run quests:stats` first so new GitHub account dates are looked up, set `QUESTS_REPO` for links to the repository, then commit the page with the stats files.

## Stance profiles

Stance profiles exist for one research question: do people who hold a view forecast better or worse on the Quests that test it? A stance tied to a name is a political opinion about a person, so the design leaves the choice entirely to that person.

1. **Eight questions on economics, not parties.** Inflation against growth, cutting deficits against spending, floating against managed exchange rates, open against controlled capital flows, central-bank independence, lenders against borrowers in debt deals, whether sanctions work, and open trade against protection. Each is a scale from -2 to 2 between two plain positions (0 means no lean), and any can be left out. No left-right label, no party names, nothing marked right or wrong. The list is in `src/utils/questStances.ts`.
2. **Set in the app.** The Stances tab keeps what a person sets in their own browser and nowhere else.
3. **Sign up on GitHub, if you want a profile.** A person who wants their stances on their public page ticks that they understand it is public and that git keeps every version, then opens GitHub's prefilled page for `quests/profiles/<login>.json` and opens a pull request. The `Quest entries` check allows a profile to be added or changed only by the person it names, and removed by them or a maintainer on request; the pull request holds nothing else. Nobody has to have a profile, and having one changes nothing about scoring.
4. **Never inferred.** The app does not work out anyone's stance from their forecasts, arguments or anything else.
5. **No group tables for now.** Tables of stance against skill for groups of people need a way to collect stances without names, which the project does not have, so they are not shown (Sam, 2026-11-08). With profiles only by name, any table would be of named people, so it is left out rather than built on them.

Profiles are not recorded verdicts: removing one is allowed, and entries, scores and results stay as recorded.

## Signal Quests

A Signal Quest asks people to propose a test of an idea, for example "crowded futures positioning comes back within six weeks". A test asks whether a rule would have beaten the simplest guess (how often the same thing happened after any month or week) on past data, using only figures that had been published at the time. The tests follow the same signal standard as the app's own (docs/METHODOLOGY.md), and they are judged in the same family: every test tried raises the bar for every other, the app's own included.

1. **Write the test down.** An entry's answer is `"answer": { "test": { ... } }` with:
   - `hypothesis`: what the test expects to find, in plain words (40 to 600 characters);
   - `method`: one of the rules the app can already run on its long free histories (the Propose a test box lists them with their settings, and `src/utils/questSignal.ts` holds the list). A Quest may limit the rules with `"methods": [...]`. A test that needs a rule or data the app does not have yet starts with a code pull request that adds the rule; it cannot be entered as a file;
   - `params`: every setting of that rule, so nothing is chosen after the run;
   - `sample`: `{ "from": "YYYY-MM" }`, and `"to"` if the test should stop before the latest data;
   - `passMark`: at least 30 cases over at least 6 years with cases, p at or under 0.05 with whole years resampled (method 2), and a lift of at least 1 point over the base rate. A test may ask for more, never less;
   - `knownLimits`: at least one sentence on what the test cannot show.
2. **Enter it in public**, by pull request (the app's Propose a test box checks the test as you type and prepares the file) or by email through a maintainer (`npm run quests:entries -- --by <login> --email ~name --quest <id> --received <time> --test test.json`). A test cannot be logged privately: it must be fixed in the open before it runs. A replacement before close is the next number; only the newest is run.
3. **Entries close.** Tests are hidden in the app until then.
4. **Each test is run once.** A maintainer runs `npm run quests:run-tests -- --by <login> <id>` on a computer that reaches the feeds (BIS, DBnomics, CFTC, OECD, IMF; the protest-spike rule also reads the GDELT and UCDP files on that computer). Each counted entry that passes the entry check becomes a test file with its own hash, registered on the close date, and is run by the same runner as `npm run backtest`, judged by method 2. If any test cannot run (a feed did not answer), nothing is recorded and the maintainer runs it again later, so an outage never becomes a verdict. The verdicts go in `quests/test-verdicts.json` with the SHA-256 of each entry file; a Quest's tests are run once, and a second run is refused. The maintainer then runs `npm run docs:track-record` and commits both files.
5. **Verdicts.** Each test reads *Passed*, *Failed* or *Too few cases* against its own pass mark, never changed. A pass that still holds after the Holm correction across every test on record reads *Validated*; one that does not reads *Provisional pass*. A failed test is never re-run or re-tuned: a better idea is a new test in a new Quest, and it counts as another test tried. Results on past data are hypothetical: they show how a rule would have done, not money made.
6. **Contributor pages** list each test proposed and its verdict. Tests are never ranked.

## Is it working? (health)

Six months after the first Quest opens, the maintainer looks at four measures to decide whether to keep going, change things or stop. The Health tab and the public board show them, worked out from the public files alone (`src/utils/questHealth.ts`):

| Measure | What it counts | Why it matters |
| --- | --- | --- |
| People per month | People with a counted entry on a Quest that closed that month, and how many came back in more than one month. Entry files carry no date of their own, so the Quest's closing month is used | A project with no regular contributors is not worth the upkeep |
| Entries per Quest | Counted entries on each closed Quest (a replacement replaces, never adds), the middle Quest's count, and how many closed with none | A crowd figure from two answers means little |
| Results on time | Share of due Quests whose result was recorded within 14 days of the day it was due; late and overdue are listed. Debate Quests have no result, a withdrawn Quest is left out, and a Signal Quest with no tests entered has nothing to run | Late results mean a feed or the maintainer is the bottleneck |
| Crowd against the base rate | The crowd's middle answer scored against how often the thing happened in the past, shown once there are enough settled Quests | Whether the crowd adds anything a simple base rate does not |

## Yearly open dataset

Once a year the maintainer runs `npm run quests:dataset -- --year <YYYY>` (add `--out <folder>`, default `quests-dataset-<YYYY>/`, which git ignores). It writes, for every approved Quest that closed in the year:

- `quests.csv`, `entries.csv` (replacements included and marked), `results.csv` (every line of the results record, with its hash), `test-verdicts.csv` and `scores.csv`;
- `README.md` describing every column in plain words, what is left out and why, the licence (CC BY 4.0) and the credit each data source asks for;
- `CITATION.cff` and `SHA256SUMS`.

Stance profiles are left out: a person can remove their profile from the repository, but not from a deposited dataset. GitHub account dates, private logs, class tables and drafts are left out too. To get a DOI, upload the folder to Zenodo (or another repository that issues DOIs) as a Dataset under CC BY 4.0, then add the DOI to the dataset's `CITATION.cff` and to this page. The script makes no network calls, so the same files always give the same tables.

## Checklist before Quests are switched on

Several boxes below are checked on the maintainer's computer. `npm run quests:live-check` does the first pass in one go: with the app running and `QUESTS_ENABLED=on`, it asks the app what every Quest page shows (drafts included), asks for a practice question on each Forecast Quest, downloads the Bohn rows for Brazil into `data/local/quests-check/` and runs the Python, R and Stata starters on them where they are installed. It writes nothing in `quests/` and logs no entry. Paste its output back to tick the boxes.

Working properly:

- [ ] `npm run quests:check` passes on every Quest file
- [x] At least 10 Quests approved by the maintainer, with real dates, moved from `quests/drafts/` to `quests/` and hashed (done 28 November 2026: 118 Quests, the starter pack and the spring 2027 term)
- [ ] Someone posts the weekly digest (`npm run quests:digest`) in Discussions, or a scheduled job does
- [ ] Every approved Forecast Quest shows a live figure (or Missing with a reason) for each series it reads, checked on the maintainer's computer with all keys set (`npm run quests:live-check`)
- [ ] The resolver settles a past test Quest correctly from each source used (BIS, ECB, CFTC, EIA, IMF, World Bank), and a missing value gives Unresolvable
- [ ] Entries can be made and are checked (opened before close, one per GitHub login): one test entry by pull request on the public repository passes, one after close fails
- [ ] `QUESTS_REPO` set in `.env.example`, and on the public repository: Actions on, branch protection requiring the `Quest entries` check, the `QUESTS_MAINTAINERS` variable set
- [ ] CONTRIBUTING gives the address for emailed entries
- [ ] Scores match a hand calculation for at least three settled test Quests
- [ ] A test Signal Quest run with `npm run quests:run-tests` on the maintainer's computer, its verdicts checked against `npm run backtest` run on the same test files, and docs/TRACK_RECORD.md regenerated
- [ ] An opening brief written with `npm run quests:brief` on the maintainer's computer for a test Debate Quest, read by the maintainer, and an evidence map exported after a test close
- [x] Private entries on drafts are refused once Quests go live (built 28 November, the maintainer's choice: a draft takes private entries only until the first Quest is approved; after that only approved Quests do)
- [ ] Practice questions checked on the maintainer's computer for every daily and weekly series (`npm run quests:live-check`)
- [x] The UI journey tests cover the Quests page with Quests on and off (tests/smoke/journeys.mjs starts a second copy with QUESTS_ENABLED=on)
- [ ] A test Quest of each kind settled with `npm run quests:resolve` on the maintainer's computer, and the record checked with `--verify`
- [x] A Quests tab on Menu > Models & validation (beside Track record) shows the recorded results and the chain check
- [ ] The public board built with `npm run quests:board` on the public repository, checked on a phone, and GitHub Pages switched on for it
- [ ] `npm run quests:stats` run on the maintainer's computer: account dates looked up, figures checked by hand for one contributor with test entries
- [ ] The Health tab checked against a hand count for the test Quests, and the six-month review date written in the maintainer's calendar
- [ ] A test dataset built with `npm run quests:dataset` from the test Quests, opened in a spreadsheet, and the Zenodo upload steps tried in Zenodo's sandbox

Documented:

- [ ] This page lists what works and what does not, with no "Not built" item that users can reach
- [ ] `CONTRIBUTING.md` has the Quests section: how to propose, enter, dispute, and access from countries GitHub blocks
- [x] A privacy notice says what is public (login, entries, rationales, scores, the GitHub account's creation date, and stance profiles for people who sign up with one) and that git history is permanent ([PRIVACY.md](./PRIVACY.md#quests), and *Enter publicly* on each Quest)
- [x] The user manual has a Quests section (USER_MANUAL.md, section 5 Menu)
- [ ] The public repository has a Quests category in GitHub Discussions, linked from each approved Quest

Planned, to build before Quests are switched on for everyone (added November 2026; see docs/ROADMAP.md):

- [x] Links to Quests from country pages and from Council chat (built 28 November: up to three Quests about the country under the country header and under each Council chat answer, open ones first; shown only while Quests are on)
- [ ] Sealed public entries: each entry locked in with a fingerprint (commit) before the deadline and revealed after it
- [x] A maintainer dashboard (built 28 November: the Maintainer tab on Menu > Quests, from `/api/quests/maintainer`, lists file problems, a broken results record, results due, Signal tests to run, drafts ready to approve and missing translations, each with its command; administrators only when sign-in is on)
- [ ] An Ideas category in GitHub Discussions with votes
- [ ] A contributor, reviewer and steward ladder in GOVERNANCE.md
- [ ] A Discussion thread opened automatically for each Quest, with the result posted when it settles
- [ ] A rule-based check of the figures quoted in revealed debate entries (no AI judging)
- [ ] A welcome Action for first-time contributors and a "good first Quest" label
- [ ] Badges for taking part, not rankings
- [x] A "report a data problem" link on every Quest (built 28 November: opens a new GitHub issue naming the Quest and the figures its page showed; the person sends it)
- [ ] Debate rules and a report link on every thread, locked a week after the Quest settles
- [ ] A monthly round-up Action
- [x] One first replication challenge, on a paper the maintainer picks: Bohn (1998), `bra-bohn-replication`, with the guide and starters in `quests/replications/bohn/`

## Classes (Quests in the classroom)

Built step by step from the classroom plan (docs/ROADMAP.md, Phase 5). Classes have their own switch, `CLASSES_ENABLED=on`, so a school can start before Quests open to everyone, and they need sign-in, because a role in a class belongs to an account. With the switch on, Menu > Quests opens even while Quests are off and shows a **Classes** tab.

**Q1, built 28 November: roles and join codes.** An Analyst or Admin account makes a class for a term (a name, a term label and its first and last day) and becomes its teacher. The class gets an eight-character join code with no look-alike letters (ABCD-EFGH). Inside a class each member has one role:

- **Teacher**: sees the code, makes a new one (the old one stops working), adds an existing account as marker or student, takes someone out (a class keeps at least one teacher), archives or restores the class, and makes student accounts from a list of nicknames. Those are Viewer accounts; each password is shown once, and each student changes it in Menu > Account.
- **Marker**: sees the members, every entry and the feedback, and writes feedback (Q6).
- **Student**: joins with the code (any signed-in account may, including a Viewer), and sees the class name, the term, who teaches it and how many members it has, but not the other students or the code.

An archived class takes no new members. Classes are kept in `data/local/classes.json` (readable by the app's user only), and each change is written to the audit log. Account roles (Viewer, Analyst, Admin) still decide what an account may do in the rest of the app. The app never grades; the teacher does.

**Q2, built 28 November: class setup in one command.** `npm run class:setup -- --until <last day of term> --admin <username>` turns classes on in `.env`, opens the app to the school network (`HOST=0.0.0.0`; `--local` keeps it on this computer), makes the first administrator when there is none (the password is printed once), pins the version in use for the term in `data/local/class-release.json` (until that day `npm run go` and `npm run update` keep this version and say so; `--unpin` ends it early, `--status` shows what is set), and prints the address students open. [SCHOOL_IT.md](./SCHOOL_IT.md) is the one page for school IT staff: port 3000, outgoing requests only to public data sources, what is stored, sign-in, updates during a term.

**Q3, built 28 November: Quests set for a class.** A class has a time zone (chosen when it is made; UTC when not given). On a class card the teacher sets one of the Quests on file for the class: a due date and time in the class's time zone (it cannot be in the past or after the Quest closes; everyone also sees it in their own time), a rule on AI tools (allowed; allowed with a note saying how they were used; or not allowed, where the student confirms they did not use them) and optional instructions. The Quest's version is recorded with the assignment. A student hands in a forecast before their due time; a new entry before then replaces the earlier one. The teacher can give one student a later due time (other students do not see it), show entries early, take an assignment off, and copy last term's assignments from another class they teach, with the dates moved by the gap between the two terms. Students see each other's entries only after the last due time, extensions included, or once the teacher shows them; the teacher and markers see them all along. Each member can download a calendar file (.ics) with their own due times. Class entries are kept in `data/local/class-entries.jsonl` (readable by the app's user only), apart from public Quest entries, and each change is written to the audit log. The app never grades.

**Q4, built 28 November: class Quests and levels.** Every Quest and every pack now has a level: intro, intermediate or advanced. Menu > Quests has a Level filter, each row shows its level, and a pack shows who it is for. A new Quest file carries `"level"`; the Quests approved before levels existed take theirs from `quests/levels.json`, because an approved file cannot change, and `npm run quests:check` lists any Quest with no level. Inside a class, the teacher can write a *class Quest* for that class only: a Forecast (higher or lower than when entries close, or than the year before for a yearly series; above or below a number; or the value itself, on one of the series a Quest may read) or a Debate (two to four positions), with a level, a topic, a region and entry dates. The app checks it with the same rules as every other Quest, so it never holds a figure that is not part of the question. Class Quests are kept in `data/local/class-quests/<class id>/` (readable by the app's user only), never in `quests/`; the teacher and markers see the list, and students see a class Quest's question and how it is settled once it is set for the class. A class Quest set for the class cannot be removed until the assignment is. Copying last term's assignments copies their class Quests too, with every date moved by the gap between the terms. Each change is written to the audit log.

**Q5, built 28 November: replays, term packs and Quests a class can follow.** A *Replays* tab on Menu > Quests holds four replay packs in `quests/replays/`, each with four weeks for the start of a term: oil and currencies (intro), central bank policy rates (intermediate), exchange rate moves (intermediate), and positioning and longer horizons (advanced). Every rule type is replayed: higher or lower, above or below a step from the start value (in the series' unit, or as a share of it for prices and exchange rates), inside a range, and the value itself. Each try picks a past start date with at least 30 weeks of history before it, shows the value on that day, and scores the answer at once from the series: a probability by its Brier score against the base rate from windows that ended before the start (so only what was known on that day), and a number by its error against "no change". Results are saved on this computer in `data/local/quest-replays.jsonl` (readable by the app's user only) under the signed-in account, and the tab shows how many you scored and how often you beat the base rate. Students with Viewer accounts can answer. The Quest generator now also drafts Brent Quests that settle four weeks after every weekly close and eight weeks after the first close of each month, so a class can always follow an open Quest that settles two to eight weeks out; the Maintainer tab says when no approved Quest does.

**Q6, built 28 November: feedback, anonymous peer review and sensitive topics.** Under the entries of an assignment, the teacher and each marker write feedback on every entry, with an optional short mark ("B+", "7/10"); a newer note from the same person replaces the older one. A student opens *Feedback* on their own assignment and sees the notes on their entry with who wrote them, and nobody else's. On a Debate Quest the teacher can turn on *anonymous peer review* (when setting it, or later): once everyone's due time has passed, each student who handed in an argument gets two classmates' arguments, labelled Classmate A and B, and writes what is strong in each and what would make it stronger. Nobody gets their own, each argument gets two reviewers, and the author reads the reviews without the reviewers' names; the teacher sees who wrote what, and markers see "Student 1, 2…". The *sensitive topic* switch hides names from students and markers (the teacher still sees them); once entries are in it cannot be turned off, since students handed in on that promise. Entries of a sensitive assignment are never exported, published or backed up off this computer: the app's backup already leaves out class files, and the gradebook export (Q8) leaves these out. Feedback and reviews are kept in `data/local/class-feedback.jsonl` and `data/local/class-reviews.jsonl` (readable by the app's user only); an entry is pointed at by a short reference keyed with a per-class secret that never leaves the server, so a marker cannot work out whose entry it is. Students and markers on Viewer accounts can write.

**Q7, built 28 November: the class table, teams and each student's report.** A *Class table* on each class card scores the counted entries on the class's assignments from the same feeds and recorded results as other Quests: entries, how many settled, the average Brier score (lower is better) and the average skill against the base rate (probabilities) and against "no change" (numbers). The teacher and markers see every row with names. The teacher chooses what students see: only their own row (the default), classmates by nickname, or classmates as "Student 1, 2…"; a student always sees their own row in full. The teacher can put 3 to 5 students in a team, and a team shares a row, so one lucky guess matters less. Assignments on a sensitive topic are left out of the table. *Report* (for the teacher and markers, on any student) and *My report* (for a student) open one printable page: entries and their results, the averages explained in plain words as far as the Help setting asks, a calibration chart once there are 10 settled probability answers (said across, happened up, with the same figures as a table for screen readers), a coach that says where the student was too sure or could have been surer (a group needs 3 answers before it comments), and every comment and peer review received. The teacher's view carries a reminder to mark reasoning and calibration over many answers, not single outcomes. A marker's view of a report leaves out sensitive topics. Class Quests on annual series wait for a recorded result, as other Quests do.

**Q8, built 28 November: the gradebook, each student's record, and the end of a class.** The teacher opens *Gradebook* on a class card: one row per student with four parts out of 100 (participation, the share of assignments handed in; accuracy, 100 × (1 − average Brier score), where always saying 50% gives 75; calibration, once there are 10 settled probability answers; and the marks the teacher and markers gave that read as a number, a fraction like 7/10 or a letter grade) and a weighted total from the teacher's own weights, which add up to 100 (25, 25, 20 and 30 until changed). A part with no figure yet shares out its weight. The rows download as a CSV file, and each download is written to the audit log. The screen repeats the warning against marking on outcomes alone. Assignments whose Quest was withdrawn or found unresolvable drop out of the marks, and assignments on a sensitive topic never leave this copy: they are not in the gradebook or in any student's file. A student downloads their own record (entries, results and comments received) as a CSV file. A class is archived 30 days after the last day of its term, and an archived class is read-only (no new assignments, entries, feedback, teams or members; the gradebook and reports can still be read and downloaded). The teacher chooses how long an archived class is kept (30 to 3650 days, a year until changed); every member sees the day it will be deleted, with a warning in its last 30 days, and on that day the class is deleted with its entries, feedback, peer reviews and class Quests. Restoring an archived class cancels its deletion.

**Q9, built 28 November: sealed hand-in files.** For a student who works on their own copy of the app rather than the class's copy. On an assignment the teacher presses *Download hand-in sheet*: a small file with the Quest, the due time, the rule on AI tools, the instructions and the class's public key (each class gets its own key pair the first time a sheet is made; the private key stays in `classes.json` on the server and is never sent out). The student opens the sheet under *Menu > Quests > Hand in* (Quests must be on in their copy), writes their username in the class, their answer, their reasons and the AI note the rule asks for, and presses *Seal and save the file*. The answer is locked in the browser with a fresh AES-256-GCM key, and that key with the class's RSA-OAEP public key, so nobody on the way can read the file and any change to it is detected. The teacher picks the files with *Load sealed files*; each file is loaded once and becomes that student's entry, checked against the class, the assignment, the version of the Quest, the student list and the rule on AI tools. The time inside the file comes from the student's computer, and the screen says so; a file sealed after the due time is loaded and shown as late. The student and the teacher see the same short fingerprint, so both know it is the same file.

**Q10, built 28 November: accessibility of the classroom screens.** The accessibility check (`npm run test:a11y`, run on every pull request) now also opens the classroom screens at phone width on a copy with Quests, classes and sign-in on: a teacher's class card with an assignment, its entries and feedback, the class table, a student's report, the gradebook and the hand-in files; a student's card with the hand-in form, their feedback and their report; and the Hand in tab with a sheet open. Each is checked against the WCAG 2.2 A and AA rules, moved through with the Tab key (the focus must show and must not be hidden), and narrowed to 320 pixels, where nothing may need sideways scrolling except a data table inside its own frame. The review found that the Tab key could leave the Quests window for the page behind it; the focus now stays inside the window. The entries table, the file picker for sealed files and the class table's view switch were too wide at 320 pixels and now fit.

**Q11, built 28 November: load test for a class of 40.** `npm run class:load` starts its own copy of the app with a fresh data folder (so your own classes are never touched) and plays a lesson: 40 students sign in and open the class at the same moment, all hand in at the same moment, then each looks at the assignment and the class table every 10 seconds while the teacher writes feedback at a person's pace and opens the gradebook, and at the end the teacher loads 40 sealed hand-in files together. It passes when nothing fails and 95% of replies in every step come within 1 second (2 seconds for the sign-in rush, since passwords are checked with a deliberately slow hash). `-- --cores 2` holds the app to two processor cores on Linux, to stand in for a modest laptop; `-- --students` and `-- --minutes` change the class and the lesson. On the first run two problems showed: with the data feeds down, each look at the class table could wait 8 seconds on the feeds, and loading more than 30 sealed files at once hit the limit on changes per minute. Now a Quest that is still open asks no feed, the class's scores are kept for a minute and shared by everyone asking (and start again at once when an entry, a result, an assignment or a Quest changes), and sealed files have their own, larger limit. Measured on 28 November in the cloud test machine with the app held to 2 cores: sign-in rush 95% within 1.1 s, every other step 95% within 0.2 s, no errors, peak memory 330 MB; held to 1 core the figures were nearly the same. The figures from Sam's Macs are still to come.

**Q13, built 28 November: the teacher guide.** [TEACHING.md](./TEACHING.md) walks a teacher through one term without programming: where the app runs, `npm run class:setup`, making the class and student accounts, replays for the first weeks, setting Quests and class Quests with the rule on AI tools, feedback, peer review, sensitive topics, the class table, teams and reports, sealed hand-in files, the gradebook, archiving and deletion, a sample 12-week term and what to do when something goes wrong. It is also in Spanish ([TEACHING.es.md](./TEACHING.es.md), usted) and French ([TEACHING.fr.md](./TEACHING.fr.md), vous), and the Classes tab links to it in the reader's language.

## Rules Quests keep

- No data figures in a Quest file; every figure is read live from a feed, and a missing one reads Missing with the reason.
- A Forecast Quest settles only on a series whose source's licence allows free sharing with credit (`src/utils/questSeries.ts`).
- An approved Quest and a recorded result are never changed. A change is a new version; a correction is a new line.
- Forecasts on conflict, unrest or casualties are not allowed; those questions run as Debate Quests.
- No stakes and no prizes. Quests are not a betting market.
