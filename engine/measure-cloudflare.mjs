// Real-browser traffic for smeredithplumbing.com from Cloudflare Web Analytics (RUM, bots excluded), two periods side by side.
// usage: node engine/measure-cloudflare.mjs [days=7]
// Auth: the default wrangler OAuth login on this PC (Shane's Cloudflare account), read from the profile file and never printed.
// If the token has expired, run `npx wrangler whoami` once to refresh it. Ported from the local-seo-growth-loop skill template.
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const HOST = 'smeredithplumbing.com';
const ACCOUNT = '99a17587155637505150874f8668d6d9';
const days = Number(process.argv[2] || 7);
const profile = join(process.env.APPDATA || '', 'xdg.config/.wrangler/config/default.toml');
if (!existsSync(profile)) throw new Error(`no wrangler profile at ${profile}`);
const token = (readFileSync(profile, 'utf8').match(/oauth_token = "([^"]+)"/) || [])[1];
if (!token) throw new Error('no oauth_token in the wrangler profile');

const q = `query($a:String!,$s:Time!,$e:Time!){viewer{accounts(filter:{accountTag:$a}){
 total: rumPageloadEventsAdaptiveGroups(limit:1,filter:{datetime_geq:$s,datetime_leq:$e,requestHost:"${HOST}",bot:0}){count sum{visits}}
 refs: rumPageloadEventsAdaptiveGroups(limit:10,filter:{datetime_geq:$s,datetime_leq:$e,requestHost:"${HOST}",bot:0},orderBy:[count_DESC]){count dimensions{refererHost}}
 pages: rumPageloadEventsAdaptiveGroups(limit:20,filter:{datetime_geq:$s,datetime_leq:$e,requestHost:"${HOST}",bot:0},orderBy:[count_DESC]){count dimensions{requestPath}}
 dev: rumPageloadEventsAdaptiveGroups(limit:4,filter:{datetime_geq:$s,datetime_leq:$e,requestHost:"${HOST}",bot:0},orderBy:[count_DESC]){count dimensions{deviceType}}
}}}`;
const run = async (s, e) => {
  const r = await (await fetch('https://api.cloudflare.com/client/v4/graphql', {
    method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: q, variables: { a: ACCOUNT, s, e } }),
  })).json();
  if (r.errors) throw new Error(JSON.stringify(r.errors).slice(0, 300));
  return r.data.viewer.accounts[0];
};
const day = 86400000, now = Date.now();
const iso = (t) => new Date(t).toISOString().slice(0, 19) + 'Z';
const [cur, prev] = await Promise.all([run(iso(now - days * day), iso(now)), run(iso(now - 2 * days * day), iso(now - days * day))]);
const list = (arr, k) => arr.map((x) => `${x.dimensions[k] || '(direct)'} ${x.count}`).join(' · ');
console.log(`Cloudflare Web Analytics, ${HOST}, last ${days} days vs the ${days} before (sampled, real browsers only)`);
console.log(`page loads: ${cur.total[0]?.count ?? 0} (before ${prev.total[0]?.count ?? 0}); visits: ${cur.total[0]?.sum.visits ?? 0} (before ${prev.total[0]?.sum.visits ?? 0})`);
console.log(`referrers: ${list(cur.refs, 'refererHost')}`);
console.log(`devices: ${list(cur.dev, 'deviceType')}`);
console.log(`pages: ${list(cur.pages, 'requestPath')}`);
const stories = cur.pages.filter((x) => /^\/work\/[a-z0-9-]+\/$/.test(x.dimensions.requestPath));
console.log(`job story pages in the top 20: ${stories.length ? list(stories, 'requestPath') : 'none yet'}`);
