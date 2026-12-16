// Monthly owner report for Shane: data.json -> 5-page Letter PDF + page PNGs.
// usage: node engine/report/build.mjs <path/to/data.json> [outDir=dirname(data.json)]
// Look: ICBS owner report "B+C" (Fraunces + Figtree, ink/gold/paper). Type floor: 11 pt (14.67 px), checked after render.
// Plain text in data.json is escaped; nothing in it is treated as HTML.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

const here = dirname(fileURLToPath(import.meta.url));
const dataPath = resolve(process.argv[2] || '');
if (!process.argv[2]) throw new Error('usage: node engine/report/build.mjs <data.json> [outDir]');
const outDir = resolve(process.argv[3] || dirname(dataPath));
const d = JSON.parse(readFileSync(dataPath, 'utf8'));
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const font = (f) => pathToFileURL(join(here, 'assets', f)).href;
const PAGES = 5;

const mast = (n) => `<div class="mast"><span class="t">The Monthly Check-Up</span><span class="r">S. Meredith Plumbing &amp; Heating · <b>No. ${esc(d.issue)}</b></span></div>`;
const foot = (n, src) => `<div class="foot"><span>${esc(src)}</span><span><b>${n}</b> of ${PAGES}</span></div>`;

const css = `
@font-face{font-family:"Fraunces";src:url("${font('fraunces-latin-opsz.woff2')}") format("woff2");font-weight:100 900}
@font-face{font-family:"Figtree";src:url("${font('figtree-latin-wght.woff2')}") format("woff2");font-weight:300 900}
:root{--ink:#0b0b0c;--paper:#f3efe6;--gold:#d4af37;--gold-text:#7a5f1c;--rule:#cfc6b2;--muted:#4a463e;--band:#ebe4d4;
  --display:"Fraunces",Georgia,serif;--text:"Figtree",system-ui,sans-serif}
@page{size:8.5in 11in;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:var(--text);color:var(--ink);-webkit-print-color-adjust:exact;print-color-adjust:exact;background:#777}
.page{width:8.5in;height:11in;position:relative;overflow:hidden;background:var(--paper);break-after:page;padding:40px 56px 0}
@media print{body{background:none}}
.mast{border-top:5px solid var(--ink);border-bottom:1px solid var(--ink);padding:8px 0 6px;display:flex;justify-content:space-between;align-items:baseline;gap:12px}
.mast .t{font-family:var(--display);font-size:26px;font-weight:700;white-space:nowrap}
.mast .r{font-size:15px;letter-spacing:.08em;text-transform:uppercase;font-weight:800;text-align:right}
.mast .r b{color:var(--gold-text)}
.foot{position:absolute;left:56px;right:56px;bottom:24px;border-top:1px solid var(--ink);padding-top:8px;font-size:15px;color:var(--muted);display:flex;justify-content:space-between;gap:20px}
.foot b{color:var(--ink)}
.kick{margin-top:16px;font-size:15px;letter-spacing:.12em;text-transform:uppercase;font-weight:800;color:var(--gold-text);display:flex;justify-content:space-between}
h1{font-family:var(--display);font-weight:800;font-size:50px;line-height:1.02;letter-spacing:-.025em;margin-top:8px}
h2{font-family:var(--display);font-weight:800;font-size:34px;line-height:1.05;letter-spacing:-.02em;margin-top:6px}
.lead{font-family:var(--display);font-style:italic;font-size:20px;line-height:1.3;margin-top:8px;color:#2c2a26}
.fields{margin-top:12px;display:flex;gap:28px;font-size:15px;color:var(--muted);border-bottom:1px solid var(--rule);padding-bottom:8px}
.fields b{color:var(--ink)}
.score{margin-top:14px;border-top:2px solid var(--ink)}
.row{display:grid;grid-template-columns:150px 1fr;gap:18px;border-bottom:1px solid var(--rule);padding:11px 0;align-items:start}
.row .v{font-family:var(--display);font-weight:800;font-size:40px;line-height:1;color:var(--ink)}
.row .v small{display:block;font-family:var(--text);font-size:15px;font-weight:600;color:var(--gold-text);margin-top:6px;letter-spacing:.02em}
.row h3{font-size:19px;font-weight:800}
.row p{font-size:17px;line-height:1.32;color:#3b3832;margin-top:3px}
.row.hot{background:var(--ink);color:var(--paper);margin:0 -14px;padding:12px 14px;border-bottom:0}
.row.hot .v{color:var(--gold)} .row.hot h3{color:var(--paper)} .row.hot p{color:#e8e1d0} .row.hot .v small{color:var(--gold)}
.q{display:grid;grid-template-columns:118px 1fr;gap:16px;border-bottom:1px solid var(--rule);padding:11px 0}
.badge{font-family:var(--display);font-weight:800;font-size:26px;line-height:1.05}
.badge.win{color:var(--gold-text)} .badge.miss{color:#8a2d1d}
.q .ask{font-size:17px;font-weight:700;line-height:1.3}
.q .said{font-size:17px;line-height:1.32;color:#3b3832;margin-top:4px}
.box{margin-top:14px;background:var(--band);border-left:5px solid var(--gold);padding:12px 16px;font-size:18px;line-height:1.36}
.box b{font-family:var(--display);font-size:20px}
.path{margin-top:14px;display:grid;gap:0;border-top:2px solid var(--ink)}
.step{display:grid;grid-template-columns:44px 1fr;gap:14px;padding:10px 0;border-bottom:1px solid var(--rule);align-items:start}
.dot{width:36px;height:36px;border-radius:50%;border:3px solid var(--ink);position:relative;margin-top:2px}
.dot.yes{background:var(--gold);border-color:var(--ink)}
.dot.yes::after{content:"";position:absolute;left:10px;top:4px;width:8px;height:16px;border:solid var(--ink);border-width:0 4px 4px 0;transform:rotate(45deg)}
.dot.no{border-style:dashed;background:transparent}
.step h3{font-size:19px;font-weight:800} .step h3 span{font-weight:500;color:var(--muted)}
.step p{font-size:17px;line-height:1.32;color:#3b3832;margin-top:2px}
.step.no h3{color:#8a2d1d}
.answer{font-family:var(--display);font-size:26px;font-weight:700;margin-top:6px}
table{width:100%;border-collapse:collapse;margin-top:12px;font-size:17px}
th{text-align:left;font-size:15px;letter-spacing:.08em;text-transform:uppercase;border-bottom:2px solid var(--ink);padding:6px 4px}
td{border-bottom:1px solid var(--rule);padding:6px 4px}
td.n,th.n{text-align:right;font-variant-numeric:tabular-nums}
tr.p1 td{background:var(--band);font-weight:700}
.note{font-size:15px;color:var(--muted);margin-top:6px;line-height:1.35}
.ln{display:grid;grid-template-columns:130px 1fr;gap:14px;border-bottom:1px solid var(--rule);padding:8px 0}
.ln h3{font-size:16px;letter-spacing:.1em;text-transform:uppercase;font-weight:800;padding-top:2px}
.ln p{font-size:17px;line-height:1.32;color:#3b3832}
ol.fix{margin-top:8px;padding-left:26px;font-size:17px;line-height:1.34} ol.fix li{margin-top:4px}
.opt{border-bottom:1px solid var(--rule);padding:9px 0}
.opt h3{font-size:19px;font-weight:800;display:flex;justify-content:space-between;gap:12px}
.opt h3 span{font-size:15px;color:var(--gold-text);letter-spacing:.08em;text-transform:uppercase;white-space:nowrap}
.opt p{font-size:17px;line-height:1.32;color:#3b3832;margin-top:3px}
.done{margin-top:14px}
.done h3{font-size:16px;letter-spacing:.1em;text-transform:uppercase;font-weight:800;border-bottom:2px solid var(--ink);padding-bottom:4px}
.done ul{list-style:none;margin-top:4px} .done li{font-size:17px;line-height:1.32;padding:5px 0;border-bottom:1px solid var(--rule)}
.done li::before{content:"";display:inline-block;width:9px;height:9px;background:var(--gold);margin-right:8px;vertical-align:1px}
.asks ol{margin:6px 0 0 24px} .asks li{font-size:17px;line-height:1.32;margin-top:3px}
.p3 .step h3{font-size:21px} .p3 .step p{font-size:18.5px} .p3 .step{padding:14px 0} .p3 .box{font-size:19.5px;margin-top:18px}
`;

