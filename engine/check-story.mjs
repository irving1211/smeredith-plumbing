// Mechanical gates for job stories and refreshes (engine/README.md, "Gates"). Exit 1 when any gate fails.
// usage: node engine/check-story.mjs                 -> every story in src/stories
//        node engine/check-story.mjs <slug> ...      -> only these stories
//        node engine/check-story.mjs --diff <base>   -> also gate 1: files changed since <base> stay inside the allowlist
// Judgement gates (truth review against the source post, usefulness, the 90/100 reviewer, phone-width check)
// are run by the weekly run, not here. Ported from the local-seo-growth-loop skill's check-guide.mjs.
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { execSync } from 'node:child_process';
import { citesIn, registryCites } from '../src/lib/cmr.js';

const root = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const args = process.argv.slice(2);
const diffAt = args.indexOf('--diff');
const diffBase = diffAt >= 0 ? args[diffAt + 1] : null;
const only = args.filter((a, i) => !a.startsWith('--') && (diffAt < 0 || i !== diffAt + 1));
const fails = [];
const fail = (where, msg) => fails.push(`${where}: ${msg}`);
const readJson = (p) => JSON.parse(readFileSync(join(root, p), 'utf8'));
const REGISTRY = new Set(registryCites());

// ---------- gate 1: path allowlist ----------
// A run may add a story, add a job (with its photos) from Shane's posts, refresh town or service copy
// (every intended page change listed in engine/baseline/allowed-changes.json, enforced by baseline.mjs check),
// and write the engine's own queue and log. Layout, components, tests and business facts are changed by a person.
const ALLOW = [
  /^src\/stories\/[a-z0-9-]+\.json$/,
  /^src\/jobs\.json$/,
  /^public\/images\/jobs\//,
  /^src\/areas\.json$/,
  /^src\/services\.json$/,
  /^engine\//,
];
if (diffBase) {
  const changed = execSync(`git diff --name-only ${diffBase} -- .`, { cwd: root, encoding: 'utf8' }).split('\n').filter(Boolean);
  const untracked = execSync('git ls-files --others --exclude-standard', { cwd: root, encoding: 'utf8' }).split('\n').filter(Boolean);
  for (const f of [...changed, ...untracked]) if (!ALLOW.some((re) => re.test(f))) fail('gate 1', `file outside the allowlist: ${f}`);
}

// ---------- load ----------
const jobs = readJson('src/jobs.json');
const services = readJson('src/services.json');
const towns = readJson('src/service-area.json');
const townList = (Array.isArray(towns) ? towns : towns.towns || []).map((t) => ({ slug: t.slug || t.id, name: t.name || t.town }));
const dir = join(root, 'src/stories');
const all = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => ({ file: f, s: JSON.parse(readFileSync(join(dir, f), 'utf8')) })) : [];
const selected = only.length ? all.filter((x) => only.includes(x.s.slug)) : all;
if (only.length && !selected.length) fail('args', `no story named ${only.join(', ')}`);

// ---------- word lists ----------
const words = (s) => String(s).toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean);
const STOP = new Set('a an and are as at be by do does for how i in is it me my near of on or the to what where who you your ma'.split(' '));
const FILLER = [
  "in today's", 'fast-paced', 'delve', 'elevate', 'unlock', 'game-changer', 'look no further', "whether you're", 'in the world of',
  "it's important to note", 'when it comes to', 'embark', 'journey', 'transformative', 'nestled', 'tapestry', 'seamless', 'in conclusion',
  'ultimate guide', 'everything you need to know', 'say goodbye to', 'peace of mind', 'state-of-the-art', 'solutions', 'leverage', 'robust',
  'cutting-edge', 'world-class', 'synergy', "let's dive in", 'passionate about', 'premium', 'best-in-class', 'dispatch',
];
// design/VOICE.md: claims Shane has not confirmed, and rating or ranking claims
const BANNED_CLAIMS = [
  /\b(best|#1|number one|top-rated|top rated|guarantee[ds]?|guaranteed|warrant(y|ies))\b/i,
  /\binsured\b/i, /\bsame[- ]day\b/i, /\bfree (estimate|quote)s?\b/i, /\b1[- ]hour\b/i, /\bno dispatch fee/i,
  /\b\d{1,3}\s?%/, // statistics need a cited source; none in story copy
];
// Business facts are printed by the page from src/lib/site-facts.js, never typed into a story
const NAP = [
  /\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/, // phone numbers
  /@smeredithplumbing\.com/i, // email
  /9630040/, // license number
];

const shingles = (s, n = 5) => { const w = words(s); const set = new Set(); for (let i = 0; i + n <= w.length; i++) set.add(w.slice(i, i + n).join(' ')); return set; };
const jaccard = (a, b) => { let inter = 0; for (const x of a) if (b.has(x)) inter++; return inter / (a.size + b.size - inter || 1); };
const bodyOf = (s) => [s.answer, ...(s.sections || []).flatMap((x) => [x.h, ...(x.p || []), ...(x.list || [])]), ...(s.faqs || []).flatMap((f) => [f.q, f.a])].join('\n');

// existing site text, for the sameness gate (needs a build in dist/)
const siteTexts = [];
const dist = join(root, 'dist');
if (existsSync(dist)) {
  const walk = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (f === 'index.html' && !/[\\/]work[\\/][a-z0-9-]+[\\/]index\.html$/.test(p)) siteTexts.push([p.slice(dist.length + 1).replace(/\\/g, '/'), shingles(readFileSync(p, 'utf8').replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' '))]); } };
  walk(dist);
}

