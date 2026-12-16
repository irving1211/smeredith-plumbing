// Monthly owner report for Shane: data.json -> Letter PDF + page PNGs.
// usage: node engine/report/build.mjs <path/to/data.json> [outDir=dirname(data.json)]
// Look (Irving's pick 2026-12-15, a mix of directions A "Scoreboard" and B "One big number"): clean, white,
// Shane's brand (red #D32B2C, #313131, Inter from the site), numbers first. Type floor: 11 pt (14.67 px), checked
// after render. Plain text in data.json is escaped; the only markup is **bold**.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, '..', '..');
if (!process.argv[2]) throw new Error('usage: node engine/report/build.mjs <data.json> [outDir]');
const dataPath = resolve(process.argv[2]);
const outDir = resolve(process.argv[3] || dirname(dataPath));
const d = JSON.parse(readFileSync(dataPath, 'utf8'));
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const rich = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const file = (p) => pathToFileURL(p).href;
const inter = file(join(repo, 'node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2'));
const logo = file(join(repo, 'public/images/logo-full.png'));

// Every page: logo, a short label on the left, the month on the right; footer with source and page number.
const top = (label, sub) => `<div class="top"><img src="${logo}" alt=""><div><b>${esc(label)}</b><span>${esc(sub)}</span></div><div class="r"><b>${esc(d.month)}</b><span>Report ${esc(d.issue)}</span></div></div>`;
const foot = (src) => `<div class="foot"><span>${esc(src)}</span><span>@N@ of @T@</span></div>`;
const numbered = (items) => `<div class="list">${items.map((t, i) => `<div><i>${i + 1}</i><span>${t}</span></div>`).join('')}</div>`;

