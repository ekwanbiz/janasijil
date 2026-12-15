import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('front page shows the BANANA logo and name', () => {
  const html = read('index.html');
  assert.match(html, /<html lang="ms">/);
  assert.match(html, /<title>BANANA<\/title>/);
  assert.match(html, /<h1[^>]*>BANANA<\/h1>/);
  assert.match(html, /class="hero-logo"/);
});

test('front page has a start button to the app', () => {
  assert.match(read('index.html'), /<a [^>]*href="app\.html"[^>]*>[^<]*Mula/);
});

test('front page has no guide section and no Percuma label', () => {
  const html = read('index.html');
  assert.doesNotMatch(html, /Panduan ringkas|guide-step|Percuma/);
});

test('front page has the same CSP and no scripts', () => {
  const html = read('index.html');
  assert.match(html, /<meta http-equiv="Content-Security-Policy" content="default-src 'self';/);
  assert.doesNotMatch(html, /<script/);
});

test('app header links back to the front page', () => {
  assert.match(read('app.html'), /<a class="brand" href="index\.html"/);
});

test('front card has a certificate-style frame with four corner ornaments', () => {
  const html = read('index.html');
  assert.match(html, /<section class="hero cert-frame">/);
  assert.equal((html.match(/class="corner corner-(tl|tr|bl|br)"/g) || []).length, 4);
  assert.match(read('style.css'), /\.cert-frame\s*\{/);
});

test('front page credits the developer at the bottom', () => {
  const html = read('index.html');
  assert.match(html, /<footer class="credit">[\s\S]*Dibangunkan oleh <strong>Khairul Ikhwan bin Idris<\/strong>[\s\S]*SMK Rantau Panjang[\s\S]*<\/footer>/);
  assert.ok(html.indexOf('class="credit"') > html.indexOf('class="hero cert-frame"'));
});

test('old name JANA SIJIL no longer shown on either page', () => {
  for (const p of ['index.html', 'app.html']) assert.doesNotMatch(read(p), /JANA SIJIL/i, p);
});
