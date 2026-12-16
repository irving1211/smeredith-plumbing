// Honest <lastmod> dates for the sitemap (Google GCRAWL-295/297, Bing BING-003/004).
// A page's date changes only when its own content changes: the visible text of <main>, the links in <main>,
// and its JSON-LD. Header, footer and asset hashes do not count, so a template or build change dates nothing.
// usage: npm run build && node scripts/lastmod.mjs [--date YYYY-MM-DD]
//   Reads dist/, updates src/lastmod.json ({ "/path/": { hash, date } }). Run before the final build (engine/ship.mjs does).
//   A page seen for the first time gets today's date; a page with a null date keeps null until its content changes.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

const dist = 'dist';
const store = 'src/lastmod.json';
const argDate = process.argv.indexOf('--date');
const today = argDate > 0 ? process.argv[argDate + 1] : new Date().toLocaleDateString('en-CA', { timeZone: 'America/New_York' });
if (!/^\d{4}-\d{2}-\d{2}$/.test(today)) throw new Error(`bad date ${today}`);

export function fingerprint(html) {
  const main = (html.match(/<main[\s\S]*?<\/main>/) || [''])[0].replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '');
  const text = main.replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim();
  const links = [...main.matchAll(/href="([^"#]*)"/g)].map((m) => m[1]).sort().join('\n');
  const ld = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1].trim()).join('\n');
  return createHash('sha1').update(`${text}\n--\n${links}\n--\n${ld}`).digest('hex').slice(0, 16);
}

if (process.argv[1] && process.argv[1].endsWith('lastmod.mjs')) {
  const sitemap = readFileSync(join(dist, 'sitemap.xml'), 'utf8');
  const paths = [...sitemap.matchAll(/<loc>https?:\/\/[^/]+(\/[^<]*)<\/loc>/g)].map((m) => m[1]);
  const old = existsSync(store) ? JSON.parse(readFileSync(store, 'utf8')) : {};
  const next = {};
  let changed = 0;
  for (const p of paths) {
    const h = fingerprint(readFileSync(join(dist, p, 'index.html'), 'utf8'));
    const prev = old[p];
    if (prev && prev.hash === h) next[p] = prev;
    else { next[p] = { hash: h, date: today }; changed += 1; console.log(`lastmod ${today} ${p}${prev ? '' : ' (new page)'}`); }
  }
  writeFileSync(store, JSON.stringify(next, null, 2) + '\n');
  console.log(`lastmod: ${paths.length} pages, ${changed} dated ${today}`);
}
