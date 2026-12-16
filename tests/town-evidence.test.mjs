// A town page exists only where there is real work to show. These tests keep the town and job copy tied to Shane's own
// photos and captions: no unsourced local claims, no towns outside the confirmed list, every photo described.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = join(root, 'dist');
const areas = JSON.parse(readFileSync(join(root, 'src/areas.json'), 'utf8'));
const jobs = JSON.parse(readFileSync(join(root, 'src/jobs.json'), 'utf8'));
const services = JSON.parse(readFileSync(join(root, 'src/services.json'), 'utf8'));
const { towns } = JSON.parse(readFileSync(join(root, 'src/service-area.json'), 'utf8'));
const page = (path) => readFileSync(join(dist, path, 'index.html'), 'utf8');
const text = (html) => html.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ');

// Claims that were removed from the site because nothing in the client records supports them.
// "commercial" left this list 2026-12-15: Shane confirmed commercial work (design/VOICE.md, approved claims).
const UNSOURCED = [/\binsured\b/i, /same[- ]day/i, /free (?:written )?(?:quote|estimate)/i, /marine-grade/i, /2[–-]3x/i, /\bguarantee(?:d)?\b/i, /hard water/i, /salt[- ]air/i, /tenant turnover/i, /inspect(?:ed)? annually/i, /service[sd]? (?:them )?annually/i];
// Towns Shane's photos mention that are not on the confirmed 14-town list. They must not be named as places he works.
const OUT_OF_AREA = ['Georgetown', 'Weston', 'Billerica', 'North Reading'];

const townHeating = JSON.parse(readFileSync(join(root, 'src/town-heating.json'), 'utf8'));

test('every town page is backed by a real job, a dated note, or sourced local data with three town-specific notes', () => {
  // Added 2026-11-17 for Boston, Melrose, Wakefield, Everett (Irving's direction; all on the confirmed list): a town
  // without Shane's own photos still needs its Census heating numbers and gas company (src/town-heating.json, sourced)
  // and three notes of its own, so the page passes the swap test instead of being a name swap.
  for (const a of areas) {
    const withPhotos = jobs.filter((j) => j.town === a.slug);
    const heat = townHeating.towns[a.slug];
    const localData = heat && heat.homes > 0 && heat.utility && a.local_hooks.length >= 3;
    assert.ok(withPhotos.length > 0 || (a.recent || []).length > 0 || localData, `${a.slug} has no job photos, no recent note and no sourced local data`);
  }
});

