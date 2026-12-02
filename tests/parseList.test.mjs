import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseList } from '../js/parseList.js';

test('tab-separated rows with CRLF', () => {
  const rows = parseList('Ali bin Abu\t050312101234\r\nSiti Aminah\t060101-14-5678');
  assert.equal(rows.length, 2);
  assert.deepEqual(rows[0], { bil: 1, nama: 'Ali bin Abu', ic: '050312-10-1234', status: 'ok' });
  assert.deepEqual(rows[1], { bil: 2, nama: 'Siti Aminah', ic: '060101-14-5678', status: 'ok' });
});

test('header row skipped; Bil and Kelas columns ignored', () => {
  const rows = parseList('Bil\tNama\tNo IC\tKelas\n1\tAli bin Abu\t050312101234\t1 Bestari');
  assert.deepEqual(rows, [{ bil: 1, nama: 'Ali bin Abu', ic: '050312-10-1234', status: 'ok' }]);
});

test('comma-separated row', () => {
  assert.deepEqual(parseList('Ali bin Abu, 050312101234'),
    [{ bil: 1, nama: 'Ali bin Abu', ic: '050312-10-1234', status: 'ok' }]);
});

test('IC after spaces without separator', () => {
  assert.deepEqual(parseList('Ali bin Abu 050312-10-1234'),
    [{ bil: 1, nama: 'Ali bin Abu', ic: '050312-10-1234', status: 'ok' }]);
});

test('name only gives status tiada', () => {
  assert.deepEqual(parseList('Ali bin Abu'), [{ bil: 1, nama: 'Ali bin Abu', ic: '', status: 'tiada' }]);
});

test('blank lines ignored and spaces collapsed', () => {
  const rows = parseList('\n\n  Ali   bin Abu  \t 050312101234 \n\n');
  assert.deepEqual(rows, [{ bil: 1, nama: 'Ali bin Abu', ic: '050312-10-1234', status: 'ok' }]);
});

test('names with @, A/P and apostrophe kept as written', () => {
  const rows = parseList("Siti Nur Aisyah @ Ain\t050312101234\nKavitha A/P Raju\t050312101234\nNur 'Izzah\t050312101234");
  assert.deepEqual(rows.map((r) => r.nama), ['Siti Nur Aisyah @ Ain', 'Kavitha A/P Raju', "Nur 'Izzah"]);
});

test('scientific-notation IC column still detected and marked salah', () => {
  assert.deepEqual(parseList('Ali bin Abu\t5.03121E+11'),
    [{ bil: 1, nama: 'Ali bin Abu', ic: '5.03121E+11', status: 'salah' }]);
});

test('English or KP header rows are skipped too', () => {
  assert.deepEqual(parseList('Name\tIC No\nAli bin Abu\t050312101234'),
    [{ bil: 1, nama: 'Ali bin Abu', ic: '050312-10-1234', status: 'ok' }]);
  assert.deepEqual(parseList('NAMA MURID\tNO. KP\nAli bin Abu\t050312101234').length, 1);
});
