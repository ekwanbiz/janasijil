// Sambungkan semua bahagian skrin.
import { parseList } from './parseList.js?v=20261214a';
import { loadTemplate, saveTemplate } from './template.js?v=20261214a';
import { FONTS, loadFontBytes } from './fonts.js?v=20261214a';
import { buildPdf } from './pdfBuilder.js?v=20261214a';
import { loadTemplateFile } from './templateImage.js?v=20261214a';
import { initEditor } from './editor.js?v=20261214a';
import { DESIGNS, COMMON_DEFAULTS } from './designs.js?v=20261214a';
import { FIELDS } from './designFill.js?v=20261214a';
import { renderDesign } from './designRender.js?v=20261214a';
import { pickDesign, clearDesign } from './designPick.js?v=20261214a';

const $ = (id) => document.getElementById(id);
const MODE_KEY = 'sijil-bulk-print:mode';

let template = loadTemplate(localStorage);
let rows = [];
let current = 0;
let field = 'nama';
let mode = localStorage.getItem(MODE_KEY) === 'teks' ? 'teks' : 'penuh';
let fontsPromise = null;
let busy = false;

const editor = initEditor($('stage'), template, () => persist(), null);
editor.onSelect((key) => { field = key; renderStyle(); });

// ---------- simpan ----------
function persist() {
  const ok = saveTemplate(localStorage, template);
  $('saveError').hidden = ok;
  $('saveState').classList.toggle('bad', !ok);
  $('saveStateText').textContent = ok ? 'Susunan sijil disimpan automatik' : 'Susunan sijil belum disimpan';
}

function update(fn) {
  fn(template);
  persist();
  renderAll();
}

// ---------- langkah 1: gambar ----------
async function useFile(file) {
  $('fileError').hidden = true;
  try {
    const img = await loadTemplateFile(file);
    renderToken++; // batalkan render template yang belum siap
    update((t) => {
      clearDesign(t);
      t.image = img.dataUrl;
      t.orientation = img.width > img.height ? 'landscape' : 'portrait';
    });
    localStorage.setItem('sijil-bulk-print:filename', file.name);
  } catch (err) {
    console.error(err);
    $('fileError').textContent = err.message.startsWith('Fail') ? err.message : 'Fail tidak dapat dibaca. Cuba fail lain.';
    $('fileError').hidden = false;
  }
  renderFile();
}

$('fileInput').addEventListener('change', (e) => {
  const f = e.target.files[0];
  if (f) useFile(f);
  e.target.value = '';
});
const drop = $('step1'); // fail boleh diseret ke mana-mana dalam langkah 1
drop.addEventListener('dragover', (e) => { e.preventDefault(); $('uploadTile').classList.add('dragover'); });
drop.addEventListener('dragleave', () => $('uploadTile').classList.remove('dragover'));
drop.addEventListener('drop', (e) => {
  e.preventDefault();
  $('uploadTile').classList.remove('dragover');
  const f = e.dataTransfer.files[0];
  if (f) useFile(f);
});
$('removeImageBtn').addEventListener('click', () => {
  localStorage.removeItem('sijil-bulk-print:filename');
  $('fileError').hidden = true;
  renderToken++;
  update((t) => { clearDesign(t); });
});
$('paperSelect').addEventListener('change', (e) => update((t) => { t.paper = e.target.value; }));
document.querySelectorAll('[data-orient]').forEach((b) =>
  b.addEventListener('click', () => {
    const d = currentDesign();
    if (template.orientation === b.dataset.orient && template.image) return;
    update((t) => {
      t.orientation = b.dataset.orient;
      if (d) pickDesign(t, d); // kotak NAMA/IC ikut susunan menegak/melintang template
    });
    renderThumbs();
    if (d) refreshDesignImage(0);
  }));

function renderFile() {
  const has = !!template.image && !template.design;
  $('dropZone').hidden = !has;
  if (has) $('fileName').textContent = localStorage.getItem('sijil-bulk-print:filename') || 'Gambar sijil';
  $('removeImageBtn').hidden = !has;
  $('uploadTile').setAttribute('aria-current', String(has));
  $('paperSelect').value = template.paper;
  document.querySelectorAll('[data-orient]').forEach((b) =>
    b.setAttribute('aria-pressed', String(b.dataset.orient === template.orientation)));
}

