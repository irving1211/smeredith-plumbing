import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fingerprint } from '../scripts/lastmod.mjs';

const page = (main, footer = '<footer><a href="/x/">x</a></footer>', ld = '{"a":1}') =>
  `<html><head><script type="application/ld+json">${ld}</script></head><body><header><a href="/h/">h</a></header><main>${main}</main>${footer}</body></html>`;

test('lastmod fingerprint: header, footer and asset changes do not date a page', () => {
  const a = fingerprint(page('<h1>Boiler</h1><a href="/areas/lynn/">Lynn</a><img src="/_astro/a.123.webp" alt="b">'));
  assert.equal(a, fingerprint(page('<h1>Boiler</h1><a href="/areas/lynn/">Lynn</a><img src="/_astro/a.999.webp" alt="b">', '<footer><a href="/y/">new row</a></footer>')));
});

test('lastmod fingerprint: main text, main links and JSON-LD changes do date a page', () => {
  const a = fingerprint(page('<h1>Boiler</h1><a href="/areas/lynn/">Lynn</a>'));
  assert.notEqual(a, fingerprint(page('<h1>Boiler repair</h1><a href="/areas/lynn/">Lynn</a>')));
  assert.notEqual(a, fingerprint(page('<h1>Boiler</h1><a href="/areas/revere/">Lynn</a>')));
  assert.notEqual(a, fingerprint(page('<h1>Boiler</h1><a href="/areas/lynn/">Lynn</a>', undefined, '{"a":2}')));
});