for (const { file, s } of selected) {
  const w = `src/stories/${file}`;
  if (`${s.slug}.json` !== file) fail(w, `slug "${s.slug}" does not match the file name`);
  if (!['live', 'draft', 'parked'].includes(s.status)) fail(w, `status "${s.status}" must be live, draft or parked`);
  const job = jobs.find((j) => j.slug === s.job);
  if (!job) { fail(w, `job "${s.job}" is not in src/jobs.json`); continue; }
  if (!services.some((x) => x.slug === s.service)) fail(w, `service "${s.service}" is not in src/services.json`);
  if (all.some((o) => o !== undefined && o.s !== s && o.s.job === s.job)) fail(w, `another story already uses job "${s.job}"`);
  // lengths (titles and descriptions also checked by tests/seo-build.test.mjs once live)
  const len = (k, lo, hi) => { const n = String(s[k] || '').length; if (n < lo || n > hi) fail(w, `${k} is ${n} characters; must be ${lo}-${hi}`); };
  len('metaTitle', 25, 60); len('description', 120, 160); len('answer', 120, 450); len('h1', 25, 90); len('short', 10, 45);
  if (all.some((o) => o.s !== s && (o.s.metaTitle === s.metaTitle || o.s.description === s.description))) fail(w, 'title or description duplicates another story');
  // the town in the H1 must be the job's real town (from the post's location or caption), never a target town
  const town = townList.find((t) => t.slug === job.town)?.name;
  const named = townList.filter((t) => new RegExp(`\\b${t.name}\\b`, 'i').test(`${s.h1} ${s.metaTitle}`)).map((t) => t.name);
  if (named.some((n) => n !== town)) fail(w, `H1/title names ${named.join(', ')} but the job's town is ${town || 'not recorded'}`);
  // gate 4: NAP never typed
  const text = `${s.h1}\n${s.metaTitle}\n${s.description}\n${bodyOf(s)}`;
  for (const re of NAP) { const m = text.match(re); if (m) fail(w, `gate 4: business fact typed into the story ("${m[0]}"); the page prints it from site-facts.js`); }
  // gate 6: every claim has a source; the story is written from Shane's own record of the job
  if (!Array.isArray(s.facts) || s.facts.length < 3) fail(w, 'gate 6: list at least 3 facts, each with claim + source');
  else for (const f of s.facts) if (!f.claim || !f.source) fail(w, `gate 6: fact without claim + source: ${JSON.stringify(f)}`);
  if (!s.source?.href || !/^https:\/\/(www\.)?(instagram\.com|facebook\.com)\//.test(s.source.href) && !/^owner:/.test(s.source.href)) fail(w, 'gate 6: source.href must be Shane\'s post (instagram/facebook) or "owner:<date>" for his own answers');
  // gate 7: general sources must be https links (the run checks they load)
  for (const x of s.sources || []) if (!/^https:\/\//.test(x.href || '') || !x.name) fail(w, `gate 7: source needs name + https href: ${JSON.stringify(x)}`);
  // gate 8 + voice: banned claims, no exclamation marks
  for (const re of BANNED_CLAIMS) { const m = text.match(re); if (m) fail(w, `gate 8: banned claim "${m[0]}" (design/VOICE.md)`); }
  if (/!/.test(text)) fail(w, 'voice: no exclamation marks (design/VOICE.md)');
  // the page speaks for Shane; it never talks about its own source material
  { const m = text.match(/\b(caption|the post has|this page does not)\b/i); if (m) fail(w, `voice: the page mentions its source material ("${m[0]}"); say what Shane did or says instead`); }
  // gate 9: one asset only Shane has
  if (!String(s.ownerAsset || '').trim()) fail(w, 'gate 9: ownerAsset missing (his photos, his diagnosis, his words)');
  if (!job.photos?.length) fail(w, 'gate 9: the job has no photos');
  // gate 10: answer first
  const qWords = words(s.query).filter((x) => !STOP.has(x));
  const aWords = words(`${s.answer} ${s.h1}`);
  const hit = qWords.filter((x) => aWords.some((y) => y === x || y.startsWith(x.slice(0, 5)))).length;
  if (qWords.length && hit / qWords.length < 0.6) fail(w, `gate 10: the answer and H1 do not answer the query (${hit}/${qWords.length} query words)`);
  // gate 11: filler
  const low = text.toLowerCase();
  for (const p of FILLER) if (low.includes(p)) fail(w, `gate 11: banned phrase "${p}"`);
  // gate 13: Massachusetts plumbing code facts carry a tag ("[248 CMR 10.14(3)(l)]") that is in the checked registry
  // (engine/code/248-cmr-10.json, re-checked by engine/code-check.mjs); a paragraph that names the code carries one.
  for (const k of ['h1', 'metaTitle', 'description', 'short']) if (/\[248 CMR/.test(s[k] || '')) fail(w, `gate 13: no code tags in ${k} (plain text); put the cite in the body`);
  const units = [s.answer, ...(s.sections || []).flatMap((x) => [...(x.p || []), ...(x.list || [])]), ...(s.faqs || []).map((f) => f.a)].filter(Boolean);
  const CODE_TALK = /\b(plumbing code|state code|Massachusetts code|248 CMR|the code\b|code (table|requires|sets|lists|lets|says|does|backs|has|counts|sizes|caps|bans|allows))/i;
  for (const u of units) {
    for (const c of citesIn(u)) if (!REGISTRY.has(c)) fail(w, `gate 13: "[${c}]" is not in engine/code/248-cmr-10.json; read the section and add the cite with its quote`);
    const bare = u.replace(/\[248 CMR[^\]]*\]/g, '').replace(/Uniform Plumbing Code/g, ''); // the national model code is not the Massachusetts code
    if (CODE_TALK.test(bare) && !citesIn(u).length) fail(w, `gate 13: names the code without a [248 CMR ...] tag: "${u.slice(0, 90)}..."`);
  }
  // length + structure
  const n = words(bodyOf(s)).length;
  if (n < 250) fail(w, `story has ${n} words; at least 250 (thin pages hurt the whole site)`);
  if (n > 1200) fail(w, `story has ${n} words; at most 1200`);
  if ((s.sections || []).length < 3) fail(w, 'at least 3 sections');
  if ((s.faqs || []).length < 3) fail(w, `only ${(s.faqs || []).length} FAQ items; at least 3 real questions`);
  const qs = new Set((s.faqs || []).map((f) => f.q.toLowerCase())); if (qs.size !== (s.faqs || []).length) fail(w, 'duplicate FAQ question');
  // gate 12: sameness
  const mine = shingles(bodyOf(s));
  for (const o of all) if (o.s !== s) { const j = jaccard(mine, shingles(bodyOf(o.s))); if (j > 0.10) fail(w, `gate 12: ${Math.round(j * 100)}% five-word overlap with ${o.file}`); }
  for (const [page, set] of siteTexts) { const j = jaccard(mine, set); if (j > 0.10) fail(w, `gate 12: ${Math.round(j * 100)}% five-word overlap with ${page}`); }
  console.log(`  checked ${w}: ${s.status}, ${n} words, ${(s.faqs || []).length} FAQ, ${s.facts?.length || 0} facts, answer ${hit}/${qWords.length}`);
}

if (fails.length) { console.error('STORY GATES FAILED:\n  - ' + fails.join('\n  - ')); process.exit(1); }
console.log(`story gates: ${selected.length} story(ies) pass${diffBase ? ', diff inside the allowlist' : ''}${siteTexts.length ? '' : ' (no dist/: sameness vs site pages skipped)'}`);
