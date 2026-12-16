// Ship to production, then tell search engines. This is the ONLY production deploy command.
// usage: node engine/ship.mjs [changed paths...]   e.g. node engine/ship.mjs work/ areas/lynn/
// New sitemap URLs (newly live stories) are announced automatically; pass paths of pages that changed.
// Order: tests -> deploy main -> announce (IndexNow + live-sitemap proof). A failed step stops the rest.
import { execSync } from 'node:child_process';

const SKILL = 'C:/Users/Irving/.agents/skills/local-seo-growth-loop/scripts';
const run = (cmd) => { console.log(`\n$ ${cmd}`); execSync(cmd, { stdio: 'inherit' }); };
const changed = process.argv.slice(2).join(' ');

// Date pages whose own content changed (sitemap <lastmod>), then test the build that will ship.
run('npm run build');
run('node scripts/lastmod.mjs');
run('npm run test:all');
run('npx wrangler pages deploy dist --project-name smeredithplumbing --branch main --commit-dirty=true');
// Cloudflare needs a little time to serve a fresh deploy everywhere: announce right away
// saw 404s on new pages (2026-12-09), so retry the announce up to 4 times, 30 s apart.
for (let attempt = 1; ; attempt++) {
  try { run(`node ${SKILL}/announce.mjs engine/config.json ${changed}`); break; }
  catch (e) {
    if (attempt === 4) throw e;
    console.log(`announce attempt ${attempt} failed; waiting 30 s for the deploy to spread`);
    execSync('node -e "setTimeout(()=>{},30000)"');
  }
}
console.log('\nship: deployed and announced. The weekly run checks Google indexing (index-status.mjs).');
