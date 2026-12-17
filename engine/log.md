# Engine log (smeredithplumbing.com)

One block per run, newest last.

## 2026-12-09 — setup (attended session)

**Measured**
- Search Console, 28 days (read earlier today, `seo/2026-12-long-question-check.md`): 27 clicks, 4.1K impressions, average position 21.5. Town pages ~27, service pages ~29, 0 clicks each.
- Page indexing (Irving's Chrome, /u/2/): 34 indexed; not indexed 15 = 8 alternate with canonical (the Business Profile `utm` copies), 1 404, 1 redirect, 4 Discovered - not indexed, 1 Crawled - not indexed. Indexing is not the bottleneck; ranking is.
- Cloudflare Web Analytics, 28 days (sampled): 200 page loads / 130 visits (before 220 / 140). Top: /, /contact/thanks/, /contact/.
- Research: `seo/2026-12-ranking-research.md`. Weekly levers ranked: reviews every week, Google profile basics, the hidden-address decision, one real job page, improve existing pages, one local link, review replies + photos.

**Built**
- Job story page type: `src/pages/work/[slug].astro`, `src/lib/stories.js`, one JSON per story in `src/stories/`. Live stories link from `/work/`, the town page and the service page, and join the sitemap. Drafts build only with `PUBLIC_STORY_DRAFTS=1`, noindex.
- Engine: `check-story.mjs` (gates), `baseline.mjs` (39 pages saved from main 4ccb8fc), `measure-cloudflare.mjs`, `topics.json` (12 ready stories, 2 waiting on Shane, 1 refresh waiting on data), `config.json`, this log. Test `seo-build` now counts live stories as indexable pages.
- First 3 stories written from Shane's Instagram captions: Lynn Navien combi repair, Revere emergency water heater, Somerville two-family remodel.

**Gates**: story gates pass; baseline check passes (no drift); `npm test` 173/173 with the stories live in an earlier build.

**Review (gate 14, os-reviewer, 3 rounds)**: first drafts 78-83, failing truth (steps and timings the posts never state). After two rounds of fixes, truth passed on all three (90-93) but totals stayed 80-88. The third reviewer was a fresh agent and found new wording issues. Per the rule, stop after the re-score: all three set to `draft`; the last no-new-fact fixes applied but not re-scored. Somerville is `waiting-on-shane` (thin without his reasons).

**Lesson for the skill**: the first draft must be built from the caption sentence by sentence; every added explanation becomes a truth deduction. Reviewers drift between rounds: give a re-score the prior round's scores and ask only whether the listed fixes landed.

**Decision needed (Irving)**: read the Lynn and Revere previews; ship them or not.

**Shipped (setup only)**: main fast-forwarded to 060c238 and pushed; production deployment `7ab3c353` (no visible change: 0 live stories, sitemap still 38 URLs, baseline unchanged). Rollback = promote `c49ddd01`. Tests 173 unit + 115 browser + 28 review pass.
**Preview (drafts on)**: https://story-drafts-2026-12-09.smeredithplumbing.pages.dev/work/lynn-navien-combi-boiler-repair/ (also `/work/revere-emergency-water-heater-replacement/`, `/work/somerville-two-family-remodel-plumbing/`). Checked at 375 px: one h1, noindex, no sideways scroll.
**Scheduled**: task `smeredith-seo-weekly`, Tuesdays 07:00, first run 2026-12-15.

## 2026-12-09 (afternoon): 12 more job stories drafted
- 12 drafts written from Shane's Instagram captions (10 from the queue + 2 Saugus posts added). All 15 drafts pass check-story; live build unchanged (baseline 39 pages).
- Review (os-reviewer, one re-score each): PASS = indirect-tank coil, Saugus saddle valve, Lynn new-home upgrades. Truth >= 92 on all 14 scored. The rest miss 90 on usefulness: captions are thin. Each has one question for Shane in topics.json ("ask").
- Heat pump conversion (77.9) is too thin to publish without Shane's details.
- New gate: page text may not mention "caption", "the post has" or "this page does not".
- Preview: https://story-drafts-2026-12-09.smeredithplumbing.pages.dev/work/ (noindex; drafts 404 on the live site).
- Lesson: writers invent less when the brief says "no added steps, timings, people"; reviewer fixes can create repeats, so re-gate after every fix pass.

## 2026-12-09 (evening): first 3 stories shipped (attended, Irving approved all 3)
- Live: /work/indirect-tank-ruptured-coil-relief-valve/, /work/saugus-saddle-valve-leak-under-sink/, /work/lynn-new-home-plumbing-upgrades/. Production deployment 677acdd5 (main 8065984). Tests 173 + 115 + 28 pass, 0 fail.
- Checked live: titles, canonicals, no robots noindex; /work/ links all 3; Saugus and Lynn town pages link their story; sitemap has all 3. Baseline saved (42 pages).
- Announce: the first try right after deploy saw 404s (Cloudflare had not spread the deploy yet); a rerun 1 minute later: IndexNow 200 for 5 URLs. ship.mjs now retries announce 4 times, 30 s apart.
- Search Console: "URL is not on Google" for all 3; Request indexing accepted for all 3 (priority crawl queue). Note: the deep links index-status.mjs prints 404 for this account; use the "Inspect any URL" box instead.
- Cadence raised to 3 stories a week (engine/pick.mjs). Google post drafts for the 3: vault google-posts/2026-12-09/posts-3-stories.md.
- Next: Lynn Navien and Revere re-score; Shane's answers unlock the rest (runway 0 weeks without them).

## 2026-12-15 — weekly run (scheduled, unattended)

**Measured**
- Search Console, 28 days (Nov 16 – Dec 13): 13 clicks, 4.14K impressions, CTR 0.3%, average position 25.9 (Dec 9 note: 27 clicks, 4.1K, 21.5; different window, so read as flat to slightly down). Top: home 6 clicks (pos 19.4), home via Business Profile link 4 (pos 9.2), /about/ 2, water heater replacement 1. Biggest impressions with 0 clicks: steam boiler heating 607 (pos 28.0), Haverhill 394 (29.5), Somerville 300, Malden 297, Peabody 272, Revere 263.
- Pages at positions 8-20: /areas/tewksbury/ 18.7 (64 impr.), /heating/ 17.0 (28), /services/oil-to-gas-conversion/ 19.2 (18), /privacy/ 18.5. All 3 live job stories already show impressions: indirect tank 12 (pos 10.9), Lynn new home 3 (10.0), Saugus saddle valve 1 (6.0).
- Page indexing: 37 indexed (was 34); not indexed 15 = 8 alternate with canonical, 1 404, 1 redirect, 4 Discovered - not indexed, 1 Crawled - not indexed (unchanged, so no pause).
- URL Inspection: all 3 stories shipped 2026-12-09 are "URL is on Google". index-status.mjs flagged nothing (every page announced 6 days ago); no Request indexing pressed. Other 38 URLs not inspected one by one. Recorded in indexing.json.
- Cloudflare, 7 days: 74 page loads / 60 visits (before 50 / 30). Referrers: direct 51, google.com 6, m.facebook.com 2, chatgpt.com 1. Top: / 27, /contact/ 15, /contact/thanks/ 13. No job story page in the top 20 yet. (The wrangler token had expired; `npx wrangler whoami` refreshed it.)

**Built**: nothing new. pick.mjs filled 0 of 3 slots: every story candidate is waiting on Shane (29 items), no refresh is ready, inbox empty. Runway 0 weeks.
**Gates (on main + drafts)**: check-story 15/15 pass; drafts build 55 pages; baseline check 42 existing pages unchanged.
**Passed, not shipped**: Lynn Navien (91/96) and Revere (90/93), passed 2026-12-09.
**Preview**: not deployed. `wrangler pages deploy` needs a permission prompt, and nobody answers prompts in a scheduled run. The old preview https://story-drafts-2026-12-09.smeredithplumbing.pages.dev/ shows the PRE-fix text of Lynn and Revere (checked by text diff), so it is stale for review.
**Questions for Shane**: 6 stamped askedAt 2026-12-15; text in vault google-posts/2026-12-15/shane-questions.md.
**Drafts**: google-posts/2026-12-15/posts-2-stories.md (post after shipping), review-ask.md.
**Decision needed (Irving)**: send Shane the questions; ship Lynn + Revere or not (an attended session runs a fresh preview first).

## 2026-12-16: Lynn and Revere stories shipped (attended, Irving approved)
- Live: /work/lynn-navien-combi-boiler-repair/, /work/revere-emergency-water-heater-replacement/. Production deployment f25dbbe5. Tests unit + 115 browser + 28 review pass, 0 fail.
- Merged stories-2026-12-15 (weekly run log); engine/indexing.json conflict resolved field by field (newer announce dates + the run's Google check notes).
- Checked live: 200, titles, canonicals, no noindex; linked from /work/, /areas/lynn/ and /areas/revere/, /services/boiler-service/ (Lynn) and /services/emergency-plumbing/ (Revere); both in the sitemap. Baseline saved (50 pages).
- IndexNow 200 for 7 URLs. Search Console: "URL is not on Google" for both; Request indexing accepted for both.
- Why now: "plumber revere ma" is at position 12.1, the closest town to page 1 (vault seo/2026-12-5x-search-plan.md).
- Google post drafts: vault google-posts/2026-12-15/posts-2-stories.md (post Lynn first, Revere 2 or 3 days later).

## 2026-12-16 (session, Irving): job pages without waiting on Shane + internal links

- Irving: write the stuck job pages from what we know plus researched general detail, no waiting on Shane.
- 10 waiting drafts rewritten with sourced general sections (248 CMR, Taco, Liberty, InSinkErator, ENERGY STAR, Watts). Job facts only from the jobs.json desc; nothing invented.
- os-reviewer, 2 rounds: live at 90+: somerville-two-family-remodel-plumbing 90.5, stoneham-second-floor-bathroom-addition 91.6, indirect-water-heater-circulator-burned-out 90.5. 7 stay draft at 82-87 (topics.json status draft, review notes).
- Links: job pages link related stories first, tag services and /service-area/; town pages link /service-area/ (hub body inlinks 1 -> 20). Home job-stories line dropped: home must stay within 8 phone screens.
- Sitemap lastmod (scripts/lastmod.mjs) shipped earlier today.
- Ship: d29ced7c; 176 + 115 + 28 tests pass; announce re-run by hand (Git Bash turned "/" into a path; use MSYS_NO_PATHCONV=1 or pass the home URL some other way). IndexNow 200 for 10 URLs.
- 19 photo-only jobs still need town + problem + fix from Shane (one line each). Not written: no facts to write from.

## 2026-12-16 (late): code citations + 5 job pages live
- Code currency: 248 CMR 10.00 is current at Mass Register Issue 1510, effective 12/8/2023 (mass.gov regulation page + Cornell LII). No later amendment.
- Citation system: story text tags `[248 CMR 10.xx...]`; pages link each tag to the LII section text; byline names the official mass.gov page and the effective date. Registry engine/code/248-cmr-10.json: 65 verbatim quotes in 10 sections. engine/code-check.mjs re-verifies them and fails on a newer amendment. check-story gate 13 requires a registered tag wherever a story names the code.
- Audit: every code claim on the live pages matched the code text. Fixed one loose definition (Somerville individual vent).
- Reviewer rounds (os-reviewer, 2 rounds): truth errors fixed (a photo alt that named the old valves as new ones; 10.12(1)(e) said more than the code; "one shot" and posting dates read as job dates).
- Live (deploy eccec7a0, IndexNow 200 for 18 URLs): saugus-half-bath 86.7, bathroom-ejector 88.1, basement-laundry 88.5, heat-pump 88.5, saugus-disposal 86.4. All truth 90+. Under the 90 total on Irving's OK to publish "as the best we can".
- Held: emergency-saturday-boiler (81, thin post; ask Shane for the loose ends and what failed), Lexington (page said 1.0 GPM; code caps public/employee lavatory faucets at 0.5 GPM; ask Shane which fixture).
- Not done: monthly code-check scheduled task (creation needs Irving's approval).
