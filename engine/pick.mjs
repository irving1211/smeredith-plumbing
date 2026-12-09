#!/usr/bin/env node
// Picks this run's work from engine/topics.json and drafts the questions for Shane.
//
//   node engine/pick.mjs                 human summary
//   node engine/pick.mjs --json          machine-readable
//   node engine/pick.mjs --mark-asked    also stamps askedAt=today on the chosen questions
//   options: --n <stories> --q <questions> --today YYYY-MM-DD
//
// Story slots, in order: answered (rewrite with Shane's answer) > draft (re-score) > ready.
// "passed" items are done and wait for Irving's ship. Questions: waiting-on-shane items in
// queue order, skipping any asked in the last `reaskDays` days.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const topicsPath = path.join(here, 'topics.json');
const config = JSON.parse(fs.readFileSync(path.join(here, 'config.json'), 'utf8'));
const cadence = config.cadence || {};

const args = process.argv.slice(2);
const opt = (name, def) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : def;
};
const n = Number(opt('--n', cadence.storiesPerRun ?? 3));
const q = Number(opt('--q', cadence.questionsPerRun ?? 6));
const reaskDays = Number(cadence.reaskDays ?? 14);
const today = opt('--today', new Date().toISOString().slice(0, 10));
const json = args.includes('--json');
const markAsked = args.includes('--mark-asked');

const topics = JSON.parse(fs.readFileSync(topicsPath, 'utf8'));
const items = topics.items;
const id = (x) => x.slug || x.job || x.target || x.kind;
const daysSince = (d) => (Date.parse(today) - Date.parse(d)) / 86400000;

const stories = items.filter((x) => x.kind === 'story');
const rank = { answered: 0, draft: 1, ready: 2 };
const slots = stories
  .filter((x) => x.status in rank)
  .map((x, i) => ({ x, i }))
  .sort((a, b) => rank[a.x.status] - rank[b.x.status] || a.i - b.i)
  .slice(0, n)
  .map(({ x }) => ({ id: id(x), job: x.job, status: x.status, action: x.status === 'answered' ? 'rewrite with answer' : x.status === 'draft' ? 're-score' : 'write' }));

const refreshes = items.filter((x) => x.kind === 'refresh' && x.status === 'ready').map((x) => ({ id: id(x), why: x.why }));
const passed = stories.filter((x) => x.status === 'passed').map(id);

const jobsRaw = JSON.parse(fs.readFileSync(path.join(here, '..', 'src', 'jobs.json'), 'utf8'));
const jobTitle = new Map((Array.isArray(jobsRaw) ? jobsRaw : jobsRaw.jobs || Object.values(jobsRaw)).map((j) => [j.slug, j.title]));
// Asks hold internal notes ("Thin: ... Ask Shane: ... Otherwise park."); Shane sees only the question.
const cleanAsk = (s) => s.replace(/^.*?\b(Ask )?Shane:\s*/i, '').replace(/\s*Otherwise park\.?\s*$/i, '').trim();

const askable = stories.filter((x) => x.status === 'waiting-on-shane' && x.ask && !(x.askedAt && daysSince(x.askedAt) < reaskDays));
const questions = askable.slice(0, q).map((x) => ({ id: id(x), job: x.job, label: jobTitle.get(x.job) || x.job, ask: cleanAsk(x.ask) }));

const workable = stories.filter((x) => x.status in rank).length;
const runwayWeeks = n ? Math.floor(workable / n) : 0;
const waiting = stories.filter((x) => x.status === 'waiting-on-shane').length;

const message = questions.length
  ? [
      'Hey Shane, a few quick questions so I can put more of your jobs on the site. One line each is plenty, or send a voice note:',
      ...questions.map((x, i) => `${i + 1}. ${x.label}: ${x.ask}`),
      'And for any job this week: 2 or 3 photos plus the town, what was wrong and what you did.',
    ].join('\n')
  : '';

if (markAsked) {
  const ids = new Set(questions.map((x) => x.id));
  for (const x of items) if (x.kind === 'story' && ids.has(id(x))) x.askedAt = today;
  fs.writeFileSync(topicsPath, JSON.stringify(topics, null, 2) + '\n');
}

const out = { today, storiesPerRun: n, slots, refreshes, passed, questions, message, runwayWeeks, waiting, marked: markAsked };
if (json) {
  console.log(JSON.stringify(out, null, 2));
} else {
  console.log(`Run ${today}: ${slots.length} of ${n} story slots filled.`);
  for (const s of slots) console.log(`  - ${s.action}: ${s.id}`);
  if (slots.length < n) console.log(`  Short by ${n - slots.length}: use a ready refresh if any (${refreshes.length}), else ask Shane.`);
  console.log(`Passed, waiting for Irving to ship: ${passed.length}${passed.length ? ' (' + passed.join(', ') + ')' : ''}`);
  console.log(`Runway: ${runwayWeeks} week(s) of workable stories; ${waiting} waiting on Shane.`);
  if (runwayWeeks < 2) console.log('WARNING: under 2 weeks of runway. Shane\'s answers are the limit; send the questions below.');
  if (message) console.log('\nText for Shane (Irving sends it):\n' + message);
  if (markAsked) console.log(`\nStamped askedAt=${today} on ${questions.length} item(s).`);
}