// ---------- langkah 1: template siap ----------
let renderToken = 0;
let renderTimer = null;
const thumbCache = new Map(); // "id:orientasi" -> gambar kecil
let thumbRun = 0;

for (const d of DESIGNS) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'design-option';
  b.dataset.design = d.id;
  const img = document.createElement('img');
  img.alt = '';
  const span = document.createElement('span');
  span.textContent = d.label;
  b.append(img, span);
  b.addEventListener('click', () => chooseDesign(d));
  $('designGrid').insertBefore(b, $('uploadTile'));
}

async function renderThumbs() {
  const orient = template.orientation === 'portrait' ? 'portrait' : 'landscape';
  $('designGrid').classList.toggle('portrait', orient === 'portrait');
  const run = ++thumbRun;
  for (const d of DESIGNS) {
    const img = document.querySelector(`.design-option[data-design="${d.id}"] img`);
    const key = `${d.id}:${orient}`;
    if (!thumbCache.has(key)) {
      img.removeAttribute('src');
      try {
        thumbCache.set(key, (await renderDesign(d, {}, { orientation: orient, width: orient === 'portrait' ? 300 : 420 })).dataUrl);
      } catch (err) {
        console.error(err);
        continue;
      }
    }
    if (run !== thumbRun) return; // orientasi ditukar semasa menjana
    img.src = thumbCache.get(key);
  }
}

function currentDesign() {
  return template.design && DESIGNS.find((d) => d.id === template.design.id);
}

function chooseDesign(d) {
  pickDesign(template, d);
  persist();
  renderAll();
  refreshDesignImage(0);
}

async function refreshDesignImage(delay = 400) {
  clearTimeout(renderTimer);
  const my = ++renderToken;
  renderTimer = setTimeout(async () => {
    const d = currentDesign();
    if (!d) return;
    $('designStatus').textContent = 'Menyediakan sijil…';
    try {
      const r = await renderDesign(d, template.design.values, { orientation: template.orientation });
      if (my !== renderToken || template.design?.id !== d.id) return; // ada perubahan lebih baru
      template.image = r.dataUrl;
      persist();
      editor.setTemplate(template);
      $('designStatus').textContent = '';
    } catch (err) {
      console.error(err);
      $('designStatus').textContent = 'Sijil tidak dapat disediakan. Muat semula halaman dan cuba lagi.';
    }
  }, delay);
}

$('designForm').addEventListener('submit', (e) => e.preventDefault());
$('designForm').addEventListener('input', (e) => {
  const key = e.target.dataset.key;
  if (!key || !template.design) return;
  template.design.values[key] = e.target.value;
  persist();
  refreshDesignImage();
});

function renderDesignPanel() {
  const d = currentDesign();
  document.querySelectorAll('.design-option').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.design === d?.id)));
  $('designForm').hidden = !d;
  if (!d) return;
  const defaults = { ...COMMON_DEFAULTS, ...d.defaults };
  for (const k of FIELDS) {
    const input = $(`df-${k}`);
    if (document.activeElement === input) continue;
    input.value = k in template.design.values ? template.design.values[k] : defaults[k] ?? '';
  }
}

// ---------- langkah 2: gaya ----------
for (const f of FONTS) {
  const o = document.createElement('option');
  o.value = f.id;
  o.textContent = f.label;
  $('fontSelect').append(o);
}
document.querySelectorAll('.tabs [data-field]').forEach((b) =>
  b.addEventListener('click', () => { field = b.dataset.field; editor.setActive(field); renderStyle(); }));
