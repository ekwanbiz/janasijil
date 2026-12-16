import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('the main link opens the app directly (no front page)', () => {
  const html = read('index.html');
  assert.match(html, /<title>JANA SIJIL<\/title>/);
  assert.match(html, /<h1>JANA SIJIL<\/h1>/);
  assert.match(html, /id="stage"/);
  assert.match(html, /<script type="module" src="js\/app\.js\?v=/);
  assert.doesNotMatch(html, /hero-title|btn-start|Mula Jana Sijil/);
});

test('old app.html links still work by going straight to the app', () => {
  const html = read('app.html');
  assert.match(html, /<meta http-equiv="refresh" content="0; url=\.\/">/);
  assert.match(html, /<a href="\.\/">/);
  assert.doesNotMatch(html, /<script/);
});

test('developer credit kept at the bottom of the app', () => {
  const html = read('index.html');
  assert.match(html, /<footer class="credit">[\s\S]*Dibangunkan oleh <strong>Khairul Ikhwan bin Idris<\/strong>[\s\S]*SMK Rantau Panjang[\s\S]*<\/footer>/);
  assert.ok(html.indexOf('class="credit"') > html.indexOf('id="stage"'), 'credit after the app');
});

test('app header name is not a link back to a front page', () => {
  assert.doesNotMatch(read('index.html'), /<a class="brand"/);
});
