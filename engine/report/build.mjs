// Monthly owner report for Shane: data.json -> Letter PDF + page PNGs.
// usage: node engine/report/build.mjs <path/to/data.json> [outDir=dirname(data.json)]
// Look (Irving's pick 2026-12-15, a mix of directions A "Scoreboard" and B "One big number"): clean, white,
// Shane's brand (red #D32B2C, #313131, Inter from the site), numbers first. Type floor: 11 pt (14.67 px), checked
// after render. Plain text in data.json is escaped; the only markup is **bold**.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { esc, rich, numbered, foot, logo, render } from './look.mjs';
import { sheetPages, sheetCss } from './sheet.mjs';

const file = (p) => pathToFileURL(p).href;

if (!process.argv[2]) throw new Error('usage: node engine/report/build.mjs <data.json> [outDir]');
const dataPath = resolve(process.argv[2]);
const outDir = resolve(process.argv[3] || dirname(dataPath));
const d = JSON.parse(readFileSync(dataPath, 'utf8'));

// Every page: logo, a short label on the left, the month on the right; footer with source and page number.
const top = (label, sub) => `<div class="top"><img src="${logo}" alt=""><div><b>${esc(label)}</b><span>${esc(sub)}</span></div><div class="r"><b>${esc(d.month)}</b><span>Report ${esc(d.issue)}</span></div></div>`;

// Change from last month (2027 reports): pass `prev` next to a value; `d.prevLabel` names last month ("Dec").
const num = (v) => Number(String(v).replace(/[^0-9.-]/g, ''));
const delta = (v, prev) => {
  if (prev === undefined || prev === null || Number.isNaN(num(v)) || Number.isNaN(num(prev))) return '';
  const k = num(v) - num(prev);
  const cls = k > 0 ? 'up' : k < 0 ? 'down' : 'same';
  const sign = k > 0 ? '▲ ' : k < 0 ? '▼ ' : '';
  return `<div class="chg ${cls}">${sign}${k === 0 ? 'Same as' : Math.abs(Math.round(k * 10) / 10) + ' from'} ${esc(d.prevLabel || 'last month')}</div>`;
};
// Goals (2027): [{label, now, goal}] as a bar each, under the big number.
const goals = (gs) => gs ? `<div class="goals">${gs.map((g) => { const pct = Math.max(4, Math.min(100, Math.round((num(g.now) / num(g.goal)) * 100))); return `<div class="goal"><div class="gl"><b>${esc(g.label)}</b><span>${esc(g.now)} of ${esc(g.goal)}</span></div><div class="bar"><i style="width:${pct}%"></i></div></div>`; }).join('')}</div>` : '';

// ---- page 1: one big number, then the rest at a glance, then the to-dos
const c = d.cover;
const p1 = `<section class="page">${top('S. Meredith Plumbing & Heating', `Monthly results for ${d.to.split(' ')[0]}`)}
<div class="big">${esc(c.hero.value)}</div>
<div class="bigl">${esc(c.hero.label)}</div>
<div class="w">${esc(c.hero.window)}</div>${delta(c.hero.value, c.hero.prev)}
${goals(c.goals)}${c.line ? `<p class="line">${rich(c.line)}</p>\n<div class="w">${esc(c.lineWindow)}</div>` : ''}
<div class="tiles">${c.tiles.map((t) => `<div class="tile"><div class="v">${esc(t.value)}</div><div class="l">${esc(t.label)}</div><div class="w">${esc(t.window)}</div>${delta(t.value, t.prev)}</div>`).join('')}</div>
<h2>What I need from you</h2>
${numbered(d.asks.map(esc))}
${foot(`From ${d.from}`)}</section>`;