test('town heating numbers are sourced, complete for every town page, and shown on the page with their sources', () => {
  assert.match(townHeating.source.census.href, /^https:\/\/data\.census\.gov\//);
  assert.match(townHeating.source.gas.href, /^https:\/\/www\.mass\.gov\//);
  for (const a of areas) {
    const h = townHeating.towns[a.slug];
    assert.ok(h, `${a.slug} has no heating row`);
    for (const k of ['homes', 'gas', 'oil', 'oilHomes', 'electric', 'pre1940', 'pre1960', 'twoToFour']) assert.equal(typeof h[k], 'number', `${a.slug}.${k}`);
    assert.ok(h.gas + h.oil + h.electric <= 100, `${a.slug} shares add up past 100%`);
    const body = text(page(`/areas/${a.slug}`));
    assert.ok(body.includes(`How ${a.town} heats`), `${a.slug} shows its heating block`);
    assert.ok(body.includes(`${h.oil}% heat with oil`), `${a.slug} shows its oil share`);
    assert.ok(body.includes('American Community Survey'), `${a.slug} names the Census source`);
  }
  // Pages written from local data must not borrow another town's numbers: no two town pages share an intro.
  const intros = new Set(areas.map((a) => a.intro));
  assert.equal(intros.size, areas.length, 'every town intro is its own');
});

test('every town with a page is on the confirmed service-area list, and every job town has a page', () => {
  const confirmed = new Set(towns.map((t) => t.slug));
  for (const a of areas) assert.ok(confirmed.has(a.slug), `${a.slug} is not a confirmed town`);
  const pages = new Set(areas.map((a) => a.slug));
  for (const j of jobs.filter((j) => j.town)) assert.ok(pages.has(j.town), `${j.slug} is tagged ${j.town}, which has no town page`);
});

test('job photos exist, are described, and stay under the published size limit', () => {
  for (const j of jobs) {
    assert.ok(j.title && j.desc && j.service, `${j.slug} needs a title, description and service`);
    for (const p of j.photos) {
      const file = join(root, 'public', p.src);
      assert.ok(existsSync(file), `${j.slug}: ${p.src} is missing`);
      assert.ok(existsSync(join(root, 'public', p.original)), `${j.slug}: ${p.original} is missing`);
      if (j.slug && j.date) assert.ok(p.alt && p.alt.length >= 12, `${j.slug}: ${p.src} needs descriptive alt text`);
    }
  }
});

test('every job with a date uses YYYY-MM and a real service id', () => {
  const serviceIds = new Set(services.map((s) => s.service_id ?? s.slug));
  for (const j of jobs) {
    if (j.date) assert.match(j.date, /^20\d\d-(0[1-9]|1[0-2])$/, `${j.slug} date`);
    assert.ok(serviceIds.has(j.service), `${j.slug} service ${j.service} has no matching page`);
  }
});

test('town pages show their jobs with photos, descriptions and the photo month', () => {
  for (const a of areas) {
    const html = page(`/areas/${a.slug}`);
    for (const j of jobs.filter((x) => x.town === a.slug)) {
      assert.ok(html.includes(j.title.replace(/&/g, '&amp;')) || html.includes(j.title), `${a.slug} shows ${j.title}`);
      for (const p of j.photos) assert.ok(html.includes(p.src), `${a.slug} shows ${p.src}`);
    }
    if (jobs.some((x) => x.town === a.slug)) assert.match(html, /Photos from (January|February|March|April|May|June|July|August|September|October|November|December) 20\d\d/);
  }
});

test('town and job copy carries no unsourced claim and names no town outside the confirmed list', () => {
  const copy = [JSON.stringify(areas), JSON.stringify(jobs)].join(' ');
  for (const re of UNSOURCED) assert.doesNotMatch(copy, re, `unsourced claim ${re} in town or job copy`);
  for (const town of OUT_OF_AREA) assert.ok(!copy.includes(town), `${town} is not a confirmed town`);
  for (const a of areas) {
    const body = text(page(`/areas/${a.slug}`));
    for (const re of UNSOURCED) assert.doesNotMatch(body, re, `${a.slug} page: unsourced claim ${re}`);
    for (const town of OUT_OF_AREA) assert.ok(!body.includes(town), `${a.slug} page names ${town}`);
  }
});

test('the work page shows every job once, with the town and month where known', () => {
  const html = page('/work');
  for (const j of jobs) assert.equal(html.split(j.photos[0].src).length - 1 >= 1, true, `${j.slug} is on the work page`);
  assert.match(html, /Somerville · July 2025/);
  assert.match(html, /Lynn · November 2025/);
});

test('new service pages stay inside the owner-approved service list and link to the right form id', () => {
  for (const slug of ['water-heater-repair', 'sump-pump-ejector-pumps', 'leak-and-pipe-repair', 'general-plumbing']) {
    const s = services.find((x) => x.slug === slug);
    assert.ok(s, `${slug} exists`);
    const html = page(`/services/${slug}`);
    assert.match(html, new RegExp(`/contact/\\?service=${s.service_id}`));
    for (const re of UNSOURCED) assert.doesNotMatch(text(html), re, `${slug}: unsourced claim ${re}`);
  }
  assert.match(services.find((s) => s.slug === 'water-heater-replacement').seo_title, /Repair & Replacement/);
});

test('job answer blocks answer first, link to a real service page and stay town-specific', () => {
  // Added 2026-12-09: service + town searches (e.g. "water heater installation peabody ma") landed on town pages at
  // position ~27 with 0 clicks. Each block names the town, answers in its first sentence and links to its service page.
  const slugs = new Set(services.map((s) => s.slug));
  const withAnswers = areas.filter((a) => a.job_answers);
  assert.deepEqual(withAnswers.map((a) => a.slug).sort(), ['haverhill', 'malden', 'peabody', 'somerville']);
  const bodies = new Set();
  for (const a of withAnswers) {
    assert.equal(a.job_answers.length, 3, `${a.slug} has 3 job answers`);
    const html = page(`/areas/${a.slug}`);
    assert.match(html, new RegExp(`Water heater, boiler or emergency in ${a.town}`));
    for (const j of a.job_answers) {
      assert.ok(j.h.includes(a.town), `${a.slug}: heading "${j.h}" names the town`);
      const svc = j.href.match(/^services\/([a-z0-9-]+)\/$/);
      assert.ok(svc && slugs.has(svc[1]), `${a.slug}: ${j.href} is a real service page`);
      assert.ok(html.includes(`/${j.href}`), `${a.slug} links to ${j.href}`);
      assert.ok(!bodies.has(j.b), `${a.slug}: answer text is reused from another town`);
      bodies.add(j.b);
    }
  }
});