const p1 = `<section class="page">${mast(1)}
<div class="kick"><span>${esc(d.month)}</span><span>${esc(d.dateline)}</span></div>
<h1>${esc(d.cover.headline)}</h1>
<p class="lead">${esc(d.cover.lead)}</p>
<div class="fields"><span>For: <b>${esc(d.to)}</b></span><span>From: <b>${esc(d.from)}</b></span></div>
<div class="score">${d.cover.scoreboard.map((r, i) => `<div class="row${i === 1 ? ' hot' : ''}"><div class="v">${esc(r.value)}<small>${esc(r.window)}</small></div><div><h3>${esc(r.label)}</h3><p>${esc(r.note)}</p></div></div>`).join('')}</div>
<div class="box asks"><b>What I need from you</b><ol>${d.asks.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></div>
${foot(1,'Sources: Google Business Profile, Search Console, Google Analytics, ChatGPT')}</section>`;

const p2 = `<section class="page">${mast(2)}
<div class="kick"><span>AI answers</span><span>${esc(d.dateline.replace('Report date: ', 'Tested '))}</span></div>
<h2>${esc(d.ai.headline)}</h2>
<p class="lead">${esc(d.ai.lead)}</p>
<div style="margin-top:12px;border-top:2px solid var(--ink)">${d.ai.tests.map((t) => `<div class="q"><div class="badge ${/not/i.test(t.result) ? 'miss' : 'win'}">${esc(t.result)}</div><div><div class="ask">"${esc(t.q)}"</div><div class="said">${esc(t.said)}</div></div></div>`).join('')}</div>
<div class="box"><b>Why it picks you.</b> ${esc(d.ai.why)}</div>
${foot(2, 'ChatGPT with web search, memory off; one sample per question')}</section>`;

