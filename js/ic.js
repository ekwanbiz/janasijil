// Semak dan format nombor kad pengenalan (MyKad) 12 digit.

/**
 * @param {string|undefined|null} raw
 * @returns {{ ic: string, status: 'ok'|'salah'|'tiada' }}
 */
export function formatIC(raw) {
  const text = String(raw ?? '').trim();
  if (text === '') return { ic: '', status: 'tiada' };
  // Huruf atau '+' bermaksud Excel tukar kepada notasi saintifik (cth 5.03121E+11): digit dah hilang.
  if (/[a-z+]/i.test(text)) return { ic: text, status: 'salah' };

  const digits = text.replace(/\D/g, '');
  const dash = (d) => `${d.slice(0, 6)}-${d.slice(6, 8)}-${d.slice(8)}`;
  if (digits.length === 12) return { ic: dash(digits), status: 'ok' };
  // 11 digit biasanya bermaksud Excel buang angka 0 di depan. Tidak dibaiki sendiri:
  // guru perlu semak dan betulkan sumbernya.
  return { ic: text, status: 'salah' };
}
