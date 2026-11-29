# Privacy

EconQuest runs on your own computer (or on a server you run). It has no accounts with the project,
no adverts and no tracking. This page says what stays on your computer, what leaves it, and when.

## In short

- **Nothing about you is sent to the project.** The app has no telemetry, no usage statistics, no
  crash reports sent anywhere and no analytics scripts. The project counts only public GitHub
  numbers (stars, issues, downloads), never people (`npm run check:success`).
- **What you save stays where the app runs:** settings, keys, watchlists, saved research, policy
  reviews, holdings, the audit log and downloaded figures.
- **The screens ask no outside server for anything:** the fonts, icons and scripts come with the app.
- **Data leaves the computer only to reach a service you use:** the public data sources, the AI
  provider you choose, and anything else you switch on yourself (listed below).

## For IT and records officers

A short statement for offices that restrict AI tools or how data is handled.

- **Where it runs.** The app runs on a computer or server the office controls. The project runs no
  server and receives nothing from it.
- **AI can be locked.** In Menu > Settings > AI model, under "AI lock", the computer running the
  app (or an admin, when sign-in is on) picks one of three: any AI provider, only AI on this
  computer or the office's own network, or no AI. No AI means no AI provider is ever asked, and every
  answer comes from the app's stated rules. Local allows only a model on the same computer or the
  office's own network (Ollama, or an OpenAI-compatible server at a private address); Google Gemini
  and the council's web search are refused. The choice applies to everyone using that copy and is
  written to the audit log. To fix it so nobody can change it from the screens, set `AI_ALLOWED`
  (`none`, `local` or `any`) in `.env`; Settings then shows it and cannot change it.
- **AI is labelled.** Answers and briefs say whether an AI model wrote any part, and which one.
  Figures never come from the AI model: they come from official sources, with their source and date.
- **What goes out with AI off and no keys set:** only requests for public figures (the series and
  country asked for) to the public data sources, and a once-a-day check for a newer release on
  GitHub, which `UPDATE_CHECK=off` stops.
- **What is kept:** everything saved stays in `data/local/` on the computer running the app (see
  below). Keys are never written to backups or logs.
- **Trading screens can be kept off** with `MARKETS_ENABLED=off` and `MARKETS_LOCK=on`.

## What leaves your computer, and when