$('fontSelect').addEventListener('change', (e) => update((t) => { t.fields[field].font = e.target.value; }));
$('sizeInput').addEventListener('change', (e) => {
  const v = Math.min(120, Math.max(6, Number(e.target.value) || 6));
  update((t) => { t.fields[field].size = v; });
});
$('colorInput').addEventListener('input', (e) => update((t) => { t.fields[field].color = e.target.value; }));
$('boldBtn').addEventListener('click', () => update((t) => { t.fields[field].bold = !t.fields[field].bold; }));
$('upperBtn').addEventListener('click', () => update((t) => { t.fields[field].upper = !t.fields[field].upper; }));

function renderStyle() {
  const f = template.fields[field];
  document.querySelectorAll('.tabs [data-field]').forEach((b) =>
    b.setAttribute('aria-pressed', String(b.dataset.field === field)));
  $('fontSelect').value = f.font;
  $('sizeInput').value = f.size;
  $('colorInput').value = f.color;
  const font = FONTS.find((x) => x.id === f.font);
  const canBold = !!font?.bold;
  $('boldBtn').disabled = !canBold;
  $('boldBtn').title = canBold ? '' : 'Font ini tiada versi tebal';
  $('boldBtn').setAttribute('aria-pressed', String(canBold && f.bold));
  $('upperBtn').setAttribute('aria-pressed', String(f.upper));
}

// ---------- langkah 3: senarai ----------
$('listInput').addEventListener('input', (e) => {
  rows = parseList(e.target.value);
  current = 0;
  renderList();
  renderPreview();
  renderDownload();
});

function renderList() {
  const counts = { salah: 0, tiada: 0 };
  for (const r of rows) if (r.status in counts) counts[r.status]++;
  const pills = [];
  if (rows.length) pills.push(['total', `${rows.length} murid`]);
  if (counts.salah) pills.push(['salah', `${counts.salah} IC tidak lengkap`]);
  if (counts.tiada) pills.push(['tiada', `${counts.tiada} tiada IC`]);
  $('listSummary').replaceChildren(...pills.map(([cls, text]) => {
    const s = document.createElement('span');
    s.className = `pill ${cls}`;
    s.textContent = text;
    return s;
  }));

  $('tableWrap').hidden = rows.length === 0;
  $('listBody').replaceChildren(...rows.map((r) => {
    const tr = document.createElement('tr');
    const td = (text) => { const c = document.createElement('td'); c.textContent = text; tr.append(c); return c; };
    td(String(r.bil));
    td(r.nama || '(tiada nama)');
    const icCell = td('');
    const tag = document.createElement('span');
    tag.className = `ic-tag ic-${r.status}`;
    tag.textContent = r.status === 'tiada' ? 'tiada' : r.ic;
    if (r.status === 'salah') tag.title = 'No. IC tidak lengkap atau salah. Semak semula.';
    icCell.append(tag);
    if (r.status === 'salah') tr.className = 'row-salah';
    return tr;
  }));

  const bad = rows.filter((r) => r.status === 'salah');
  const msg = bad.length
    ? `${bad.length} murid ada No. IC yang tidak lengkap (Bil ${bad.map((r) => r.bil).join(', ')}). `
      + 'Sila semak dan betulkan dalam Excel atau Google Sheet, kemudian tampal semula.'
    : '';
  for (const id of ['icAlert', 'icAlertDownload']) {
    $(id).textContent = msg;
    $(id).hidden = !bad.length;
  }
}

// ---------- langkah 4: jenis cetakan ----------
document.querySelectorAll('[data-mode]').forEach((b) =>
  b.addEventListener('click', () => {
    mode = b.dataset.mode;
    localStorage.setItem(MODE_KEY, mode);
    renderMode();
  }));
document.querySelectorAll('.nudge').forEach((b) =>
  b.addEventListener('click', () => update((t) => {
    t.offsetMm.x = Math.round((t.offsetMm.x + Number(b.dataset.dx)) * 2) / 2;
    t.offsetMm.y = Math.round((t.offsetMm.y + Number(b.dataset.dy)) * 2) / 2;
  })));
$('offsetX').addEventListener('change', (e) => update((t) => { t.offsetMm.x = Number(e.target.value) || 0; }));
$('offsetY').addEventListener('change', (e) => update((t) => { t.offsetMm.y = Number(e.target.value) || 0; }));
$('testBtn').addEventListener('click', () => makePdf(true));

