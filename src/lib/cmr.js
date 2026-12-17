// Massachusetts plumbing code citations in job stories.
// A story cites a code fact with a tag such as "[248 CMR 10.14(3)(l)]". The page shows it as a link to that section's
// text; plain-text places (meta, JSON-LD) show it in parentheses. The registry of checked quotes is
// engine/code/248-cmr-10.json (node engine/code-check.mjs).
import reg from '../../engine/code/248-cmr-10.json' with { type: 'json' };

export const CMR = { effective: reg.effective, official: reg.official, name: reg.code };
const TAG = /\[(248 CMR 10\.(\d\d)[^\]]*)\]/g;

export const cmrHref = (nn) => reg.sectionText.replace('{nn}', nn);

// Split text into plain parts and cite parts: [{ text }, { cite, href }]
export function citeParts(text) {
  const out = [];
  let last = 0;
  for (const m of String(text).matchAll(TAG)) {
    if (m.index > last) out.push({ text: text.slice(last, m.index) });
    out.push({ cite: m[1], href: cmrHref(m[2]) });
    last = m.index + m[0].length;
  }
  if (last < String(text).length) out.push({ text: String(text).slice(last) });
  return out;
}

export const plainCites = (text) => String(text).replace(TAG, '($1)');
export const hasCites = (text) => new RegExp(TAG.source).test(String(text));
export const citesIn = (text) => [...String(text).matchAll(TAG)].map((m) => m[1]);
export const registryCites = () => reg.cites.map((c) => c.cite);
