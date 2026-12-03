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

import { fileKind, loadTemplateFile, WORD_MESSAGE } from '../js/templateImage.js';

test('fileKind recognises images, PDF and Word files', () => {
  assert.equal(fileKind('sijil.png', 'image/png'), 'image');
  assert.equal(fileKind('SIJIL.JPG', ''), 'image');
  assert.equal(fileKind('sijil.pdf', 'application/pdf'), 'pdf');
  assert.equal(fileKind('sijil.docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'), 'word');
  assert.equal(fileKind('Sijil Lama.DOC', 'application/msword'), 'word');
  assert.equal(fileKind('nota.txt', 'text/plain'), null);
});

test('a Word file is refused with save-as-PDF instructions', async () => {
  await assert.rejects(loadTemplateFile({ name: 'sijil.docx', type: '' }), { message: WORD_MESSAGE });
  assert.match(WORD_MESSAGE, /^Fail Word perlu disimpan sebagai PDF dahulu\./);
  assert.match(WORD_MESSAGE, /File → Save As/);
});
