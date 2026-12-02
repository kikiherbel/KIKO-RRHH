// Completa una plantilla Word (.docx) reemplazando los textos entre [corchetes] por datos de la vacante / candidato.
// Un .docx es un ZIP: se lee con DecompressionStream, se edita word/document.xml y se vuelve a armar.
const dec = new TextDecoder(), enc = new TextEncoder();
async function inflar(u8) { const s = new Blob([u8]).stream().pipeThrough(new DecompressionStream('deflate-raw')); return new Uint8Array(await new Response(s).arrayBuffer()); }
export async function leerZip(buf) {
  const u = new Uint8Array(buf), dv = new DataView(u.buffer, u.byteOffset, u.byteLength);
  let e = u.length - 22; while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('El archivo no es un .docx válido');
  const n = dv.getUint16(e + 10, true); let p = dv.getUint32(e + 16, true); const out = [];
  for (let i = 0; i < n; i++) {
    const met = dv.getUint16(p + 10, true), csz = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), lo = dv.getUint32(p + 42, true);
    const name = dec.decode(u.subarray(p + 46, p + 46 + nl)); p += 46 + nl + xl + cl;
    if (name.endsWith('/')) continue;
    const ds = lo + 30 + dv.getUint16(lo + 26, true) + dv.getUint16(lo + 28, true), raw = u.subarray(ds, ds + csz);
    out.push({ name, data: met === 0 ? raw.slice() : await inflar(raw) });
  }
  return out;
}
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// reemplazos: { 'texto original': 'nuevo' | ['n1', null, 'n3'] (por orden de aparición; null = dejar) }
export function reemplazar(xml, rep) {
  const cuenta = {};
  return xml.replace(/(<w:t(?:\s[^>]*)?>)([^<]*)(<\/w:t>)/g, (m, a, t, c) => {
    for (const k of Object.keys(rep).sort((x, y) => y.length - x.length)) {
      const ek = esc(k); if (!t.includes(ek)) continue;
      let v = rep[k]; if (Array.isArray(v)) { const i = cuenta[k] = (cuenta[k] ?? -1) + 1; v = v[i]; }
      if (v == null || v === '') continue;
      t = t.split(ek).join(esc(v));
    }
    return a + t + c;
  });
}
export async function completarDocx(buf, rep, zip) {
  const files = await leerZip(buf);
  for (const f of files) if (f.name === 'word/document.xml') f.data = enc.encode(reemplazar(dec.decode(f.data), rep));
  return zip(files);
}
// Datos → reemplazos, según la plantilla
export function armarReemplazos(clave, d) {
  const r = {
    '[Denominación del puesto]': d.puesto, '[Puesto · SEL-AAAA-000]': d.puesto && (d.puesto + ' · ' + (d.codigo || 'SEL-AAAA-000')), '[SEL-AAAA-000]': d.codigo,
    '[Razón social / nombre comercial]': d.cliente, '[Razón social · CUIT]': d.cliente && (d.cuit ? d.cliente + ' · CUIT ' + d.cuit : d.cliente),
    '[Razón social]': d.cliente, '[Organización]': d.cliente, '[Rubro]': d.rubro, '[Ciudad / sede / coworking]': d.ubicacion,
    '[Nombre – Visión C]': d.consultora, '[Nombre, cargo, mail, teléfono]': d.contacto,
    '[Ciudad], [DD] de [mes] de 2026': d.ciudad && d.fechaLarga ? d.ciudad + ', ' + d.fechaLarga : null,
    '[Mínimo – máximo]': d.salario && d.salario !== 'A definir' ? d.salario : null,
  };
  if (clave !== 'terna') { r['[Nombre y apellido]'] = d.candidato; }
  if (clave === 'terna') r['[DD/MM/AAAA]'] = d.hoy;
  if (clave === 'perfil') r['[DD/MM/AAAA]'] = [null, d.apertura];
  if (clave === 'telefonica') r['[Datos de contacto]'] = d.contactoCand;
  if (clave === 'onboarding') r['[Puesto · área]'] = d.puesto;
  return r;
}
