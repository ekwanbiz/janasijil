// Pilih atau buang template siap. Gambar template dijana kemudian oleh designRender.js.
import { DESIGNS } from './designs.js?v=20261214a';

/** Guna template `design` pada templat guru. Maklumat program yang dah ditaip dikekalkan. */
export function pickDesign(template, design) {
  const prev = template.design && DESIGNS.find((d) => d.id === template.design.id);
  const values = { ...(template.design?.values || {}) };
  // Tajuk yang masih tajuk lalai template lama ikut tajuk template baru.
  if (prev && values.tajuk === prev.defaults.tajuk) delete values.tajuk;
  template.design = { id: design.id, values };
  template.orientation = 'landscape';
  template.fields = {
    nama: { ...design.fields.nama },
    ic: { ...design.fields.ic },
  };
  return template;
}

/** Buang template siap (contohnya bila guru upload gambar sendiri atau tekan Buang). */
export function clearDesign(template) {
  template.design = null;
  template.image = null;
  return template;
}
