// Baca senarai nama + IC yang ditampal dari Excel / APDM / Word.
import { formatIC } from './ic.js?v=20261202e';

const SCIENTIFIC = /^\d+(\.\d+)?e\+\d+$/i;

const clean = (s) => s.replace(/\s+/g, ' ').trim();

function isIcCell(cell) {
  if (SCIENTIFIC.test(cell)) return true;
  return /^[\d\s-]+$/.test(cell) && cell.replace(/\D/g, '').length >= 6;
}

function splitCells(line) {
  if (line.includes('\t')) return line.split('\t');
  if (/[,;]/.test(line)) return line.split(/[,;]/);
  const m = line.match(/^(.*?)\s+(\d[\d\s-]{9,15}|\d+(?:\.\d+)?e\+\d+)$/i);
  if (m) return [m[1], m[2]];
  return [line];
}

/**
 * @param {string} text
 * @returns {Array<{ bil: number, nama: string, ic: string, status: 'ok'|'salah'|'tiada' }>}
 */
export function parseList(text) {
  const rows = [];
  for (const line of String(text ?? '').split(/\r?\n/)) {
    if (line.trim() === '') continue;
    const cells = splitCells(line).map(clean).filter((c) => c !== '');
    const isHeader = !/\d/.test(line) && /\b(nama|name)\b/i.test(line);
    if (isHeader) continue;
    const icCell = cells.find(isIcCell) ?? '';
    const nama = cells.find((c) => c !== icCell && /\p{L}/u.test(c)) ?? '';
    if (nama === '' && icCell === '') continue;
    const { ic, status } = formatIC(icCell);
    rows.push({ bil: rows.length + 1, nama, ic, status });
  }
  return rows;
}
