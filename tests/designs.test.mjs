import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { DESIGNS, COMMON_DEFAULTS } from '../js/designs.js';
import { FIELDS, fillSvg } from '../js/designFill.js';
import { FONTS } from '../js/fonts.js';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('there are 10 ready-made designs with unique ids and Malay names', () => {
  assert.equal(DESIGNS.length, 10);
  assert.equal(new Set(DESIGNS.map((d) => d.id)).size, 10);
  for (const d of DESIGNS) {
    assert.match(d.id, /^[a-z-]+$/);
    assert.ok(d.label.length > 3, d.id);
    assert.equal(d.file, `templates/${d.id}.svg`);
    assert.match(d.defaults.tajuk, /^SIJIL /);
  }
});

test('each design places NAMA and NO. IC boxes inside the page with a known font', () => {
  const fontIds = FONTS.map((f) => f.id);
  for (const d of DESIGNS) {
    for (const key of ['nama', 'ic']) {
      const b = d.fields[key];
      assert.ok(fontIds.includes(b.font), `${d.id} ${key} font`);
      assert.ok(b.x >= 0 && b.y >= 0 && b.x + b.w <= 1 && b.y + b.h <= 1, `${d.id} ${key} box`);
      assert.match(b.color, /^#[0-9a-f]{6}$/i);
    }
    assert.ok(d.fields.ic.y >= d.fields.nama.y + d.fields.nama.h, `${d.id}: IC below name`);
  }
});

test('common defaults cover every program field', () => {
  for (const k of FIELDS) assert.ok(k in COMMON_DEFAULTS || DESIGNS.every((d) => k in d.defaults), k);
});

test('each SVG file is self-contained and has every placeholder', () => {
  for (const d of DESIGNS) {
    assert.ok(existsSync(new URL(`../${d.file}`, import.meta.url)), d.file);
    const svg = read(d.file);
    assert.match(svg, /viewBox="0 0 2970 2100"/, d.id);
    for (const k of [...FIELDS, 'single_display', 'dual_display']) assert.ok(svg.includes(`{{${k}}}`), `${d.id}: {{${k}}}`);
    assert.doesNotMatch(svg, /https?:\/\/(?!www\.w3\.org)|<script|<image|<foreignObject/i, d.id);
  }
});

test('each SVG fills cleanly with its defaults', () => {
  for (const d of DESIGNS) {
    const out = fillSvg(read(d.file), {}, { ...COMMON_DEFAULTS, ...d.defaults });
    assert.doesNotMatch(out, /\{\{/, d.id);
  }
});
