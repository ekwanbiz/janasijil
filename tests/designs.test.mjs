import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { DESIGNS, COMMON_DEFAULTS } from '../js/designs.js';
import { FIELDS, fillSvg } from '../js/designFill.js';
import { FONTS } from '../js/fonts.js';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const ORIENTS = { landscape: '0 0 2970 2100', portrait: '0 0 2100 2970' };

test('there are 10 ready-made designs with unique ids and Malay names', () => {
  assert.equal(DESIGNS.length, 10);
  assert.equal(new Set(DESIGNS.map((d) => d.id)).size, 10);
  for (const d of DESIGNS) {
    assert.match(d.id, /^[a-z-]+$/);
    assert.ok(d.label.length > 3, d.id);
    assert.match(d.defaults.tajuk, /^SIJIL /);
  }
});

test('every design comes in landscape and portrait, each with its own file', () => {
  for (const d of DESIGNS) {
    assert.equal(d.landscape.file, `templates/${d.id}.svg`);
    assert.equal(d.portrait.file, `templates/${d.id}-menegak.svg`);
  }
});

test('each layout places NAMA and NO. IC boxes inside the page with a known font', () => {
  const fontIds = FONTS.map((f) => f.id);
  for (const d of DESIGNS) {
    for (const o of Object.keys(ORIENTS)) {
      for (const key of ['nama', 'ic']) {
        const b = d[o].fields[key];
        assert.ok(fontIds.includes(b.font), `${d.id} ${o} ${key} font`);
        assert.ok(b.x >= 0 && b.y >= 0 && b.x + b.w <= 1 && b.y + b.h <= 1, `${d.id} ${o} ${key} box`);
        assert.match(b.color, /^#[0-9a-f]{6}$/i);
      }
      assert.ok(d[o].fields.ic.y >= d[o].fields.nama.y + d[o].fields.nama.h, `${d.id} ${o}: IC below name`);
    }
  }
});

test('common defaults cover every program field', () => {
  for (const k of FIELDS) assert.ok(k in COMMON_DEFAULTS || DESIGNS.every((d) => k in d.defaults), k);
});

test('each SVG file is self-contained, the right shape, and has every placeholder', () => {
  for (const d of DESIGNS) {
    for (const [o, viewBox] of Object.entries(ORIENTS)) {
      const file = d[o].file;
      assert.ok(existsSync(new URL(`../${file}`, import.meta.url)), file);
      const svg = read(file);
      assert.ok(svg.includes(`viewBox="${viewBox}"`), `${file} viewBox`);
      for (const k of [...FIELDS, 'single_display', 'dual_display']) assert.ok(svg.includes(`{{${k}}}`), `${file}: {{${k}}}`);
      assert.doesNotMatch(svg, /https?:\/\/(?!www\.w3\.org)|<script|<image|<foreignObject/i, file);
      assert.doesNotMatch(fillSvg(svg, {}, { ...COMMON_DEFAULTS, ...d.defaults }), /\{\{/, file);
    }
  }
});
