import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

// Setiap fail CSS/JS sendiri dipanggil dengan ?v=<versi> yang sama, supaya browser
// sentiasa muat versi terbaru selepas app dikemas kini (bukan salinan lama dalam cache).
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const version = read('index.html').match(/js\/app\.js\?v=([\w.-]+)"/)?.[1];

test('index.html loads app.js with a version', () => {
  assert.ok(version, 'js/app.js?v=… missing');
});

test('every own asset reference carries the same version', () => {
  for (const page of ['app.html', 'index.html']) {
    const html = read(page);
    for (const m of html.matchAll(/(?:href|src)="((?:js|vendor)\/[^"]+|style\.css[^"]*)"/g)) {
      assert.match(m[1], new RegExp(`\\?v=${version}$`), `${page}: ${m[1]}`);
    }
  }
  for (const f of readdirSync(new URL('../js/', import.meta.url))) {
    const src = read(`js/${f}`);
    for (const m of src.matchAll(/from '(\.\/[^']+)'/g)) {
      assert.match(m[1], new RegExp(`\\?v=${version}$`), `js/${f}: ${m[1]}`);
    }
  }
});
