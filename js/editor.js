// Pratonton sijil dengan kotak NAMA dan NO. IC yang boleh diseret dan diubah saiz.
import { pageSize } from './layout.js?v=20261202c';

const MIN_W = 0.03;
const MIN_H = 0.02;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const SAMPLE = { bil: 0, nama: 'Nama Murid', ic: '000000-00-0000' };

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

/**
 * @param {HTMLElement} container
 * @param {object} template
 * @param {(t: object) => void} onChange  dipanggil bila kotak dilepaskan selepas seret/ubah saiz
 * @param {object|null} sampleRow
 */
export function initEditor(container, template, onChange, sampleRow) {
  let tpl = template;
  let sample = sampleRow;
  let mode = 'penuh';
  let active = 'nama';
  let onSelect = () => {};

  const stage = el('div', 'stage');
  const img = el('img', 'stage-img');
  img.alt = '';
  const empty = el('div', 'stage-empty', 'Belum ada gambar sijil. Pilih fail di langkah 1. Kotak nama tetap boleh disusun.');
  const badge = el('div', 'stage-badge', 'Gambar panduan sahaja, tidak dicetak');
  stage.append(img, empty, badge);

  const boxes = {};
  for (const key of ['nama', 'ic']) {
    const box = el('div', `box ${key}`);
    box.tabIndex = 0;
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', `Kotak ${key === 'nama' ? 'nama' : 'no. IC'}. Guna anak panah untuk anjak.`);
    const text = el('span', 'box-text');
    box.append(el('span', 'box-tag', key === 'nama' ? 'NAMA' : 'NO. IC'), text);
    for (const h of ['nw', 'ne', 'sw', 'se']) {
      const handle = el('span', `handle ${h}`);
      handle.dataset.handle = h;
      box.append(handle);
    }
    stage.append(box);
    boxes[key] = { box, text };
    attachDrag(key, box);
    box.addEventListener('keydown', (e) => onKey(key, e));
    box.addEventListener('focus', () => select(key));
  }
  container.replaceChildren(stage);

  function select(key) {
    if (active === key) return;
    active = key;
    render();
    onSelect(key);
  }

  function attachDrag(key, box) {
    box.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      box.focus({ preventScroll: true });
      select(key);
      const handle = e.target.dataset?.handle || null;
      const rect = stage.getBoundingClientRect();
      const start = { ...tpl.fields[key] };
      const sx = e.clientX;
      const sy = e.clientY;
      box.setPointerCapture(e.pointerId);
      const move = (ev) => {
        const dx = (ev.clientX - sx) / rect.width;
        const dy = (ev.clientY - sy) / rect.height;
        const f = tpl.fields[key];
        if (!handle) {
          f.x = clamp(start.x + dx, 0, 1 - start.w);
          f.y = clamp(start.y + dy, 0, 1 - start.h);
        } else {
          let { x, y, w, h } = start;
          if (handle.includes('e')) w = clamp(start.w + dx, MIN_W, 1 - start.x);
          if (handle.includes('s')) h = clamp(start.h + dy, MIN_H, 1 - start.y);
          if (handle.includes('w')) { x = clamp(start.x + dx, 0, start.x + start.w - MIN_W); w = start.x + start.w - x; }
          if (handle.includes('n')) { y = clamp(start.y + dy, 0, start.y + start.h - MIN_H); h = start.y + start.h - y; }
          Object.assign(f, { x, y, w, h });
        }
        render();
      };
      const up = () => {
        box.removeEventListener('pointermove', move);
        box.removeEventListener('pointerup', up);
        box.removeEventListener('pointercancel', up);
        onChange(tpl);
      };
      box.addEventListener('pointermove', move);
      box.addEventListener('pointerup', up);
      box.addEventListener('pointercancel', up);
    });
  }

  function onKey(key, e) {
    const step = e.shiftKey ? 0.02 : 0.005;
    const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
    if (!d) return;
    e.preventDefault();
    const f = tpl.fields[key];
    f.x = clamp(f.x + d[0], 0, 1 - f.w);
    f.y = clamp(f.y + d[1], 0, 1 - f.h);
    render();
    onChange(tpl);
  }

  function renderText(key, value, scale) {
    const f = tpl.fields[key];
    const { box, text } = boxes[key];
    text.textContent = f.upper ? value.toLocaleUpperCase('ms') : value;
    text.style.fontFamily = `'SBP-${f.font}', sans-serif`;
    text.style.fontWeight = f.bold ? '700' : '400';
    text.style.color = f.color;
    const full = f.size * scale;
    text.style.fontSize = `${full}px`;
    // Kecilkan sendiri bila teks lebih lebar dari kotak (sama seperti PDF).
    const avail = box.clientWidth;
    const w = text.scrollWidth;
    if (w > avail && w > 0) text.style.fontSize = `${Math.max(full * 0.4, (full * avail) / w)}px`;
  }

  function render() {
    const page = pageSize(tpl.paper, tpl.orientation);
    stage.style.aspectRatio = `${page.width} / ${page.height}`;
    stage.classList.toggle('teks', mode === 'teks');
    badge.hidden = !(mode === 'teks' && tpl.image);
    if (tpl.image) {
      if (img.src !== tpl.image) img.src = tpl.image;
      img.hidden = false;
      empty.hidden = true;
    } else {
      img.hidden = true;
      img.removeAttribute('src');
      empty.hidden = false;
    }
    const row = sample || SAMPLE;
    const scale = (stage.clientWidth || 1) / page.width;
    for (const key of ['nama', 'ic']) {
      const f = tpl.fields[key];
      const { box } = boxes[key];
      box.style.left = `${f.x * 100}%`;
      box.style.top = `${f.y * 100}%`;
      box.style.width = `${f.w * 100}%`;
      box.style.height = `${f.h * 100}%`;
      box.classList.toggle('active', key === active);
      renderText(key, key === 'nama' ? row.nama || '' : row.ic || '', scale);
    }
  }

  new ResizeObserver(render).observe(stage);
  if (document.fonts) {
    document.fonts.ready.then(render);
    document.fonts.addEventListener('loadingdone', render);
  }
  render();

  return {
    setTemplate(t) { tpl = t; render(); },
    setSample(r) { sample = r; render(); },
    setMode(m) { mode = m; render(); },
    setActive(key) { active = key; render(); },
    onSelect(fn) { onSelect = fn; },
  };
}
