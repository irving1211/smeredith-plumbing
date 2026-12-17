# Weekly SEO engine (smeredithplumbing.com)

A weekly, approval-gated loop that ships up to 3 pages a week (raised from 1 on 2026-12-09). It grows Shane's search clicks and calls with pages only Shane could publish: real job stories written from his own posts about each job, plus small refreshes of town and service pages that already get impressions. It is the trade-site port of the `local-seo-growth-loop` skill (reference implementation: Mía's engine in `D:/AgenticHub/projects/mia-live-refresh/engine/`).

Research behind it: vault `50-projects-client/S-Meredith-Plumbing-Shane-Trade/seo/2026-12-ranking-research.md` and `seo/2026-12-long-question-check.md`. Short version: the site is indexed (34 pages) but ranks around position 21-29. More pages alone will not fix that. What moves a one-truck plumber is reviews every week, the Google profile, local links, and pages with first-hand proof. Job stories are the first-hand proof. Town pages cloned per town are doorway pages: never.

## What a run can change

| Kind | Files | Proof nothing else broke |
|---|---|---|
| New job story | `src/stories/<slug>.json` (`status: draft`) | `baseline.mjs check`: only a new page under `work/` and links to it |
| New job from a Shane post | `src/jobs.json`, `public/images/jobs/<slug>/` (via `npm run optimize:images`) | gallery tests + baseline |
| Refresh of an existing page | `src/areas.json` or `src/services.json` copy fields | the same check, with each intended field listed in `engine/baseline/allowed-changes.json` |
| Queue and log | `engine/topics.json`, `engine/log.md` | none needed |

Any other file in the diff fails gate 1. Layout, components, tests and business facts (`src/lib/site-facts.js`, `design/VOICE.md`) are changed only by a person in a reviewed branch.

## Files

- `topics.json`: the queue. Stories in priority order (heating first in winter, towns with the most impressions first), refreshes, and the monthly new-jobs pull.
- `check-story.mjs`: mechanical gates. `node engine/check-story.mjs [--diff main]`.
- `baseline.mjs`: `save` snapshots every built page (title, description, canonical, robots, h1, internal links, JSON-LD types); `check` fails on any drift not allowed.
- `measure-cloudflare.mjs`: real-browser visits, referrers and top pages from Cloudflare Web Analytics (bots excluded). `node engine/measure-cloudflare.mjs 7`.
- `log.md`: one block per run.
- `scripts/lastmod.mjs` + `src/lastmod.json`: sitemap <lastmod> = the date a page's own content (main text, links, JSON-LD) last changed. ship.mjs runs it before the tested build; never hand-edit a date.
- `engine/code/248-cmr-10.json` + `engine/code-check.mjs`: every Massachusetts plumbing code fact in a story carries a tag like `[248 CMR 10.14(3)(l)]` (gate 13 in check-story.mjs). The registry holds each cite with a verbatim quote from 248 CMR 10.00 (as amended effective 12/8/2023). `node engine/code-check.mjs` re-reads the sections and fails if a quote is gone or a newer amendment is listed; run it monthly and before adding a cite. Add a cite only after reading the section text.
- `config.json`: paths, branches, accounts, deploy commands, `autoPublish`.

## How a story is built

The page is `src/pages/work/[slug].astro`; data loading is `src/lib/stories.js`. A story file holds the H1, answer, sections and FAQ, plus (not rendered) the `query`, the `facts` list with a source for each claim, and `ownerAsset`. Photos, town and month come from the job in `src/jobs.json`. Phone, license and email are printed by the page from `site-facts.js`, never typed in a story. Live stories are linked automatically from `/work/`, the job's town page and service page, and are added to the sitemap. Drafts build only with `PUBLIC_STORY_DRAFTS=1` (previews) and are noindex.

## Gates

A story that fails one never reaches Irving.

