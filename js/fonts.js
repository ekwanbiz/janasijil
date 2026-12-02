// Senarai font yang disertakan bersama app (fail TTF, lesen OFL dalam folder fonts/).

export const FONTS = [
  { id: 'montserrat', label: 'Montserrat (moden)', regular: 'fonts/Montserrat-Regular.ttf', bold: 'fonts/Montserrat-Bold.ttf' },
  { id: 'lora', label: 'Lora (klasik)', regular: 'fonts/Lora-Regular.ttf', bold: 'fonts/Lora-Bold.ttf' },
  { id: 'greatvibes', label: 'Great Vibes (tulisan tangan)', regular: 'fonts/GreatVibes-Regular.ttf', bold: null },
];

async function getBytes(fetchFn, path) {
  const res = await fetchFn(path);
  if (!res.ok) throw new Error(`Gagal memuatkan font: ${path}`);
  return new Uint8Array(await res.arrayBuffer());
}

/** @returns {Promise<Record<string, { regular: Uint8Array, bold: Uint8Array|null }>>} */
export async function loadFontBytes(fetchFn = fetch) {
  const entries = await Promise.all(FONTS.map(async (f) => [f.id, {
    regular: await getBytes(fetchFn, f.regular),
    bold: f.bold ? await getBytes(fetchFn, f.bold) : null,
  }]));
  return Object.fromEntries(entries);
}
