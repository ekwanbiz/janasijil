// Pilih atau buang template siap. Gambar template dijana kemudian oleh designRender.js.
import { DESIGNS } from './designs.js?v=20261214a';

const layoutOf = (design, orientation) => design[orientation === 'portrait' ? 'portrait' : 'landscape'];

/** Fail SVG template untuk orientasi templat guru. */
export const designFile = (design, orientation) => layoutOf(design, orientation).file;

/** Guna template `design` pada templat guru, ikut orientasinya. Maklumat program yang dah ditaip dikekalkan. */
export function pickDesign(template, design) {
  const prev = template.design && DESIGNS.find((d) => d.id === template.design.id);
  const values = { ...(template.design?.values || {}) };
  // Tajuk yang masih tajuk lalai template lama ikut tajuk template baru.
  if (prev && values.tajuk === prev.defaults.tajuk) delete values.tajuk;
  template.design = { id: design.id, values };
  if (template.orientation !== 'portrait') template.orientation = 'landscape';
  const { fields } = layoutOf(design, template.orientation);
  template.fields = { nama: { ...fields.nama }, ic: { ...fields.ic } };
  return template;
}

/** Buang template siap (contohnya bila guru upload gambar sendiri atau tekan Buang). */
export function clearDesign(template) {
  template.design = null;
  template.image = null;
  return template;
}