const css = `
@font-face{font-family:Inter;src:url("${inter}") format("woff2");font-weight:100 900}
@page{size:8.5in 11in;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Inter,sans-serif;color:#313131;background:#888;-webkit-print-color-adjust:exact;print-color-adjust:exact;font-feature-settings:"cv11" 1}
.page{width:816px;height:1056px;position:relative;overflow:hidden;background:#fff;break-after:page;padding:48px 64px 0}
@media print{body{background:none}}
.top{display:flex;align-items:center;gap:14px}
.top img{width:46px;height:46px}.top b{font-size:17px;display:block}.top span{font-size:15px;color:#6b6b6b}
.top .r{margin-left:auto;text-align:right}
.foot{position:absolute;left:64px;right:64px;bottom:28px;display:flex;justify-content:space-between;gap:20px;font-size:14.67px;color:#6b6b6b;border-top:1px solid #ECE9E2;padding-top:10px}
h1{font-size:44px;line-height:1.05;letter-spacing:-.03em;font-weight:800;margin-top:40px}
.lede{font-size:20px;line-height:1.4;margin-top:12px;color:#3d3d3d}
h2{font-size:15px;letter-spacing:.08em;text-transform:uppercase;color:#D32B2C;font-weight:800;margin-top:28px}
.w{font-size:14.67px;color:#6b6b6b;margin-top:5px}
/* cover */
.big{font-size:168px;font-weight:800;letter-spacing:-.06em;line-height:.9;margin-top:40px;color:#D32B2C}
.bigl{font-size:30px;font-weight:700;letter-spacing:-.01em;margin-top:14px;line-height:1.2}
.line{font-size:23px;line-height:1.38;margin-top:32px;font-weight:500}.line b{font-weight:800}
.tiles{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:30px}
.tile{background:#FAF9F6;border:1px solid #ECE9E2;border-radius:14px;padding:14px 14px 12px}
.tile .v{font-size:30px;font-weight:800;letter-spacing:-.03em;line-height:1}.tile .l{font-size:15px;line-height:1.3;margin-top:8px}
/* numbered list (to-dos, claims) */
.list{margin-top:10px;border:1px solid #ECE9E2;border-radius:14px;padding:4px 18px}
.list div{display:flex;gap:12px;align-items:flex-start;padding:9px 0;font-size:17px;line-height:1.38}.list div+div{border-top:1px solid #F0EEE8}
.list i{font-style:normal;flex:none;width:26px;height:26px;border-radius:50%;background:#D32B2C;color:#fff;font-weight:800;font-size:15px;display:grid;place-items:center;margin-top:1px}
/* rows with a big left value (ChatGPT tests) */
.rows{margin-top:20px;border-top:1px solid #ECE9E2}
.rw{display:grid;grid-template-columns:130px 1fr;gap:18px;padding:14px 0;border-bottom:1px solid #ECE9E2}
.rw .v{font-size:30px;font-weight:800;letter-spacing:-.02em;line-height:1.05;color:#D32B2C}.rw .v.miss{color:#9a9a9a}
.rw .q{font-size:17px;font-weight:700;line-height:1.35}.rw .a{font-size:17px;line-height:1.38;color:#3d3d3d;margin-top:4px}
.note{margin-top:18px;background:#FAF9F6;border-radius:14px;padding:16px 18px;font-size:17px;line-height:1.42}.note b{color:#D32B2C}
/* label + text pairs */
.pair{display:grid;grid-template-columns:70px 1fr;gap:10px;font-size:17px;line-height:1.4}.pair b{color:#D32B2C}.pair+.pair{margin-top:12px}
/* map */
.two{display:grid;grid-template-columns:330px 1fr;gap:24px;margin-top:22px;align-items:start}
.map{position:relative;overflow:hidden;border-radius:14px;background:#1b2030}.map img{position:absolute;display:block}
.ring{position:absolute;border:4px solid #D32B2C;border-radius:50%;box-shadow:0 0 0 3px #fff}
.ring.o{border:3px dashed #fff;box-shadow:none}
.cap{font-size:14.67px;color:#6b6b6b;margin-top:8px;line-height:1.35}
/* tracking path */
.path{margin-top:20px}
.step{display:grid;grid-template-columns:40px 1fr;gap:14px;padding:13px 0;border-bottom:1px solid #ECE9E2}
.dot{width:32px;height:32px;border-radius:50%;background:#D32B2C;position:relative;margin-top:2px}
.dot::after{content:"";position:absolute;left:11px;top:6px;width:7px;height:14px;border:solid #fff;border-width:0 3px 3px 0;transform:rotate(45deg)}
.dot.no{background:#fff;border:3px dashed #9a9a9a}.dot.no::after{display:none}
.step h3{font-size:19px;font-weight:800}.step h3 span{font-weight:500;color:#6b6b6b}.step p{font-size:17px;line-height:1.38;color:#3d3d3d;margin-top:3px}
.step.no h3{color:#6b6b6b}
/* table */
table{width:100%;border-collapse:collapse;margin-top:16px;font-size:17px}
th{text-align:left;font-size:14.67px;letter-spacing:.06em;text-transform:uppercase;color:#6b6b6b;font-weight:700;padding:6px 6px;border-bottom:2px solid #313131}
td{padding:5px 6px;border-bottom:1px solid #ECE9E2}
td.n,th.n{text-align:right;font-variant-numeric:tabular-nums}
tr.p1 td{background:#FAF9F6;font-weight:700}tr.p1 td.n:nth-child(2){color:#D32B2C}
.opt{padding:12px 0;border-bottom:1px solid #ECE9E2}
.opt h3{font-size:18px;font-weight:800;display:flex;justify-content:space-between;gap:12px}
.opt h3 span{font-size:14.67px;color:#D32B2C;letter-spacing:.06em;text-transform:uppercase;white-space:nowrap}
.opt p{font-size:16.5px;line-height:1.38;color:#3d3d3d;margin-top:3px}
.done div{font-size:16.5px;line-height:1.38;padding:7px 0 7px 22px;border-bottom:1px solid #ECE9E2;position:relative}
.done div::before{content:"";position:absolute;left:2px;top:14px;width:9px;height:9px;border-radius:50%;background:#D32B2C}
`;

