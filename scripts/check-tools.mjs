import { readFileSync, existsSync } from 'node:fs';
import assert from 'node:assert/strict';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const ids = [...html.matchAll(/\{id:'([a-zA-Z0-9_-]+)'/g)].map(m => m[1]);

assert.ok(ids.length >= 49, 'Expected at least 49 tools; found ' + ids.length);
assert.equal(new Set(ids).size, ids.length, 'Tool IDs must be unique');
for (const file of ['about.html', 'privacy.html', '404.html', 'favicon.svg', 'manifest.webmanifest', 'robots.txt']) {
  assert.ok(existsSync(new URL('../' + file, import.meta.url)), 'Missing required file: ' + file);
}
const scripts = [...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/gi)].filter(m => !/type=[\"']application\/ld\+json[\"']/i.test(m[1])).map(m => m[2]).filter(Boolean);
assert.ok(scripts.length, 'No inline application script found');
for (const [i, source] of scripts.entries()) {
  try { new Function(source); }
  catch (error) { throw new Error('Inline script ' + (i + 1) + ' has a syntax error: ' + error.message); }
}
console.log('PASS: ' + ids.length + ' unique tool IDs; required pages/assets exist; inline JavaScript syntax is valid.');
