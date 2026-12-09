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