const p3 = `<section class="page p3">${mast(3)}
<div class="kick"><span>Tracking</span><span>Search to phone call</span></div>
<h2>${esc(d.path.headline)}</h2>
<p class="answer">${esc(d.path.answer)}</p>
<div class="path">${d.path.steps.map((s) => `<div class="step ${s.seen}"><div class="dot ${s.seen}"></div><div><h3>${esc(s.name)} <span>· ${esc(s.detail)}</span></h3><p>${esc(s.how)}</p></div></div>`).join('')}</div>
<div class="box"><b>The fix.</b> ${esc(d.path.fix)}</div>
<p class="note" style="font-size:16px;margin-top:10px">${esc(d.path.option)}</p>
${foot(3, 'Google Business Profile, Google Analytics, Search Console')}</section>`;

const p4 = `<section class="page">${mast(4)}
<div class="kick"><span>Boilers</span><span>Search Console</span></div>
<h2>${esc(d.boiler.headline)}</h2>
<p class="lead" style="font-size:18px">${esc(d.boiler.lead)}</p>
<table><thead><tr><th>Google search</th><th class="n">Your position</th><th class="n">Times shown</th></tr></thead>
<tbody>${d.boiler.rows.map((r) => `<tr class="${Number(r.pos) <= 10 ? 'p1' : ''}"><td>${esc(r.search)}</td><td class="n">${esc(r.pos)}</td><td class="n">${esc(r.shown)}</td></tr>`).join('')}</tbody></table>
<p class="note">${esc(d.boiler.note)} Shaded rows are on page 1.</p>
<div style="margin-top:8px">${d.boiler.findings.map((f) => `<div class="ln"><h3>${esc(f.h)}</h3><p>${esc(f.p)}</p></div>`).join('')}</div>
<p style="font-size:17px;font-weight:800;margin-top:10px">What I will do for boilers</p>
<ol class="fix">${d.boiler.fixes.map((f) => `<li>${esc(f)}</li>`).join('')}</ol>
${foot(4, 'Search Console, Oct 5 to Dec 13, 2026')}</section>`;

const p5 = `<section class="page">${mast(5)}
${d.special ? `<div class="kick"><span>Your idea</span></div><h2>${esc(d.special.headline)}</h2>
<p class="lead" style="font-size:18px">${esc(d.special.lead)}</p>
${d.special.options.map((o) => `<div class="opt"><h3>${esc(o.h)}<span>${esc(o.cost)}</span></h3><p>${esc(o.p)}</p></div>`).join('')}
<p class="note" style="font-size:16px;color:var(--ink)">${esc(d.special.keep)}</p>` : ''}
<div class="done"><h3>Done this month</h3><ul>${d.done.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
${foot(5, d.next)}</section>`;

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(d.month)} report, S. Meredith Plumbing &amp; Heating</title><style>${css}</style></head><body>${p1}${p2}${p3}${p4}${p5}</body></html>`;
mkdirSync(outDir, { recursive: true });
const htmlPath = join(outDir, 'report.html');
writeFileSync(htmlPath, html);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 816, height: 1056 } });
await page.goto(pathToFileURL(htmlPath).href, { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
// Checks: type floor, no overflow past the footer, only the two report fonts loaded.
const problems = await page.evaluate(() => {
  const out = [];
  for (const el of document.querySelectorAll('.page *')) {
    if (!el.childNodes.length || ![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
    const px = parseFloat(getComputedStyle(el).fontSize);
    if (px < 14.6) out.push(`type ${px}px < 11pt: "${el.textContent.trim().slice(0, 40)}"`);
  }
  document.querySelectorAll('.page').forEach((pg, i) => {
    const footTop = pg.querySelector('.foot').getBoundingClientRect().top;
    for (const el of pg.children) {
      if (el.classList.contains('foot')) continue;
      const b = el.getBoundingClientRect().bottom;
      if (b > footTop - 4) out.push(`page ${i + 1}: content runs into the footer by ${Math.round(b - footTop + 4)}px (${el.className || el.tagName})`);
    }
  });
  const fams = [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/"/g, ''));
  if (!fams.includes('Fraunces') || !fams.includes('Figtree')) out.push(`fonts not loaded: ${fams.join(',')}`);
  return out;
});
const n = await page.evaluate(() => document.querySelectorAll('.page').length);
for (let i = 0; i < n; i++) {
  await page.locator('.page').nth(i).screenshot({ path: join(outDir, `page-${i + 1}.png`) });
}
const pdfPath = join(outDir, `S-Meredith-Monthly-Check-Up-${d.month.replace(/\s+/g, '-')}.pdf`);
await page.pdf({ path: pdfPath, width: '8.5in', height: '11in', printBackground: true });
await browser.close();
console.log(`pages: ${n}\npdf: ${pdfPath}`);
if (problems.length) { console.log('PROBLEMS:\n' + problems.join('\n')); process.exitCode = 1; } else console.log('checks: type >= 11 pt, nothing under the footer, both fonts loaded');
