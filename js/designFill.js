// Isi maklumat program (tajuk, sekolah, tarikh, penandatangan…) ke dalam fail SVG template.
// Teks guru di-escape supaya tidak boleh merosakkan SVG.

export const FIELDS = ['tajuk', 'sekolah', 'ayat1', 'program', 'ayat2', 'tarikh',
  'ttd1_nama', 'ttd1_jawatan', 'ttd2_nama', 'ttd2_jawatan'];

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' };
const escapeXml = (s) => s.replace(/[&<>"']/g, (c) => ESC[c]);

/**
 * @param {string} svgText  SVG dengan {{medan}}, {{single_display}} dan {{dual_display}}
 * @param {Record<string,string>} values  maklumat yang guru isi
 * @param {Record<string,string>} defaults  nilai lalai template (untuk medan kosong)
 */
export function fillSvg(svgText, values = {}, defaults = {}) {
  const v = {};
  for (const k of FIELDS) v[k] = String(k in values ? values[k] ?? '' : defaults[k] ?? '').trim();
  const dual = !!(v.ttd2_nama || v.ttd2_jawatan);
  return svgText
    .replaceAll('{{single_display}}', dual ? 'none' : 'inline')
    .replaceAll('{{dual_display}}', dual ? 'inline' : 'none')
    .replace(/\{\{(\w+)\}\}/g, (_, k) => escapeXml(v[k] ?? ''));
}
