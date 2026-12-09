// Ship to production, then tell search engines. This is the ONLY production deploy command.
// usage: node engine/ship.mjs [changed paths...]   e.g. node engine/ship.mjs work/ areas/lynn/
// New sitemap URLs (newly live stories) are announced automatically; pass paths of pages that changed.
// Order: tests -> deploy main -> announce (IndexNow + live-sitemap proof). A failed step stops the rest.
import { execSync } from 'node:child_process';

const SKILL = 'C:/Users/Irving/.agents/skills/local-seo-growth-loop/scripts';
const run = (cmd) => { console.log(`\n$ ${cmd}`); execSync(cmd, { stdio: 'inherit' }); };
const changed = process.argv.slice(2).join(' ');

run('npm run test:all');
run('npx wrangler pages deploy dist --project-name smeredithplumbing --branch main --commit-dirty=true');
run(`node ${SKILL}/announce.mjs engine/config.json ${changed}`);
console.log('\nship: deployed and announced. The weekly run checks Google indexing (index-status.mjs).');
