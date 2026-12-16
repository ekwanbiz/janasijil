import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = (p) => readFileSync(new URL(p, root), 'utf8');
const appFiles = ['index.html', 'app.html', 'style.css', ...readdirSync(new URL('js/', root)).map((f) => `js/${f}`)];

test('app source never points at an external host', () => {
  for (const f of appFiles) {
    assert.doesNotMatch(read(f), /https?:\/\//, `${f} mentions an external URL`);
  }
});

test('index.html (the app) carries a CSP that blocks other origins', () => {
  const html = read('index.html');
  const m = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/);
  assert.ok(m, 'CSP meta missing');
  const csp = m[1];
  for (const part of [
    "default-src 'self'",
    "img-src 'self' data: blob:",
    "script-src 'self' 'wasm-unsafe-eval'",
    "worker-src 'self' blob:",
    "connect-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self'",
  ]) assert.ok(csp.includes(part), `CSP missing: ${part}`);
});

test('index.html (the app) is in Malay and loads the vendored libraries', () => {
  const html = read('index.html');
  assert.match(html, /<html lang="ms">/);
  assert.match(html, /src="vendor\/pdf-lib\.min\.js\?v=[\w.-]+"/);
  assert.match(html, /src="vendor\/fontkit\.umd\.min\.js\?v=[\w.-]+"/);
  assert.match(html, /<script type="module" src="js\/app\.js\?v=[\w.-]+">/);
  assert.match(html, /Cetak pada saiz sebenar \/ 100%, jangan 'Fit to page'/);
});

test('style.css keeps the hidden attribute effective over display rules', () => {
  assert.match(read('style.css'), /\[hidden\]\s*\{\s*display:\s*none\s*!important;?\s*\}/);
});

test('page has a red IC alert and no yellow "dibaiki" wording', () => {
  const html = read('index.html');
  assert.match(html, /id="icAlert"/);
  assert.match(html, /id="icAlertDownload"/);
  assert.doesNotMatch(html + read('js/app.js'), /dibaiki|Kuning/);
});

test('list label does not mention APDM', () => {
  assert.doesNotMatch(read('index.html'), /APDM/);
  assert.match(read('index.html'), /Tampal senarai murid dari Excel atau Google Sheet \(Nama, No\. IC\)/);
});

test('no import/export template buttons on the page', () => {
  const html = read('index.html');
  assert.doesNotMatch(html, /importBtn|exportBtn|importInput|Import templat|Eksport templat/);
  assert.doesNotMatch(read('js/app.js'), /importBtn|exportBtn|importInput/);
});

test('app is named JANA SIJIL', () => {
  const html = read('index.html');
  assert.match(html, /<title>JANA SIJIL<\/title>/);
  assert.match(html, /<h1>JANA SIJIL<\/h1>/);
  assert.doesNotMatch(html, /Sijil Bulk Print/);
});

test('step 1 has a Buang button to remove the certificate image', () => {
  assert.match(read('index.html'), /<button type="button" class="btn btn-sm btn-danger" id="removeImageBtn" hidden>Buang<\/button>/);
  assert.match(read('js/app.js'), /removeImageBtn/);
});

test('empty preview has no "Belum ada gambar sijil" message', () => {
  assert.doesNotMatch(read('js/editor.js'), /Belum ada gambar sijil/);
  assert.doesNotMatch(read('js/editor.js'), /stage-empty/);
});

test('upload button says it takes pictures or PDF, and Word can be picked', () => {
  const html = read('index.html');
  assert.match(html, /<label class="design-option upload-tile" id="uploadTile" for="fileInput">[\s\S]*Upload sijil sendiri[\s\S]*Gambar atau PDF[\s\S]*<\/label>/);
  assert.match(html, /accept="[^"]*\.docx[^"]*"/);
  assert.match(html, /Fail Word perlu disimpan sebagai PDF dahulu/);
});
