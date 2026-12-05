import {createClient} from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
import {SUPABASE_URL,SUPABASE_KEY,IA_ENABLED} from './config.js';
import {completarDocx,armarReemplazos} from './docx-fill.js';
{
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const COLORS=['#202f74','#27b4c9','#6a5acd','#2f9e6b','#d98b12','#c94a4a','#3b82c4','#8a4fa3'];
const ini=n=>n.split(' ').filter(Boolean).slice(0,2).map(w=>w[0]).join('').toUpperCase();
const avc=n=>COLORS[[...n].reduce((a,c)=>a+c.charCodeAt(0),0)%COLORS.length];
const AV=(n,c='')=>`<span class="av ${c}" style="background:${avc(n)}">${esc(ini(n))}</span>`;
const LOGO=`<svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="#fff"/><circle cx="20" cy="20" r="18" fill="none" stroke="#27b4c9" stroke-width="4" stroke-dasharray="70 44" transform="rotate(-40 20 20)"/><path d="M15 11v18M26 11l-8.5 9 8.5 9" fill="none" stroke="#202f74" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const ICON={clientes:'M4 21V5l8-2v18M12 9h8v12M7 9h2M7 13h2M7 17h2M15 13h2M15 17h2',inicio:'M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z',vacantes:'M4 7h16v12H4zM9 7V5h6v2',candidatos:'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21c0-4 3-6 7-6s7 2 7 6M17 11a3 3 0 100-6M22 21c0-3-2-5-5-5',calendario:'M4 6h16v15H4zM4 10h16M8 3v4M16 3v4',plantillas:'M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7',reportes:'M4 20V10M10 20V4M16 20v-7M22 20H2',asistente:'M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM19 15l1 2 2 1-2 1-1 2-1-2-2-1 2-1z'};
const ic=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${ICON[k]}"/></svg>`;

/* ---------- Datos de ejemplo ---------- */
const USERS=[],CL=[];
const STAGES=['Nuevos','Contactados','Entrevista','Evaluación sistémica','Terna presentada','Oferta','Incorporado'];
const PHASE_OF=[2,2,3,3,4,4,5];
const PHASES=['Definición del norte','Mapeo y atracción','Entrevistas y evaluación','Presentación y negociación','Onboarding activo'];
const PORTALS=['LinkedIn','ZonaJobs','Bumeran','Computrabajo','Link de postulación VISIÓN C'];
const V=[],C=[],A=[];
const day=o=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()+o);return d};
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const fdate=d=>d.toLocaleDateString('es-AR',{day:'numeric',month:'short'});
const monday=o=>{const d=day(0);const w=(d.getDay()+6)%7;d.setDate(d.getDate()-w+o*7);return d};
const E=[];
const ACT=[];
const DEFT={
 desc:{n:'Descripción de vacante',b:`{{puesto}} — {{cliente}}\n\nUbicación: {{ubicacion}}\nBanda salarial: {{salario}}\n\nEn VISIÓN C acompañamos a {{cliente}} en la búsqueda de una persona que se integre a su equipo como parte de un sistema vivo, con conexión real y desarrollo sostenible.\n\nQué vas a hacer\n• [responsabilidad principal]\n• [responsabilidad 2]\n\nQué buscamos\n• [experiencia / formación]\n• Capacidad de trabajo colaborativo y comunicación clara\n\nQué ofrecemos\n• [beneficios]\n\nPostulate en: {{link}}`},
 perfil:{n:'Perfil de puesto',b:`PERFIL DE PUESTO — {{puesto}}\nCliente: {{cliente}}\nReporta a: [líder]\n\n1. Misión del rol\n2. Desafíos de los primeros 90 días\n3. Competencias técnicas\n4. Competencias blandas y estilo relacional\n5. Cultura y valores del equipo\n6. Banda salarial acordada: {{salario}}\n7. Consultora responsable: {{consultora}}`},
 oferta:{n:'Carta oferta',b:`{{ciudad}}, {{fecha}}\n\nEstimado/a {{candidato}}:\n\nEn nombre de {{cliente}}, nos alegra ofrecerte el puesto de {{puesto}}.\n\nRemuneración bruta mensual: [monto]\nFecha de ingreso: [fecha]\nModalidad: [presencial/híbrida]\n\nVISIÓN C te acompañará durante los primeros 45 días de inducción con sesiones de coaching para vos y tu líder.\n\nSaludos cordiales,\n{{consultora}} — VISIÓN C`},
 terna:{n:'Informe de terna',b:`INFORME DE TERNA — {{puesto}} ({{cliente}})\nFecha: {{fecha}}\n\nPara cada candidato:\n• Resumen de trayectoria\n• Evaluación técnica\n• Fit cultural y estilo relacional\n• Potencial de desarrollo\n• Expectativa salarial y disponibilidad\n• Referencias chequeadas\n\nRecomendación de la consultora:\n\n{{consultora}} — VISIÓN C`},
 contacto:{n:'Email de contacto inicial',b:`Asunto: Propuesta laboral confidencial — {{puesto}}\n\nHola {{candidato}}, ¿cómo estás?\n\nSoy {{consultora}}, de VISIÓN C. Estamos acompañando a una empresa de {{ciudad}} en la búsqueda de {{puesto}} y tu perfil nos pareció muy interesante.\n\n¿Tenés 20 minutos esta semana para conversar?\n\nSaludos,\n{{consultora}}`}};

/* ---------- Capa de datos (Supabase) ---------- */
const sb=createClient(SUPABASE_URL,SUPABASE_KEY);
const T={};
const uid=()=>crypto.randomUUID();
const ROLE_L={admin:'Administrador/a',consultora:'Consultora',analista:'Analista de selección',administracion:'Administración'};
const STL={borrador:'Borrador',publicada:'Publicada',confidencial:'Confidencial',cerrada:'Cerrada'};
const STK=Object.fromEntries(Object.entries(STL).map(([k,v])=>[v,k]));
const KL={entrevista:'ent',cliente:'cli',onboarding:'onb'};
const KK={ent:'entrevista',cli:'cliente',onb:'onboarding'};
const dt=s=>typeof s==='string'&&s.length===10?new Date(s+'T00:00:00'):new Date(s);
const dOff=s=>{if(!s)return 0;const a=dt(s);a.setHours(0,0,0,0);return Math.round((a-day(0))/864e5)};
const pad=n=>String(n).padStart(2,'0');
const CAND_COLS='id,nombre,email,telefono,ubicacion,puesto_actual,empresa,anios_exp,pretension,habilidades,fuente,cv_path,cv_nombre,eval_tecnica,eval_cultural,eval_relacional,eval_potencial,created_at'+(IA_ENABLED?',area,nivel,titulos,resumen_ia,ia_estado,ia_error':'');
let pending=0;
/* Escritura: avisa si falla y recarga los datos para que la pantalla no quede desalineada */
const w=(p,msg)=>{pending++;return Promise.resolve(p).then(r=>{if(r&&r.error)throw r.error;return r}).catch(e=>{console.error(e);toast('No se pudo guardar'+(msg?' '+msg:'')+': '+(e.message||e));loadAll().then(render).catch(()=>{});return{error:e}}).finally(()=>{pending--})};
async function fetchAll(t,cols='*'){let out=[];for(let i=0;;i+=1000){const{data,error}=await sb.from(t).select(cols).order('id').range(i,i+999);if(error)throw error;out=out.concat(data);if(data.length<1000)break}return out}
const byDate=(a,b)=>String(b.created_at).localeCompare(String(a.created_at));
async function loadAll(){
 const[org,pf,cl,va,ca,po,no,ev,ac,pl]=await Promise.all([sb.from('organizaciones').select('id,nombre').maybeSingle(),fetchAll('perfiles'),fetchAll('clientes'),fetchAll('vacantes'),fetchAll('candidatos',CAND_COLS),fetchAll('postulaciones'),fetchAll('notas'),fetchAll('eventos'),
  sb.from('actividad').select('*').order('created_at',{ascending:false}).limit(40).then(r=>{if(r.error)throw r.error;return r.data}),fetchAll('plantillas')]);
 if(org.error)throw org.error;
 S.orgName=org.data?.nombre||'';
 USERS.length=0;USERS.push(...pf.sort((a,b)=>a.nombre.localeCompare(b.nombre)).map(p=>({id:p.id,n:p.nombre,r:ROLE_L[p.rol]||p.rol,rol:p.rol})));
 CL.length=0;CL.push(...cl.sort((a,b)=>a.razon_social.localeCompare(b.razon_social)).map(x=>({id:x.id,n:x.razon_social,cuit:x.cuit||'',rubro:x.rubro||'',ct:x.contacto||'',em:x.email||'',tel:x.telefono||'',loc:x.ubicacion||'',notas:x.notas||''})));
 const cn=id=>CL.find(c=>c.id===id)?.n||'Sin cliente';
 const vN={},cN={};
 no.sort(byDate).forEach(n=>{const o={id:n.id,u:n.autor_id,d:dOff(n.created_at),t:n.texto};if(n.vacante_id)(vN[n.vacante_id]=vN[n.vacante_id]||[]).push(o);else if(n.candidato_id)(cN[n.candidato_id]=cN[n.candidato_id]||[]).push(o)});
 V.length=0;V.push(...va.sort(byDate).map(v=>({id:v.id,t:v.titulo,cli:cn(v.cliente_id),cid:v.cliente_id,loc:v.ubicacion||'—',sal:v.banda_salarial||'A definir',st:STL[v.estado]||'Borrador',ph:v.etapa,ow:v.responsable_id,
  open:v.fecha_cierre?dOff(v.fecha_apertura)-dOff(v.fecha_cierre):dOff(v.fecha_apertura),pub:v.portales||{},tags:v.tags||[],notes:vN[v.id]||[],pp:v.perfil_puesto_path?{path:v.perfil_puesto_path,name:v.perfil_puesto_nombre||'Perfil de puesto'}:null})));
 C.length=0;C.push(...ca.sort(byDate).map(c=>({id:c.id,n:c.nombre,role:c.puesto_actual||'Sin clasificar — revisar CV',co:c.empresa||'—',sk:c.habilidades||[],loc:c.ubicacion||'—',src:c.fuente||'—',em:c.email||'',tel:c.telefono||'',exp:c.anios_exp||0,pret:+c.pretension||0,
  fit:{tec:c.eval_tecnica||3,cul:c.eval_cultural||3,rel:c.eval_relacional||3,pot:c.eval_potencial||3},notes:cN[c.id]||[],hist:[{d:dOff(c.created_at),t:'Ingresó a la base vía '+(c.fuente||'carga manual')}],cv:c.cv_path?{path:c.cv_path,name:c.cv_nombre||'CV'}:null,area:c.area||'',nivel:c.nivel||'',tit:c.titulos||[],res:c.resumen_ia||'',ia:c.ia_estado||'pendiente',iaerr:c.ia_error||''})));
 A.length=0;A.push(...po.map(p=>({id:p.id,c:p.candidato_id,v:p.vacante_id,s:p.columna,d:Math.max(0,-dOff(p.movido_en))})));
 E.length=0;E.push(...ev.map(x=>{const t=new Date(x.inicio);return{id:x.id,d:iso(t),h:pad(t.getHours())+':'+pad(t.getMinutes()),t:x.titulo,k:KL[x.tipo]||'ent',who:x.responsable_id,v:x.vacante_id||''}}));
 for(let i=A.length-1;i>=0;i--)if(!CC(A[i].c)||!VC(A[i].v))A.splice(i,1);
 ACT.length=0;ACT.push(...ac.map(a=>({d:dOff(a.created_at),u:a.usuario_id,t:a.texto})));
 for(const k of Object.keys(T))delete T[k];
 if(!pl.length){try{await sb.from('plantillas').insert(Object.entries(DEFT).map(([k,x])=>({clave:k,nombre:x.n,cuerpo:x.b})))}catch(e){console.error(e)}Object.entries(DEFT).forEach(([k,x])=>{T[k]={n:x.n,b:x.b}})}
 else pl.forEach(p=>{T[p.clave]={n:p.nombre,b:p.cuerpo}});
 ['perfil','oferta','terna'].forEach(k=>delete T[k]);/* reemplazadas por los modelos Word de Visión C */
 if(!T[S.tpl])S.tpl=Object.keys(T)[0];
 if(!VC(S.tv))S.tv=V[0]?.id||'';
}
const addA=(c,v,s,d)=>{const a={id:uid(),c,v,s,d};A.push(a);w(sb.from('postulaciones').insert({id:a.id,candidato_id:c,vacante_id:v,columna:s}),'la postulación');return a};
const mv=a=>w(sb.from('postulaciones').update({columna:a.s,movido_en:new Date().toISOString()}).eq('id',a.id),'el movimiento');
async function uploadFile(bucket,file){
 if(file.size>10*1024*1024)throw new Error('el archivo supera los 10 MB');
 const ext=((file.name.split('.').pop()||'bin').toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,5))||'bin';
 const path=S.org+'/'+uid()+'.'+ext;
 const{error}=await sb.storage.from(bucket).upload(path,file,{contentType:file.type||'application/octet-stream'});
 if(error)throw error;return{path,name:file.name}}
