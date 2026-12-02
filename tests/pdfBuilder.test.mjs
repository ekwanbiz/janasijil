import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as PDFLib from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import { buildPdf } from '../js/pdfBuilder.js';
import { FONTS, loadFontBytes } from '../js/fonts.js';
import { defaultTemplate } from '../js/template.js';

const root = new URL('../', import.meta.url);
const fsFetch = async (path) => {
  const buf = readFileSync(new URL(path, root));
  return { ok: true, arrayBuffer: async () => buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) };
};
const fonts = await loadFontBytes(fsFetch);
const libs = { PDFLib, fontkit };

const jpg = readFileSync(new URL('tests/fixtures/sijil.jpg', root));
const png = readFileSync(new URL('tests/fixtures/sijil.png', root));
const jpgUrl = 'data:image/jpeg;base64,' + jpg.toString('base64');
const pngUrl = 'data:image/png;base64,' + png.toString('base64');

const row = (bil, nama, ic = '050312-10-1234', status = 'ok') => ({ bil, nama, ic, status });
const tpl = (image = jpgUrl) => ({ ...defaultTemplate(), image });

test('FONTS lists the three families with their files', () => {
  assert.deepEqual(FONTS.map((f) => f.id), ['montserrat', 'lora', 'greatvibes']);
  assert.equal(FONTS[2].bold, null);
  assert.ok(fonts.montserrat.regular instanceof Uint8Array && fonts.montserrat.bold instanceof Uint8Array);
  assert.equal(fonts.greatvibes.bold, null);
});

test('penuh: one A4 landscape page per row', async () => {
  const rows = [row(1, 'Ali bin Abu'), row(2, 'Siti Aminah'), row(3, 'Tan Wei Ling')];
  const { bytes, warnings } = await buildPdf(libs, { template: tpl(), rows, mode: 'penuh', fonts });
  const doc = await PDFLib.PDFDocument.load(bytes);
  assert.equal(doc.getPageCount(), 3);
  for (const p of doc.getPages()) {
    assert.ok(Math.abs(p.getWidth() - 841.89) < 0.01);
    assert.ok(Math.abs(p.getHeight() - 595.28) < 0.01);
  }
  assert.deepEqual(warnings, []);
});

test('penuh accepts a PNG template too', async () => {
  const { bytes } = await buildPdf(libs, { template: tpl(pngUrl), rows: [row(1, 'Ali')], mode: 'penuh', fonts });
  assert.equal((await PDFLib.PDFDocument.load(bytes)).getPageCount(), 1);
});

test('teks: the guide image is not embedded', async () => {
  const { bytes } = await buildPdf(libs, { template: tpl(), rows: [row(1, 'Ali bin Abu')], mode: 'teks', fonts });
  assert.ok(bytes.length < jpg.length, `teks PDF ${bytes.length} should be smaller than image ${jpg.length}`);
});

test('300 rows: image embedded once, finishes quickly', async () => {
  const rows = Array.from({ length: 300 }, (_, i) => row(i + 1, `Murid Nombor ${i + 1} bin Abdullah`));
  const t0 = Date.now();
  const { bytes } = await buildPdf(libs, { template: tpl(), rows, mode: 'penuh', fonts });
  assert.ok(Date.now() - t0 < 10000);
  assert.equal((await PDFLib.PDFDocument.load(bytes)).getPageCount(), 300);
  assert.ok(bytes.length < jpg.length * 2 + 300 * 5000, `size ${bytes.length}`);
});

test('common name symbols give no warnings', async () => {
  const rows = [row(1, 'Siti Nur Aisyah @ Ain'), row(2, 'Kavitha A/P Raju'), row(3, "Nur 'Izzah")];
  const { warnings } = await buildPdf(libs, { template: tpl(), rows, mode: 'penuh', fonts });
  assert.deepEqual(warnings, []);
});

test('characters missing from the font: PDF still builds, row warned', async () => {
  const rows = [row(1, 'Ali'), row(2, '陈伟 Tan Wei')];
  const { bytes, warnings } = await buildPdf(libs, { template: tpl(), rows, mode: 'penuh', fonts });
  assert.equal((await PDFLib.PDFDocument.load(bytes)).getPageCount(), 2);
  assert.equal(warnings.length, 1);
  assert.equal(warnings[0].bil, 2);
  assert.equal(typeof warnings[0].message, 'string');
});

test('row without IC builds', async () => {
  const { bytes } = await buildPdf(libs, { template: tpl(), rows: [row(1, 'Ali', '', 'tiada')], mode: 'penuh', fonts });
  assert.equal((await PDFLib.PDFDocument.load(bytes)).getPageCount(), 1);
});

test('no image in penuh builds blank pages with text', async () => {
  const { bytes } = await buildPdf(libs, { template: tpl(null), rows: [row(1, 'Ali')], mode: 'penuh', fonts });
  assert.equal((await PDFLib.PDFDocument.load(bytes)).getPageCount(), 1);
});

test('great vibes with bold requested falls back to regular without error', async () => {
  const t = tpl();
  t.fields.nama.font = 'greatvibes';
  t.fields.nama.bold = true;
  const { bytes } = await buildPdf(libs, { template: t, rows: [row(1, 'Ali')], mode: 'penuh', fonts });
  assert.equal((await PDFLib.PDFDocument.load(bytes)).getPageCount(), 1);
});

test('very long name is shrunk and warned when it still overflows', async () => {
  const t = tpl();
  t.fields.nama.w = 0.1;
  const long = 'Muhammad Aiman Hakimi Firdaus bin Abdul Rahman Syukri';
  const { warnings } = await buildPdf(libs, { template: t, rows: [row(1, long)], mode: 'penuh', fonts });
  assert.equal(warnings.length, 1);
  assert.equal(warnings[0].bil, 1);
});
