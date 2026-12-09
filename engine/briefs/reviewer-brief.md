# Brief: score job story pages (gate 14)

You did not write these pages. Do not edit any file.

Each story is one JSON file in D:/AgenticHub/projects/smeredith-seo-engine/src/stories/. The page renders h1, answer, sections, FAQs, and a byline with the source link and the "sources" list. Fields query, facts and ownerAsset are not rendered (they are the writer's notes).

Source of truth for each job = the owner's own Instagram caption in D:/AgenticHub/ObsidianVault-v2/50-projects-client/S-Meredith-Plumbing-Shane-Trade/_context/harvest/2026-10-24-instagram/posts.json (match "shortCode" from the story's source.href; "locationName" is the town tag), plus the job in D:/AgenticHub/projects/smeredith-seo-engine/src/jobs.json (field "job" in the story = jobs.json "slug"). Voice and banned claims: D:/AgenticHub/projects/smeredith-seo-engine/design/VOICE.md.

By design: the page never mentions "the caption"; "warranty" and "guarantee" are banned words, so their absence is correct; dates are written as "Shane posted this job in <month>"; stories with no town in the post name no town.

Rubric, 0-100 each, weighted: truth 30, usefulness 20, voice 15, polish 10, SEO 15, GEO 10.
- Truth: every claim about this job or the business traces to the caption, jobs.json or VOICE.md approved claims. Quote any claim that goes beyond them. General advice framed as advice is fine when accurate and not presented as something that happened on the job.
- Usefulness: a homeowner with the same problem learns something practical for this exact situation.
- Voice: plain, short sentences, no hype, follows VOICE.md.
- Polish: grammar, flow, little repetition between answer, sections and FAQ.
- SEO: h1 and metaTitle match the story's query; answer first; one intent; FAQ distinct from the body.
- GEO: a quotable direct answer, concrete numbers from the job, named source.

Per story return one block: slug, the six scores, weighted total, PASS/FAIL (PASS = total >= 90 and truth >= 90), and up to 4 fixes as: field path | exact current text | exact replacement. Fixes must not need a fact the caption does not give. Keep each block under 12 lines.

If you are asked to re-score later: re-read the files and report, for each story, whether each fix you listed landed and the new scores. Do not hunt for new issues that you did not flag the first time unless they are truth errors.
