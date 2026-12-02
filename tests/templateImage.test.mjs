import { test } from 'node:test';
import assert from 'node:assert/strict';
import { targetSize } from '../js/templateImage.js';

test('large landscape image scaled to 3508 long side', () => {
  assert.deepEqual(targetSize(7016, 4960), { width: 3508, height: 2480 });
});

test('large portrait image scaled to 3508 long side', () => {
  assert.deepEqual(targetSize(4960, 7016), { width: 2480, height: 3508 });
});

test('small image is never upscaled', () => {
  assert.deepEqual(targetSize(1000, 700), { width: 1000, height: 700 });
});

test('result is whole pixels', () => {
  const r = targetSize(4000, 3001);
  assert.ok(Number.isInteger(r.width) && Number.isInteger(r.height));
  assert.equal(r.width, 3508);
});
