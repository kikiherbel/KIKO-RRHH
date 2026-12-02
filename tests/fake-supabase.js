// Cliente Supabase simulado en memoria (solo para pruebas locales)
const F = window.__FAKE;
const uidv = () => crypto.randomUUID();
const clone = x => JSON.parse(JSON.stringify(x));
const tbl = t => (F.tables[t] = F.tables[t] || []);
const UNIQ = { candidatos: r => r.email && tbl('candidatos').some(x => x.email && x.email.toLowerCase() === r.email.toLowerCase()), postulaciones: r => tbl('postulaciones').some(x => x.candidato_id === r.candidato_id && x.vacante_id === r.vacante_id), plantillas: r => tbl('plantillas').some(x => x.clave === r.clave) };
const FK = { vacantes: r => !r.cliente_id || tbl('clientes').some(c => c.id === r.cliente_id), postulaciones: r => tbl('candidatos').some(c => c.id === r.candidato_id) && tbl('vacantes').some(v => v.id === r.vacante_id) };
class Q {
  constructor(t) { this.t = t; this.op = 'select'; this.f = []; this.ord = null; this.rng = null; this.lim = null; this.one = false; }
  select(c) { this.cols = c; return this; } insert(p) { this.op = 'insert'; this.p = p; return this; } update(p) { this.op = 'update'; this.p = p; return this; } delete() { this.op = 'delete'; return this; }
  eq(c, v) { this.f.push(r => r[c] === v); return this; } order(c, o) { this.ord = [c, o && o.ascending === false ? -1 : 1]; return this; }
  range(a, b) { this.rng = [a, b]; return this; } limit(n) { this.lim = n; return this; } maybeSingle() { this.one = true; return this; }
  then(a, b) { return this.run().then(a, b); }
  async run() {
    await new Promise(r => setTimeout(r, 5));
    const t = this.t; F.calls.push({ t, op: this.op, p: this.p && clone(this.p) });
    if (!F.session) return { data: null, error: { message: 'JWT expired' } };
    if (F.failNext && F.failNext === t + ':' + this.op) { F.failNext = null; return { data: null, error: { message: 'fallo simulado' } }; }
    if (F.sinIA && t === 'candidatos') { const IAC = ['area', 'nivel', 'titulos', 'resumen_ia', 'ia_estado', 'ia_error', 'nombre_auto']; const usa = (this.op === 'select' && this.cols ? this.cols.split(',').map(x => x.trim()) : []).concat(this.p && !Array.isArray(this.p) ? Object.keys(this.p) : []); const mal = usa.find(c => IAC.includes(c)); if (mal) return { data: null, error: { message: 'column candidatos.' + mal + ' does not exist' } }; }
    const rows = tbl(t);
    const me = F.session.user.id, org = F.org;
    if (this.op === 'insert') {
      const arr = Array.isArray(this.p) ? this.p : [this.p];
      for (const r0 of arr) {
        const r = { organizacion_id: org, created_at: new Date().toISOString(), ...r0 };
        if (['notas', 'actividad'].includes(t)) { r.autor_id = r.autor_id || me; r.usuario_id = r.usuario_id || me; }
        if (t === 'postulaciones') r.movido_en = r.movido_en || new Date().toISOString();
        if (t === 'vacantes') { r.fecha_apertura = r.fecha_apertura || new Date().toISOString().slice(0, 10); r.portales = r.portales || {}; r.tags = r.tags || []; }
        if (UNIQ[t] && UNIQ[t](r)) return { data: null, error: { message: 'duplicate key value violates unique constraint', code: '23505' } };
        if (FK[t] && !FK[t](r)) return { data: null, error: { message: 'violates foreign key constraint' } };
        if (t === 'notas' && [r.candidato_id, r.vacante_id].filter(Boolean).length !== 1) return { data: null, error: { message: 'check constraint notas' } };
        rows.push(r);
      }
      return { data: null, error: null };
    }
    let sel = rows.filter(r => r.organizacion_id === org || t === 'perfiles' || t === 'organizaciones');
    if (t === 'organizaciones') sel = rows.filter(r => r.id === org);
    this.f.forEach(fn => { sel = sel.filter(fn); });
    if (this.op === 'update') { sel.forEach(r => Object.assign(r, this.p)); return { data: null, error: null }; }
    if (this.op === 'delete') {
      const ids = sel.map(r => r.id); F.tables[t] = rows.filter(r => !sel.includes(r));
      if (t === 'candidatos') { F.tables.postulaciones = tbl('postulaciones').filter(p => !ids.includes(p.candidato_id)); F.tables.notas = tbl('notas').filter(n => !ids.includes(n.candidato_id)); }
      if (t === 'vacantes') { F.tables.postulaciones = tbl('postulaciones').filter(p => !ids.includes(p.vacante_id)); F.tables.notas = tbl('notas').filter(n => !ids.includes(n.vacante_id)); tbl('eventos').forEach(e => { if (ids.includes(e.vacante_id)) e.vacante_id = null; }); }
      if (t === 'clientes') tbl('vacantes').forEach(v => { if (ids.includes(v.cliente_id)) v.cliente_id = null; });
      return { data: null, error: null }; }
    if (this.ord) sel = [...sel].sort((a, b) => String(a[this.ord[0]]).localeCompare(String(b[this.ord[0]])) * this.ord[1]);
    if (this.rng) sel = sel.slice(this.rng[0], this.rng[1] + 1);
    if (this.lim) sel = sel.slice(0, this.lim);
    if (this.one) return { data: sel[0] ? clone(sel[0]) : null, error: null };
    return { data: clone(sel), error: null };
  }
}
export function createClient() {
  return {
    from: t => new Q(t),
    auth: {
      async getSession() { return { data: { session: F.session } }; },
      async signInWithPassword({ email, password }) {
        const u = F.users.find(x => x.email === email && x.password === password);
        if (!u) return { data: null, error: { message: 'Invalid login credentials' } };
        F.session = { user: { id: u.id, email } }; return { data: { user: F.session.user, session: F.session }, error: null };
      },
      async signOut() { F.session = null; return { error: null }; },
      onAuthStateChange() { return { data: { subscription: { unsubscribe() {} } } }; },
    },
    functions: { async invoke(name, { body }) {
      F.calls.push({ t: 'fn', op: name, p: body }); await new Promise(r => setTimeout(r, 30));
      const c = tbl('candidatos').find(r => r.id === body.candidato_id);
      if (!c) return { data: null, error: { message: 'Candidato no encontrado' } };
      if (F.iaFail) { c.ia_estado = 'error'; c.ia_error = 'La IA está saturada'; return { data: null, error: { message: 'Edge Function returned a non-2xx status code', context: { json: async () => ({ ok: false, error: 'La IA está saturada' }) } } }; }
      Object.assign(c, { area: 'Administración', nivel: 'Administrativo/Analista', resumen_ia: 'Perfil administrativo de prueba.', titulos: ['Tec. Administrativa'], cv_texto: 'experiencia en mermelada artesanal', ia_estado: 'listo', ia_error: null });
      if (!c.puesto_actual) c.puesto_actual = 'Analista (IA)';
      if (c.nombre_auto) { c.nombre = 'Nombre Corregido ' + c.id.slice(0, 4); c.nombre_auto = false; }
      return { data: { ok: true, estado: 'listo' }, error: null };
    } },
    async rpc(fn, { q }) { return { data: tbl('candidatos').filter(c => c.organizacion_id === F.org && JSON.stringify(c).toLowerCase().includes(q.toLowerCase())).map(c => c.id), error: null }; },
    storage: { from: b => ({
      async upload(path, file) { F.files[b + '/' + path] = file.size; F.calls.push({ t: 'storage', op: 'upload', p: b + '/' + path }); if (!path.startsWith(F.org + '/')) return { error: { message: 'RLS storage' } }; return { data: { path }, error: null }; },
      async download(path) { const k = b + '/' + path; if (!(k in F.files)) return { data: null, error: { message: 'no existe' } }; return { data: new Blob(['contenido de ' + path]), error: null }; },
      async remove(paths) { F.calls.push({ t: 'storage', op: 'remove', p: paths }); paths.forEach(p => delete F.files[b + '/' + p]); return { data: [], error: null }; },
      async createSignedUrl(path) { return { data: { signedUrl: 'http://localhost:8799/archivo?p=' + encodeURIComponent(path) }, error: null }; },
    }) },
  };
}
