import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatIC } from '../js/ic.js';

const OK = { ic: '050312-10-1234', status: 'ok' };

test('12 digits are formatted with dashes', () => {
  assert.deepEqual(formatIC('050312101234'), OK);
});

test('already-dashed and spaced ICs normalise to the same value', () => {
  assert.deepEqual(formatIC('050312-10-1234'), OK);
  assert.deepEqual(formatIC(' 050312 10 1234 '), OK);
});

test('11 digits (Excel dropped the leading zero) are padded and flagged dibaiki', () => {
  assert.deepEqual(formatIC('50312101234'), { ic: '050312-10-1234', status: 'dibaiki' });
});

test('scientific notation from Excel is salah and kept as typed', () => {
  assert.deepEqual(formatIC('5.03121E+11'), { ic: '5.03121E+11', status: 'salah' });
});

test('too few digits is salah', () => {
  assert.deepEqual(formatIC('12345'), { ic: '12345', status: 'salah' });
});

test('empty or missing IC is tiada', () => {
  assert.deepEqual(formatIC(''), { ic: '', status: 'tiada' });
  assert.deepEqual(formatIC(undefined), { ic: '', status: 'tiada' });
});