// ---- page 1: one big number, then the rest at a glance, then the to-dos
const c = d.cover;
const p1 = `<section class="page">${top('S. Meredith Plumbing & Heating', `Monthly results for ${d.to.split(' ')[0]}`)}
<div class="big">${esc(c.hero.value)}</div>
<div class="bigl">${esc(c.hero.label)}</div>
<div class="w">${esc(c.hero.window)}</div>
<p class="line">${rich(c.line)}</p>
<div class="w">${esc(c.lineWindow)}</div>
<div class="tiles">${c.tiles.map((t) => `<div class="tile"><div class="v">${esc(t.value)}</div><div class="l">${esc(t.label)}</div><div class="w">${esc(t.window)}</div></div>`).join('')}</div>
<h2>What I need from you</h2>
${numbered(d.asks.map(esc))}
${foot(`From ${d.from}`)}</section>`;

// ---- page 2: what ChatGPT says
const p2 = `<section class="page">${top('ChatGPT', d.dateline.replace('Report date: ', 'Tested '))}
<h1>${esc(d.cover.headline)}</h1>
<p class="lede">${esc(d.ai.lead)}</p>
<div class="rows">${d.ai.tests.map((t) => `<div class="rw"><div class="v${/not/i.test(t.result) ? ' miss' : ''}">${esc(t.result)}</div><div><div class="q">"${esc(t.q)}"</div><div class="a">${esc(t.said)}</div></div></div>`).join('')}</div>
<div class="note"><b>Why it picks you.</b> ${esc(d.ai.why)}</div>
${foot('ChatGPT with web search, memory off; one sample per question')}</section>`;

// ---- optional page: the map pin and where to claim the business (a real screenshot, rings on what they name)
function mapBox(m, width) {
  const [x, y, w, h] = m.crop; const k = width / w; const at = (v, o) => Math.round((v - o) * k);
  const img = file(resolve(dirname(dataPath), m.file)); const r = 24;
  return `<div class="map" style="width:${width}px;height:${Math.round(h * k)}px"><img src="${img}" alt="" style="width:${Math.round(m.width * k)}px;left:${-Math.round(x * k)}px;top:${-Math.round(y * k)}px">
<div class="ring" style="width:${2 * r}px;height:${2 * r}px;left:${at(m.pin[0], x) - r}px;top:${at(m.pin[1], y) - r}px"></div>
<div class="ring o" style="width:${2 * r + 40}px;height:${2 * r + 40}px;left:${at(m.others[0], x) - r - 20}px;top:${at(m.others[1], y) - r - 20}px"></div></div>`;
}
const R = d.reach;
const reachPage = R && `<section class="page">${top('Map pin', R.when)}
<h1>${esc(R.headline)}</h1>
<p class="lede">${esc(R.lead)}</p>
<div class="two"><div>${mapBox(R.map, 330)}<p class="cap">${esc(R.map.caption)}</p></div>
<div>${R.points.map((q) => `<div class="pair"><b>${esc(q.h)}</b><span>${esc(q.p)}</span></div>`).join('')}</div></div>
<h2>${esc(R.claimsTitle)}</h2>
${numbered(R.claims.map((x) => `<b>${esc(x.app)}.</b> ${esc(x.you)}`))}
<p class="w" style="margin-top:10px;font-size:15px">${esc(R.aim)}</p>
${foot(R.source)}</section>`;

// ---- tracking: search to phone call
const P = d.path;
const p3 = `<section class="page">${top('Tracking', 'Search to phone call')}
<h1>${esc(P.headline)}</h1>
<p class="lede" style="font-weight:700;color:#313131">${esc(P.answer)}</p>
<div class="path">${P.steps.map((s) => `<div class="step ${s.seen}"><div class="dot ${s.seen}"></div><div><h3>${esc(s.name)} <span>· ${esc(s.detail)}</span></h3><p>${esc(s.how)}</p></div></div>`).join('')}</div>
<div class="note"><b>The fix.</b> ${esc(P.fix)}</div>
<p class="w" style="font-size:15.5px;margin-top:12px;line-height:1.4">${esc(P.option)}</p>
${foot('Google Business Profile, Google Analytics, Search Console')}</section>`;