1. Path allowlist (`--diff main`). 2. Baseline diff. 3. `npm run test:all` (unit, browser, review). 4. No phone, email or license number typed into a story. 5. No script edits the Google profile. 6. Every claim in the `facts` list with its source; the story is written from Shane's own post or his answers. 7. Outside sources are https and load (curl them). 8. No VOICE.md banned claims: best, #1, guarantee, warranty, insured, same-day, free estimate, 1-hour, percentages; no exclamation marks. 9. One asset only Shane has (his photos and his diagnosis). 10. The answer and H1 answer the `query`. 11. No filler phrases. 12. Under 10% five-word overlap with any other page. 13. The town named is the job's real town, never a target town. 14. A fresh-eyes `os-reviewer` agent scores it at least 90 total and 90 truth (rubric: the skill's `references/gates.md`; give it the caption as the source of truth). 15. Phone-width check of the preview.

Gates 1, 4, 6-13 are scripted in `check-story.mjs`; 2 and 3 are scripts; 14 and 15 are run by the session.

## Run (every Tuesday, 07:00, scheduled task `smeredith-seo-weekly`)

1. Measure: `node ~/.agents/skills/local-seo-growth-loop/scripts/index-status.mjs engine/config.json` (is each announced page on Google yet; flags pages 14+ days old and not indexed), Search Console 28 days (clicks, impressions, average position; town and service pages at positions 8-20; Page indexing counts), `node engine/measure-cloudflare.mjs 7`, GA4 contact events if reachable. Write the numbers into `log.md`.
2. Pause rule: if "Crawled - currently not indexed" grew since the last log, build no new story this week; do a refresh instead.
3. Answers first: if `engine/inbox/` holds a new file from Irving (Shane's reply, pasted or a transcript), match each answer to its `waiting-on-shane` item, copy it into the item's `answer` field with the date, set the item to `answered`, and move the file to `engine/inbox/done/`.
4. Pick: `node engine/pick.mjs` fills up to `cadence.storiesPerRun` (3) slots: `answered` (rewrite with the answer) > `draft` (re-score) > `ready` (write). Short of slots: a ready refresh with evidence; else fewer stories. Never lower a gate to fill a slot.
5. For each slot: write or rewrite the story as `status: draft`, from the job's post and Shane's answer only. Gate, build with drafts on, review (gate 14). At 90+ total and truth: set `passed`. Below 90: apply the fixes that need no new fact and re-score once; if a missing fact is the gap, set the item to `waiting-on-shane` with the question.
6. Commit all of the run's stories on one branch `stories-<date>`, preview deploy (config `previewDeployBatch`), check each at phone width.
7. Questions for Shane: `node engine/pick.mjs --mark-asked` writes up to 6 questions as one text; save it to vault `.../google-posts/<date>/shane-questions.md`. Irving sends it (scripts never message Shane). Items asked in the last 14 days are skipped.
8. Draft the week's Google posts (one per passed story: text + which photo) in vault `.../google-posts/<date>/`, and the week's review ask for Shane (one line he can text to this week's customers, with his review link).
9. One Todoist task for Irving: "Shane SEO: <n> stories – review preview" with every preview URL, review scores, the Google post drafts, the review-ask line, the questions text for Shane, and the runway line from pick.mjs. Due today.
10. Append the run to `log.md`; commit.

## Answers from Shane (the volume limit)

Writing is not the limit; Shane's facts are. A story without his detail fails the usefulness score (2026-12-09: 11 of 15 drafts stalled on one missing fact each, and 17 jobs have photos but no caption). So every run drafts one text of questions, and Irving sends it on WhatsApp or text.
- Irving pastes Shane's reply (or a voice-note transcript) into `engine/inbox/<date>.md`, in any format. The next run matches it to the items.
- `pick.mjs` prints the runway: weeks of workable stories at 3 a week. Under 2 weeks it warns.
- New jobs: Shane sends 2 or 3 photos plus town, problem and fix. They go into `src/jobs.json` (with `npm run optimize:images`) and the queue as `ready`.

## Ship (after Irving's yes, in an attended session)

"Ship the Shane stories" ships every story Irving approved from the latest `stories-<date>` preview in one deploy (at most 3 a week, `cadence.maxStoriesPerWeek`). Set each one `live`, give `ship.mjs` every new `work/<slug>/` path, and do steps 3 to 5 for each URL.

1. Set `status: live` (in the story file and `topics.json`); merge the branch into `main`; push (standing OK for this repo).
2. `node engine/ship.mjs` (tests, production deploy, then announce: IndexNow for Bing and the AI tools that read it, plus proof the new URL is in the live sitemap Google reads). Add paths of other pages that changed, e.g. `node engine/ship.mjs work/ areas/lynn/`. Never deploy production any other way. Note the deployment id.
3. Open the live page; check title, canonical, the links from `/work/`, the town page and the service page.
4. `node engine/baseline.mjs save` on the new build; commit `engine/baseline/pages.json`.
5. Request indexing for the new URL in Search Console (Irving's Chrome, account irvingcarrion.17, URL Inspection > Request indexing; the only Google step with no API), set the item `live` in `topics.json`, log it.
6. Hand the Google post draft to Irving to post from the profile.

## Prune

After 12 weeks, a story with 0 impressions is improved (more of Shane's detail) or folded into its service page, never left thin.
