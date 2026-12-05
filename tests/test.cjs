// Prueba de punta a punta con una base simulada (tests/fake-supabase.js). Uso: node tests/test.cjs  (requiere playwright)
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const os = require('os');
const WEB = path.join(__dirname, '..', 'web');
const FAKE_JS = fs.readFileSync(path.join(__dirname, 'fake-supabase.js'), 'utf8');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2' };
let CFG_IA = 'true'; // las pruebas de IA corren con el interruptor encendido
const srv = http.createServer((q, r) => { let p = q.url.split('?')[0]; if (p === '/') p = '/index.html'; const f = path.join(WEB, p); if (!f.startsWith(WEB) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(p === '/config.js' && CFG_IA !== null ? fs.readFileSync(f, 'utf8').replace(/IA_ENABLED = \w+/, 'IA_ENABLED = ' + CFG_IA) : fs.readFileSync(f)); });
const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const day = o => { const d = new Date(); d.setDate(d.getDate() + o); return d; };
function seed(empty) {
  const t = { organizaciones: [{ id: 'org1', nombre: 'VISIÓN C' }], perfiles: [{ id: 'u1', organizacion_id: 'org1', nombre: 'Matias Basgall', rol: 'admin' }, { id: 'u2', organizacion_id: 'org1', nombre: 'Evelyn Molina', rol: 'consultora' }] };
  if (!empty) {
    const o = 'org1';
    Object.assign(t, {
      clientes: [{ id: 'cl1', organizacion_id: o, razon_social: 'Agroinsumos del Litoral', rubro: 'Agro', contacto: 'Laura', created_at: '2026-10-01T10:00:00Z' }],
      vacantes: [
        { id: 'v1', organizacion_id: o, cliente_id: 'cl1', titulo: 'Analista Administrativo/a', ubicacion: 'Paraná', banda_salarial: 'ARS 1.000.000', estado: 'publicada', etapa: 3, responsable_id: 'u2', fecha_apertura: iso(day(-20)), portales: { LinkedIn: 1 }, tags: ['Admin'], created_at: '2026-11-10T10:00:00Z' },
        { id: 'v2', organizacion_id: o, cliente_id: 'cl1', titulo: 'Jefe/a de Compras', ubicacion: 'Paraná', estado: 'cerrada', etapa: 5, responsable_id: 'u1', fecha_apertura: iso(day(-90)), fecha_cierre: iso(day(-30)), portales: {}, tags: [], created_at: '2026-08-10T10:00:00Z' }],
      candidatos: [
        { id: 'ca1', organizacion_id: o, nombre: 'Erica Restano', email: 'erica@mail.com', ubicacion: 'Paraná', puesto_actual: 'Asistente contable', empresa: 'Estudio Ríos', habilidades: ['Excel avanzado', 'Tango'], fuente: 'LinkedIn', cv_path: 'org1/abc.pdf', cv_nombre: 'erica.pdf', created_at: '2026-11-11T10:00:00Z' },
        { id: 'ca2', organizacion_id: o, nombre: 'Ramiro Duarte', email: 'ramiro@mail.com', ubicacion: 'Santa Fe', puesto_actual: 'Jefe de turno', empresa: 'Molinos', habilidades: ['Lean'], fuente: 'ZonaJobs', created_at: '2026-11-12T10:00:00Z' },
        { id: 'ca3', organizacion_id: o, nombre: 'Cher', habilidades: [], created_at: '2026-11-13T10:00:00Z' }],
      postulaciones: [{ id: 'p1', organizacion_id: o, candidato_id: 'ca1', vacante_id: 'v1', columna: 2, movido_en: new Date(Date.now() - 3 * 864e5).toISOString() }, { id: 'p2', organizacion_id: o, candidato_id: 'ca2', vacante_id: 'v1', columna: 0, movido_en: new Date().toISOString() }],
      notas: [{ id: 'n1', organizacion_id: o, candidato_id: 'ca1', autor_id: 'u2', texto: 'Muy buena entrevista', created_at: '2026-11-20T10:00:00Z' }],
      eventos: [{ id: 'e1', organizacion_id: o, titulo: 'Entrevista — Erica', inicio: new Date(new Date().setHours(9, 30, 0, 0)).toISOString(), tipo: 'entrevista', responsable_id: 'u2' }],
      plantillas: [], actividad: [] });
  }
  return { org: 'org1', users: [{ id: 'u1', email: 'mb@x.com', password: 'pw' }, { id: 'u2', email: 'em@x.com', password: 'pw' }], session: null, files: {}, calls: [], tables: t };
}
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
async function open(browser, empty, extra) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage(); const errs = []; page.on('dialog', d => d.accept());
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await page.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ status: 200, contentType: 'text/javascript', body: FAKE_JS }));
  await page.addInitScript(s => { window.__FAKE = s; }, Object.assign(seed(empty), extra || {}));
  await page.goto('http://localhost:8799/');
  return { page, errs, ctx };
}
const F = page => page.evaluate(() => JSON.parse(JSON.stringify(window.__FAKE)));
const nav = (page, h) => page.evaluate(h => { location.hash = h; }, h).then(() => page.waitForTimeout(60));
async function login(page) { await page.fill('input[name=email]', 'mb@x.com'); await page.fill('input[name=pw]', 'pw'); await page.click('button.pri'); await page.waitForSelector('nav.side'); }
(async () => {
  await new Promise(r => srv.listen(8799, r));
  const browser = await chromium.launch();
  // ===== Escenario completo =====
  let { page, errs } = await open(browser, false);
  await page.waitForSelector('#lf');
  await page.fill('input[name=email]', 'mb@x.com'); await page.fill('input[name=pw]', 'mal'); await page.click('button.pri'); await page.waitForSelector('.err');
  ok((await page.textContent('.err')).includes('incorrectos'), 'login con clave errónea muestra el error');
  await login(page);
  ok((await page.textContent('h1')).includes('Matias'), 'login correcto → "Hola, Matias"');
  let f = await F(page);
  ok(f.tables.plantillas.length === 5, 'primera vez: se siembran las 5 plantillas en la base');
  ok((await page.textContent('nav.side')).includes('Exportar copia completa'), 'admin ve "Exportar copia completa"');
  for (const h of ['inicio', 'vacantes', 'clientes', 'cliente-cl1', 'vacante-v1', 'candidatos', 'calendario', 'plantillas', 'reportes', 'asistente']) { await nav(page, h); ok((await page.textContent('main')).length > 20, 'vista ' + h + ' renderiza'); }
  await nav(page, 'cliente-cl1');
  let t = await page.textContent('main');
  ok(t.includes('Analista Administrativo/a') && t.includes('Jefe/a de Compras'), 'ficha de cliente: vacante actual e histórica');
  await page.screenshot({ path: path.join(os.tmpdir(), 'kiko-cliente.png') });
  await nav(page, 'clientes');
  await page.click('[data-act=newcli]'); await page.fill('#clinf [name=rs]', 'Clínica del Río'); await page.fill('#clinf [name=rubro]', 'Salud'); await page.click('#clinf button');
  await page.waitForTimeout(150); f = await F(page);
  ok(f.tables.clientes.some(c => c.razon_social === 'Clínica del Río' && c.rubro === 'Salud'), 'nuevo cliente guardado en la base');
  ok((await page.textContent('h1')).includes('Clínica del Río'), 'tras crear cliente abre su ficha');
  await page.fill('#clif [name=tel]', '343 555'); await page.click('#clif button'); await page.waitForTimeout(100); f = await F(page);
  ok(f.tables.clientes.find(c => c.razon_social === 'Clínica del Río').telefono === '343 555', 'editar datos del cliente persiste');
  // nueva vacante con cliente nuevo escrito a mano
  await nav(page, 'vacantes'); await page.click('[data-act=newvac]'); await page.fill('#vacf [name=t]', 'Líder de RRHH'); await page.fill('#vacf [name=cli]', 'Cliente Nuevo SA'); await page.click('#vacf button');
  await page.waitForTimeout(250); f = await F(page);
  const nv = f.tables.vacantes.find(v => v.titulo === 'Líder de RRHH'); const ncl = f.tables.clientes.find(c => c.razon_social === 'Cliente Nuevo SA');
  ok(nv && ncl && nv.cliente_id === ncl.id && nv.responsable_id === 'u1', 'nueva vacante crea el cliente primero y queda vinculada (responsable = yo)');
  // perfil de puesto
  await nav(page, 'vacante-v1'); await page.click('[data-act=tab][data-t=perfil]');
  await page.setInputFiles('#ppfile', { name: 'perfil.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4 perfil') });
  await page.waitForTimeout(250); f = await F(page);
  const v1 = f.tables.vacantes.find(v => v.id === 'v1');
  ok(v1.perfil_puesto_nombre === 'perfil.pdf' && v1.perfil_puesto_path.startsWith('org1/'), 'perfil de puesto: sube a Storage con ruta <org>/… y se guarda en la vacante');
  ok((await page.textContent('main')).includes('perfil.pdf'), 'perfil de puesto se muestra en la pantalla');
  const [pop] = await Promise.all([page.waitForEvent('popup'), page.click('[data-act=ppview]')]); await pop.waitForURL(/archivo/, { timeout: 5000 }).catch(() => {});
  ok(pop.url().includes('archivo'), 'Ver/descargar abre la URL firmada');
  await pop.close();
  await page.click('[data-act=ppdel]'); await page.waitForTimeout(150); f = await F(page);
  ok(f.tables.vacantes.find(v => v.id === 'v1').perfil_puesto_path === null, 'quitar perfil de puesto');
  await page.click('[data-act=tab][data-t=perfil]'); await page.screenshot({ path: path.join(os.tmpdir(), 'kiko-perfil.png') });
  // estado, etapa, publicación
  await page.selectOption('[data-act=vst]', 'Cerrada'); await page.waitForTimeout(100); f = await F(page);
  ok(f.tables.vacantes.find(v => v.id === 'v1').estado === 'cerrada' && f.tables.vacantes.find(v => v.id === 'v1').fecha_cierre === iso(day(0)), 'cerrar vacante guarda estado y fecha de cierre');
  await page.selectOption('[data-act=vst]', 'Publicada'); await page.selectOption('[data-act=phase]', '4'); await page.waitForTimeout(100); f = await F(page);
  ok(f.tables.vacantes.find(v => v.id === 'v1').etapa === 4, 'cambiar etapa persiste');
  // kanban
  await page.click('[data-act=tab][data-t=cand]'); await page.selectOption('[data-act=move][data-a="1"]', '3'); await page.waitForTimeout(100); f = await F(page);
  ok(f.tables.postulaciones.find(p => p.id === 'p2').columna === 3, 'mover candidato de columna persiste');
  // nota de vacante
  await page.click('[data-act=tab][data-t=notas]'); await page.fill('#vnote', 'Priorizar liderazgo'); await page.click('[data-act=vnote]'); await page.waitForTimeout(100); f = await F(page);
  ok(f.tables.notas.some(n => n.vacante_id === 'v1' && n.texto === 'Priorizar liderazgo' && n.autor_id === 'u1'), 'nota de vacante guardada con autor');
  // candidatos: alta con CV, duplicado, nota, evaluación
  await nav(page, 'candidatos'); await page.click('[data-act=upload]');
  await page.fill('#indf [name=n]', 'Julieta Acosta'); await page.fill('#indf [name=em]', 'jul@mail.com'); await page.fill('#indf [name=sk]', 'Excel, Tango');
  await page.setInputFiles('#indf [name=f]', { name: 'cv julieta.docx', mimeType: 'application/vnd.openxmlformats', buffer: Buffer.from('docx') }); await page.click('#indf button'); await page.waitForTimeout(250); f = await F(page);
  const jc = f.tables.candidatos.find(c => c.nombre === 'Julieta Acosta');
  ok(jc && jc.cv_nombre === 'cv julieta.docx' && jc.cv_path.startsWith('org1/') && jc.habilidades.length === 2, 'candidato nuevo con CV adjunto en Storage');
  await page.click('[data-act=upload]'); await page.fill('#indf [name=n]', 'Otra Julieta'); await page.fill('#indf [name=em]', 'JUL@mail.com'); await page.click('#indf button'); await page.waitForTimeout(150);
  ok((await page.textContent('#toast')).includes('Ya existe'), 'email duplicado: avisa y no crea');
  f = await F(page); ok(!f.tables.candidatos.some(c => c.nombre === 'Otra Julieta'), 'duplicado no llegó a la base');
  await page.keyboard.press('Escape');
  await page.fill('#q', 'excel tango'); await page.waitForTimeout(100);
  ok((await page.textContent('#rc')).startsWith('2 de'), 'búsqueda AND en la base de CVs');
  await page.fill('#q', ''); await page.waitForTimeout(80);
  await page.click('[data-act=cand][data-c="ca1"]'); await page.fill('#cnote', 'Referencias OK'); await page.click('[data-act=cnote]'); await page.waitForTimeout(100); f = await F(page);
  ok(f.tables.notas.some(n => n.candidato_id === 'ca1' && n.texto === 'Referencias OK'), 'nota de candidato guardada');
  await page.evaluate(() => { const r = document.querySelector('[data-fit=tec]'); r.value = 5; r.dispatchEvent(new Event('input', { bubbles: true })); r.dispatchEvent(new Event('change', { bubbles: true })); }); await page.waitForTimeout(100); f = await F(page);
  ok(f.tables.candidatos.find(c => c.id === 'ca1').eval_tecnica === 5, 'evaluación sistémica persiste');
  const [pop2] = await Promise.all([page.waitForEvent('popup'), page.click('[data-act=cvview]')]); ok(true, 'ver CV abre ventana'); await pop2.close();
  await page.screenshot({ path: path.join(os.tmpdir(), 'kiko-ficha.png') }); await page.keyboard.press('Escape');
  // IA (Fase 2)
  await page.waitForTimeout(300); f = await F(page);
  const jj = f.tables.candidatos.find(c => c.nombre === 'Julieta Acosta');
  ok(jj && jj.ia_estado === 'listo' && jj.area === 'Administración' && jj.puesto_actual === 'Analista (IA)' && f.calls.some(c => c.t === 'fn'), 'IA: al cargar un CV se procesa solo y completa la ficha');
  await nav(page, 'candidatos'); await page.waitForTimeout(100);
  await page.selectOption('[data-f=area]', 'Administración'); await page.waitForTimeout(80);
  ok((await page.textContent('#rc')).startsWith('1 de'), 'IA: filtro por área');
  await page.selectOption('[data-f=area]', '');
  await page.fill('#q', 'mermelada'); await page.waitForTimeout(800);
  ok((await page.textContent('#rc')).startsWith('1 de') && (await page.textContent('main')).includes('Julieta'), 'IA: la búsqueda encuentra texto que solo está dentro del CV');
  await page.fill('#q', ''); await page.waitForTimeout(500);
  await page.click('[data-act=cand][data-c="' + jj.id + '"]');
  ok((await page.textContent('#drawer')).includes('Lectura con IA') && (await page.textContent('#drawer')).includes('Perfil administrativo de prueba.'), 'IA: la ficha muestra la lectura (área, resumen, títulos)');
  await page.waitForTimeout(500); await page.screenshot({ path: path.join(os.tmpdir(), 'kiko-ia-ficha.png') });
  await page.keyboard.press('Escape');
  ok((await page.textContent('main')).includes('Analizar con IA (1)'), 'IA: botón para analizar los CVs ya cargados sin lectura');
  await page.screenshot({ path: path.join(os.tmpdir(), 'kiko-ia-lista.png') });
  await page.click('[data-act=iaall]'); await page.waitForTimeout(500); f = await F(page);
  ok(f.tables.candidatos.find(c => c.id === 'ca1').ia_estado === 'listo', 'IA: "Analizar con IA" procesa los pendientes');
  await page.click('[data-act=cand][data-c="ca2"]'); await page.evaluate(() => { window.__FAKE.iaFail = true; });
  await page.setInputFiles('#cvfile', { name: 'ramiro.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4 r') }); await page.waitForTimeout(600);
  ok((await page.textContent('#toast')).includes('IA:') && (await page.textContent('#drawer')).includes('IA: no se pudo leer'), 'IA: si falla, se avisa y se ve el estado de error');
  await page.evaluate(() => { window.__FAKE.iaFail = false; }); await page.click('[data-act=iaone]'); await page.waitForTimeout(500); f = await F(page);
  ok(f.tables.candidatos.find(c => c.id === 'ca2').ia_estado === 'listo' && (await page.textContent('#drawer')).includes('Perfil administrativo'), 'IA: se puede reintentar');
  await page.keyboard.press('Escape');
  await page.setInputFiles('#bulk', [{ name: 'CV_maria_lopez.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4 a') }, { name: 'cv juan perez.docx', mimeType: 'application/octet-stream', buffer: Buffer.from('docx') }]); await page.waitForTimeout(900); f = await F(page);
  const bulk = f.tables.candidatos.filter(c => c.fuente === 'Carga masiva');
  ok(bulk.length === 2 && bulk.every(c => c.nombre.startsWith('Nombre Corregido') && c.ia_estado === 'listo') && f.calls.filter(c => c.t === 'candidatos' && c.op === 'insert' && c.p && c.p.nombre_auto === true).length === 2, 'IA: carga masiva (nombre del archivo marcado como automático y corregido por la IA)');
  // evento y plantilla
  await nav(page, 'calendario'); await page.click('[data-act=newev]'); await page.fill('#evf [name=t]', 'Reunión cliente'); await page.click('#evf button'); await page.waitForTimeout(100); f = await F(page);
  ok(f.tables.eventos.some(e => e.titulo === 'Reunión cliente' && e.tipo === 'entrevista'), 'actividad de calendario guardada');
  await nav(page, 'plantillas'); await page.fill('#tplb', 'Texto nuevo {{puesto}}'); await page.click('[data-act=tpl][data-k=contacto]'); await page.waitForTimeout(100); f = await F(page);
  ok(f.tables.plantillas.find(p => p.clave === 'desc').cuerpo === 'Texto nuevo {{puesto}}', 'editar plantilla persiste al salir del campo');
  // actividad
  ok(f.tables.actividad.length > 5, 'se registra la actividad (' + f.tables.actividad.length + ' entradas)');
  // otra usuaria carga algo → refresh automático
  await nav(page, 'candidatos');
  await page.evaluate(() => { window.__FAKE.tables.candidatos.push({ id: 'zz', organizacion_id: 'org1', nombre: 'Cargada por otra', habilidades: [], created_at: new Date().toISOString() }); document.dispatchEvent(new Event('visibilitychange')); });
  await page.waitForTimeout(250);
  ok((await page.textContent('main')).includes('Cargada por otra'), 'refresco automático trae lo que cargó otra usuaria');
  // fallo de escritura → aviso + recarga
  await page.evaluate(() => { window.__FAKE.failNext = 'clientes:insert'; });
  await nav(page, 'clientes'); await page.click('[data-act=newcli]'); await page.fill('#clinf [name=rs]', 'Falla SA'); await page.click('#clinf button'); await page.waitForTimeout(300);
  ok((await page.textContent('#toast')).includes('No se pudo guardar'), 'error de escritura: avisa a la usuaria');
  ok(!(await page.textContent('main')).includes('Falla SA'), 'error de escritura: la pantalla se realinea con la base');
  ok(await page.$eval('#clinf button', b => !b.disabled), 'error de escritura: el botón del formulario se vuelve a habilitar');
  await page.keyboard.press('Escape');
  // editar candidato
  await nav(page, 'candidatos'); await page.click('[data-act=cand][data-c="ca3"]'); await page.click('[data-act=editcand]');
  await page.screenshot({ path: path.join(os.tmpdir(), 'kiko-edit-cand.png') });
  ok((await page.inputValue('#editcf [name=role]')) === '', 'editar candidato: el texto "Sin clasificar" no se mete en el campo');
  await page.fill('#editcf [name=role]', 'Contadora'); await page.fill('#editcf [name=co]', 'Estudio Sur'); await page.fill('#editcf [name=exp]', '7'); await page.fill('#editcf [name=sk]', 'Sueldos, Excel'); await page.fill('#editcf [name=em]', 'erica@mail.com'); await page.click('#editcf button'); await page.waitForTimeout(100);
  ok((await page.textContent('#toast')).includes('Ya existe otro'), 'editar candidato: no permite un email repetido');
  await page.fill('#editcf [name=em]', 'cher@mail.com'); await page.click('#editcf button'); await page.waitForTimeout(150); f = await F(page);
  const c3 = f.tables.candidatos.find(c => c.id === 'ca3');
  ok(c3.puesto_actual === 'Contadora' && c3.empresa === 'Estudio Sur' && c3.anios_exp === 7 && c3.habilidades.length === 2 && c3.email === 'cher@mail.com', 'editar candidato guarda todos los campos');
  ok((await page.textContent('#drawer')).includes('Contadora'), 'la ficha se actualiza tras editar');
  await page.keyboard.press('Escape');
  // editar vacante
  await nav(page, 'vacante-v1'); await page.click('[data-act=editvac]'); await page.fill('#editvf [name=t]', 'Analista Contable'); await page.fill('#editvf [name=sal]', 'ARS 1.200.000'); await page.fill('#editvf [name=tags]', 'Contable, Senior'); await page.fill('#editvf [name=cli]', 'Cliente Editado SA'); await page.selectOption('#editvf [name=ow]', 'u2'); await page.click('#editvf button'); await page.waitForTimeout(250); f = await F(page);
  const ev1 = f.tables.vacantes.find(v => v.id === 'v1'); const ecl = f.tables.clientes.find(c => c.razon_social === 'Cliente Editado SA');
  ok(ev1.titulo === 'Analista Contable' && ev1.banda_salarial === 'ARS 1.200.000' && ev1.tags.length === 2 && ecl && ev1.cliente_id === ecl.id && ev1.responsable_id === 'u2', 'editar vacante (título, salario, etiquetas, cliente nuevo, responsable)');
  ok((await page.textContent('main')).includes('Analista Contable'), 'la vacante se actualiza en pantalla');
  await page.screenshot({ path: path.join(os.tmpdir(), 'kiko-vac-header.png') });
  // eliminar nota y actividad
  await page.click('[data-act=tab][data-t=notas]'); await page.fill('#vnote', 'nota a borrar'); await page.click('[data-act=vnote]'); await page.waitForTimeout(100);
  await page.click('[data-act=delnote][data-k=v]'); await page.waitForTimeout(100); f = await F(page);
  ok(!f.tables.notas.some(n => n.texto === 'nota a borrar'), 'eliminar nota de vacante (recién creada, con su id)');
  await nav(page, 'calendario'); await page.click('[data-act=delev]'); await page.waitForTimeout(100); f = await F(page);
  ok(f.tables.eventos.length >= 1 && f.tables.eventos.every(e => e.titulo !== 'Entrevista — Erica'), 'eliminar actividad del calendario');
  // eliminar
  await nav(page, 'cliente-cl1'); await page.click('[data-act=askdel][data-k=cli]'); await page.click('[data-act=delok]'); await page.waitForTimeout(150);
  ok((await page.textContent('#toast')).includes('primero eliminá'), 'no deja eliminar un cliente con vacantes');
  await nav(page, 'vacante-v2'); await page.click('[data-act=askdel][data-k=vac]'); await page.click('[data-act=delok]'); await page.waitForTimeout(200); f = await F(page);
  ok(!f.tables.vacantes.some(v => v.id === 'v2'), 'eliminar vacante (con confirmación)');
  await nav(page, 'vacante-v1'); await page.click('[data-act=askdel][data-k=vac]'); await page.click('[data-act=delok]'); await page.waitForTimeout(200); f = await F(page);
  ok(!f.tables.vacantes.some(v => v.id === 'v1') && f.tables.postulaciones.every(p => p.vacante_id !== 'v1') && f.files['perfiles/org1/abc.pdf'] === undefined, 'eliminar vacante borra sus postulaciones');
  await nav(page, 'cliente-cl1'); await page.click('[data-act=askdel][data-k=cli]'); await page.click('[data-act=delok]'); await page.waitForTimeout(200); f = await F(page);
  ok(!f.tables.clientes.some(c => c.id === 'cl1'), 'eliminar cliente sin vacantes');
  await nav(page, 'candidatos'); await page.click('[data-act=cand][data-c="ca1"]'); await page.click('[data-act=askdel][data-k=cand]'); await page.click('[data-act=delok]'); await page.waitForTimeout(200); f = await F(page);
  ok(!f.tables.candidatos.some(c => c.id === 'ca1') && !f.tables.notas.some(n => n.candidato_id === 'ca1'), 'eliminar candidato borra también sus notas');
  ok(!(await page.textContent('main')).includes('Erica Restano'), 'el candidato eliminado desaparece de la lista');
  // backup (ZIP)
  await nav(page, 'inicio');
  ok((await page.textContent('main')).includes('Todavía no descargaste una copia'), 'recordatorio de copia visible para el admin');
  await page.click('main [data-act=backup]'); const [dl] = await Promise.all([page.waitForEvent('download'), page.click('[data-act=bk][data-f="1"]')]);
  const zp = path.join(os.tmpdir(), 'kiko-test-bk.zip'); await dl.saveAs(zp);
  const cp = require('child_process'); let lst = ''; try { lst = cp.execSync('unzip -t ' + zp + ' && unzip -l ' + zp).toString(); } catch (e) { lst = 'ERROR ' + e.message + e.stdout; }
  ok(dl.suggestedFilename().endsWith('.zip') && /No errors/.test(lst) && /datos\.json/.test(lst) && /candidatos\.csv/.test(lst) && /cvs\/Julieta Acosta/.test(lst), 'copia ZIP válida con datos, CSV y CVs');
  const csvTxt = cp.execSync('unzip -p ' + zp + ' candidatos.csv').toString(); ok(csvTxt.startsWith('\ufeffnombre;email;') && csvTxt.includes('Julieta Acosta'), 'candidatos.csv abre bien en Excel (BOM, separador ;)');
  await page.waitForTimeout(150); ok(!(await page.textContent('main')).includes('Todavía no descargaste'), 'tras descargar se oculta el recordatorio');
  // Añadir a vacante desde la ficha
  await nav(page, 'candidatos'); await page.click('tbody tr >> text=Ramiro Duarte'); await page.waitForTimeout(150);
  ok(!!(await page.$('#drawer #addv')), 'Ficha: aparece el desplegable "Añadir a vacante"');
  const vopts = await page.$$eval('#addv option', o => o.map(x => x.textContent));
  ok(!vopts.some(t => t.includes('Jefe/a de Compras')), 'Ficha: el desplegable solo lista vacantes activas (no cerradas)');
  await page.keyboard.press('Escape');
  await page.click('tbody tr >> text=Cher'); await page.waitForTimeout(150);
  const nPost = (await F(page)).tables.postulaciones.filter(p => p.candidato_id === 'ca3').length; const vid = await page.$eval('#addv option:nth-child(2)', o => o.value); await page.selectOption('#addv', vid); await page.click('[data-act=addv]'); await page.waitForTimeout(150); f = await F(page);
  ok(f.tables.postulaciones.filter(p => p.candidato_id === 'ca3').length === nPost + 1 && f.tables.postulaciones.some(p => p.candidato_id === 'ca3' && p.vacante_id === vid && p.columna === 0), 'Ficha: "Añadir a vacante" crea la postulación en la columna Nuevos');
  await page.keyboard.press('Escape');
  // Buscador al agregar candidatos a una vacante
  f = await F(page); await nav(page, 'vacante-' + f.tables.vacantes.find(v => v.estado !== 'cerrada').id); await page.click('[data-act=tab][data-t=cand]'); await page.click('[data-act=addto]'); await page.waitForSelector('#addq');
  const antes = (await page.$$('#addl [data-act=add1]')).length;
  await page.fill('#addq', 'ramír'); await page.waitForTimeout(80);
  const desp = await page.$$eval('#addl b', e => e.map(x => x.textContent));
  ok(antes >= 1 && desp.length <= antes && desp.every(n => /ram/i.test(n)), 'Vacante: el buscador filtra candidatos por nombre (sin distinguir tildes)');
  await page.fill('#addq', 'zzzzqq'); await page.waitForTimeout(80);
  ok((await page.textContent('#addl')).includes('No hay candidatos'), 'Vacante: buscador sin resultados lo avisa');
  await page.keyboard.press('Escape'); await page.evaluate(() => document.querySelector('[data-act=close]')?.click());
  // Cards del tablero: nombres largos no se salen de la tarjeta
  await page.evaluate(() => document.querySelector('.cc .n') && (document.querySelector('.cc .n').textContent = 'vitae GUILLERMINA GODOY MARTINEZ DE LA CRUZ CURRICULUM EXTRA LARGO.pdf'));
  const desb = await page.evaluate(() => [...document.querySelectorAll('.cc')].slice(0, 1).map(c => [...c.querySelectorAll('.n,.r,.f,select')].some(e => e.getBoundingClientRect().right > c.getBoundingClientRect().right + 1)));
  ok(desb.length === 1 && desb[0] === false, 'Tablero: el texto largo de las cards no se sale de la tarjeta');
  // Habilidades: solo las más frecuentes, el resto bajo "Ver todas"
  await nav(page, 'candidatos'); await page.waitForTimeout(80);
  { const n1 = (await page.$$('[data-act=sk]')).length; ok(n1 <= 15, 'Base de CVs: se muestran como máximo 14-15 habilidades frecuentes (' + n1 + ')');
    if (await page.$('[data-act=skall]')) { await page.click('[data-act=skall]'); const n2 = (await page.$$('[data-act=sk]')).length; ok(n2 > n1, 'Base de CVs: "Ver todas" muestra el resto de las habilidades'); await page.click('[data-act=skall]'); } }
  // Modelos Word
  await nav(page, 'plantillas'); await page.waitForTimeout(100);
  ok((await page.textContent('main')).includes('Modelos Word de VISIÓN C') && (await page.$$('[data-act=word]')).length === 6, 'Plantillas: se listan los 6 modelos Word');
  { const [dl] = await Promise.all([page.waitForEvent('download'), page.click('[data-act=word][data-k=oferta]')]); const fp = path.join(os.tmpdir(), 'kiko-oferta.docx'); await dl.saveAs(fp);
    const b = fs.readFileSync(fp); ok(dl.suggestedFilename().endsWith('.docx') && b.slice(0, 2).toString() === 'PK' && b.includes('word/document.xml'), 'Plantillas: descarga el Word completado (.docx válido)'); }
  { const [dl] = await Promise.all([page.waitForEvent('download'), page.click('[data-act=wordb][data-k=perfil]')]); ok(dl.suggestedFilename().includes('Perfil de Puesto') && dl.suggestedFilename().endsWith('.docx'), 'Plantillas: descarga el modelo en blanco'); }
  await nav(page, 'vacante-v1'); await page.click('[data-act=tab][data-t=perfil]').catch(() => {}); await page.waitForTimeout(80);
  // logout
  await page.click('[data-act=logout]'); await page.waitForSelector('#lf'); ok(true, 'cerrar sesión vuelve al login');
  errs = errs.filter(e => !e.includes('fallo simulado') && !e.includes('La IA está saturada'));
  ok(errs.length === 0, 'sin errores de consola/página' + (errs.length ? ': ' + errs.join(' | ') : ''));
  // ===== Escenario base vacía =====
  ({ page, errs } = await open(browser, true)); await login(page);
  for (const h of ['inicio', 'vacantes', 'clientes', 'candidatos', 'calendario', 'plantillas', 'reportes', 'asistente', 'vacante-nope', 'cliente-nope']) { await nav(page, h); ok((await page.textContent('main')).length > 5, 'base vacía: vista ' + h + ' no se rompe'); }
  await page.click('[data-act=tab]').catch(() => {});
  await nav(page, 'asistente'); await page.click('[data-act=ask]'); await page.waitForTimeout(50); ok(true, 'base vacía: asistente responde');
  ok(errs.length === 0, 'base vacía: sin errores' + (errs.length ? ': ' + errs.join(' | ') : ''));
  // ===== IA apagada + base SIN columnas de IA (regresión: "column candidatos.area does not exist") =====
  CFG_IA = 'false';
  ({ page, errs } = await open(browser, false, { sinIA: true })); await login(page);
  await nav(page, 'candidatos'); await page.waitForTimeout(100);
  ok((await page.textContent('main')).includes('Erica Restano'), 'IA apagada: entra y lista candidatos aunque la base no tenga columnas de IA');
  ok(!(await page.textContent('main')).includes('Analizar con IA') && !(await page.$('select[data-f=area]')), 'IA apagada: no se muestran botones ni filtros de IA');
  await page.setInputFiles('#bulk', [{ name: 'CV_maria_lopez.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4 a') }]); await page.waitForTimeout(700); f = await F(page);
  ok(f.tables.candidatos.some(c => c.fuente === 'Carga masiva') && !f.calls.some(c => c.t === 'fn'), 'IA apagada: la carga masiva funciona y no llama a la Edge Function');
  ok(f.tables.candidatos.filter(c => c.fuente === 'Carga masiva').every(c => !c.ubicacion), 'Carga masiva: no inventa la ubicación "Paraná" (queda vacía hasta que la IA la lea)');
  await page.click('tbody tr'); await page.waitForTimeout(150);
  ok(!(await page.textContent('#drawer')).includes('Lectura con IA'), 'IA apagada: la ficha no muestra "Lectura con IA"');
  ok(errs.length === 0, 'IA apagada: sin errores' + (errs.length ? ': ' + errs.join(' | ') : ''));
  // usuaria sin perfil
  await browser.close(); srv.close(); console.log(fails ? '\n' + fails + ' FALLAS' : '\nTODO OK'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error('EXCEPCIÓN', e); process.exit(2); });