// ---- boilers on Google
const B = d.boiler;
const p4 = `<section class="page">${top('Boilers', 'Google Search')}
<h1>${esc(B.headline)}</h1>
<p class="lede" style="font-size:18px">${esc(B.lead)}</p>
<table><thead><tr><th>Google search</th><th class="n">Your spot</th><th class="n">Times shown</th></tr></thead>
<tbody>${B.rows.map((r) => `<tr class="${Number(r.pos) <= 10 ? 'p1' : ''}"><td>${esc(r.search)}</td><td class="n">${esc(r.pos)}</td><td class="n">${esc(r.shown)}</td></tr>`).join('')}</tbody></table>
<p class="w" style="font-size:15px">${esc(B.note)} Shaded rows are on page 1.</p>
<div style="margin-top:14px">${B.findings.map((f) => `<div class="pair" style="grid-template-columns:120px 1fr"><b>${esc(f.h)}</b><span>${esc(f.p)}</span></div>`).join('')}</div>
<h2>What I will do</h2>
${numbered(B.fixes.map(esc))}
${foot('Search Console, Oct 5 to Dec 13, 2026')}</section>`;

// ---- bigger jobs + done this month
const S = d.special;
const p5 = `<section class="page">${top('Bigger jobs', 'Your idea')}
<h1 style="margin-top:32px">${esc(S.headline)}</h1>
<p class="lede" style="font-size:17.5px">${esc(S.lead)}</p>
<div style="margin-top:8px">${S.options.map((o) => `<div class="opt"><h3>${esc(o.h)}<span>${esc(o.cost)}</span></h3><p>${esc(o.p)}</p></div>`).join('')}</div>
<p class="w" style="font-size:15.5px;color:#313131;margin-top:10px;line-height:1.4">${esc(S.keep)}</p>
<h2>Done this month</h2>
<div class="done">${d.done.map((x) => `<div>${esc(x)}</div>`).join('')}</div>
${foot(d.next)}</section>`;

const pages = [p1, p2, ...(reachPage ? [reachPage] : []), p3, p4, p5];
let pn = 0;
const body = pages.map((pg) => { pn += 1; return pg.replace('@N@', String(pn)); }).join('').replaceAll('@T@', String(pages.length));
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(d.month)} report, S. Meredith Plumbing &amp; Heating</title><style>${css}</style></head><body>${body}</body></html>`;
mkdirSync(outDir, { recursive: true });
const htmlPath = join(outDir, 'report.html');
writeFileSync(htmlPath, html);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 816, height: 1056 } });
await page.goto(pathToFileURL(htmlPath).href, { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
// Checks: type floor, nothing past the footer, Inter loaded, every image loaded.
const problems = await page.evaluate(() => {
  const out = [];
  for (const el of document.querySelectorAll('.page *')) {
    if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
    const px = parseFloat(getComputedStyle(el).fontSize);
    if (px < 14.6) out.push(`type ${px}px < 11pt: "${el.textContent.trim().slice(0, 40)}"`);
  }
  document.querySelectorAll('.page').forEach((pg, i) => {
    const footTop = pg.querySelector('.foot').getBoundingClientRect().top;
    for (const el of pg.children) {
      if (el.classList.contains('foot')) continue;
      const b = el.getBoundingClientRect().bottom;
      if (b > footTop - 6) out.push(`page ${i + 1}: content runs into the footer by ${Math.round(b - footTop + 6)}px (${el.className || el.tagName})`);
    }
  });
  if (![...document.fonts].some((f) => f.family.replace(/"/g, '') === 'Inter' && f.status === 'loaded')) out.push('Inter not loaded');
  for (const im of document.images) if (!im.complete || !im.naturalWidth) out.push(`image missing: ${im.src.slice(-60)}`);
  return out;
});
const n = await page.evaluate(() => document.querySelectorAll('.page').length);
for (let i = 0; i < n; i++) await page.locator('.page').nth(i).screenshot({ path: join(outDir, `page-${i + 1}.png`) });
const pdfPath = join(outDir, `S-Meredith-Monthly-Check-Up-${d.month.replace(/\s+/g, '-')}.pdf`);
await page.pdf({ path: pdfPath, width: '8.5in', height: '11in', printBackground: true });
await browser.close();
console.log(`pages: ${n}\npdf: ${pdfPath}`);
if (problems.length) { console.log('PROBLEMS:\n' + problems.join('\n')); process.exitCode = 1; } else console.log('checks: type >= 11 pt, nothing under the footer, Inter and images loaded');
