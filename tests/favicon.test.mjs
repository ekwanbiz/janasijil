import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('both pages show the JANA SIJIL icon in the browser tab', () => {
  for (const page of ['index.html', 'app.html']) {
    const html = read(page);
    assert.match(html, /<link rel="icon" type="image\/svg\+xml" href="favicon\.svg">/, page);
    assert.match(html, /<link rel="icon" type="image\/png" sizes="32x32" href="favicon-32\.png">/, page);
    assert.match(html, /<link rel="apple-touch-icon" href="apple-touch-icon\.png">/, page);
    assert.doesNotMatch(html, /href="data:,"/, page);
  }
});

test('icon files exist', () => {
  for (const f of ['favicon.svg', 'favicon-32.png', 'apple-touch-icon.png']) {
    assert.ok(existsSync(new URL(`../${f}`, import.meta.url)), f);
  }
  assert.match(read('favicon.svg'), /#0F766E/);
});