async function openFile(bucket,f){
 if(!f)return;const win=window.open('about:blank','_blank');
 const{data,error}=await sb.storage.from(bucket).createSignedUrl(f.path,300);
 if(error||!data){if(win)win.close();toast('No se pudo abrir el archivo');return}
 if(win)win.location.href=data.signedUrl;else toast('Habilitá las ventanas emergentes para ver el archivo')}
async function setPP(vid,file){if(!file)return;const v=VC(vid);toast('Subiendo perfil de puesto…');
 try{const f=await uploadFile('perfiles',file);const old=v.pp;const r=await w(sb.from('vacantes').update({perfil_puesto_path:f.path,perfil_puesto_nombre:f.name}).eq('id',vid),'el perfil de puesto');if(r.error)return;
  v.pp=f;if(old)sb.storage.from('perfiles').remove([old.path]);log('cargó el perfil de puesto de '+v.t);toast('Perfil de puesto guardado');render()}catch(e){toast('No se pudo subir: '+(e.message||e))}}
async function delPP(vid){const v=VC(vid);if(!v||!v.pp)return;const r=await w(sb.from('vacantes').update({perfil_puesto_path:null,perfil_puesto_nombre:null}).eq('id',vid));if(r.error)return;sb.storage.from('perfiles').remove([v.pp.path]);v.pp=null;toast('Perfil de puesto quitado');render()}
async function setCV(cid,file){if(!file)return;const c=CC(cid);toast('Subiendo CV…');
 try{const f=await uploadFile('cvs',file);const old=c.cv;const r=await w(sb.from('candidatos').update({cv_path:f.path,cv_nombre:f.name}).eq('id',cid),'el CV');if(r.error)return;
  c.cv=f;if(old)sb.storage.from('cvs').remove([old.path]);log('adjuntó un CV a '+c.n);toast('CV guardado');c.ia='pendiente';iaEnqueue([cid]);openCand(cid)}catch(e){toast('No se pudo subir: '+(e.message||e))}}
async function ensureCliente(name){name=name.trim();const ex=CL.find(c=>c.n.toLowerCase()===name.toLowerCase());if(ex)return ex.id;
 const c={id:uid(),n:name,cuit:'',rubro:'',ct:'',em:'',tel:'',loc:'',notas:''};CL.push(c);CL.sort((a,b)=>a.n.localeCompare(b.n));
 const r=await w(sb.from('clientes').insert({id:c.id,razon_social:name}),'el cliente');return r.error?null:c.id}
async function bulkLoad(fs){let n=0,dup=0,err=0,i=0;const ids=[];
 for(const f of fs){i++;
  try{if(f.name.toLowerCase().endsWith('.csv')){const tx=await f.text();for(const l of tx.split(/\r?\n/).slice(1).filter(Boolean)){const[nm,role,co,loc,em]=l.split(',').map(s=>s.trim());if(nm){newCand({n:nm,role,co,loc,em,src:'Carga masiva'})?n++:dup++}}}
  else{toast('Subiendo '+i+' de '+fs.length+'…');const cv=await uploadFile('cvs',f);const nc=newCand({n:f.name.replace(/\.[^.]+$/,'').replace(/[_-]+/g,' ').replace(/\b(cv|curriculum)\b/ig,'').trim()||f.name,src:'Carga masiva',auto:true,cv});if(nc){n++;ids.push(nc.id)}else dup++}}
  catch(x){err++;console.error(x)}}
 iaEnqueue(ids);log('cargó '+n+' CVs por carga masiva');closeAll();toast(n+' CVs cargados'+(dup?' · '+dup+' ya existían':'')+(err?' · '+err+' con error':''));go('candidatos');render()}
/* Copia de seguridad: ZIP con datos (JSON + CSV para Excel) y, opcionalmente, los CVs y perfiles */
const crcT=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc32=u=>{let c=-1;for(let i=0;i<u.length;i++)c=crcT[(c^u[i])&255]^(c>>>8);return(c^-1)>>>0};
function zip(files){const enc=new TextEncoder(),parts=[],cd=[];let off=0;const n=new Date();
 const dd=((n.getFullYear()-1980)<<9)|((n.getMonth()+1)<<5)|n.getDate(),tt=(n.getHours()<<11)|(n.getMinutes()<<5)|(n.getSeconds()>>1);
 for(const f of files){const nm=enc.encode(f.name),crc=crc32(f.data),sz=f.data.length;
  const lh=new DataView(new ArrayBuffer(30));lh.setUint32(0,0x04034b50,true);lh.setUint16(4,20,true);lh.setUint16(6,0x0800,true);lh.setUint16(10,tt,true);lh.setUint16(12,dd,true);lh.setUint32(14,crc,true);lh.setUint32(18,sz,true);lh.setUint32(22,sz,true);lh.setUint16(26,nm.length,true);
  parts.push(lh.buffer,nm,f.data);
  const ch=new DataView(new ArrayBuffer(46));ch.setUint32(0,0x02014b50,true);ch.setUint16(4,20,true);ch.setUint16(6,20,true);ch.setUint16(8,0x0800,true);ch.setUint16(12,tt,true);ch.setUint16(14,dd,true);ch.setUint32(16,crc,true);ch.setUint32(20,sz,true);ch.setUint32(24,sz,true);ch.setUint16(28,nm.length,true);ch.setUint32(42,off,true);
  cd.push(ch.buffer,nm);off+=30+nm.length+sz}
 const csz=cd.reduce((s,b)=>s+b.byteLength,0),end=new DataView(new ArrayBuffer(22));end.setUint32(0,0x06054b50,true);end.setUint16(8,files.length,true);end.setUint16(10,files.length,true);end.setUint32(12,csz,true);end.setUint32(16,off,true);
 return new Blob([...parts,...cd,end.buffer],{type:'application/zip'})}