// ---- page 2: what ChatGPT says
const p2 = `<section class="page">${top('ChatGPT', d.dateline.replace('Report date: ', 'Tested '))}
<h1>${esc(d.cover.headline)}</h1>
<p class="lede">${esc(d.ai.lead)}</p>
<div class="rows">${d.ai.tests.map((t) => `<div class="rw"><div class="v${/not/i.test(t.result) ? ' miss' : ''}">${esc(t.result)}</div><div><div class="q">"${esc(t.q)}"</div><div class="a">${esc(t.said)}</div></div></div>`).join('')}</div>
${d.ai.why ? `<div class="note"><b>Why it picks you.</b> ${esc(d.ai.why)}</div>` : ''}
${d.reviews ? `<h2>${esc(d.reviews.title || 'Google reviews next to the others')}</h2><table><thead><tr><th>Plumber</th><th class="n">Reviews</th><th class="n">Rating</th></tr></thead><tbody>${d.reviews.rows.map((r) => `<tr class="${r.you ? 'p1' : ''}"><td>${esc(r.name)}</td><td class="n">${esc(r.count)}</td><td class="n">${esc(r.rating)}</td></tr>`).join('')}</tbody></table><p class="w">${esc(d.reviews.source)}</p>` : ''}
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
const p3 = P && `<section class="page">${top('Tracking', 'Search to phone call')}
<h1>${esc(P.headline)}</h1>
<p class="lede" style="font-weight:700;color:#313131">${esc(P.answer)}</p>
<div class="path">${P.steps.map((s) => `<div class="step ${s.seen}"><div class="dot ${s.seen}"></div><div><h3>${esc(s.name)} <span>· ${esc(s.detail)}</span></h3><p>${esc(s.how)}</p></div></div>`).join('')}</div>
<div class="note"><b>The fix.</b> ${esc(P.fix)}</div>
<p class="w" style="font-size:15.5px;margin-top:12px;line-height:1.4">${esc(P.option)}</p>
${foot('Google Business Profile, Google Analytics, Search Console')}</section>`;

// ---- boilers on Google
const B = d.boiler;
const p4 = B && `<section class="page">${top('Boilers', 'Google Search')}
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
const p5 = S && `<section class="page">${top('Bigger jobs', 'Your idea')}
<h1 style="margin-top:32px">${esc(S.headline)}</h1>
<p class="lede" style="font-size:17.5px">${esc(S.lead)}</p>
<div style="margin-top:8px">${S.options.map((o) => `<div class="opt"><h3>${esc(o.h)}<span>${esc(o.cost)}</span></h3><p>${esc(o.p)}</p></div>`).join('')}</div>
<p class="w" style="font-size:15.5px;color:#313131;margin-top:10px;line-height:1.4">${esc(S.keep)}</p>
<h2>Done this month</h2>
<div class="done">${d.done.map((x) => `<div>${esc(x)}</div>`).join('')}</div>
${foot(d.next)}</section>`;

// ---- who called (2027): read from the lead log, this month only
let whoPage = null;
if (d.leads) {
  const rows = readFileSync(resolve(dirname(dataPath), d.leads.file), 'utf8').split(/\r?\n/)
    .filter((l) => /^\|\s*\d{4}-\d{2}-\d{2}/.test(l))
    .map((l) => l.split('|').slice(1, -1).map((x) => x.trim()))
    .map(([date, source, type, town, job, size, booked]) => ({ date, source, type, town, job, size: (size || '').toLowerCase(), booked: /^y/i.test(booked || '') }))
    .filter((r) => r.date.startsWith(d.leads.month));
  const count = (key) => Object.entries(rows.reduce((m, r) => { const k = r[key] || 'unknown'; (m[k] ||= { n: 0, big: 0, booked: 0 }); m[k].n += 1; if (r.size === 'big') m[k].big += 1; if (r.booked) m[k].booked += 1; return m; }, {})).sort((a, b) => b[1].n - a[1].n);
  const table = (head, list) => `<table><thead><tr><th>${head}</th><th class="n">Customers</th><th class="n">Booked</th><th class="n">Big jobs</th></tr></thead><tbody>${list.map(([k, v]) => `<tr><td>${esc(k)}</td><td class="n">${v.n}</td><td class="n">${v.booked}</td><td class="n">${v.big}</td></tr>`).join('')}</tbody></table>`;
  const big = rows.filter((r) => r.size === 'big').length;
  whoPage = `<section class="page">${top('Who called', 'From your weekly texts')}
<div class="big" style="font-size:120px">${rows.length}</div>
<div class="bigl">new customers this month. ${big} were big jobs.</div>${delta(rows.length, d.leads.prev)}
<h2>By customer type</h2>${table('Customer', count('type'))}
<h2>By where they found you</h2>${table('Found you on', count('source'))}
${d.leads.note ? `<div class="note">${rich(d.leads.note)}</div>` : ''}
${foot('Your weekly texts, logged by Irving')}</section>`;
}

// Optional: append another document's pages (the 2027 plan sheet) so Shane gets one PDF.
const plan = d.plan ? sheetPages(JSON.parse(readFileSync(resolve(dirname(dataPath), d.plan), 'utf8'))) : [];
const pages = [p1, p2, whoPage, reachPage, p3, p4, p5, ...plan].filter(Boolean);
await render(pages, { outDir, title: `${d.month} report, S. Meredith Plumbing & Heating`, pdfName: d.pdfName || `S-Meredith-Monthly-Check-Up-${d.month.replace(/\s+/g, '-')}.pdf`, extraCss: plan.length ? sheetCss : '' });
