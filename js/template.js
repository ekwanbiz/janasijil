// Templat sijil: kedudukan kotak, gaya teks, gambar dan pelarasan cetak.

export const STORAGE_KEY = 'sijil-bulk-print:template:v1';

const PAPERS = ['A4', 'A5', 'Letter'];
const ORIENTATIONS = ['portrait', 'landscape'];

export function defaultTemplate() {
  return {
    version: 1,
    paper: 'A4',
    orientation: 'landscape',
    image: null,
    design: null, // { id, values } bila guru pilih template siap
    offsetMm: { x: 0, y: 0 },
    fields: {
      nama: { x: 0.15, y: 0.45, w: 0.7, h: 0.08, font: 'montserrat', size: 28, color: '#000000', bold: true, upper: true },
      ic: { x: 0.3, y: 0.55, w: 0.4, h: 0.05, font: 'montserrat', size: 16, color: '#000000', bold: false, upper: false },
    },
  };
}

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const num = (v, d) => (typeof v === 'number' && Number.isFinite(v) ? v : d);

function normalizeField(f, d) {
  if (!isObj(f)) return d;
  return {
    x: num(f.x, d.x), y: num(f.y, d.y), w: num(f.w, d.w), h: num(f.h, d.h),
    font: typeof f.font === 'string' ? f.font : d.font,
    size: num(f.size, d.size),
    color: typeof f.color === 'string' && /^#[0-9a-f]{6}$/i.test(f.color) ? f.color : d.color,
    bold: typeof f.bold === 'boolean' ? f.bold : d.bold,
    upper: typeof f.upper === 'boolean' ? f.upper : d.upper,
  };
}

function normalizeDesign(d) {
  if (!isObj(d) || typeof d.id !== 'string' || !d.id) return null;
  const values = {};
  if (isObj(d.values)) {
    for (const [k, v] of Object.entries(d.values)) if (typeof v === 'string') values[k] = v;
  }
  return { id: d.id, values };
}

/** Lengkapkan templat daripada nilai lalai. Pulang null jika bukan templat versi 1. */
function normalize(t) {
  if (!isObj(t) || t.version !== 1) return null;
  const d = defaultTemplate();
  const fields = isObj(t.fields) ? t.fields : {};
  return {
    version: 1,
    paper: PAPERS.includes(t.paper) ? t.paper : d.paper,
    orientation: ORIENTATIONS.includes(t.orientation) ? t.orientation : d.orientation,
    image: typeof t.image === 'string' && t.image.startsWith('data:image/') ? t.image : null,
    design: normalizeDesign(t.design),
    offsetMm: isObj(t.offsetMm) ? { x: num(t.offsetMm.x, 0), y: num(t.offsetMm.y, 0) } : d.offsetMm,
    fields: {
      nama: normalizeField(fields.nama, d.fields.nama),
      ic: normalizeField(fields.ic, d.fields.ic),
    },
  };
}

/** Simpan dalam browser. Pulang false (tanpa ralat) jika storan penuh. */
export function saveTemplate(storage, t) {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(t));
    return true;
  } catch {
    return false;
  }
}

export function loadTemplate(storage) {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    return (raw && normalize(JSON.parse(raw))) || defaultTemplate();
  } catch {
    return defaultTemplate();
  }
}

export const exportTemplate = (t) => JSON.stringify(t, null, 2);

export function importTemplate(json) {
  let parsed;
  try {
    parsed = JSON.parse(json);
  } catch {
    throw new Error('Fail templat tidak sah');
  }
  const t = normalize(parsed);
  if (!t) throw new Error('Fail templat tidak sah');
  return t;
}