const safeN=s=>String(s).replace(/[\\/:*?"<>|]+/g,' ').trim().slice(0,60)||'sin nombre';
const extN=n=>{const m=String(n).match(/\.[A-Za-z0-9]{1,5}$/);return m?m[0].toLowerCase():''};
const bkDays=()=>{try{const t=localStorage.getItem('kiko_last_backup');return t?Math.floor((Date.now()-new Date(t))/864e5):null}catch(e){return null}};
const backupNote=()=>{if(S.rol!=='admin')return'';const n=bkDays();if(n!==null&&n<7)return'';
 return `<div class="card" style="display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap;border-color:var(--teal)"><span>${n===null?'Todavía no descargaste una copia de seguridad en esta computadora.':'Hace '+n+' días que no descargás una copia de seguridad.'}</span><button class="btn sm pri" data-act="backup">Descargar copia</button></div>`};
function backupModal(){modal(`<div class="row"><h2>Copia de seguridad</h2><button class="x" data-act="close" aria-label="Cerrar">×</button></div><p>Se descarga un archivo ZIP a esta computadora con los datos en Excel (CSV) y en formato técnico (JSON).</p><div class="row"><button class="btn" data-act="bk" data-f="0">Solo datos (rápido)</button><button class="btn pri" data-act="bk" data-f="1">Datos + CVs y perfiles de puesto</button></div><p class="note">La segunda opción puede tardar varios minutos si hay muchos archivos. Guardala en un lugar seguro: contiene datos personales.</p>`)}
async function runBackup(withFiles){closeAll();toast('Preparando la copia…');
 try{const out={exportado:new Date().toISOString(),version:2};
  for(const t of['perfiles','clientes','vacantes','candidatos','postulaciones','notas','eventos','actividad','plantillas'])out[t]=await fetchAll(t,t==='candidatos'?CAND_COLS+',cv_texto':'*');
  const enc=new TextEncoder(),files=[],add=(n,s)=>files.push({name:n,data:typeof s==='string'?enc.encode(s):s});
  const q=v=>{v=v==null?'':Array.isArray(v)?v.join(', '):typeof v==='object'?JSON.stringify(v):String(v);return /[";\n\r]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
  const csv=(rows,cols)=>'﻿'+[cols.join(';'),...rows.map(r=>cols.map(c=>q(r[c])).join(';'))].join('\r\n');
  const cn=Object.fromEntries(out.clientes.map(c=>[c.id,c.razon_social]));
  add('datos.json',JSON.stringify(out,null,1));
  add('candidatos.csv',csv(out.candidatos,['nombre','email','telefono','ubicacion','puesto_actual','empresa','anios_exp','pretension','habilidades','fuente','area','nivel','titulos','resumen_ia','eval_tecnica','eval_cultural','eval_relacional','eval_potencial','cv_nombre','created_at']));
  add('clientes.csv',csv(out.clientes,['razon_social','cuit','rubro','contacto','email','telefono','ubicacion','notas']));
  add('vacantes.csv',csv(out.vacantes.map(v=>({...v,cliente:cn[v.cliente_id]||''})),['titulo','cliente','ubicacion','banda_salarial','estado','etapa','fecha_apertura','fecha_cierre','tags','perfil_puesto_nombre']));
  const miss=[];let nf=0;
  if(withFiles){const list=[...out.candidatos.filter(c=>c.cv_path).map(c=>({b:'cvs',p:c.cv_path,n:'cvs/'+safeN(c.nombre)+' - '+c.id.slice(0,8)+extN(c.cv_nombre||c.cv_path)})),
    ...out.vacantes.filter(v=>v.perfil_puesto_path).map(v=>({b:'perfiles',p:v.perfil_puesto_path,n:'perfiles-de-puesto/'+safeN(v.titulo)+' - '+v.id.slice(0,8)+extN(v.perfil_puesto_nombre||v.perfil_puesto_path)}))];
   let i=0;for(const f of list){i++;toast('Descargando archivos '+i+' de '+list.length+'…');
    try{const{data,error}=await sb.storage.from(f.b).download(f.p);if(error||!data)throw error||new Error('vacío');add(f.n,new Uint8Array(await data.arrayBuffer()));nf++}catch(e){miss.push(f.n)}}}
  add('LEEME.txt','Copia de seguridad de KIKO RRHH\r\nGenerada: '+new Date().toLocaleString('es-AR')+'\r\n\r\n- candidatos.csv, clientes.csv, vacantes.csv: se abren con Excel.\r\n- datos.json: copia técnica completa (sirve para restaurar).\r\n'+(withFiles?'- cvs/ y perfiles-de-puesto/: archivos adjuntos ('+nf+').\r\n':'- Esta copia NO incluye los archivos (CVs y perfiles).\r\n')+(miss.length?'\r\nNo se pudieron descargar:\r\n'+miss.join('\r\n')+'\r\n':'')+'\r\nContiene datos personales: guardala en un lugar seguro.\r\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(zip(files));a.download='kiko-rrhh-copia-'+iso(day(0))+'.zip';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),8000);
  try{localStorage.setItem('kiko_last_backup',new Date().toISOString())}catch(e){}
  toast(miss.length?'Copia descargada, pero '+miss.length+' archivos no se pudieron incluir':'Copia descargada');if(!$('#drawer').classList.contains('on'))render()}
 catch(e){toast('No se pudo exportar: '+(e.message||e))}}
/* IA: leer y clasificar CVs (función "procesar-cv" de Supabase; la clave de Anthropic nunca está en el navegador) */
const IAQ=[],IAON=new Set();let iaRun=0,iaErrShown=false;
const iaBusy=c=>IAON.has(c.id)||c.ia==='procesando';
const iaChip=c=>!IA_ENABLED||!c.cv?'':iaBusy(c)?'<span class="pill">⏳ IA leyendo…</span>':c.ia==='listo'?'':(c.ia==='error'||c.ia==='no_soportado')?`<span class="pill" style="background:#fdecea;color:#b3261e" title="${esc(c.iaerr)}">IA: no se pudo leer</span>`:'<span class="pill">IA pendiente</span>';
function paintIA(){if(!S.user||S.loading)return;const r=route();
 if((r==='candidatos'||r==='inicio'||r.startsWith('vacante-'))&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||''))render();
 if(S.cand&&$('#drawer').classList.contains('on')&&!($('#cnote')&&$('#cnote').value)&&!$('#modal').classList.contains('on'))openCand(S.cand)}
function iaEnqueue(ids){if(!IA_ENABLED)return;ids.forEach(id=>{const c=CC(id);if(!c||!c.cv||IAON.has(id))return;IAON.add(id);c.ia='procesando';IAQ.push(id)});iaPump();paintIA()}
function iaPump(){while(iaRun<2&&IAQ.length){const id=IAQ.shift();iaRun++;iaOne(id).finally(()=>{iaRun--;if(!iaRun&&!IAQ.length)iaErrShown=false;iaPump()})}}
async function iaOne(id){const c=CC(id);
 try{if(c&&c._p)await c._p;
  const{data,error}=await sb.functions.invoke('procesar-cv',{body:{candidato_id:id}});
  if(error){let m=error.message;try{const j=await error.context.json();if(j&&j.error)m=j.error}catch(e){}throw new Error(m)}
  if(data&&data.ok===false)throw new Error(data.error||'error')
 }catch(e){if(c){c.ia='error';c.iaerr=String(e.message||e)}console.error(e);if(!iaErrShown){iaErrShown=true;toast('IA: '+String(e.message||e))}}
 await iaReload(id);IAON.delete(id);paintIA()}
async function iaReload(id){const{data:d}=await sb.from('candidatos').select(CAND_COLS).eq('id',id).maybeSingle();const c=CC(id);if(!d||!c)return;
 Object.assign(c,{n:d.nombre,role:d.puesto_actual||'Sin clasificar — revisar CV',co:d.empresa||'—',loc:d.ubicacion||'—',em:d.email||'',tel:d.telefono||'',exp:d.anios_exp||0,sk:d.habilidades||[],area:d.area||'',nivel:d.nivel||'',tit:d.titulos||[],res:d.resumen_ia||'',ia:d.ia_estado||'pendiente',iaerr:d.ia_error||''})}
/* Búsqueda también dentro del contenido leído del CV (texto completo en la base, con raíces de palabras) */
let ftsT=null;
function ftsSearch(q){clearTimeout(ftsT);if(q.trim().length<3){S.fts=null;return}
 ftsT=setTimeout(async()=>{const{data,error}=await sb.rpc('buscar_candidatos',{q});if(error||S.q!==q)return;S.fts={q,ids:new Set(data||[])};
  const had=document.activeElement&&document.activeElement.id==='q',p=had?document.activeElement.selectionStart:0;render();if(had){const n=$('#q');if(n){n.focus();n.setSelectionRange(p,p)}}},350)}
/* Eliminar (con confirmación) */
const askDel=(what,kind,id,extra='')=>modal(`<div class="row"><h2>Eliminar ${what}</h2><button class="x" data-act="close" aria-label="Cerrar">×</button></div><p>${extra}Esta acción no se puede deshacer.</p><div class="row"><button class="btn" data-act="close">Cancelar</button><button class="btn pri" data-act="delok" data-k="${kind}" data-id="${id}">Eliminar</button></div>`);
async function delItem(kind,id){
 if(kind==='cli'){const c=CL.find(x=>x.id===id);if(!c)return;
  if(V.some(v=>v.cid===id)){closeAll();toast('Para eliminar el cliente, primero eliminá o reasigná sus vacantes');return}
  const r=await w(sb.from('clientes').delete().eq('id',id),'el cliente');if(r.error)return;
  CL.splice(CL.indexOf(c),1);log('eliminó el cliente '+c.n);closeAll();toast('Cliente eliminado');go('clientes');render()}
 else if(kind==='vac'){const v=VC(id);if(!v)return;
  const r=await w(sb.from('vacantes').delete().eq('id',id),'la vacante');if(r.error)return;
  V.splice(V.indexOf(v),1);for(let i=A.length-1;i>=0;i--)if(A[i].v===id)A.splice(i,1);E.forEach(e=>{if(e.v===id)e.v=''});
  if(v.pp)sb.storage.from('perfiles').remove([v.pp.path]);log('eliminó la vacante '+v.t);closeAll();toast('Vacante eliminada');go('vacantes');render()}
 else if(kind==='cand'){const c=CC(id);if(!c)return;
  const r=await w(sb.from('candidatos').delete().eq('id',id),'el candidato');if(r.error)return;
  C.splice(C.indexOf(c),1);for(let i=A.length-1;i>=0;i--)if(A[i].c===id)A.splice(i,1);
  if(c.cv)sb.storage.from('cvs').remove([c.cv.path]);log('eliminó al candidato '+c.n);closeAll();toast('Candidato eliminado');render()}}
/* Sesión */
async function enter(user){
 S.loading=true;render();
 try{
  const{data:p,error}=await sb.from('perfiles').select('id,organizacion_id,nombre,rol').eq('id',user.id).maybeSingle();
  if(error)throw error;
  if(!p){S.user=null;S.err='Tu usuario todavía no está vinculado a una organización. Avisá a la administración.';await sb.auth.signOut();return}
  S.user=user.id;S.org=p.organizacion_id;S.rol=p.rol;S.err='';
  await loadAll();
 }catch(e){console.error(e);S.user=null;S.err='No se pudo cargar tu cuenta: '+(e.message||e);try{await sb.auth.signOut()}catch(x){}}
 finally{S.loading=false;render()}}
async function doLogin(f,d){const btn=f.querySelector('button.pri');btn.disabled=true;S.err='';S.em=d.email;
 const{data,error}=await sb.auth.signInWithPassword({email:d.email.trim(),password:d.pw});
 if(error){S.err=/invalid/i.test(error.message)?'Email o contraseña incorrectos.':error.message;render();return}
 await enter(data.user)}
async function logout(){try{await sb.auth.signOut()}catch(e){}S.user=null;S.org=null;S.err='';[USERS,CL,V,C,A,E,ACT].forEach(a=>a.length=0);closeAll();render()}
async function boot(){S.loading=true;render();
 try{const{data:{session}}=await sb.auth.getSession();if(session){await enter(session.user);return}}catch(e){console.error(e)}
 S.loading=false;render()}
/* Actualización automática: trae lo que cargaron las demás consultoras */
async function refresh(){if(!S.user||S.loading||pending>0||document.hidden)return;
 if($('#modal').classList.contains('on')||$('#drawer').classList.contains('on'))return;
 if(['vnote','cnote','cq'].some(id=>$('#'+id)&&$('#'+id).value))return;
 if(/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||''))return;
 try{await loadAll();render()}catch(e){console.error(e)}}

/* ---------- Estado ---------- */
let S={user:null,org:null,rol:'',orgName:'',loading:false,err:'',em:'',tab:'cand',q:'',f:{loc:'',src:'',sk:'',area:''},tpl:'desc',tv:'',tc:'',wk:0,chat:[],cand:null};
const U=id=>USERS.find(u=>u.id===id)||{id:'',n:'Sin asignar',r:''};
const VC=id=>V.find(v=>v.id===id);const CC=id=>C.find(c=>c.id===id);
const fitAvg=c=>(c.fit.tec+c.fit.cul+c.fit.rel+c.fit.pot)/4;
const fitBars=c=>{const a=Math.round(fitAvg(c));return `<span class="fit" title="Fit sistémico ${fitAvg(c).toFixed(1)}/5">${[1,2,3,4,5].map(i=>`<i class="${i<=a?'on':''}"></i>`).join('')}</span>`};
const ago=d=>d===0?'hoy':(-d)+'d';
const toast=m=>{const t=$('#toast');t.textContent=m;t.style.display='block';clearTimeout(t._h);t._h=setTimeout(()=>t.style.display='none',2600)};
const log=t=>{ACT.unshift({d:0,u:S.user,t});w(sb.from('actividad').insert({texto:t}))};
const route=()=>(location.hash||'#inicio').slice(1);
const go=h=>{location.hash=h};

/* ---------- Vistas ---------- */
function login(){
 return `<div class="login"><section class="lbrand"><div class="logo">${LOGO}<div><b>KIKO RRHH</b><small>para VISIÓN C · coaching y desarrollo integral</small></div></div>
 <div><h1>Selección de talentos</h1><p style="max-width:44ch;opacity:.85;font-size:17px">Visión, estrategia, compromiso y logros… junto a vos y tu desarrollo.</p></div>
 <div class="phases" style="max-width:420px">${PHASES.map(()=>`<i class="on"></i>`).join('')}</div></section>
 <form class="lform" id="lf"><h2>Ingresar a KIKO RRHH</h2><p class="mute small">Usá el email y la contraseña que te dio la administración.</p>
 ${S.err?`<p role="alert" class="err" style="margin:0">${esc(S.err)}</p>`:''}
 <label class="l">Email<input type="email" name="email" required autocomplete="username" value="${esc(S.em)}"></label>
 <label class="l">Contraseña<input type="password" name="pw" required autocomplete="current-password" placeholder="••••••••"></label>
 <button class="btn pri" type="submit">Ingresar</button></form></div>`}
function loadingView(){return `<div class="login"><section class="lbrand"><div class="logo">${LOGO}<div><b>KIKO RRHH</b><small>cargando…</small></div></div></section></div>`}

function shell(r,body){
 const nav=[['inicio','Inicio'],['vacantes','Vacantes'],['clientes','Clientes'],['candidatos','Base de CVs'],['calendario','Calendario'],['plantillas','Plantillas'],['reportes','Reportes'],['asistente','Asistente Claude']];
 const cur=r.startsWith('vacante-')?'vacantes':r.startsWith('cliente-')?'clientes':r;const u=U(S.user);
 return `<div class="app"><nav class="side"><div class="logo">${LOGO}<div><b>KIKO RRHH</b><small>VISIÓN C · Selección</small></div></div>
 ${nav.map(([k,l])=>`<a href="#${k}" class="${cur===k?'on':''}">${ic(k)}${l}</a>`).join('')}
 <div class="me">${AV(u.n)}<span>${esc(u.n)}<br><span style="opacity:.7">${esc(u.r)}</span></span><button data-act="logout">Salir</button></div>${S.rol==='admin'?`<button data-act="backup" style="background:none;border:0;color:#dfe4ff;opacity:.7;font-size:12px;cursor:pointer;text-align:left;padding:4px 10px">Exportar copia completa</button>`:''}</nav><main>${body}</main></div>`}

function inicio(){
 const u=U(S.user),today=iso(day(0)),evs=E.filter(e=>e.d===today).sort((a,b)=>a.h.localeCompare(b.h));
 const act=V.filter(v=>v.st!=='Cerrada');
 return `<div class="top"><div><h1>Hola, ${esc(u.n.split(' ')[0])}</h1><p class="mute" style="margin:6px 0 0">${day(0).toLocaleDateString('es-AR',{weekday:'long',day:'numeric',month:'long'})}</p></div>
 <div class="row"><button class="btn" data-act="upload">Cargar CVs</button><button class="btn pri" data-act="newvac">Nueva vacante</button></div></div>
 ${backupNote()}<div class="kpis">${[[act.length,'Vacantes activas'],[C.length,'CVs en la base'],[A.filter(a=>a.s===2||a.s===3).length,'En entrevista / evaluación'],[A.filter(a=>a.s===4).length,'En terna presentada']].map(([n,l])=>`<div class="card kpi"><b>${n}</b><span class="mute small">${l}</span></div>`).join('')}</div>
 <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr))">
 <section class="card"><h2>Agenda de hoy</h2>${evs.length?evs.map(e=>`<div class="ev ${e.k==='cli'?'cli':e.k==='onb'?'onb':''}" style="margin-top:10px"><b>${e.h} · ${esc(e.t)}</b>${esc(U(e.who).n)}</div>`).join(''):`<p class="mute">No hay actividades para hoy. <a href="#calendario">Ver calendario</a></p>`}</section>
 <section class="card"><h2>Actividad reciente</h2>${ACT.slice(0,6).map(a=>`<div class="row" style="margin-top:10px;flex-wrap:nowrap">${AV(U(a.u).n)}<span class="small"><b>${esc(U(a.u).n)}</b> ${esc(a.t)} <span class="mute">· ${ago(a.d)}</span></span></div>`).join('')}</section></div>
 <h2>Vacantes en curso</h2><div class="grid">${act.map(vcard).join('')}</div>`}

const stPill=s=>`<span class="pill ${s==='Publicada'?'pub':s==='Confidencial'?'conf':'bor'}">${esc(s)}</span>`;
const phaseBar=v=>`<div class="phases" title="Etapa ${v.ph}: ${PHASES[v.ph-1]}">${PHASES.map((_,i)=>`<i class="${i<v.ph?'on':''}"></i>`).join('')}</div>`;
function vcard(v){const n=A.filter(a=>a.v===v.id).length;
 return `<a href="#vacante-${v.id}" class="card" style="text-decoration:none;color:inherit;display:flex;flex-direction:column;gap:10px"><div class="row" style="justify-content:space-between">${stPill(v.st)}<span class="mute small">${-v.open} días abierta</span></div>
 <h3>${esc(v.t)}</h3><span class="mute small">${esc(v.cli)} · ${esc(v.loc)}</span>${phaseBar(v)}
 <div class="row small" style="justify-content:space-between"><span>Etapa ${v.ph}: <b>${PHASES[v.ph-1]}</b></span><span class="mute">${n} candidatos</span></div></a>`}

function vacantes(){return `<div class="top"><h1>Vacantes</h1><button class="btn pri" data-act="newvac">Nueva vacante</button></div>
 <div class="card" style="padding:0 8px"><table class="stack"><thead><tr><th>Puesto</th><th>Cliente</th><th>Estado</th><th>Etapa</th><th class="num">Candidatos</th><th>Responsable</th><th class="num">Días</th></tr></thead><tbody>
 ${V.map(v=>`<tr><td><a href="#vacante-${v.id}"><b>${esc(v.t)}</b></a><br><span class="mute small">${esc(v.loc)}</span></td><td>${esc(v.cli)}</td><td>${stPill(v.st)}</td><td style="min-width:120px">${phaseBar(v)}<span class="small mute">${PHASES[v.ph-1]}</span></td><td class="num">${A.filter(a=>a.v===v.id).length}</td><td>${esc(U(v.ow).n)}</td><td class="num">${-v.open}</td></tr>`).join('')}</tbody></table></div>`}

function vacante(id){const v=VC(id);if(!v)return `<p>Vacante no encontrada. <a href="#vacantes">Volver</a></p>`;
 const apps=A.filter(a=>a.v===id);
 const tabs=[['cand','Candidatos',apps.length],['res','Resumen'],['perfil','Perfil de puesto'],['pub','Publicación'],['act','Actividades'],['notas','Notas']];
 let body='';
 if(S.tab==='cand')body=`<div class="board">${STAGES.map((s,i)=>{const l=apps.filter(a=>a.s===i);return `<div class="col" data-stage="${i}"><div class="colh"><span>${s}<small>${PHASES[PHASE_OF[i]-1]}</small></span><span class="cnt">${l.length}</span></div>${l.map(a=>ccard(a)).join('')||`<p class="note" style="text-align:center">Arrastrá candidatos acá</p>`}</div>`}).join('')}</div>
 <div class="row"><button class="btn" data-act="addto" data-v="${id}">Agregar desde la base</button><button class="btn" data-act="ai-terna" data-v="${id}">${ic('asistente')}Sugerir terna con Claude</button></div>`;
 else if(S.tab==='res')body=`<div class="grid"><section class="card"><h3>Definición del norte</h3><p class="small">${esc(v.cli)} busca ${esc(v.t.toLowerCase())} para ${esc(v.loc)}. Banda acordada: <b>${esc(v.sal)}</b>.</p><div class="chips">${v.tags.map(t=>`<span class="pill tl">${esc(t)}</span>`).join('')}</div></section>
 <section class="card"><h3>Embudo</h3>${STAGES.map((s,i)=>{const n=apps.filter(a=>a.s>=i).length;return `<div class="brow"><span>${s}</span><div class="bar"><i style="width:${apps.length?n/apps.length*100:0}%"></i></div><b>${n}</b></div>`}).join('')}</section>
 <section class="card"><h3>Condiciones comerciales</h3><p class="small">Honorarios: 1 sueldo bruto de la posición.<br>30% de activación al inicio · 70% contra incorporación.<br>Garantía de 60 a 90 días · reapertura sin costo dentro de los 60 días.</p></section></div>`;
 else if(S.tab==='perfil')body=`<section class="card"><h3>Perfil de puesto</h3>${v.pp?`<div class="row" style="margin-top:10px"><span class="pill tl">${esc(v.pp.name)}</span><button class="btn sm" data-act="ppview" data-v="${id}">Ver / descargar</button><button class="btn sm" data-act="ppdel" data-v="${id}">Quitar</button></div>`:'<p class="mute">Todavía no hay un perfil de puesto cargado.</p>'}
  <div class="row" style="margin-top:10px"><button class="btn sm" data-act="wordv" data-k="perfil" data-v="${id}">Descargar modelo de Perfil de Puesto completado con esta vacante</button></div>
 <label class="l" style="margin-top:14px">${v.pp?'Reemplazar archivo':'Subir perfil de puesto'} (PDF o Word)<input type="file" id="ppfile" accept=".pdf,.doc,.docx"></label><p class="note">Se guarda en la nube y lo ven todas las consultoras de la organización. Máximo 10 MB.</p></section>`;
 else if(S.tab==='pub')body=`<section class="card"><h3>Publicar en portales</h3><p class="mute small">Elegí dónde publicar. El aviso se arma con la plantilla "Descripción de vacante".</p>
 <table class="stack"><thead><tr><th>Portal</th><th>Estado</th><th>Postulantes</th><th></th></tr></thead><tbody>${PORTALS.map(p=>{const on=v.pub[p];const n=C.filter(c=>A.some(a=>a.v===id&&a.c===c.id)&&p.startsWith(c.src.split(' ')[0])).length;return `<tr><td><b>${p}</b></td><td>${on?'<span class="pill pub">Publicado</span>':'<span class="pill">No publicado</span>'}</td><td>${on?n:'—'}</td><td><button class="btn sm ${on?'':'pri'}" data-act="pub" data-v="${id}" data-p="${esc(p)}">${on?'Despublicar':'Publicar'}</button></td></tr>`}).join('')}</tbody></table>
 <p class="note">Demostración: por ahora el botón solo registra el estado, no publica en el portal. El link de postulación propio estará disponible próximamente.</p></section>`;
 else if(S.tab==='act')body=`<section class="card"><h3>Actividades de la vacante</h3>${E.filter(e=>e.v===id).map(e=>`<div class="ev ${e.k}" style="margin-top:8px"><b>${fdate(new Date(e.d+'T12:00'))} ${e.h} · ${esc(e.t)}</b>${esc(U(e.who).n)} <button class="btn sm" data-act="delev" data-e="${e.id}" style="padding:0 8px;min-height:0;font-size:11px;margin-left:8px">Eliminar</button></div>`).join('')||'<p class="mute">Sin actividades.</p>'}<button class="btn" style="margin-top:12px" data-act="newev" data-v="${id}">Agendar actividad</button></section>`;
 else body=`<section class="card"><h3>Notas internas</h3><textarea id="vnote" placeholder="Ej.: el cliente prioriza estilo de liderazgo cercano…"></textarea><button class="btn pri" style="margin-top:10px" data-act="vnote" data-v="${id}">Guardar nota</button>${(v.notes||[]).map(n=>`<div class="card" style="margin-top:10px;padding:12px"><span class="small mute">${esc(U(n.u).n)} · ${ago(n.d)}</span> <button class="btn sm" data-act="delnote" data-k="v" data-n="${n.id}" style="padding:0 8px;min-height:0;font-size:11px;margin-left:8px">Eliminar</button><p style="margin:4px 0 0">${esc(n.t)}</p></div>`).join('')}</section>`;
 return `<a href="#vacantes" class="small">← Vacantes</a><div class="card vhead"><span class="av lg" style="background:var(--navy)">${esc(ini(v.cli))}</span><div style="flex:1">
 <div class="row"><h1>${esc(v.t)}</h1>${stPill(v.st)}<span class="pill tl">Etapa ${v.ph}: ${PHASES[v.ph-1]}</span><span class="pill">${AV(U(v.ow).n).replace('class="av "','class="av" style="width:18px;height:18px;font-size:8px;background:'+avc(U(v.ow).n)+'"')}${esc(U(v.ow).n)}</span></div>
 <div class="meta"><span style="width:110px">${phaseBar(v)}</span><span>🏢 ${v.cid?`<a href="#cliente-${v.cid}">${esc(v.cli)}</a>`:esc(v.cli)}</span><span>📍 ${esc(v.loc)}</span><span><b>${esc(v.sal)}</b></span></div>
 <div class="row" style="margin-top:12px"><label class="small">Avanzar etapa <select data-act="phase" data-v="${id}" style="width:auto;max-width:100%;margin-left:6px">${PHASES.map((p,i)=>`<option value="${i+1}" ${v.ph===i+1?'selected':''}>${i+1}. ${p}</option>`).join('')}</select></label><label class="small">Estado <select data-act="vst" data-v="${id}" style="width:auto;max-width:100%;margin-left:6px">${['Borrador','Publicada','Confidencial','Cerrada'].map(s=>`<option ${v.st===s?'selected':''}>${s}</option>`).join('')}</select></label><button class="btn sm" data-act="editvac" data-v="${id}" style="margin-left:auto">Editar vacante</button><button class="btn sm" data-act="askdel" data-k="vac" data-id="${id}">Eliminar vacante</button></div></div></div>
 <div class="tabs">${tabs.map(([k,l,n])=>`<button class="${S.tab===k?'on':''}" data-act="tab" data-t="${k}">${l}${n!=null?` <span class="cnt">${n}</span>`:''}</button>`).join('')}</div>${body}`}

function ccard(a){const c=CC(a.c);return `<div class="cc" draggable="true" data-a="${A.indexOf(a)}">${AV(c.n)}<div><button class="n" data-act="cand" data-c="${c.id}">${esc(c.n)}</button><div class="r">${esc(c.role)}</div><div class="r">@ ${esc(c.co)}</div></div>
 <div class="f">${fitBars(c)}<select data-act="move" data-a="${A.indexOf(a)}" aria-label="Mover etapa">${STAGES.map((s,i)=>`<option value="${i}" ${a.s===i?'selected':''}>${s}</option>`).join('')}</select><span>${a.d}d</span></div></div>`}

function matches(c,q){const hay=[c.n,c.role,c.co,c.loc,c.src,c.sk.join(' '),c.area,c.nivel,c.tit.join(' '),c.res,c.notes.map(n=>n.t).join(' ')].join(' ').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 const toks=q.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').match(/-?"[^"]+"|\S+/g)||[];
 return toks.every(t=>{const neg=t.startsWith('-');t=t.replace(/^-/,'').replace(/"/g,'');if(t.includes('|'))return t.split('|').some(x=>hay.includes(x))!==neg;return hay.includes(t)!==neg})}
function hl(s){const q=S.q.replace(/[-"|]/g,' ').trim();if(!q)return esc(s);let out=esc(s);q.split(/\s+/).filter(w=>w.length>1).forEach(w=>{out=out.replace(new RegExp('('+w.replace(/[.*+?^${}()[\]\\]/g,'\\$&')+')','gi'),'<mark>$1</mark>')});return out}
function candidatos(){
 const skCount={};C.forEach(c=>new Set(c.sk).forEach(x=>skCount[x]=(skCount[x]||0)+1));
 const allSk=Object.keys(skCount).sort((a,b)=>skCount[b]-skCount[a]||a.localeCompare(b)),TOPSK=14;
 const skShow=S.skAll?[...allSk].sort((a,b)=>a.localeCompare(b)):allSk.slice(0,TOPSK).concat(S.f.sk&&!allSk.slice(0,TOPSK).includes(S.f.sk)?[S.f.sk]:[]);
 const res=C.filter(c=>(matches(c,S.q)||(S.fts&&S.fts.q===S.q&&S.fts.ids.has(c.id)))&&(!S.f.area||c.area===S.f.area)&&(!S.f.loc||c.loc===S.f.loc)&&(!S.f.src||c.src===S.f.src)&&(!S.f.sk||c.sk.includes(S.f.sk)));const shown=res.slice(0,200);
 return `<div class="top"><h1>Base de CVs</h1><div class="row">${(()=>{const n=C.filter(c=>c.cv&&(c.ia==='pendiente'||c.ia==='error')&&!iaBusy(c)).length;return n&&IA_ENABLED?`<button class="btn" data-act="iaall">${ic('asistente')}Analizar con IA (${n})</button>`:''})()}<button class="btn" data-act="upload">Cargar CVs</button></div></div>
 <section class="card" style="display:flex;flex-direction:column;gap:12px"><input id="q" type="search" value="${esc(S.q)}" placeholder='Buscar: excel "liquidación de sueldos" paraná -freelance  (| = o)' aria-label="Buscar candidatos">
 <div class="f2"><select data-f="loc"><option value="">Todas las ubicaciones</option>${[...new Set(C.map(c=>c.loc))].sort().map(l=>`<option ${S.f.loc===l?'selected':''}>${esc(l)}</option>`).join('')}</select>
 ${IA_ENABLED?`<select data-f="area"><option value="">Todas las áreas</option>${[...new Set(C.map(c=>c.area).filter(Boolean))].sort().map(l=>`<option ${S.f.area===l?'selected':''}>${esc(l)}</option>`).join('')}</select>`:''}
 <select data-f="src"><option value="">Todas las fuentes</option>${[...new Set(C.map(c=>c.src))].sort().map(l=>`<option ${S.f.src===l?'selected':''}>${esc(l)}</option>`).join('')}</select></div>
 <div class="chips"><span class="small mute" style="align-self:center">Habilidades más frecuentes:</span>${skShow.map(s=>`<button class="chip ${S.f.sk===s?'on':''}" data-act="sk" data-s="${esc(s)}">${esc(s)}${skCount[s]>1?` <span class="mute">${skCount[s]}</span>`:''}</button>`).join('')}${allSk.length>TOPSK?`<button class="chip" data-act="skall" style="border-style:dashed">${S.skAll?'Ver menos':'Ver todas ('+allSk.length+')'}</button>`:''}</div></section>
 <p class="mute small" id="rc">${res.length} de ${C.length} candidatos${res.length>200?' · mostrando los primeros 200: afiná la búsqueda':''}</p>
 <div class="card" style="padding:0 8px"><table class="stack"><thead><tr><th>Candidato</th><th>Experiencia</th><th>Habilidades</th><th>Ubicación</th><th>Fuente</th><th>Fit</th><th>Procesos</th></tr></thead><tbody>
 ${shown.map(c=>`<tr><td><div class="row" style="flex-wrap:nowrap">${AV(c.n)}<button class="n" style="background:none;border:0;padding:0;cursor:pointer;font-weight:600;color:inherit;text-align:left" data-act="cand" data-c="${c.id}">${hl(c.n)}</button></div></td><td>${hl(c.role)}<br><span class="mute small">${hl(c.co)} · ${c.exp} años</span>${c.area?`<br><span class="pill tl">${esc(c.area)}</span>`:''} ${iaChip(c)}</td><td class="small">${c.sk.map(hl).join(', ')}</td><td>${hl(c.loc)}</td><td><span class="pill">${esc(c.src)}</span></td><td>${fitBars(c)}</td><td class="small">${A.filter(a=>a.c===c.id).map(a=>esc(VC(a.v).t)).join('<br>')||'—'}</td></tr>`).join('')||`<tr><td colspan="7" class="mute">Sin resultados. Probá con menos términos.</td></tr>`}</tbody></table></div>`}

const cliForm=(c={})=>`<label class="l">Razón social<input name="rs" required value="${esc(c.n||'')}"></label><label class="l">CUIT<input name="cuit" value="${esc(c.cuit||'')}"></label><label class="l">Rubro<input name="rubro" value="${esc(c.rubro||'')}"></label><label class="l">Persona de contacto<input name="ct" value="${esc(c.ct||'')}"></label><label class="l">Email<input name="em" type="email" value="${esc(c.em||'')}"></label><label class="l">Teléfono<input name="tel" value="${esc(c.tel||'')}"></label><label class="l">Ubicación<input name="loc" value="${esc(c.loc||'')}"></label><label class="l" style="grid-column:1/-1">Notas<textarea name="notas" style="min-height:80px">${esc(c.notas||'')}</textarea></label>`;
const cliRow=d=>({razon_social:d.rs.trim(),cuit:d.cuit.trim()||null,rubro:d.rubro.trim()||null,contacto:d.ct.trim()||null,email:d.em.trim()||null,telefono:d.tel.trim()||null,ubicacion:d.loc.trim()||null,notas:d.notas.trim()||null});
function clientes(){
 return `<div class="top"><h1>Clientes</h1><button class="btn pri" data-act="newcli">Nuevo cliente</button></div>
 <div class="card" style="padding:0 8px"><table class="stack"><thead><tr><th>Cliente</th><th>Rubro</th><th>Contacto</th><th>Ubicación</th><th class="num">Vacantes actuales</th><th class="num">Históricas</th></tr></thead><tbody>
 ${CL.map(c=>{const vs=V.filter(v=>v.cid===c.id);return `<tr><td><a href="#cliente-${c.id}"><b>${esc(c.n)}</b></a></td><td>${esc(c.rubro)||'—'}</td><td>${esc(c.ct)||'—'}${c.em?`<br><span class="mute small">${esc(c.em)}</span>`:''}</td><td>${esc(c.loc)||'—'}</td><td class="num">${vs.filter(v=>v.st!=='Cerrada').length}</td><td class="num">${vs.filter(v=>v.st==='Cerrada').length}</td></tr>`}).join('')||`<tr><td colspan="6" class="mute">Todavía no hay clientes. Creá el primero con "Nuevo cliente".</td></tr>`}</tbody></table></div>`}
function cliente(id){const c=CL.find(x=>x.id===id);if(!c)return `<p>Cliente no encontrado. <a href="#clientes">Volver</a></p>`;
 const vs=V.filter(v=>v.cid===id),act=vs.filter(v=>v.st!=='Cerrada'),his=vs.filter(v=>v.st==='Cerrada');
 const li=v=>`<div class="row" style="flex-wrap:nowrap;justify-content:space-between;margin-top:10px"><span><a href="#vacante-${v.id}"><b>${esc(v.t)}</b></a><br><span class="mute small">${esc(v.loc)} · ${A.filter(a=>a.v===v.id).length} candidatos</span></span>${stPill(v.st)}</div>`;
 return `<a href="#clientes" class="small">← Clientes</a><div class="top"><div class="row"><span class="av lg" style="background:var(--navy)">${esc(ini(c.n))}</span><h1>${esc(c.n)}</h1></div><div class="row"><button class="btn" data-act="askdel" data-k="cli" data-id="${id}">Eliminar cliente</button><button class="btn pri" data-act="newvac" data-cid="${id}">Nueva vacante</button></div></div>
 <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr))">
 <section class="card"><h3>Datos del cliente</h3><form id="clif" data-id="${id}" class="f2" style="margin-top:10px">${cliForm(c)}<span style="align-self:end"><button class="btn pri">Guardar cambios</button></span></form></section>
 <section class="card"><h3>Vacantes actuales <span class="cnt">${act.length}</span></h3>${act.map(li).join('')||'<p class="mute">No hay vacantes abiertas.</p>'}</section>
 <section class="card"><h3>Vacantes históricas <span class="cnt">${his.length}</span></h3>${his.map(li).join('')||'<p class="mute">Todavía no hay vacantes cerradas.</p>'}</section></div>`}

function calendario(){const m=monday(S.wk);const days=[0,1,2,3,4].map(i=>{const d=new Date(m);d.setDate(d.getDate()+i);return d});const t=iso(day(0));
 return `<div class="top"><h1>Calendario</h1><div class="row"><button class="btn sm" data-act="wk" data-d="-1">← Semana anterior</button><button class="btn sm" data-act="wk" data-d="0">Hoy</button><button class="btn sm" data-act="wk" data-d="1">Siguiente →</button><button class="btn pri" data-act="newev">Nueva actividad</button></div></div>
 <div class="row small"><span class="ev" style="padding:2px 8px">Entrevistas</span><span class="ev cli" style="padding:2px 8px">Cliente</span><span class="ev onb" style="padding:2px 8px">Onboarding 45 días</span></div>
 <div class="week">${days.map(d=>{const k=iso(d);return `<div class="day ${k===t?'today':''}"><b class="small" style="text-transform:capitalize">${d.toLocaleDateString('es-AR',{weekday:'long',day:'numeric'})}</b>${E.filter(e=>e.d===k).sort((a,b)=>a.h.localeCompare(b.h)).map(e=>`<div class="ev ${e.k}"><b>${e.h}</b>${esc(e.t)}<br><span class="mute">${esc(U(e.who).n)}</span> <button class="btn sm" data-act="delev" data-e="${e.id}" style="padding:0 8px;min-height:0;font-size:11px;margin-left:8px">Eliminar</button></div>`).join('')}</div>`}).join('')}</div>`}

function fillT(b){const v=VC(S.tv)||V[0]||{t:'[puesto]',cli:'[cliente]',loc:'[ubicación]',sal:'[salario]',id:''};const c=CC(A.find(a=>a.v===v.id&&a.s>=4)?.c)||C[0]||{n:'[candidato]'};
 const m={puesto:v.t,cliente:v.cli,ubicacion:v.loc,salario:v.sal,link:'visionc.com.ar/postular/'+v.id,consultora:U(S.user).n,candidato:c.n,ciudad:v.loc.split(/[,(]/)[0].trim(),fecha:day(0).toLocaleDateString('es-AR',{day:'numeric',month:'long',year:'numeric'})};
 return b.replace(/{{(\w+)}}/g,(x,k)=>m[k]??x)}
const normQ=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function addList(v,q){const nq=normQ(q).trim().split(/\s+/).filter(Boolean);const pool=C.filter(c=>!A.some(a=>a.c===c.id&&a.v===v)&&nq.every(w=>normQ(c.n).includes(w)));
 return (pool.slice(0,40).map(c=>`<div class="row" style="flex-wrap:nowrap">${AV(c.n)}<span style="flex:1"><b>${esc(c.n)}</b><br><span class="small mute">${esc(c.role)}</span></span><button class="btn sm" data-act="add1" data-c="${c.id}" data-v="${v}">Agregar</button></div>`).join('')||'<p class="mute small">No hay candidatos que coincidan.</p>')+(pool.length>40?`<p class="note">Mostrando 40 de ${pool.length}. Escribí más letras para acotar.</p>`:'')}
const WORDS=[['perfil','Perfil de Puesto','Define el norte de la búsqueda con el cliente (Etapa 01).'],['telefonica','Entrevista Telefónica','Guía del primer contacto / screening.'],['competencias','Entrevista de Competencias','Modelo SARCA y mirada sistémica.'],['terna','Presentación de Candidatos','Informe de la terna para el cliente (Etapa 04).'],['oferta','Carta Oferta','Propuesta de incorporación.'],['onboarding','Onboarding Activo','Inducción y acompañamiento de los primeros 45 días.']];
async function descargarWord(k,completo){const m=WORDS.find(x=>x[0]===k);if(!m)return;
 try{const r=await fetch('./plantillas/'+k+'.docx');if(!r.ok)throw new Error('no se encontró el modelo');const buf=await r.arrayBuffer();
  let blob;if(completo){const v=VC(S.tv)||V[0],cl=v&&CL.find(c=>c.id===v.cid),c=S.tc?CC(S.tc):null,hoy=day(0),f2=d=>d.toLocaleDateString('es-AR',{day:'2-digit',month:'2-digit',year:'numeric'});
   const d={puesto:v?.t,cliente:cl?.n||(v&&v.cli!=='Sin cliente'?v.cli:''),cuit:cl?.cuit,rubro:cl?.rubro,ubicacion:v&&v.loc!=='—'?v.loc:'',ciudad:v&&v.loc!=='—'?v.loc.split(/[,(]/)[0].trim():'',salario:v?.sal,
    consultora:U(S.user).n!=='Sin asignar'?U(S.user).n:'',contacto:cl?[cl.ct,cl.em,cl.tel].filter(Boolean).join(', '):'',candidato:c?.n,contactoCand:c?[c.em,c.tel].filter(Boolean).join(' · '):'',
    hoy:f2(hoy),fechaLarga:hoy.toLocaleDateString('es-AR',{day:'numeric',month:'long',year:'numeric'}),apertura:v&&v.st!=='Cerrada'?f2(day(-v.open)):''};
   blob=await completarDocx(buf,armarReemplazos(k,d),zip)}else blob=new Blob([buf]);
  const nm=('Vision C - '+m[1]+((completo&&VC(S.tv))?' - '+safeN(VC(S.tv).t):'')).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\x20-\x7e]/g,'')+'.docx',a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([blob],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'}));a.download=nm;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),8000);toast('Descargado: '+nm)}
 catch(e){toast('No se pudo preparar el Word: '+(e.message||e))}}
function wordSel(){const vs=V.map(v=>`<option value="${v.id}" ${(S.tv||V[0]?.id)===v.id?'selected':''}>${esc(v.t)} — ${esc(v.cli)}</option>`).join('');
 return `<label class="small">Vacante <select data-act="tv" style="width:auto;margin-left:6px">${vs||'<option value="">(no hay vacantes)</option>'}</select></label> <label class="small">Candidato/a <select data-act="tc" style="width:auto;margin-left:6px"><option value="">— ninguno —</option>${C.map(c=>`<option value="${c.id}" ${S.tc===c.id?'selected':''}>${esc(c.n)}</option>`).join('')}</select></label>`}
function plantillas(){const t=T[S.tpl];
 return `<div class="top"><h1>Plantillas</h1><button class="btn" data-act="newtpl">Nueva plantilla</button></div>
 <section class="card" style="margin-bottom:16px"><h2>Modelos Word de VISIÓN C</h2><p class="mute small" style="margin:4px 0 10px">Elegí la vacante (y el candidato si corresponde) y descargá el modelo con los datos ya completados. Lo que falta lo completás en Word. Los demás campos quedan como en el modelo original.</p>
 <div class="row" style="margin-bottom:10px;gap:14px;flex-wrap:wrap">${wordSel()}</div>
 ${WORDS.map(m=>`<div class="row" style="justify-content:space-between;gap:10px;padding:8px 0;border-top:1px solid var(--line,#e5e5e5);flex-wrap:wrap"><div><b>${m[1]}</b><div class="small mute">${m[2]}</div></div><div class="row" style="gap:6px"><button class="btn sm pri" data-act="word" data-k="${m[0]}">Descargar completado</button><button class="btn sm" data-act="wordb" data-k="${m[0]}">En blanco</button></div></div>`).join('')}</section>
 <h2 style="margin:6px 0 10px">Textos rápidos (avisos y mails)</h2>
 <div class="grid" style="grid-template-columns:minmax(0,240px) minmax(0,1fr)"><div class="card" style="display:flex;flex-direction:column;gap:6px">${Object.entries(T).map(([k,x])=>`<button class="chip ${S.tpl===k?'on':''}" style="text-align:left;border-radius:10px;padding:10px 12px" data-act="tpl" data-k="${k}">${esc(x.n)}</button>`).join('')}</div>
 <div class="card" style="display:flex;flex-direction:column;gap:12px"><div class="row" style="justify-content:space-between"><h2>${esc(t.n)}</h2><label class="small">Completar con <select data-act="tv" style="width:auto;margin-left:6px">${V.map(v=>`<option value="${v.id}" ${S.tv===v.id?'selected':''}>${esc(v.t)}</option>`).join('')}</select></label></div>
 <label class="l">Plantilla (variables entre {{ }})<textarea id="tplb" style="min-height:180px">${esc(t.b)}</textarea></label>
 <label class="l">Vista previa<textarea id="tplp" readonly style="min-height:220px;background:var(--soft)">${esc(fillT(t.b))}</textarea></label>
 <div class="row"><button class="btn pri" data-act="copy">Copiar texto</button><button class="btn" data-act="ai-tpl">${ic('asistente')}Mejorar con Claude</button></div><p class="note">Variables: {{puesto}} {{cliente}} {{ubicacion}} {{salario}} {{candidato}} {{consultora}} {{fecha}} {{ciudad}} {{link}}</p></div></div>`}

function reportes(){const tot=A.length,td=tot||1;const srcs=Object.entries(C.reduce((m,c)=>(m[c.src]=(m[c.src]||0)+1,m),{})).sort((a,b)=>b[1]-a[1]);const mx=srcs[0]?srcs[0][1]:1;
 return `<div class="top"><h1>Reportes de búsquedas</h1><button class="btn" data-act="csv">Copiar CSV</button></div>
 <div class="kpis">${[[V.length,'Búsquedas abiertas'],[tot,'Postulaciones en procesos'],[Math.round(V.reduce((s,v)=>s-v.open,0)/(V.length||1))+' d','Antigüedad promedio'],[A.filter(a=>a.s>=4).length,'Candidatos en terna u oferta']].map(([n,l])=>`<div class="card kpi"><b>${n}</b><span class="mute small">${l}</span></div>`).join('')}</div>
 <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,380px),1fr))"><section class="card"><h3>Embudo general</h3>${STAGES.map((s,i)=>{const n=A.filter(a=>a.s>=i).length;return `<div class="brow"><span>${s}</span><div class="bar"><i style="width:${n/td*100}%"></i></div><b>${n}</b></div>`}).join('')}</section>
 <section class="card"><h3>Fuente de los CVs</h3>${srcs.map(([s,n])=>`<div class="brow"><span>${esc(s)}</span><div class="bar"><i style="width:${n/mx*100}%;background:var(--navy)"></i></div><b>${n}</b></div>`).join('')}</section></div>
 <div class="card" style="padding:0 8px"><table class="stack"><thead><tr><th>Búsqueda</th><th>Cliente</th><th>Etapa</th><th class="num">Candidatos</th><th class="num">Entrevistados</th><th class="num">En terna</th><th class="num">Días</th></tr></thead><tbody>
 ${V.map(v=>{const a=A.filter(x=>x.v===v.id);return `<tr><td><a href="#vacante-${v.id}">${esc(v.t)}</a></td><td>${esc(v.cli)}</td><td>${PHASES[v.ph-1]}</td><td class="num">${a.length}</td><td class="num">${a.filter(x=>x.s>=2).length}</td><td class="num">${a.filter(x=>x.s>=4).length}</td><td class="num">${-v.open}</td></tr>`}).join('')}</tbody></table></div>
 <p class="note">Calculado sobre los datos cargados en el sistema.</p>`}

function asistente(){if(!S.chat.length)S.chat=[{a:1,t:'Hola, soy el asistente de KIKO RRHH. Puedo resumir CVs, sugerir ternas, redactar avisos y preparar preguntas de entrevista sistémica.\n\nProbá con una de las sugerencias.'}];
 const sug=['Sugerí una terna para Ejecutivo/a Comercial B2B','Resumí el CV de Erica Restano','Redactá el aviso de Líder de Recursos Humanos','Preguntas de entrevista para evaluar fit cultural'];
 return `<div class="top"><h1>Asistente Claude</h1><span class="pill tl">Demostración (sin IA real todavía)</span></div>
 <div class="card chat" id="chat">${S.chat.map(m=>`<div class="msg ${m.a?'a':'u'}">${esc(m.t)}</div>`).join('')}</div>
 <div class="chips">${sug.map(s=>`<button class="chip" data-act="ask" data-q="${esc(s)}">${esc(s)}</button>`).join('')}</div>
 <form class="row" id="chatf" style="flex-wrap:nowrap"><input id="cq" placeholder="Escribí tu pedido…" autocomplete="off"><button class="btn pri">Enviar</button></form>
 <p class="note">En la versión real, el asistente usa la API de Claude con acceso a la base de CVs y vacantes.</p>`}

/* ---------- "IA" simulada sobre los datos locales ---------- */
const find=(arr,q,key)=>{q=q.toLowerCase();return arr.find(x=>q.includes(x[key].toLowerCase().split(/[\/ ]/)[0].toLowerCase())&&q.includes(x[key].toLowerCase().split(' ').slice(-1)[0].replace('/a','')))||arr.find(x=>q.includes(x[key].toLowerCase().split(' ')[0]))};
function summary(c){const a=A.filter(x=>x.c===c.id);return `Resumen de ${c.n}\n• ${c.role} en ${c.co} · ${c.exp} años de experiencia · ${c.loc}\n• Fortalezas: ${c.sk.join(', ')}\n• Evaluación sistémica: técnico ${c.fit.tec}/5, cultural ${c.fit.cul}/5, relacional ${c.fit.rel}/5, potencial ${c.fit.pot}/5\n• Pretensión: ARS ${c.pret.toLocaleString('es-AR')}\n• Procesos: ${a.map(x=>VC(x.v).t+' ('+STAGES[x.s]+')').join('; ')||'ninguno'}\n\nSugerencia: ${fitAvg(c)>=3.5?'avanzar a entrevista en profundidad.':'profundizar en motivaciones y estilo relacional antes de avanzar.'}`}
function terna(v){if(!v)return 'Todavía no hay vacantes cargadas.';const l=A.filter(a=>a.v===v.id&&a.s>=2).map(a=>CC(a.c)).sort((a,b)=>fitAvg(b)-fitAvg(a)).slice(0,3);
 return `Terna sugerida para ${v.t} (${v.cli}):\n\n${l.map((c,i)=>`${i+1}. ${c.n} — fit ${fitAvg(c).toFixed(1)}/5\n   ${c.role}, ${c.exp} años. Destaca en ${(c.sk[0]||'su perfil').toLowerCase()}; relacional ${c.fit.rel}/5.`).join('\n')||'Todavía no hay candidatos entrevistados.'}\n\nCriterio: promedio de evaluación técnica, cultural, relacional y potencial. Revisá referencias antes de presentar.`}
function answer(q){const ql=q.toLowerCase();const v=find(V,ql,'t');const c=C.find(c=>ql.includes(c.n.toLowerCase())||ql.includes((c.n.split(' ')[1]||c.n).toLowerCase()));
 if(/terna|compar/.test(ql))return terna(v||V[0]);
 if(/resum|cv/.test(ql)&&c)return summary(c);
 if(/aviso|descrip|redact/.test(ql)){const vv=v||V[0];if(!vv)return 'Primero creá una vacante.';S.tv=vv.id;return fillT(T.desc.b).replace('[responsabilidad principal]','Gestionar los procesos clave del área con autonomía').replace('[responsabilidad 2]','Construir relaciones de confianza con el equipo y otras áreas').replace('[experiencia / formación]','Experiencia comprobable en roles similares').replace('[beneficios]','Acompañamiento de VISIÓN C durante los primeros 45 días')}
 if(/pregunta|entrevista|fit/.test(ql))return 'Preguntas para evaluar fit cultural y estilo relacional:\n\n1. Contame de un equipo donde te sentiste realmente parte. ¿Qué lo hacía posible?\n2. ¿Cómo manejaste un desacuerdo con un líder o compañero?\n3. ¿Qué tipo de cultura te quita energía?\n4. ¿Qué te gustaría haber aprendido dentro de un año en este puesto?\n5. ¿Qué dirían tus compañeros que aportás al clima del equipo?';
 return 'Puedo ayudarte con: resumir un CV (nombrá al candidato), sugerir una terna (nombrá la vacante), redactar un aviso o preparar preguntas de entrevista.'}

/* ---------- Drawer de candidato ---------- */
function openCand(id){const c=CC(id);S.cand=id;const d=$('#drawer');const a=A.filter(x=>x.c===id);
 d.innerHTML=`<div class="row" style="flex-wrap:nowrap">${AV(c.n,'lg')}<div><h2>${esc(c.n)}</h2><p class="mute small" style="margin:4px 0 0">${esc(c.role)} · ${esc(c.co)}</p></div><button class="x" data-act="close" aria-label="Cerrar">×</button></div>
 <div class="row small"><span class="pill">${esc(c.loc)}</span><span class="pill">${esc(c.src)}</span><span class="pill">${c.exp} años</span><span class="pill">Pretensión ARS ${c.pret.toLocaleString('es-AR')}</span></div>
 <div><button class="btn sm" data-act="editcand" data-c="${c.id}">Editar datos</button></div>
 <p class="small" style="margin:0">${esc(c.em)}<br>${esc(c.tel)}</p>
 <div class="chips">${c.sk.map(s=>`<span class="pill tl">${esc(s)}</span>`).join('')}</div>
 <section><h3>Evaluación sistémica</h3>${[['tec','Técnica'],['cul','Fit cultural'],['rel','Estilo relacional'],['pot','Potencial de desarrollo']].map(([k,l])=>`<label class="brow"><span>${l}</span><input type="range" min="1" max="5" value="${c.fit[k]}" data-fit="${k}" style="padding:0;border:0"><b>${c.fit[k]}</b></label>`).join('')}</section>
 <section><h3>Procesos</h3>${a.map(x=>`<p class="small" style="margin:6px 0"><a href="#vacante-${x.v}" data-act="close">${esc(VC(x.v).t)}</a> — <b>${STAGES[x.s]}</b></p>`).join('')||'<p class="mute small">No participa en procesos.</p>'}
  ${(()=>{const vs=V.filter(v=>v.st!=='Cerrada'&&!a.some(x=>x.v===v.id));return vs.length?`<div class="row" style="margin-top:8px;gap:8px;flex-wrap:wrap"><select id="addv" style="flex:1;min-width:160px"><option value="">Elegí una vacante activa…</option>${vs.map(v=>`<option value="${v.id}">${esc(v.t)} — ${esc(v.cli)}</option>`).join('')}</select><button class="btn sm pri" data-act="addv" data-c="${c.id}">Añadir a vacante</button></div>`:'<p class="mute small" style="margin-top:8px">No hay otras vacantes activas para añadirlo.</p>'})()}</section>
 ${c.cv&&IA_ENABLED?`<section><h3>Lectura con IA</h3>${c.ia==='listo'&&!iaBusy(c)?`<p class="small" style="margin:6px 0">${esc(c.res)||'—'}</p><div class="row small">${c.area?`<span class="pill tl">${esc(c.area)}</span>`:''}${c.nivel&&c.nivel!=='Sin dato'?`<span class="pill">${esc(c.nivel)}</span>`:''}</div>${c.tit.length?`<p class="small" style="margin:6px 0"><b>Títulos:</b> ${c.tit.map(esc).join(' · ')}</p>`:''}`:''}${iaChip(c)}${c.iaerr&&!iaBusy(c)?`<p class="small mute" style="margin:6px 0">${esc(c.iaerr)}</p>`:''}<div style="margin-top:8px"><button class="btn sm" data-act="iaone" data-c="${c.id}" ${iaBusy(c)?'disabled':''}>${c.ia==='listo'?'Volver a analizar':'Analizar con IA'}</button></div><p class="note">La IA solo completa los datos que estén vacíos: no pisa lo que cargó el equipo.</p></section>`:''}
 <section><h3>CV</h3>${c.cv?`<p class="small" style="margin:6px 0">${esc(c.cv.name)}</p><button class="btn sm" data-act="cvview" data-c="${c.id}">Ver / descargar CV</button>`:'<p class="mute small">Sin archivo de CV.</p>'}<label class="l" style="margin-top:8px">${c.cv?'Reemplazar CV':'Adjuntar CV'} (PDF o Word)<input type="file" id="cvfile" data-c="${c.id}" accept=".pdf,.doc,.docx"></label></section>
 <section style="display:flex;flex-direction:column;gap:8px"><h3>Notas</h3><textarea id="cnote" style="min-height:80px" placeholder="Impresiones de la entrevista…"></textarea><button class="btn sm pri" data-act="cnote" style="align-self:flex-start">Agregar nota</button>${c.notes.map(n=>`<div class="ev"><b>${esc(U(n.u).n)} · ${ago(n.d)}</b>${esc(n.t)}<br><button class="btn sm" data-act="delnote" data-k="c" data-n="${n.id}" style="padding:0 8px;min-height:0;font-size:11px;margin-left:8px">Eliminar</button></div>`).join('')}</section>
 <section style="display:flex;flex-direction:column;gap:8px"><button class="btn" data-act="ai-sum" style="align-self:flex-start">${ic('asistente')}Resumir con Claude</button><div id="aisum"></div></section>
 <section><h3>Historial</h3>${c.hist.map(h=>`<p class="small mute" style="margin:4px 0">${ago(h.d)} · ${esc(h.t)}</p>`).join('')}</section>
 <section><button class="btn sm" data-act="askdel" data-k="cand" data-id="${c.id}">Eliminar candidato</button></section>`;
 d.classList.add('on');$('#ov').classList.add('on')}
function closeAll(){$('#drawer').classList.remove('on');$('#modal').classList.remove('on');$('#ov').classList.remove('on');S.cand=null}
function modal(h){const m=$('#modal');m.innerHTML=h;m.classList.add('on');$('#ov').classList.add('on')}

function uploadModal(){modal(`<div class="row"><h2>Cargar CVs</h2><button class="x" data-act="close" aria-label="Cerrar">×</button></div>
 <div class="tabs"><button class="on" data-act="utab" data-t="ind">Individual</button><button data-act="utab" data-t="mas">Masiva</button><button data-act="utab" data-t="mail">Email y link</button></div>
 <div data-u="ind"><form id="indf" class="f2"><label class="l">Nombre y apellido<input name="n" required></label><label class="l">Puesto actual<input name="role"></label><label class="l">Empresa<input name="co"></label><label class="l">Ubicación<input name="loc" placeholder="Ciudad o localidad (opcional)"></label><label class="l">Email<input name="em" type="email"></label><label class="l">Habilidades (separadas por coma)<input name="sk"></label><label class="l">CV (PDF/Word)<input type="file" name="f" accept=".pdf,.doc,.docx"></label><span style="align-self:end"><button class="btn pri">Guardar candidato</button></span></form></div>
 <div data-u="mas" hidden><p>Subí varios CVs a la vez (PDF/Word, hasta 10 MB cada uno) o un CSV con columnas <code>nombre,puesto,empresa,ubicacion,email</code>.</p><button class="btn pri" data-act="bulk">Elegir archivos</button><p class="note">En la versión real, Claude lee cada CV y completa los campos automáticamente.</p></div>
 <div data-u="mail" hidden><p><b>Próximamente.</b> Recepción de CVs por email y link público de postulación.</p><p class="note">Mientras tanto, cargalos de forma individual o masiva.</p></div>`)}
function newCand(o){
 const em=(o.em||'').trim();
 if(em&&C.some(x=>x.em.toLowerCase()===em.toLowerCase())){toast('Ya existe un candidato con el email '+em);return null}
 const c={id:uid(),n:o.n,role:o.role||'Sin clasificar — revisar CV',co:o.co||'—',sk:o.sk||[],loc:o.loc||'—',src:o.src,em,tel:'',exp:0,pret:0,fit:{tec:3,cul:3,rel:3,pot:3},notes:[],hist:[{d:0,t:'Ingresó a la base vía '+o.src}],cv:o.cv||null,area:'',nivel:'',tit:[],res:'',ia:'pendiente',iaerr:''};
 C.unshift(c);
 c._p=w(sb.from('candidatos').insert({id:c.id,...(IA_ENABLED?{nombre_auto:!!o.auto}:{}),nombre:c.n,puesto_actual:o.role||null,empresa:o.co||null,ubicacion:o.loc||null,email:em||null,habilidades:c.sk,fuente:c.src,cv_path:o.cv?o.cv.path:null,cv_nombre:o.cv?o.cv.name:null,eval_tecnica:3,eval_cultural:3,eval_relacional:3,eval_potencial:3}),'el candidato');
 return c}

/* ---------- Render ---------- */
function render(){if(S.loading){$('#root').innerHTML=loadingView();return}if(!S.user){$('#root').innerHTML=login();return}
 const r=route();const views={inicio,vacantes,clientes,candidatos,calendario,plantillas,reportes,asistente};
 const body=r.startsWith('vacante-')?vacante(r.slice(8)):r.startsWith('cliente-')?cliente(r.slice(8)):(views[r]||inicio)();
 $('#root').innerHTML=shell(r,body);const ch=$('#chat');if(ch)ch.scrollTop=ch.scrollHeight}
window.addEventListener('hashchange',()=>{S.tab='cand';closeAll();render();scrollTo(0,0)});

/* ---------- Eventos ---------- */
document.addEventListener('click',e=>{
 const ub=e.target.closest('.ubtn');if(ub){document.querySelectorAll('.ubtn').forEach(b=>b.classList.toggle('on',b===ub));return}
 if(e.target.id==='ov'){closeAll();return}
 const b=e.target.closest('[data-act]');if(!b||b.tagName==='SELECT')return;const k=b.dataset.act;
 if(k==='logout'){logout()}
 else if(k==='tab'){S.tab=b.dataset.t;render()}
 else if(k==='cand'){e.preventDefault();openCand(b.dataset.c)}
 else if(k==='close'){closeAll()}
 else if(k==='skall'){S.skAll=!S.skAll;render()}
 else if(k==='sk'){S.f.sk=S.f.sk===b.dataset.s?'':b.dataset.s;render()}
 else if(k==='wk'){S.wk=b.dataset.d==='0'?0:S.wk+ +b.dataset.d;render()}
 else if(k==='tpl'){S.tpl=b.dataset.k;render()}
 else if(k==='word'){descargarWord(b.dataset.k,true)}
 else if(k==='wordb'){descargarWord(b.dataset.k,false)}
 else if(k==='wordv'){S.tv=b.dataset.v;descargarWord(b.dataset.k,true)}
 else if(k==='copy'){navigator.clipboard?.writeText($('#tplp').value).then(()=>toast('Texto copiado'),()=>toast('No se pudo copiar: seleccioná el texto y copiá'))}
 else if(k==='csv'){const rows=[['busqueda','cliente','etapa','candidatos','en_terna','dias']].concat(V.map(v=>{const a=A.filter(x=>x.v===v.id);return[v.t,v.cli,PHASES[v.ph-1],a.length,a.filter(x=>x.s>=4).length,-v.open]}));navigator.clipboard?.writeText(rows.map(r=>r.map(x=>'"'+String(x).replace(/"/g,'""')+'"').join(',')).join('\n')).then(()=>toast('CSV copiado: pegalo en Excel o Sheets'),()=>toast('No se pudo copiar'))}
 else if(k==='pub'){const v=VC(b.dataset.v),p=b.dataset.p;v.pub[p]=!v.pub[p];if(v.pub[p]&&v.st==='Borrador')v.st='Publicada';w(sb.from('vacantes').update({portales:v.pub,estado:STK[v.st]}).eq('id',v.id),'la publicación');log((v.pub[p]?'publicó ':'despublicó ')+v.t+' en '+p);toast(v.pub[p]?'Publicado en '+p+' (simulado)':'Despublicado de '+p);render()}
 else if(k==='vnote'){const t=$('#vnote').value.trim();if(!t)return;const v=VC(b.dataset.v);const nid=uid();(v.notes=v.notes||[]).unshift({id:nid,u:S.user,d:0,t});w(sb.from('notas').insert({id:nid,vacante_id:v.id,texto:t}),'la nota');render()}
 else if(k==='cnote'){const t=$('#cnote').value.trim();if(!t)return;const c=CC(S.cand);const nid=uid();c.notes.unshift({id:nid,u:S.user,d:0,t});w(sb.from('notas').insert({id:nid,candidato_id:c.id,texto:t}),'la nota');log('agregó una nota a '+c.n);openCand(c.id)}
 else if(k==='ai-sum'){$('#aisum').innerHTML=`<div class="msg a">${esc(summary(CC(S.cand)))}</div>`}
 else if(k==='ai-terna'){S.chat.push({a:0,t:'Sugerí una terna para '+VC(b.dataset.v).t},{a:1,t:terna(VC(b.dataset.v))});go('asistente')}
 else if(k==='ai-tpl'){const ta=$('#tplb');ta.value=ta.value.replace(/\[responsabilidad principal\]/,'Liderar los procesos clave del área con autonomía y criterio').replace(/\[responsabilidad 2\]/,'Construir vínculos de confianza con el equipo y otras áreas');T[S.tpl].b=ta.value;w(sb.from('plantillas').update({cuerpo:ta.value}).eq('clave',S.tpl));$('#tplp').value=fillT(ta.value);toast('Claude completó los campos pendientes (simulado)')}
 else if(k==='ask'){ask(b.dataset.q)}
 else if(k==='upload'){uploadModal()}
 else if(k==='utab'){document.querySelectorAll('#modal .tabs button').forEach(x=>x.classList.toggle('on',x===b));document.querySelectorAll('#modal [data-u]').forEach(x=>x.hidden=x.dataset.u!==b.dataset.t)}
 else if(k==='bulk'){$('#bulk').click()}
 else if(k==='addto'){const v=b.dataset.v;modal(`<div class="row"><h2>Agregar a la vacante</h2><button class="x" data-act="close" aria-label="Cerrar">×</button></div><input id="addq" data-v="${v}" type="search" placeholder="Buscar candidato por nombre…" autocomplete="off" style="width:100%;margin:8px 0"><div id="addl">${addList(v,'')}</div>`);setTimeout(()=>$('#addq')?.focus(),30)}
 else if(k==='addv'){const vid=$('#addv')?.value,c=CC(b.dataset.c);if(!vid){toast('Elegí una vacante');return}if(!c||A.some(x=>x.c===c.id&&x.v===vid))return;addA(c.id,vid,0,0);log('agregó a '+c.n+' a '+VC(vid).t);toast(c.n+' fue añadido/a a '+VC(vid).t);render()}
 else if(k==='add1'){addA(b.dataset.c,b.dataset.v,0,0);log('agregó a '+CC(b.dataset.c).n+' a '+VC(b.dataset.v).t);b.textContent='Agregado';b.disabled=true;render()}
 else if(k==='newvac'){modal(`<div class="row"><h2>Nueva vacante — Definición del norte</h2><button class="x" data-act="close" aria-label="Cerrar">×</button></div><form id="vacf" class="f2"><label class="l">Puesto<input name="t" required></label><label class="l">Cliente (elegí uno o escribí uno nuevo)<input name="cli" list="cl-list" required autocomplete="off" value="${esc(CL.find(x=>x.id===b.dataset.cid)?.n||'')}"><datalist id="cl-list">${CL.map(x=>`<option value="${esc(x.n)}">`).join('')}</datalist></label><label class="l">Ubicación<input name="loc"></label><label class="l">Banda salarial<input name="sal" placeholder="ARS …"></label><label class="l">Tipo<select name="st"><option>Borrador</option><option>Confidencial</option></select></label><label class="l">Responsable<select name="ow">${USERS.map(u=>`<option value="${u.id}" ${u.id===S.user?'selected':''}>${esc(u.n)}</option>`).join('')}</select></label><span style="align-self:end"><button class="btn pri">Crear vacante</button></span></form>`)}
 else if(k==='newev'){modal(`<div class="row"><h2>Nueva actividad</h2><button class="x" data-act="close" aria-label="Cerrar">×</button></div><form id="evf" class="f2"><label class="l">Título<input name="t" required placeholder="Entrevista — …"></label><label class="l">Fecha<input type="date" name="d" value="${iso(day(1))}" required></label><label class="l">Hora<input type="time" name="h" value="10:00" required></label><label class="l">Tipo<select name="k"><option value="ent">Entrevista</option><option value="cli">Cliente</option><option value="onb">Onboarding</option></select></label><label class="l">Vacante<select name="v"><option value="">—</option>${V.map(v=>`<option value="${v.id}" ${b.dataset.v===v.id?'selected':''}>${esc(v.t)}</option>`).join('')}</select></label><span style="align-self:end"><button class="btn pri">Agendar</button></span></form><p class="note">En la versión real se sincroniza con Google Calendar u Outlook.</p>`)}
 else if(k==='newtpl'){const id='t'+Date.now();T[id]={n:'Nueva plantilla',b:'Escribí acá… usá {{puesto}}, {{cliente}}, {{candidato}}'};S.tpl=id;w(sb.from('plantillas').insert({clave:id,nombre:T[id].n,cuerpo:T[id].b}),'la plantilla');render()}
 else if(k==='newcli'){modal(`<div class="row"><h2>Nuevo cliente</h2><button class="x" data-act="close" aria-label="Cerrar">×</button></div><form id="clinf" class="f2">${cliForm()}<span style="align-self:end"><button class="btn pri">Crear cliente</button></span></form>`)}
 else if(k==='ppview'){openFile('perfiles',VC(b.dataset.v)?.pp)}
 else if(k==='ppdel'){delPP(b.dataset.v)}
 else if(k==='cvview'){openFile('cvs',CC(b.dataset.c)?.cv)}
 else if(k==='backup'){backupModal()}
 else if(k==='bk'){runBackup(b.dataset.f==='1')}
 else if(k==='askdel'){const m={cli:['cliente',''],vac:['vacante','Se eliminan también sus candidatos asignados, sus notas y el perfil de puesto. '],cand:['candidato','Se eliminan también su CV, sus notas y sus postulaciones. ']}[b.dataset.k];askDel(m[0],b.dataset.k,b.dataset.id,m[1])}
 else if(k==='iaone'){if(!IA_ENABLED)return;const c=CC(b.dataset.c);if(!c)return;c.ia='pendiente';iaEnqueue([c.id])}
 else if(k==='iaall'){if(!IA_ENABLED)return;const ids=C.filter(c=>c.cv&&(c.ia==='pendiente'||c.ia==='error')&&!iaBusy(c)).map(c=>c.id);if(!ids.length)return;if(!confirm('¿Analizar '+ids.length+' CVs con IA? Cada uno cuesta una fracción de centavo de dólar (aprox. USD 0,002).'))return;iaEnqueue(ids)}
 else if(k==='delev'){if(!confirm('¿Eliminar esta actividad?'))return;const i=E.findIndex(x=>x.id===b.dataset.e);if(i<0)return;E.splice(i,1);w(sb.from('eventos').delete().eq('id',b.dataset.e),'la actividad');render()}
 else if(k==='delnote'){if(!confirm('¿Eliminar esta nota?'))return;const arr=b.dataset.k==='v'?(VC(route().slice(8))||{}).notes:(CC(S.cand)||{}).notes;const i=(arr||[]).findIndex(n=>n.id===b.dataset.n);if(i<0)return;arr.splice(i,1);w(sb.from('notas').delete().eq('id',b.dataset.n),'la nota');if(b.dataset.k==='c')openCand(S.cand);else render()}
 else if(k==='editcand'){const c=CC(b.dataset.c);if(!c)return;const cl=(x,d)=>x===d?'':x;
  modal(`<div class="row"><h2>Editar candidato</h2><button class="x" data-act="close" aria-label="Cerrar">×</button></div><form id="editcf" data-id="${c.id}" class="f2"><label class="l">Nombre y apellido<input name="n" required value="${esc(c.n)}"></label><label class="l">Puesto actual<input name="role" value="${esc(cl(c.role,'Sin clasificar — revisar CV'))}"></label><label class="l">Empresa<input name="co" value="${esc(cl(c.co,'—'))}"></label><label class="l">Ubicación<input name="loc" value="${esc(cl(c.loc,'—'))}"></label><label class="l">Email<input name="em" type="email" value="${esc(c.em)}"></label><label class="l">Teléfono<input name="tel" value="${esc(c.tel)}"></label><label class="l">Años de experiencia<input name="exp" type="number" min="0" max="60" value="${c.exp}"></label><label class="l">Pretensión salarial (ARS)<input name="pret" type="number" min="0" step="1000" value="${c.pret||''}"></label><label class="l">Fuente<input name="src" value="${esc(cl(c.src,'—'))}"></label><label class="l" style="grid-column:1/-1">Habilidades (separadas por coma)<input name="sk" value="${esc(c.sk.join(', '))}"></label><span style="align-self:end"><button class="btn pri">Guardar cambios</button></span></form>`)}
 else if(k==='editvac'){const v=VC(b.dataset.v);if(!v)return;
  modal(`<div class="row"><h2>Editar vacante</h2><button class="x" data-act="close" aria-label="Cerrar">×</button></div><form id="editvf" data-id="${v.id}" class="f2"><label class="l">Puesto<input name="t" required value="${esc(v.t)}"></label><label class="l">Cliente (elegí uno o escribí uno nuevo)<input name="cli" list="cl-list" required autocomplete="off" value="${esc(v.cli==='Sin cliente'?'':v.cli)}"><datalist id="cl-list">${CL.map(x=>`<option value="${esc(x.n)}">`).join('')}</datalist></label><label class="l">Ubicación<input name="loc" value="${esc(v.loc==='—'?'':v.loc)}"></label><label class="l">Banda salarial<input name="sal" value="${esc(v.sal==='A definir'?'':v.sal)}"></label><label class="l">Etiquetas (separadas por coma)<input name="tags" value="${esc(v.tags.join(', '))}"></label><label class="l">Responsable<select name="ow">${USERS.map(u=>`<option value="${u.id}" ${u.id===v.ow?'selected':''}>${esc(u.n)}</option>`).join('')}</select></label><span style="align-self:end"><button class="btn pri">Guardar cambios</button></span></form>`)}
 else if(k==='delok'){delItem(b.dataset.k,b.dataset.id)}
});
function ask(q){if(!q.trim())return;S.chat.push({a:0,t:q},{a:1,t:answer(q)});render()}
document.addEventListener('submit',async e=>{e.preventDefault();const f=e.target;const d=Object.fromEntries(new FormData(f));
 if(f.id==='lf'){await doLogin(f,d)}
 else if(f.id==='chatf'){ask($('#cq').value)}
 else if(f.id==='indf'){const btn=f.querySelector('button');btn.disabled=true;let cv=null;const file=f.elements.f&&f.elements.f.files[0];
  try{if(file)cv=await uploadFile('cvs',file)}catch(x){toast('No se pudo subir el CV: '+(x.message||x));btn.disabled=false;return}
  const c=newCand({n:d.n,role:d.role,co:d.co,loc:d.loc,em:d.em,src:'Carga manual',cv,sk:d.sk?d.sk.split(',').map(s=>s.trim()).filter(Boolean):[]});
  if(!c){btn.disabled=false;return}
  if(c.cv)iaEnqueue([c.id]);log('cargó el CV de '+c.n);closeAll();toast('Candidato guardado');go('candidatos');render()}
 else if(f.id==='vacf'){const btn=f.querySelector('button');btn.disabled=true;const cid=await ensureCliente(d.cli);if(!cid){btn.disabled=false;return}
  const v={id:uid(),t:d.t.trim(),cli:d.cli.trim(),cid,loc:d.loc||'—',sal:d.sal||'A definir',st:d.st,ph:1,ow:d.ow,open:0,pub:{},tags:[],notes:[],pp:null};V.unshift(v);
  const r=await w(sb.from('vacantes').insert({id:v.id,cliente_id:cid,titulo:v.t,ubicacion:d.loc||null,banda_salarial:d.sal||null,estado:STK[v.st],etapa:1,responsable_id:d.ow||null}),'la vacante');
  if(r.error){btn.disabled=false;return}log('creó la vacante '+v.t);closeAll();go('vacante-'+v.id)}
 else if(f.id==='evf'){const x={id:uid(),d:d.d,h:d.h,t:d.t,k:d.k,who:S.user,v:d.v};E.push(x);
  w(sb.from('eventos').insert({id:x.id,titulo:x.t,inicio:new Date(d.d+'T'+d.h).toISOString(),tipo:KK[x.k],responsable_id:S.user,vacante_id:d.v||null}),'la actividad');closeAll();toast('Actividad agendada');render()}
 else if(f.id==='clinf'){const btn=f.querySelector('button');btn.disabled=true;
  if(CL.some(c=>c.n.toLowerCase()===d.rs.trim().toLowerCase())){toast('Ya existe un cliente con ese nombre');btn.disabled=false;return}
  const c={id:uid(),n:d.rs.trim(),cuit:d.cuit.trim(),rubro:d.rubro.trim(),ct:d.ct.trim(),em:d.em.trim(),tel:d.tel.trim(),loc:d.loc.trim(),notas:d.notas.trim()};
  const r=await w(sb.from('clientes').insert({id:c.id,...cliRow(d)}),'el cliente');if(r.error){btn.disabled=false;return}
  CL.push(c);CL.sort((a,b)=>a.n.localeCompare(b.n));log('creó el cliente '+c.n);closeAll();go('cliente-'+c.id);render()}
 else if(f.id==='clif'){const c=CL.find(x=>x.id===f.dataset.id);if(!c)return;
  const r=await w(sb.from('clientes').update(cliRow(d)).eq('id',c.id),'el cliente');if(r.error)return;
  Object.assign(c,{n:d.rs.trim(),cuit:d.cuit.trim(),rubro:d.rubro.trim(),ct:d.ct.trim(),em:d.em.trim(),tel:d.tel.trim(),loc:d.loc.trim(),notas:d.notas.trim()});
  V.filter(v=>v.cid===c.id).forEach(v=>v.cli=c.n);toast('Cliente guardado');render()}
 else if(f.id==='editcf'){const c=CC(f.dataset.id);if(!c)return;const em=d.em.trim();
  if(em&&C.some(x=>x.id!==c.id&&x.em.toLowerCase()===em.toLowerCase())){toast('Ya existe otro candidato con ese email');return}
  const sk=d.sk?d.sk.split(',').map(s=>s.trim()).filter(Boolean):[];
  const r=await w(sb.from('candidatos').update({nombre:d.n.trim(),puesto_actual:d.role.trim()||null,empresa:d.co.trim()||null,ubicacion:d.loc.trim()||null,email:em||null,telefono:d.tel.trim()||null,anios_exp:+d.exp||0,pretension:+d.pret||0,habilidades:sk,fuente:d.src.trim()||null}).eq('id',c.id),'el candidato');if(r.error)return;
  Object.assign(c,{n:d.n.trim(),role:d.role.trim()||'Sin clasificar — revisar CV',co:d.co.trim()||'—',loc:d.loc.trim()||'—',em,tel:d.tel.trim(),exp:+d.exp||0,pret:+d.pret||0,src:d.src.trim()||'—',sk});
  log('actualizó los datos de '+c.n);closeAll();openCand(c.id);render();toast('Candidato actualizado')}
 else if(f.id==='editvf'){const v=VC(f.dataset.id);if(!v)return;const btn=f.querySelector('button');btn.disabled=true;const cid=await ensureCliente(d.cli);if(!cid){btn.disabled=false;return}
  const tags=d.tags?d.tags.split(',').map(s=>s.trim()).filter(Boolean):[];
  const r=await w(sb.from('vacantes').update({titulo:d.t.trim(),cliente_id:cid,ubicacion:d.loc.trim()||null,banda_salarial:d.sal.trim()||null,tags,responsable_id:d.ow||null}).eq('id',v.id),'la vacante');
  if(r.error){btn.disabled=false;return}
  Object.assign(v,{t:d.t.trim(),cid,cli:(CL.find(x=>x.id===cid)||{}).n||d.cli.trim(),loc:d.loc.trim()||'—',sal:d.sal.trim()||'A definir',tags,ow:d.ow});
  log('actualizó la vacante '+v.t);closeAll();toast('Vacante actualizada');render()}});
document.addEventListener('input',e=>{const t=e.target;
 if(t.id==='q'){S.q=t.value;ftsSearch(S.q);const p=t.selectionStart;render();const n=$('#q');n.focus();n.setSelectionRange(p,p)}
 else if(t.id==='addq'){$('#addl').innerHTML=addList(t.dataset.v,t.value)}
 else if(t.id==='tplb'){T[S.tpl].b=t.value;$('#tplp').value=fillT(t.value)}
 else if(t.dataset.fit){const c=CC(S.cand);c.fit[t.dataset.fit]=+t.value;t.nextElementSibling.textContent=t.value}});
document.addEventListener('change',async e=>{const t=e.target;
 if(t.dataset.f){S.f[t.dataset.f]=t.value;render()}
 else if(t.dataset.act==='move'){const a=A[+t.dataset.a];a.s=+t.value;a.d=0;mv(a);log('movió a '+CC(a.c).n+' a "'+STAGES[a.s]+'"');render()}
 else if(t.dataset.act==='phase'){VC(t.dataset.v).ph=+t.value;w(sb.from('vacantes').update({etapa:+t.value}).eq('id',t.dataset.v),'la etapa');render()}
 else if(t.dataset.act==='vst'){const v=VC(t.dataset.v);v.st=t.value;w(sb.from('vacantes').update({estado:STK[v.st],fecha_cierre:v.st==='Cerrada'?iso(day(0)):null}).eq('id',v.id),'el estado');log('cambió el estado de '+v.t+' a '+v.st);render()}
 else if(t.dataset.act==='tv'){S.tv=t.value;render()}
 else if(t.dataset.act==='tc'){S.tc=t.value;render()}
 else if(t.dataset.fit){const c=CC(S.cand);w(sb.from('candidatos').update({eval_tecnica:c.fit.tec,eval_cultural:c.fit.cul,eval_relacional:c.fit.rel,eval_potencial:c.fit.pot}).eq('id',c.id),'la evaluación');render();if(S.cand)openCand(S.cand)}
 else if(t.id==='tplb'){w(sb.from('plantillas').update({cuerpo:t.value}).eq('clave',S.tpl),'la plantilla')}
 else if(t.id==='ppfile'){await setPP(route().slice(8),t.files[0]);t.value=''}
 else if(t.id==='cvfile'){await setCV(t.dataset.c,t.files[0]);t.value=''}
 else if(t.id==='bulk'){await bulkLoad([...t.files]);t.value=''}});
/* drag & drop kanban */
document.addEventListener('dragstart',e=>{const c=e.target.closest?.('.cc');if(c)e.dataTransfer.setData('text/plain',c.dataset.a)});
document.addEventListener('dragover',e=>{const col=e.target.closest?.('.col');if(col){e.preventDefault();col.classList.add('over')}});
document.addEventListener('dragleave',e=>{const col=e.target.closest?.('.col');if(col)col.classList.remove('over')});
document.addEventListener('drop',e=>{const col=e.target.closest?.('.col');if(!col)return;e.preventDefault();const a=A[+e.dataTransfer.getData('text/plain')];if(!a)return;a.s=+col.dataset.stage;a.d=0;mv(a);log('movió a '+CC(a.c).n+' a "'+STAGES[a.s]+'"');render()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeAll()});
sb.auth.onAuthStateChange(ev=>{if(ev==='SIGNED_OUT'&&S.user){S.user=null;render()}});
setInterval(refresh,60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
/* etiquetas de columna para las tablas apiladas en móvil */
new MutationObserver(()=>{for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}}).observe(document,{childList:true,subtree:true});
boot();
}
