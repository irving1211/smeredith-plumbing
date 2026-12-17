import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { citeParts, plainCites, citesIn, registryCites } from '../src/lib/cmr.js';

test('code tags become section links and plain-text parentheses', () => {
  const parts = citeParts('Saddle valves are prohibited [248 CMR 10.14(3)(l)].');
  assert.deepEqual(parts, [
    { text: 'Saddle valves are prohibited ' },
    { cite: '248 CMR 10.14(3)(l)', href: 'https://www.law.cornell.edu/regulations/massachusetts/248-CMR-10-14' },
    { text: '.' },
  ]);
  assert.equal(plainCites('A [248 CMR 10.15, Table 1] b'), 'A (248 CMR 10.15, Table 1) b');
});

test('every code tag in a story is in the checked registry', () => {
  const reg = new Set(registryCites());
  for (const f of readdirSync('src/stories')) {
    const text = readFileSync(`src/stories/${f}`, 'utf8');
    for (const c of citesIn(text)) assert.ok(reg.has(c), `${f}: [${c}] is not in engine/code/248-cmr-10.json`);
  }
});
