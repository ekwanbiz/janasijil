import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FIELDS, fillSvg } from '../js/designFill.js';

const SVG = '<svg><text>{{tajuk}}</text><text>{{sekolah}}</text><text>{{ayat1}}</text><text>{{program}}</text>'
  + '<text>{{ayat2}}</text><text>{{tarikh}}</text>'
  + '<g display="{{single_display}}"><text>{{ttd1_nama}}</text><text>{{ttd1_jawatan}}</text></g>'
  + '<g display="{{dual_display}}"><text>{{ttd1_nama}}</text><text>{{ttd1_jawatan}}</text>'
  + '<text>{{ttd2_nama}}</text><text>{{ttd2_jawatan}}</text></g></svg>';

test('FIELDS lists the program details a teacher fills in', () => {
  assert.deepEqual(FIELDS, ['tajuk', 'sekolah', 'ayat1', 'program', 'ayat2', 'tarikh',
    'ttd1_nama', 'ttd1_jawatan', 'ttd2_nama', 'ttd2_jawatan']);
});

test('every placeholder is replaced', () => {
  const out = fillSvg(SVG, { tajuk: 'SIJIL PENGHARGAAN', program: 'Hari Sukan 2026' });
  assert.doesNotMatch(out, /\{\{/);
  assert.match(out, /<text>SIJIL PENGHARGAAN<\/text>/);
  assert.match(out, /<text>Hari Sukan 2026<\/text>/);
});

test('teacher text is escaped so it cannot break the SVG', () => {
  const out = fillSvg(SVG, { program: 'Kem <Kepimpinan> & "Jati Diri"', sekolah: "SK Sg. Ara 'A'" });
  assert.match(out, /Kem &lt;Kepimpinan&gt; &amp; &quot;Jati Diri&quot;/);
  assert.match(out, /SK Sg\. Ara &apos;A&apos;/);
});

test('one signatory: single block shown, dual block hidden', () => {
  const out = fillSvg(SVG, { ttd1_nama: 'Puan Aminah', ttd1_jawatan: 'Pengetua' });
  assert.match(out, /<g display="inline"><text>Puan Aminah/);
  assert.match(out, /<g display="none"><text>Puan Aminah/);
});

test('two signatories: dual block shown, single hidden', () => {
  const out = fillSvg(SVG, { ttd1_nama: 'A', ttd2_nama: 'B' });
  assert.match(out, /<g display="none"><text>A<\/text>/);
  assert.match(out, /<g display="inline"><text>A<\/text>/);
});

test('fields never filled in use the defaults; a field the teacher cleared stays empty', () => {
  const defaults = { tajuk: 'SIJIL PENYERTAAN', ayat1: 'Dengan ini disahkan bahawa', ttd2_nama: 'Penyelaras' };
  const out = fillSvg(SVG, { tajuk: '', ttd2_nama: '' }, defaults);
  assert.doesNotMatch(out, /SIJIL PENYERTAAN|Penyelaras/);
  assert.match(out, /<text>Dengan ini disahkan bahawa<\/text>/);
  assert.match(out, /<g display="inline"><text><\/text>/); // single block shown: ttd2 cleared
});

test('extra spaces trimmed', () => {
  assert.match(fillSvg(SVG, { program: '   Hari Kantin   ' }), /<text>Hari Kantin<\/text>/);
});
