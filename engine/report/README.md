# Monthly Check-Up report for Shane

One PDF a month that shows Shane where his calls come from and what changed. Irving sends it; no script ever messages Shane.

- Builder: `node engine/report/build.mjs <data.json>` writes `report.html`, `page-N.png` and `S-Meredith-Monthly-Check-Up-<Month>.pdf` next to the data file. It fails if any text is under 11 pt, anything runs into a footer, or Inter or an image did not load. Look (Irving 2026-12-15): clean and white in Shane's brand, one big number on the cover, then number tiles and the to-dos; not the newspaper look. 2027 fields (prev arrows, cover goals, reviews table, Who called page from the lead log, optional pages): see the client workspace reports/CONTEXT.md. The 2027 plan sheet: engine/report/sheet.mjs. Shared look and checks: engine/report/look.mjs. When a page fails the footer check, cut words, never shrink type.
- Data and output: vault `50-projects-client/S-Meredith-Plumbing-Shane-Trade/reports/<YYYY-MM>/` (`data.json`, `ai-answers-<date>.md`, the PDF).
- Optional `reach` section (added 2026-12-15) prints one more page after the ChatGPT page: a cropped map screenshot (`reach.map.file`, relative to data.json, with `crop` [x, y, w, h] in screenshot pixels), short points, and a table of where to claim the business. Leave `reach` out and the report has 5 pages. Each month, re-take the same ChatGPT map ("plumber in Saugus MA for a boiler replacement") until the pin sits in Saugus.
- Start each month by copying last month's `data.json`. Keep the same questions and searches so the numbers compare. Put last month's value in the `note` when it helps ("was 32").
- Cadence: monthly, run on the 2nd, covering the previous calendar month. Google Business Profile reports by month and the volumes are small, so two weeks is mostly noise.

## Where each number comes from

All Google tools are read in Claude in Chrome, Irving's browser (account index 2, `authuser=2`). Read-only: change nothing there.

| Report field | Source | How |
|---|---|---|
| Calls, website clicks, views, search terms from the Google listing | Google Business Profile > Performance | business.google.com/u/2/locations > S. Meredith > See your profile > Performance. Set the time period to the report month. Engagement tab: Calls, Website clicks. Search trends tab: top searches. |
| Reviews, rating, unanswered reviews | Same panel | "Read reviews"; note any without a reply. |
| Website visitors, service requests, call taps, AI-assistant visits | GA4 property 558444753 | analytics.google.com/analytics/web/?authuser=2#/p558444753/reports/explorer?r=top-events (events: `generate_lead`, `phone_click`, `sms_click`); `r=lifecycle-traffic-acquisition-v2` (channel "AI Assistant"). Set the date range to the month. |
| Search clicks, impressions, position | Search Console | search.google.com/u/2/search-console/performance/search-analytics?resource_id=https%3A%2F%2Fsmeredithplumbing.com%2F |
| Boiler rankings | Search Console, filter query contains `boiler` | add `&query=*boiler&num_of_months=3`; rows per page 500. Report the same 8 searches each month. |
| Google AI answers | Search Console > Generative AI report | `.../performance/search-analytics/ai?resource_id=...` |
| ChatGPT answers | ChatGPT, web search on | Built-in browser. `https://chatgpt.com/?temporary-chat=true&hints=search&q=<question>`, then set **Unpersonalized** (top bar) before sending. Ask the 4 questions below word for word. Save answers to `ai-answers-<date>.md`. |
| "How did you find me?" answers | Shane's weekly text to Irving | Irving pastes them into `reports/<YYYY-MM>/caller-answers.md`. Count them by source. |
| Form leads by source | Lead emails "[Website form] ..." | Each email has "Captured source" and "Customer said they heard about us". |

## The 4 ChatGPT questions (do not change them)

1. I need a plumber to replace my old boiler in Saugus, MA. Who do you recommend?
2. My heat is out in Lynn MA and I have a gas boiler. Which plumber or heating company should I call?
3. I own a restaurant in Revere MA and need a plumber for a kitchen remodel and grease trap. Who should I call?
4. My kitchen faucet is dripping in Saugus MA. Which plumber should I call?

Record for each: named or not, rank, what it said about Shane, and which source it cited.

## Rules for the words

- Written as Irving to Shane ("I", "you"). Plain English, no jargon (no GEO, SEO, schema, CTR).
- Every number says its window and source. A call tap is not a confirmed call; say "taps".
- Say what we cannot see. Calls that skip the website are only known from "How did you find me?".
- Never say a ranking is guaranteed. One ChatGPT test is one dated sample.
- No AI-tool names as Irving's process (ChatGPT appears only as the thing customers use).
