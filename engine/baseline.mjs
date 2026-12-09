// Baseline snapshot of every built page, so a weekly run can prove it broke nothing.
// usage: node engine/baseline.mjs save   -> writes engine/baseline/pages.json from dist/
//        node engine/baseline.mjs check  -> compares dist/ to the saved snapshot; exit 1 on any drift
// Per page: title, meta description, canonical, robots, h1, internal links, JSON-LD @types.
// "check" allows only (a) new job story pages at /work/<slug>/, (b) new links that point at job story pages,
// and (c) pages and fields listed in engine/baseline/allowed-changes.json (one entry per intended refresh edit).
// Ported from the local-seo-growth-loop skill template (Mia's engine), paths changed for this site.
import { readdirSync, readFileSync, statSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const dist = join(root, 'dist');
const out = join(root, 'engine', 'baseline');

// Job stories live at /work/<slug>/. The /work/ gallery itself is an existing page and is checked like any other.
const isStoryPage = (p) => /^work\/[a-z0-9-]+\/$/.test(p);
const isStoryLink = (l) => /^\/work\/[a-z0-9-]+\/$/.test(l);

const pick = (h, re) => (h.match(re) || [])[1]?.trim() ?? null;
const strip = (s) => s?.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim() ?? null;

function snapshot() {
  const pages = {};
  const walk = (d) => {
    for (const f of readdirSync(d)) {
      const p = join(d, f);
      if (statSync(p).isDirectory()) walk(p);
      else if (f === 'index.html') add(p);
    }
  };
  const add = (p) => {
    const h = readFileSync(p, 'utf8');
    const rel = p.slice(dist.length + 1).replace(/\\/g, '/').replace(/index\.html$/, '');
    const types = [];
    for (const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      try {
        const j = JSON.parse(m[1]);
        for (const x of [j].flat()) {
          if (x['@graph']) for (const g of x['@graph']) types.push([g['@type']].flat().join('+'));
          else types.push([x['@type']].flat().join('+'));
        }
      } catch { types.push('INVALID'); }
    }
    const links = [...new Set([...h.matchAll(/<a [^>]*href="(\/[^"#?]*)/g)].map((m) => m[1]))].sort();
    pages[rel] = {
      title: pick(h, /<title>([^<]*)<\/title>/),
      description: pick(h, /<meta name="description" content="([^"]*)"/),
      canonical: pick(h, /<link rel="canonical" href="([^"]*)"/),
      robots: pick(h, /<meta name="robots" content="([^"]*)"/),
      h1: strip(pick(h, /<h1[^>]*>([\s\S]*?)<\/h1>/)),
      links,
      jsonld: types.sort(),
    };
  };
  walk(dist);
  return pages;
}

const mode = process.argv[2];
if (!existsSync(dist)) { console.error('no dist/: run npm run build first'); process.exit(2); }
const now = snapshot();
if (mode === 'save') {
  mkdirSync(out, { recursive: true });
  writeFileSync(join(out, 'pages.json'), JSON.stringify(now, null, 1));
  console.log(`baseline saved: ${Object.keys(now).length} pages`);
} else if (mode === 'check') {
  const before = JSON.parse(readFileSync(join(out, 'pages.json'), 'utf8'));
  const allowFile = join(out, 'allowed-changes.json');
  // { "areas/lynn/": ["description"], "*": ["links"] }  ("*" = every page). Only edits the run set out to make.
  const allow = existsSync(allowFile) ? JSON.parse(readFileSync(allowFile, 'utf8')) : {};
  const ok = (page, field) => (allow[page] || []).includes(field) || (allow['*'] || []).includes(field);
  const fails = [], notes = [];
  for (const [page, b] of Object.entries(before)) {
    const a = now[page];
    if (!a) { fails.push(`${page}: page disappeared`); continue; }
    for (const field of Object.keys(b)) {
      const x = JSON.stringify(b[field]), y = JSON.stringify(a[field]);
      if (x === y) continue;
      if (field === 'links') {
        const removed = b.links.filter((l) => !a.links.includes(l));
        const added = a.links.filter((l) => !b.links.includes(l));
        if (!removed.length && added.every(isStoryLink)) { notes.push(`${page}: +${added.length} job story link(s)`); continue; }
        if (ok(page, 'links')) { notes.push(`${page}: links changed (allowed) -${removed.length} +${added.length}`); continue; }
        fails.push(`${page}: links changed -[${removed.join(' ')}] +[${added.join(' ')}]`);
        continue;
      }
      if (ok(page, field)) notes.push(`${page}: ${field} changed (allowed)`);
      else fails.push(`${page}: ${field} changed\n      was: ${x}\n      now: ${y}`);
    }
  }
  for (const page of Object.keys(now)) {
    if (before[page]) continue;
    if (isStoryPage(page)) notes.push(`${page}: new job story page`);
    else fails.push(`${page}: new page outside /work/<slug>/`);
  }
  notes.forEach((n) => console.log('  ok  ' + n));
  if (fails.length) { console.error('BASELINE CHECK FAILED:\n  - ' + fails.join('\n  - ')); process.exit(1); }
  console.log(`baseline check: ${Object.keys(before).length} existing pages unchanged except job story links and allowed edits`);
} else {
  console.error('usage: node engine/baseline.mjs save|check');
  process.exit(2);
}
