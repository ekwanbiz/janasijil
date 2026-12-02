// Kiraan saiz kertas, kedudukan kotak dan saiz font.

/** Saiz kertas menegak, dalam point (1 pt = 1/72 inci). */
export const PAPER = {
  A4: [595.28, 841.89],
  A5: [419.53, 595.28],
  Letter: [612, 792],
};

export const mmToPt = (mm) => (mm / 25.4) * 72;

export function pageSize(paper, orientation) {
  const [w, h] = PAPER[paper] ?? PAPER.A4;
  return orientation === 'landscape' ? { width: h, height: w } : { width: w, height: h };
}

/**
 * Kotak (pecahan 0–1 dari bucu kiri atas) → segi empat PDF (point, dari bucu kiri bawah).
 * offsetMm: +x ke kanan, +y ke bawah.
 */
export function boxToPdfRect(box, page, offsetMm = { x: 0, y: 0 }) {
  const width = box.w * page.width;
  const height = box.h * page.height;
  return {
    x: box.x * page.width + mmToPt(offsetMm.x || 0),
    y: page.height - box.y * page.height - height - mmToPt(offsetMm.y || 0),
    width,
    height,
  };
}

/**
 * Saiz font terbesar (≤ maxSize) yang muat dalam lebar kotak.
 * Tidak kecil daripada max(6, 40% maxSize); jika masih tak muat, overflow = true.
 */
export function fitFontSize(maxSize, boxWidth, widthAt) {
  const min = Math.max(6, maxSize * 0.4);
  const full = widthAt(maxSize);
  let size = full > 0 ? Math.min(maxSize, (maxSize * boxWidth) / full) : maxSize;
  size = Math.floor(size * 2) / 2;
  if (size < min) return { size: min, overflow: true };
  return { size, overflow: false };
}
