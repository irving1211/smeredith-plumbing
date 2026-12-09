# Weekly SEO engine (smeredithplumbing.com)

A once-a-week, approval-gated loop that grows Shane's search clicks and calls with pages only Shane could publish: real job stories written from his own posts about each job, plus small refreshes of town and service pages that already get impressions. It is the trade-site port of the `local-seo-growth-loop` skill (reference implementation: Mía's engine in `D:/AgenticHub/projects/mia-live-refresh/engine/`).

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
3. Pick ONE item: the top `ready` story in `topics.json`; else a refresh with evidence; else the Google profile item (step 6) alone.
4. Write the story as `status: draft`, from the job's post only. Gate, build with drafts on, review (gate 14). Below 90: apply the fixes that need no new fact and re-score once; if a missing fact is the gap, set the item to `waiting-on-shane` with the question.
5. Commit on branch `story-<slug>`, preview deploy (config `previewDeploy`), check it at phone width.
6. Draft the week's Google post from the same job (text + which photo) in vault `.../google-posts/<date>/`, and the week's review ask for Shane (one line he can text to this week's customers, with his review link).
7. One Todoist task for Irving: "Shane SEO: <story> – review preview" with the preview URL, the review score, the Google post draft, the review-ask line, and any question for Shane. Due today.
8. Append the run to `log.md`; commit.

## Ship (after Irving's yes, in an attended session)

1. Set `status: live`; merge the branch into `main`; push (standing OK for this repo).
2. `node engine/ship.mjs` (tests, production deploy, then announce: IndexNow for Bing and the AI tools that read it, plus proof the new URL is in the live sitemap Google reads). Add paths of other pages that changed, e.g. `node engine/ship.mjs work/ areas/lynn/`. Never deploy production any other way. Note the deployment id.
3. Open the live page; check title, canonical, the links from `/work/`, the town page and the service page.
4. `node engine/baseline.mjs save` on the new build; commit `engine/baseline/pages.json`.
5. Request indexing for the new URL in Search Console (Irving's Chrome, account irvingcarrion.17, URL Inspection > Request indexing; the only Google step with no API), set the item `live` in `topics.json`, log it.
6. Hand the Google post draft to Irving to post from the profile.

## Prune

After 12 weeks, a story with 0 impressions is improved (more of Shane's detail) or folded into its service page, never left thin.
