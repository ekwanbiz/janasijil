// Tukar template SVG (selepas diisi) kepada gambar JPEG, dalam browser sahaja.
// Font dimuatkan dari folder fonts/ dan dibenamkan ke dalam SVG, kerana SVG yang
// dilukis sebagai gambar tidak boleh guna font halaman.
import { fillSvg } from './designFill.js?v=20261214a';
import { COMMON_DEFAULTS } from './designs.js?v=20261214a';
import { designFile } from './designPick.js?v=20261214a';

const FAMILIES = [
  { family: 'Cinzel', file: 'fonts/Cinzel.ttf', weight: '400 900' },
  { family: 'Lora', file: 'fonts/Lora-Regular.ttf', weight: '400' },
  { family: 'Lora', file: 'fonts/Lora-Bold.ttf', weight: '700' },
  { family: 'Montserrat', file: 'fonts/Montserrat-Regular.ttf', weight: '400' },
  { family: 'Montserrat', file: 'fonts/Montserrat-Bold.ttf', weight: '700' },
  { family: 'Plus Jakarta Sans', file: 'fonts/PlusJakartaSans.ttf', weight: '200 800' },
];

const LONG = 3508; // A4 ≈ 300 dpi
const SHORT = 2480;

let fontsReady = null;

function toBase64(buf) {
  const bytes = new Uint8Array(buf);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

/** Muat font sekali: untuk SVG (base64) dan untuk ukur teks (FontFace). */
function loadFonts() {
  fontsReady ||= Promise.all(FAMILIES.map(async (f) => {
    const res = await fetch(f.file);
    if (!res.ok) throw new Error(`Gagal memuatkan font: ${f.file}`);
    const buf = await res.arrayBuffer();
    const face = new FontFace(f.family, buf, { weight: f.weight });
    await face.load();
    document.fonts.add(face);
    return `@font-face{font-family:'${f.family}';font-weight:${f.weight};src:url(data:font/ttf;base64,${toBase64(buf)}) format('truetype');}`;
  })).then((rules) => rules.join(''));
  return fontsReady;
}

/** Kecilkan teks yang lebih lebar daripada data-maxw (contohnya nama program panjang). */
function fitTexts(doc) {
  const ctx = document.createElement('canvas').getContext('2d');
  for (const el of doc.querySelectorAll('text[data-maxw]')) {
    const text = el.textContent;
    if (!text) continue;
    const size = Number(el.getAttribute('font-size'));
    const family = el.getAttribute('font-family');
    const weight = el.getAttribute('font-weight') || '400';
    const style = el.getAttribute('font-style') || 'normal';
    const spacing = Number(el.getAttribute('letter-spacing') || 0);
    ctx.font = `${style} ${weight} ${size}px ${family}`;
    const width = ctx.measureText(text).width + spacing * Math.max(0, [...text].length - 1);
    const max = Number(el.getAttribute('data-maxw'));
    if (width > max) {
      const k = max / width;
      el.setAttribute('font-size', (size * k).toFixed(1));
      if (spacing) el.setAttribute('letter-spacing', (spacing * k).toFixed(1));
    }
  }
}

/**
 * @param {{file: string, defaults: object}} design
 * @param {Record<string,string>} values  maklumat program yang guru isi
 * @param {{orientation?: 'landscape'|'portrait', width?: number}} opts  width kecil untuk gambar kecil (pilihan template)
 * @returns {Promise<{ dataUrl: string, width: number, height: number }>}
 */
export async function renderDesign(design, values, opts = {}) {
  const [fontCss, svgText] = await Promise.all([
    loadFonts(),
    fetch(designFile(design, opts.orientation)).then((r) => { if (!r.ok) throw new Error('Template tidak dapat dimuatkan.'); return r.text(); }),
  ]);
  const filled = fillSvg(svgText, values, { ...COMMON_DEFAULTS, ...design.defaults });
  const doc = new DOMParser().parseFromString(filled, 'image/svg+xml');
  fitTexts(doc);
  const style = doc.createElementNS(doc.documentElement.namespaceURI, 'style');
  style.textContent = fontCss;
  doc.querySelector('defs').append(style);
  const svgUrl = `data:image/svg+xml;base64,${toBase64(new TextEncoder().encode(new XMLSerializer().serializeToString(doc)))}`;

  const img = new Image();
  img.src = svgUrl;
  await img.decode();
  const portrait = opts.orientation === 'portrait';
  const [fullW, fullH] = portrait ? [SHORT, LONG] : [LONG, SHORT];
  const width = opts.width || fullW;
  const height = Math.round((width * fullH) / fullW);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);
  return { dataUrl: canvas.toDataURL('image/jpeg', 0.92), width, height };
}
