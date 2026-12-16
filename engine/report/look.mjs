// Shared look and print checks for Shane's PDFs (monthly report, 2027 plan sheet).
// Look: Irving's A+B pick, 2026-12-15 (clean, white, Shane's red, Inter only). Checks: 11 pt floor, nothing under the footer, Inter and images loaded.
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, '..', '..');
const file = (p) => pathToFileURL(p).href;
const inter = file(join(repo, 'node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2'));
export const logo = file(join(repo, 'public/images/logo-full.png'));
export const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const rich = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
export const numbered = (items) => `<div class="list">${items.map((t, i) => `<div><i>${i + 1}</i><span>${t}</span></div>`).join('')}</div>`;
export const foot = (src) => `<div class="foot"><span>${esc(src)}</span><span>@N@ of @T@</span></div>`;
export const css = `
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
.chg{font-size:15px;font-weight:700;margin-top:6px}.chg.up{color:#1f7a3a}.chg.down{color:#D32B2C}.chg.same{color:#6b6b6b}
.goals{display:grid;grid-template-columns:1fr 1fr;gap:12px 24px;margin-top:22px}
.goal .gl{display:flex;justify-content:space-between;gap:10px;font-size:16px}.goal .gl span{color:#6b6b6b}
.bar{height:10px;border-radius:6px;background:#F0EEE8;margin-top:6px;overflow:hidden}.bar i{display:block;height:100%;background:#D32B2C;border-radius:6px}
.done div::before{content:"";position:absolute;left:2px;top:14px;width:9px;height:9px;border-radius:50%;background:#D32B2C}
`;

// Numbers the pages, writes report.html, page-N.png and the PDF into outDir, and runs the print checks.
export async function render(pages, { outDir, title, pdfName, extraCss = '' }) {
  let pn = 0;
  const body = pages.map((pg) => { pn += 1; return pg.replace('@N@', String(pn)); }).join('').replaceAll('@T@', String(pages.length));
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(title)}</title><style>${css}${extraCss}</style></head><body>${body}</body></html>`;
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
  const pdfPath = join(outDir, pdfName);
  await page.pdf({ path: pdfPath, width: '8.5in', height: '11in', printBackground: true });
  await browser.close();
  console.log(`pages: ${n}\npdf: ${pdfPath}`);
  if (problems.length) { console.log('PROBLEMS:\n' + problems.join('\n')); process.exitCode = 1; } else console.log('checks: type >= 11 pt, nothing under the footer, Inter and images loaded');
}
