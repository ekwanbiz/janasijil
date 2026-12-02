// Jana satu PDF mengandungi semua sijil. Pustaka (pdf-lib, fontkit) disuntik
// supaya kod yang sama berjalan dalam browser dan dalam ujian Node.
import { pageSize, boxToPdfRect, fitFontSize } from './layout.js?v=20261202b';

function dataUrlToBytes(dataUrl) {
  const [head, b64] = dataUrl.split(',');
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return { mime: head.slice(5, head.indexOf(';')), bytes: out };
}

function hexToRgb(rgb, hex) {
  const n = parseInt(hex.slice(1), 16);
  return rgb(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
}

/**
 * @param {{ PDFLib: any, fontkit: any }} libs
 * @param {{ template: object, rows: Array<{bil:number,nama:string,ic:string}>, mode: 'penuh'|'teks',
 *           fonts: Record<string, { regular: Uint8Array, bold: Uint8Array|null }> }} opts
 * @returns {Promise<{ bytes: Uint8Array, warnings: Array<{ bil: number, message: string }> }>}
 */
export async function buildPdf(libs, { template, rows, mode, fonts }) {
  const { PDFDocument, rgb } = libs.PDFLib;
  const doc = await PDFDocument.create();
  doc.registerFontkit(libs.fontkit);
  const page = pageSize(template.paper, template.orientation);
  const offset = mode === 'teks' ? template.offsetMm : { x: 0, y: 0 };
  const warnings = [];

  // Setiap font dibenamkan sekali sahaja.
  const fontCache = new Map();
  async function getFont(id, bold) {
    const set = fonts[id] ?? fonts.montserrat;
    const useBold = bold && set.bold;
    const key = `${fonts[id] ? id : 'montserrat'}:${useBold ? 'b' : 'r'}`;
    if (!fontCache.has(key)) {
      const bytes = useBold ? set.bold : set.regular;
      fontCache.set(key, {
        pdf: await doc.embedFont(bytes, { subset: true }),
        fk: libs.fontkit.create(bytes),
      });
    }
    return fontCache.get(key);
  }

  let image = null;
  if (mode === 'penuh' && template.image) {
    const { mime, bytes } = dataUrlToBytes(template.image);
    image = mime === 'image/png' ? await doc.embedPng(bytes) : await doc.embedJpg(bytes);
  }

  async function drawField(p, field, text, bil, label) {
    const { pdf, fk } = await getFont(field.font, field.bold);
    let t = field.upper ? text.toLocaleUpperCase('ms') : text;
    let missing = false;
    t = Array.from(t).map((ch) => {
      if (/\s/.test(ch) || fk.hasGlyphForCodePoint(ch.codePointAt(0))) return ch;
      missing = true;
      return '?';
    }).join('');
    if (missing) warnings.push({ bil, message: `${label}: ada huruf yang tiada dalam font, diganti dengan "?"` });

    const rect = boxToPdfRect(field, page, offset);
    const fit = fitFontSize(field.size, rect.width, (s) => pdf.widthOfTextAtSize(t, s));
    if (fit.overflow) warnings.push({ bil, message: `${label} terlalu panjang untuk kotak` });
    const width = pdf.widthOfTextAtSize(t, fit.size);
    const capHeight = (fk.capHeight / fk.unitsPerEm) * fit.size;
    p.drawText(t, {
      x: rect.x + (rect.width - width) / 2,
      y: rect.y + rect.height / 2 - capHeight / 2,
      size: fit.size,
      font: pdf,
      color: hexToRgb(rgb, field.color),
    });
  }

  for (const row of rows) {
    const p = doc.addPage([page.width, page.height]);
    if (image) p.drawImage(image, { x: 0, y: 0, width: page.width, height: page.height });
    if (row.nama) await drawField(p, template.fields.nama, row.nama, row.bil, 'Nama');
    if (row.ic) await drawField(p, template.fields.ic, row.ic, row.bil, 'No. IC');
  }

  return { bytes: await doc.save(), warnings };
}
