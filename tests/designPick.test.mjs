import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pickDesign, clearDesign, designFile } from '../js/designPick.js';
import { DESIGNS } from '../js/designs.js';
import { defaultTemplate } from '../js/template.js';

const klasik = DESIGNS.find((d) => d.id === 'klasik-emas');
const sukan = DESIGNS.find((d) => d.id === 'sukan');

test('picking a design in landscape uses its landscape NAMA/IC boxes', () => {
  const t = defaultTemplate();
  pickDesign(t, klasik);
  assert.equal(t.design.id, 'klasik-emas');
  assert.equal(t.orientation, 'landscape');
  assert.deepEqual(t.fields.nama, klasik.landscape.fields.nama);
  assert.deepEqual(t.fields.ic, klasik.landscape.fields.ic);
  assert.notEqual(t.fields.nama, klasik.landscape.fields.nama, 'copied, not shared');
});

test('picking a design in portrait keeps portrait and uses the portrait boxes', () => {
  const t = defaultTemplate();
  t.orientation = 'portrait';
  pickDesign(t, sukan);
  assert.equal(t.orientation, 'portrait');
  assert.deepEqual(t.fields.nama, sukan.portrait.fields.nama);
  assert.deepEqual(t.fields.ic, sukan.portrait.fields.ic);
});

test('designFile gives the file for the template orientation', () => {
  assert.equal(designFile(sukan, 'portrait'), 'templates/sukan-menegak.svg');
  assert.equal(designFile(sukan, 'landscape'), 'templates/sukan.svg');
});

test('switching design keeps the program details the teacher typed', () => {
  const t = defaultTemplate();
  pickDesign(t, klasik);
  t.design.values = { program: 'Kem Pengakap 2026', sekolah: 'SK Batu 3', tajuk: 'SIJIL PENGHARGAAN' };
  pickDesign(t, sukan);
  assert.equal(t.design.id, 'sukan');
  assert.equal(t.design.values.program, 'Kem Pengakap 2026');
  assert.equal(t.design.values.sekolah, 'SK Batu 3');
  assert.ok(!('tajuk' in t.design.values), 'untouched default title follows the new design');
});

test('a title the teacher wrote themselves is kept when switching', () => {
  const t = defaultTemplate();
  pickDesign(t, klasik);
  t.design.values.tajuk = 'SIJIL JOHAN';
  pickDesign(t, sukan);
  assert.equal(t.design.values.tajuk, 'SIJIL JOHAN');
});

test('the mm print adjustment is kept', () => {
  const t = defaultTemplate();
  t.offsetMm = { x: 2, y: -1 };
  pickDesign(t, sukan);
  assert.deepEqual(t.offsetMm, { x: 2, y: -1 });
});

test('clearDesign removes the design and its picture but keeps the typed details out', () => {
  const t = defaultTemplate();
  pickDesign(t, klasik);
  t.image = 'data:image/jpeg;base64,AAAA';
  clearDesign(t);
  assert.equal(t.design, null);
  assert.equal(t.image, null);
});
