import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  defaultTemplate, STORAGE_KEY, saveTemplate, loadTemplate, exportTemplate, importTemplate,
} from '../js/template.js';

function memoryStorage() {
  const m = new Map();
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: (k) => m.delete(k),
  };
}

test('defaultTemplate has the agreed defaults', () => {
  const t = defaultTemplate();
  assert.equal(t.version, 1);
  assert.equal(t.paper, 'A4');
  assert.equal(t.orientation, 'landscape');
  assert.equal(t.image, null);
  assert.deepEqual(t.offsetMm, { x: 0, y: 0 });
  assert.deepEqual(t.fields.nama, { x: 0.15, y: 0.45, w: 0.7, h: 0.08, font: 'montserrat', size: 28, color: '#000000', bold: true, upper: true });
  assert.deepEqual(t.fields.ic, { x: 0.3, y: 0.55, w: 0.4, h: 0.05, font: 'montserrat', size: 16, color: '#000000', bold: false, upper: false });
});

test('defaultTemplate returns a fresh object each time', () => {
  const a = defaultTemplate();
  a.fields.nama.size = 99;
  assert.equal(defaultTemplate().fields.nama.size, 28);
});

test('save then load round-trips', () => {
  const s = memoryStorage();
  const t = defaultTemplate();
  t.offsetMm = { x: 2, y: -1 };
  t.image = 'data:image/jpeg;base64,AAAA';
  assert.equal(saveTemplate(s, t), true);
  assert.ok(s.getItem(STORAGE_KEY));
  assert.deepEqual(loadTemplate(s), t);
});

test('loadTemplate falls back to default on empty or garbage', () => {
  const s = memoryStorage();
  assert.deepEqual(loadTemplate(s), defaultTemplate());
  s.setItem(STORAGE_KEY, '{garbage');
  assert.deepEqual(loadTemplate(s), defaultTemplate());
});

test('saveTemplate returns false when storage is full', () => {
  const full = {
    getItem: () => null,
    setItem: () => { const e = new Error('full'); e.name = 'QuotaExceededError'; throw e; },
  };
  assert.equal(saveTemplate(full, defaultTemplate()), false);
});

test('export then import round-trips', () => {
  const t = defaultTemplate();
  t.paper = 'A5';
  t.fields.ic.color = '#123456';
  assert.deepEqual(importTemplate(exportTemplate(t)), t);
});

test('import fills missing fields from defaults', () => {
  assert.deepEqual(importTemplate('{"version":1}'), defaultTemplate());
});

test('import of non-JSON throws a Malay message', () => {
  assert.throws(() => importTemplate('hello'), { message: 'Fail templat tidak sah' });
});

test('import of JSON that is not a template throws', () => {
  assert.throws(() => importTemplate('[1,2]'), { message: 'Fail templat tidak sah' });
  assert.throws(() => importTemplate('{"version":2}'), { message: 'Fail templat tidak sah' });
});

test('default template has no ready-made design chosen', () => {
  assert.equal(defaultTemplate().design, null);
});

test('chosen design and its program details survive save/load and import', () => {
  const s = memoryStorage();
  const t = defaultTemplate();
  t.design = { id: 'klasik-emas', values: { tajuk: 'SIJIL PENGHARGAAN', program: 'Hari Sukan 2026', ttd2_nama: '' } };
  saveTemplate(s, t);
  assert.deepEqual(loadTemplate(s).design, t.design);
  assert.deepEqual(importTemplate(exportTemplate(t)).design, t.design);
});

test('bad design data is dropped, non-text values ignored', () => {
  assert.equal(importTemplate('{"version":1,"design":"x"}').design, null);
  assert.equal(importTemplate('{"version":1,"design":{"values":{}}}').design, null);
  assert.deepEqual(
    importTemplate('{"version":1,"design":{"id":"moden","values":{"program":"Kem","tarikh":5,"x":{"y":1}}}}').design,
    { id: 'moden', values: { program: 'Kem' } },
  );
});