function renderMode() {
  document.querySelectorAll('[data-mode]').forEach((b) =>
    b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
  $('teksPanel').hidden = mode !== 'teks';
  $('offsetX').value = template.offsetMm.x;
  $('offsetY').value = template.offsetMm.y;
  editor.setMode(mode);
  renderPreviewInfo();
}

// ---------- langkah 5: PDF ----------
$('downloadBtn').addEventListener('click', () => makePdf(false));

function renderDownload() {
  const n = rows.length;
  $('downloadBtn').disabled = busy || n === 0;
  $('downloadLabel').textContent = busy ? 'Sedang menjana PDF…' : n ? `Muat turun PDF · ${n} sijil` : 'Tampal senarai murid dahulu';
  $('testBtn').disabled = busy;
}

function setStatus(text, bad = false) {
  $('status').textContent = text;
  $('status').classList.toggle('bad', bad);
}

function today() {
  const d = new Date();
  return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
}

function download(bytes, name) {
  const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

async function makePdf(isTest) {
  if (busy) return;
  const list = isTest ? [rows[current] || { bil: 1, nama: 'Nama Murid Contoh', ic: '000000-00-0000', status: 'ok' }] : rows;
  if (!list.length) return;
  busy = true;
  renderDownload();
  setStatus(isTest ? 'Sedang menjana halaman ujian…' : `Sedang menjana ${list.length} sijil…`);
  $('warnings').hidden = true;
  try {
    fontsPromise ||= loadFontBytes(fetch);
    const fonts = await fontsPromise;
    const { bytes, warnings } = await buildPdf(
      { PDFLib: window.PDFLib, fontkit: window.fontkit },
      { template, rows: list, mode: isTest ? 'teks' : mode, fonts },
    );
    download(bytes, isTest ? 'sijil-ujian.pdf' : `sijil-${today()}.pdf`);
    setStatus(isTest
      ? 'Halaman ujian siap dimuat turun. Cetak atas kertas A4 biasa.'
      : `Siap! ${list.length} sijil dimuat turun.`);
    if (warnings.length && !isTest) {
      $('warnings').replaceChildren(...warnings.map((w) => {
        const li = document.createElement('li');
        li.textContent = `Bil ${w.bil}: ${w.message}`;
        return li;
      }));
      $('warnings').hidden = false;
    }
  } catch (err) {
    console.error(err);
    fontsPromise = null;
    setStatus('Maaf, PDF gagal dijana. Muat semula halaman dan cuba lagi.', true);
  } finally {
    busy = false;
    renderDownload();
  }
}

// ---------- pratonton ----------
$('prevBtn').addEventListener('click', () => { current = Math.max(0, current - 1); renderPreview(); });
$('nextBtn').addEventListener('click', () => { current = Math.min(rows.length - 1, current + 1); renderPreview(); });

function renderPreview() {
  editor.setSample(rows[current] || null);
  $('pagerText').textContent = rows.length ? `${current + 1} / ${rows.length}` : 'Contoh';
  $('prevBtn').disabled = current <= 0;
  $('nextBtn').disabled = current >= rows.length - 1;
}

function renderPreviewInfo() {
  const orient = template.orientation === 'landscape' ? 'Melintang' : 'Menegak';
  const items = [`${template.paper} · ${orient}`, mode === 'teks' ? 'Teks sahaja' : 'Sijil penuh', 'Nama panjang mengecil sendiri'];
  $('previewInfo').replaceChildren(...items.map((t) => {
    const s = document.createElement('span');
    s.className = 'pill';
    s.textContent = t;
    return s;
  }));
}

function renderAll() {
  editor.setTemplate(template);
  renderFile();
  renderDesignPanel();
  renderStyle();
  renderMode();
  renderPreview();
  renderDownload();
}

renderThumbs();
renderAll();
renderList();
// Template dipilih tetapi gambarnya belum dijana (contohnya storan penuh): jana semula.
if (template.design && !template.image) refreshDesignImage(0);
