// Copia nocturna de datos y archivos (CVs y perfiles de puesto) de KIKO RRHH.
// Inicia sesión con un usuario de la organización (las reglas RLS limitan qué datos ve) y baja todo a ./backup
// Variables: SUPABASE_URL, SUPABASE_KEY (clave publishable), BACKUP_EMAIL, BACKUP_PASSWORD
import { createClient } from '@supabase/supabase-js';
import fs from 'node:fs/promises';
import path from 'node:path';

const { SUPABASE_URL, SUPABASE_KEY, BACKUP_EMAIL, BACKUP_PASSWORD } = process.env;
if (!SUPABASE_URL || !SUPABASE_KEY || !BACKUP_EMAIL || !BACKUP_PASSWORD) { console.error('Faltan variables de entorno.'); process.exit(1); }
const sb = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false } });
const { error: authErr } = await sb.auth.signInWithPassword({ email: BACKUP_EMAIL, password: BACKUP_PASSWORD });
if (authErr) { console.error('No se pudo iniciar sesión:', authErr.message); process.exit(1); }

async function all(t) {
  let out = [];
  for (let i = 0; ; i += 1000) {
    const { data, error } = await sb.from(t).select('*').order('id').range(i, i + 999);
    if (error) throw new Error(t + ': ' + error.message);
    out = out.concat(data);
    if (data.length < 1000) break;
  }
  return out;
}
const OUT = 'backup';
await fs.mkdir(path.join(OUT, 'datos'), { recursive: true });
const data = {};
for (const t of ['perfiles', 'clientes', 'vacantes', 'candidatos', 'postulaciones', 'notas', 'eventos', 'actividad', 'plantillas']) {
  data[t] = await all(t);
  data[t].forEach(r => { delete r.busqueda; });
  await fs.writeFile(path.join(OUT, 'datos', t + '.json'), JSON.stringify(data[t], null, 1));
  console.log(t + ':', data[t].length);
}
if (process.env.SOLO_DATOS === '1') process.exit(0);

const files = [
  ...data.candidatos.filter(c => c.cv_path).map(c => ['cvs', c.cv_path]),
  ...data.vacantes.filter(v => v.perfil_puesto_path).map(v => ['perfiles', v.perfil_puesto_path]),
];
let ok = 0, fail = 0;
for (const [bucket, p] of files) {
  const { data: blob, error } = await sb.storage.from(bucket).download(p);
  if (error || !blob) { console.error('No se pudo bajar', bucket + '/' + p, error?.message); fail++; continue; }
  const dest = path.join(OUT, 'archivos', bucket, p);
  await fs.mkdir(path.dirname(dest), { recursive: true });
  await fs.writeFile(dest, Buffer.from(await blob.arrayBuffer()));
  ok++;
}
console.log(`Archivos: ${ok} bajados, ${fail} con error`);
if (fail > 0) process.exit(2);