| What | Goes to | When | What is sent |
| --- | --- | --- | --- |
| Requests for figures | Public data sources (IMF, World Bank, BIS, ECB, FRED, OECD and the others in [DATA_SOURCES.md](./DATA_SOURCES.md)) | When a screen needs a figure, and in the daily download | The series and country asked for, and your computer's internet address, as with any web request. The app names itself as an open-source research tool and sends nothing about you. A source that needs a free key (FRED, for example) gets that key |
| Questions to the AI | The AI provider chosen in Menu > Settings > AI model | When you ask the council something | **No AI** and **Ollama** send nothing; Ollama runs on your computer. **Google Gemini** (or another online provider you set up) receives the question and the figures it uses, under that provider's own terms. Your key goes only to that provider |
| Update check | GitHub | At most once a day, when the app is open | A request for the project's newest release number, the same public page anyone can read. Menu > About shows the answer. Off with `UPDATE_CHECK=off` in `.env` |
| Alerts | The webhook or email server you set in Menu > Settings > Server alerts | Only if you set one | The alert text. Keys and passwords are blanked from every message |
| Locked audit copies | The storage bucket you set in `AUDIT_BUCKET_URL` | Only if you set one | Each audit log entry |
| Sign-in | The sign-in provider you set (`OIDC_ISSUER`) | Only if you set one, when someone signs in | What that provider needs to sign the person in |
| Your data subscription | Macrobond, Trading Economics or EODHD, the one you switch on | Only if you switch it on, in the daily run or when you press *Fetch now* | Your own key or sign-in details and the codes of the series you mapped. The figures come back to this computer and are never sent on |
| Broker prices | Your own IBKR gateway on this computer | Only if you set one | Requests for the contracts you list; it never leaves the computer |
| Public Quest entries | GitHub (the project's repository) | Only when you press *Enter publicly*, open GitHub's ready-made page and send the pull request yourself; with Quests switched on only | Your GitHub name, your forecast or position, and your reason if you give one. See *Quests* below |
| Flags and problem reports | GitHub | Only when you open the ready-made issue link (the Flag button, Report this problem on an error note, or Menu > Report a problem) and send it yourself | The text you see before sending. A figure from a paid subscription is left out; error details hold the version, the screen, the error and the page path, never figures or saved data |

## What is kept, and where

| What | Where | Notes |
| --- | --- | --- |
| Keys and settings | `data/local/settings.json` on the computer running the app | Never written to backups, logs or the audit log |
| Saved research, reviews, watch alerts, holdings | `data/local/` | Included in Menu > Settings > Backup (without keys) |
| Downloaded figures and their history | `data/live/` and `data/local/` | Public figures, plus any files you added yourself |
| Your flags and ratings | `data/local/feedback.jsonl` | Never sent by the app |
| Screen choices (language, dark mode, layout, last session) | Your browser's own storage for this site | Stays in that browser |
| Quest entries you log privately | `data/local/quest-entries.jsonl` | Each with a fingerprint so it cannot be changed later. Never sent anywhere. On a shared server, the class table shows others with the same class code your name, how many entries you made and your average score, not the entries themselves |
| Replays you score | `data/local/quest-replays.jsonl` | Each answer and its score, under your account (or "local" without sign-in). Never sent anywhere |
| Classes (only with `CLASSES_ENABLED=on`) | `data/local/classes.json`, `data/local/class-entries.jsonl`, `data/local/class-feedback.jsonl`, `data/local/class-reviews.jsonl`, `data/local/class-quests/` | Class names, terms, members and their roles, Quests set for the class, students' hand-ins, feedback from the teacher and markers, peer reviews and a teacher's own class Quests. Readable by the app's user only. Students see the class and who teaches it, not other students, and see classmates' entries only after the last due time. Peer reviews are shown without the reviewer's name. On a sensitive topic, names are hidden from students and markers, and those entries are never exported, published or backed up. The teacher can download a gradebook and each student their own record (both leave out sensitive topics). A class is archived 30 days after its term and deleted, with everything kept for it, after the keeping period the teacher sets (a year unless changed). Each class also keeps a key pair for sealed hand-in files in `classes.json`: the private key never leaves the server, and the hand-in sheet carries only the public key. A sealed file is opened only by the class's own copy, and its answer cannot be read on the way. Never sent anywhere |
| Quest stances you set | Your browser's own storage for this site | Never sent, unless you choose to sign up a public profile by your own pull request |
| What this means for you (your spending split and your loan) | Your browser's own storage for this site | Never sent to the app's server; not in Backup, the audit log or For people. *Clear what I entered* removes it |
| Audit log | `data/local/` | Each council question with the figures used, and each save, delete, export, settings or key change (never keys, passwords, uploaded document text or holdings amounts). With accounts on, only admins can read it |

On a shared server (home server, team or class), the person who runs it can read everything the
server keeps, as with any server.

## Quests

Quests are switched off until the maintainer turns them on. Once they are on:

- **Practice answers** are scored at once and not saved.
- **Private entries** (*Log privately*) stay in `data/local/quest-entries.jsonl` where the app runs.
  On a shared server, people with the same class code see each other's name, number of entries and
  average score in the class table, not the entries themselves.
- **Public entries** (*Enter publicly*) are files in the project's public GitHub repository, entered by
  your own pull request. What is public: your GitHub name, every entry you make (replacements are
  kept), your reasons, your scores and statistics, and the date your GitHub account was created (used
  only to check the account is at least 90 days old before it is ranked). Entries are not shown in
  the app until entries close, but a pull request on GitHub is public as soon as you open it.
- **Emailed entries** are posted by a maintainer under a short name starting with `~`, never your
  email address.
- **Stance profiles** stay in your browser unless you sign up a public profile by your own pull
  request; then your answers to the eight stance questions are public too.
- **Git history is permanent.** Deleting a file later removes it from the current copy, not from the
  history, and others may have copied the repository. Do not put anything in an entry you would not
  want public for good.
- **The yearly open dataset** of Quests, entries, results and scores (`npm run quests:dataset`) is
  built only from those public files; stance profiles are left out.

## Removing your data

Menu > Settings > Backup downloads what you made, so you can keep it. To remove everything, follow
[Remove EconQuest](./INSTALL.md#remove-econquest) in INSTALL.md. Clearing the site data in your
browser removes the screen choices kept there.

## Questions

Ask in the project's GitHub Discussions, or report a security problem as described in
[SECURITY.md](../SECURITY.md).
