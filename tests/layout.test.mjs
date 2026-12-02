import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PAPER, mmToPt, pageSize, boxToPdfRect, fitFontSize } from '../js/layout.js';

test('mmToPt converts an inch exactly', () => {
  assert.equal(mmToPt(25.4), 72);
});

test('PAPER holds portrait sizes in points', () => {
  assert.deepEqual(PAPER.A4, [595.28, 841.89]);
  assert.deepEqual(PAPER.A5, [419.53, 595.28]);
  assert.deepEqual(PAPER.Letter, [612, 792]);
});

test('pageSize swaps for landscape', () => {
  assert.deepEqual(pageSize('A4', 'landscape'), { width: 841.89, height: 595.28 });
  assert.deepEqual(pageSize('A4', 'portrait'), { width: 595.28, height: 841.89 });
});

test('boxToPdfRect flips y to bottom-left origin', () => {
  assert.deepEqual(
    boxToPdfRect({ x: 0, y: 0, w: 1, h: 0.1 }, { width: 100, height: 200 }),
    { x: 0, y: 180, width: 100, height: 20 },
  );
});

test('boxToPdfRect applies offset: +x right, +y down', () => {
  const r = boxToPdfRect({ x: 0, y: 0, w: 1, h: 0.1 }, { width: 100, height: 200 }, { x: 25.4, y: 25.4 });
  assert.equal(r.x, 72);
  assert.equal(r.y, 108);
});

test('fitFontSize shrinks to fit', () => {
  assert.deepEqual(fitFontSize(30, 100, (s) => s * 5), { size: 20, overflow: false });
});

test('fitFontSize stops at 40% and reports overflow', () => {
  assert.deepEqual(fitFontSize(30, 100, (s) => s * 50), { size: 12, overflow: true });
});

test('fitFontSize keeps max size when it fits', () => {
  assert.deepEqual(fitFontSize(30, 1000, (s) => s), { size: 30, overflow: false });
});
