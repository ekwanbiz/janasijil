// Baca gambar sijil (PNG/JPG/PDF) dan seragamkan jadi JPEG bersaiz munasabah,
// supaya muat disimpan dalam browser dan PDF tidak terlalu besar.

const MAX_LONG = 3508; // ≈ A4 pada 300 dpi

/** Saiz akhir: sisi panjang ≤ maxLong, nisbah dikekalkan, tidak dibesarkan. */
export function targetSize(w, h, maxLong = MAX_LONG) {
  const scale = Math.min(1, maxLong / Math.max(w, h));
  return { width: Math.round(w * scale), height: Math.round(h * scale) };
}

function kindOf(file) {
  const name = (file.name || '').toLowerCase();
  if (file.type === 'application/pdf' || name.endsWith('.pdf')) return 'pdf';
  if (/^image\/(png|jpeg)$/.test(file.type) || /\.(png|jpe?g)$/.test(name)) return 'image';
  return null;
}

function toJpeg(source, srcW, srcH) {
  const { width, height } = targetSize(srcW, srcH);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#FFFFFF'; // latar putih untuk PNG lutsinar
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(source, 0, 0, width, height);
  return { dataUrl: canvas.toDataURL('image/jpeg', 0.9), width, height };
}

async function renderPdfFirstPage(file) {
  const pdfjs = await import('../vendor/pdf.min.mjs');
  pdfjs.GlobalWorkerOptions.workerSrc = new URL('../vendor/pdf.worker.min.mjs', import.meta.url).href;
  const task = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) });
  const pdf = await task.promise;
  const page = await pdf.getPage(1);
  const base = page.getViewport({ scale: 1 });
  const { width } = targetSize(base.width * 10, base.height * 10);
  const viewport = page.getViewport({ scale: width / base.width });
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(viewport.width);
  canvas.height = Math.round(viewport.height);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  await page.render({ canvas, canvasContext: ctx, viewport }).promise;
  await task.destroy();
  return toJpeg(canvas, canvas.width, canvas.height);
}

/** @returns {Promise<{ dataUrl: string, width: number, height: number }>} */
export async function loadTemplateFile(file) {
  const kind = kindOf(file);
  if (kind === 'pdf') return renderPdfFirstPage(file);
  if (kind === 'image') {
    const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const out = toJpeg(bmp, bmp.width, bmp.height);
    bmp.close();
    return out;
  }
  throw new Error('Fail tidak disokong. Guna PNG, JPG atau PDF.');
}
