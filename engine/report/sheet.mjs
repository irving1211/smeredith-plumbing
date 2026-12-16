// The 2027 plan sheet for Shane: sheet.json -> 2-page Letter PDF in the monthly report's look (look.mjs).
// usage: node engine/report/sheet.mjs <path/to/sheet.json> [outDir=dirname(sheet.json)]
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { esc, rich, numbered, foot, logo, render } from './look.mjs';

if (!process.argv[2]) throw new Error('usage: node engine/report/sheet.mjs <sheet.json> [outDir]');
const dataPath = resolve(process.argv[2]);
const outDir = resolve(process.argv[3] || dirname(dataPath));
const d = JSON.parse(readFileSync(dataPath, 'utf8'));
const top = (label, sub) => `<div class="top"><img src="${logo}" alt=""><div><b>${esc(label)}</b><span>${esc(sub)}</span></div><div class="r"><b>${esc(d.title)}</b><span>${esc(d.date)}</span></div></div>`;
const extraCss = `
.goals{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:12px}
.rhythm{margin-top:12px;border-top:1px solid #ECE9E2}
.page h2{margin-top:22px}
.rh{display:grid;grid-template-columns:150px 1fr;gap:16px;padding:8px 0;border-bottom:1px solid #ECE9E2;font-size:17px;line-height:1.38}
.rh b{color:#D32B2C;font-weight:800}
.text{margin-top:10px;background:#FAF9F6;border:1px dashed #D8D4CB;border-radius:14px;padding:14px 18px;font-size:17px;line-height:1.45}
`;
const p1 = `<section class="page">${top('S. Meredith Plumbing & Heating', d.sub1)}
<h1>${esc(d.h1)}</h1>
<p class="lede">${rich(d.lede)}</p>
<h2>${esc(d.goalsTitle)}</h2>
<div class="goals">${d.goals.map((g) => `<div class="tile"><div class="v">${esc(g.value)}</div><div class="l">${esc(g.label)}</div><div class="w">${esc(g.now)}</div></div>`).join('')}</div>
<h2>${esc(d.reportTitle)}</h2>
${numbered(d.report.map(rich))}
<h2>${esc(d.rhythmTitle)}</h2>
<div class="rhythm">${d.rhythm.map((r) => `<div class="rh"><b>${esc(r.when)}</b><span>${rich(r.what)}</span></div>`).join('')}</div>
${foot(d.from)}</section>`;
const p2 = `<section class="page">${top('What I need from you', d.sub2)}
<h1>${esc(d.h1b)}</h1>
<p class="lede">${rich(d.ledeb)}</p>
${d.groups.map((g) => `<h2>${esc(g.h)}</h2>${numbered(g.items.map(rich))}`).join('')}
<h2>${esc(d.textTitle)}</h2>
<div class="text">${rich(d.text)}</div>
${foot(d.from)}</section>`;
await render([p1, p2], { outDir, title: `${d.title}, S. Meredith Plumbing & Heating`, pdfName: d.pdf, extraCss });
