#!/usr/bin/env node
// Wrapper: the picker is shared by every client engine (settings in engine/config.json "cadence").
// usage: node engine/pick.mjs [--json] [--mark-asked] [--n N] [--q N] [--today YYYY-MM-DD]
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import os from 'node:os';
const config = path.join(path.dirname(fileURLToPath(import.meta.url)), 'config.json');
const shared = path.join(os.homedir(), '.agents/skills/local-seo-growth-loop/scripts/pick.mjs');
execFileSync(process.execPath, [shared, config, ...process.argv.slice(2)], { stdio: 'inherit' });
