// Code check: every Massachusetts plumbing code citation on the site is still true.
//   node engine/code-check.mjs              -> reads each cited section of 248 CMR 10.00 (Cornell LII copy), checks every quote
//                                              in engine/code/248-cmr-10.json still appears, and that no amendment newer than
//                                              the registry's register issue is listed. Exit 1 on any miss.
//   node engine/code-check.mjs --local DIR  -> same check against saved section text (DIR/sNN.txt), no network.
// Stories cite with "[248 CMR 10.xx...]" tags; engine/check-story.mjs makes sure every tag is in the registry.
import fs from 'node:fs';
import path from 'node:path';

const reg = JSON.parse(fs.readFileSync(new URL('./code/248-cmr-10.json', import.meta.url), 'utf8'));
const local = process.argv.includes('--local') ? process.argv[process.argv.indexOf('--local') + 1] : null;
const norm = (t) => t.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#39;|&rsquo;/g, "'").replace(/&quot;|&ldquo;|&rdquo;/g, '"').replace(/&sect;/g, '§')
  .replace(/\s+/g, ' ');
const sectionOf = (cite) => cite.match(/248 CMR 10\.(\d\d)/)[1];
const regIssue = Number(reg.register.match(/\d+$/)[0]);

const texts = {};
for (const nn of [...new Set(reg.cites.map((c) => sectionOf(c.cite)))]) {
  if (local) texts[nn] = norm(fs.readFileSync(path.join(local, `s${nn}.txt`), 'utf8'));
  else {
    const url = reg.sectionText.replace('{nn}', nn);
    const r = await fetch(url, { headers: { 'user-agent': 'ICBS-code-check/1.0 (plumbing code citation check)' } });
    if (!r.ok) { console.error(`code-check: ${url} returned ${r.status}`); process.exit(1); }
    texts[nn] = norm(await r.text());
    await new Promise((ok) => setTimeout(ok, 400));
  }
}

const fails = [];
for (const c of reg.cites) if (!texts[sectionOf(c.cite)].includes(norm(c.quote))) fails.push(`${c.cite} (${c.title}): quote not found`);
for (const [nn, t] of Object.entries(texts)) {
  const newest = Math.max(...[...t.matchAll(/Register Issue (\d+)/g)].map((m) => Number(m[1])));
  if (newest > regIssue) fails.push(`248 CMR 10.${nn} lists Register Issue ${newest}, newer than ${reg.register}: re-read the section and update the registry`);
}
if (fails.length) { console.error('CODE CHECK FAILED:\n  - ' + fails.join('\n  - ')); process.exit(1); }
console.log(`code check: ${reg.cites.length} quotes found in ${Object.keys(texts).length} sections; no amendment after ${reg.register} (effective ${reg.effective}).`);
