# KIKO RRHH: traspaso de contexto

Documento para continuar el proyecto en una nueva sesión. Estado al 30/11/2026.

## 1. Qué es

**KIKO RRHH** es un ATS (Applicant Tracking System) para gestionar procesos de selección de personal. El primer cliente es la consultora **VISIÓN C | Coaching y Desarrollo Integral** (Paraná, Entre Ríos; consultoras Evelyn Molina y Adriana Albornoz; contacto@visionc.com.ar; www.visionc.com.ar).

- Lo desarrolla Chris (analista QA funcional; trabaja en TypeScript/Playwright).
- Referencias de producto: **Manatal** y **Hiring Room** (ver `referencias/referencia-manatal-vacante.png`).
- Hoy es un **piloto**: hasta 4 usuarios. A futuro, posible producto vendible a otras consultoras.

## 2. Pedido original del cliente

1. Login para 4/5 usuarios
2. Base de datos general de CVs: carga manual, masiva e individual, y recepción por mail o link
3. Buscador de CVs amigable y potente
4. Seguimiento de candidatos y vacantes
5. Publicación de vacantes en portales (LinkedIn, ZonaJobs, Bumeran, etc.)
6. Plantillas: descripción de vacante, perfil de puesto, carta oferta, etc.
7. Calendario de actividades
8. Interfaz con Claude
9. Informes y reportes de búsquedas

## 3. Identidad visual (del PDF `referencias/Propuesta_Seleccion_VISION_C.pdf`)

- Azul marino dominante: `#202F74` / `#162270`. Blanco. Acento turquesa del logo: `#27B4C9`.
- Títulos: sans geométrica en mayúsculas (se usa **Montserrat** 600–800). Texto: **Inter**.
- Tono: humano e integral ("personas como elementos vivos de un sistema organizacional").
- Ícono de KIKO RRHH: "K" azul marino dentro de un aro turquesa (`desktop/build/icon.png`).

### Metodología de VISIÓN C (se usa como pipeline)
5 etapas de cada búsqueda:
1. Definición del norte (perfil, desafíos, cultura)
2. Mapeo y atracción directa (headhunting, puede ser confidencial)
3. Entrevistas y evaluación (sistémica, ontológica, competencias blandas, sondeo salarial)
4. Presentación, negociación (terna con informes, referencias)
5. Onboarding activo (coaching candidato + líder durante 45 días)

Columnas del kanban por candidato y su etapa: Nuevos y Contactados (etapa 2), Entrevista y Evaluación sistémica (3), Terna presentada y Oferta (4), Incorporado (5).

Evaluación sistémica del candidato (1–5): técnica, fit cultural, estilo relacional, potencial de desarrollo.

Condiciones comerciales (del PDF): honorarios de 1 sueldo bruto; 30% de activación y 70% contra incorporación; garantía de 60 a 90 días; reapertura sin costo dentro de los 60 días.

## 4. Qué está hecho (prototipo v0.1)

Una sola página HTML (vanilla JS, sin framework ni build), con datos de ejemplo en memoria:

- `web/index.html`: versión web. Publicada como artifact de Claude: https://claude.ai/artifact/Rbf6uEfuhPsqPBzNS8rLoZ (esta versión aún no tiene la persistencia local).
- `desktop/app/index.html`: misma app con persistencia en `localStorage` (clave `kiko_rrhh_v1`), botón "Restablecer datos de ejemplo", fuentes locales y CSP.

Pantallas: Login (selección de usuario, cualquier contraseña), Inicio (KPIs, agenda del día, actividad, vacantes), Vacantes (lista y detalle con encabezado estilo Manatal, barra de 5 etapas, pestañas Candidatos/kanban con drag & drop, Resumen/embudo, Publicación en portales, Actividades, Notas), Base de CVs (buscador con AND, frases entre comillas, `-` para excluir y `|` para "o"; filtros por ubicación, fuente y habilidad; resaltado), ficha de candidato (evaluación sistémica, notas, historial, resumen IA), Calendario semanal, Plantillas con variables `{{puesto}}` y similares, Reportes (embudo, fuentes, tabla, copiar CSV), Asistente Claude.

**Simulado** (no real todavía): publicación en portales, recepción por email, IA (responde con reglas sobre los datos locales).

Modelo de datos en el JS (arrays `USERS`, `V` vacantes, `C` candidatos, `A` postulaciones `{c,v,s,d}`, `E` eventos, `ACT` actividad, `T` plantillas). Sirve como base para el esquema de la base de datos.

### Ejecutable de escritorio
- Electron 33.4.11, Windows x64 portable (carpeta con `KIKO RRHH.exe`, se distribuye en zip). Ya se envió al cliente y funciona.
- Se arma con `desktop/build-windows.sh` (descarga Electron, renombra el exe, copia `app/` a `resources/app`, aplica ícono con `resedit`, sin Wine).
- Nota: el aviso de Windows SmartScreen aparece porque no está firmado.
- Un error de extracción que apareció ("No se tiene acceso a la carpeta comprimida") era porque la descarga no había terminado; el zip está bien.

## 5. Feedback del cliente sobre el prototipo

> "Está bueno, ágil y amigable". La carga de CVs y notas ya le sirve para empezar a usarlo.

Pide ahora:
- **Módulo de Clientes**: datos del cliente, sus vacantes actuales e históricas.
- En **Vacantes**: poder cargar el **perfil de puesto** (documento/archivo).
- **En la nube y centralizado**: que cada usuaria entre desde su compu y vean lo mismo.

Más adelante:
- IA que **clasifique CVs** por localidad, perfil, títulos, etc.
- **Integración con portales** (LinkedIn, Bumeran, ZonaJobs…).
- **IA como asistente** real.

## 6. Decisiones tomadas

- **Infraestructura del piloto: costo USD 0.**
  - **Supabase Free**: Postgres, Auth (login), Storage (CVs y perfiles de puesto). Límites: 500 MB de base de datos, 1 GB de archivos (aprox. 3.000–5.000 CVs). Se pausa tras 1 semana sin uso (se reactiva desde el panel). Sin backups automáticos, así que **hay que hacer**: botón "Exportar copia completa" y backup semanal automático gratuito (por ejemplo, GitHub Action con `pg_dump` y descarga de Storage).
  - **Cloudflare Pages Free** para hostear (estáticos ilimitados, uso comercial permitido). Se descartó Vercel porque su plan gratis es solo no comercial.
  - La app sigue siendo **front estático que habla directo con Supabase**, con seguridad por **RLS** (Row Level Security).
  - Si crece o se vende: Supabase Pro (USD 25/mes) es el primer salto necesario.
- **Multi-tenant desde el día 1**: todo cuelga de `organizacion_id` (VISIÓN C es la primera), para poder vender a otras consultoras sin rehacer.
- **LinkedIn**: su Job Posting API **no acepta nuevos partners** (doc oficial de Microsoft/LinkedIn). Plan: publicación manual más link de postulación propio. ZonaJobs/Bumeran probablemente requieren acuerdo comercial (sin verificar).
- Datos personales (CVs): considerar la Ley 25.326 de Argentina. Acceso por usuario, backups y HTTPS.

## 7. Próximo paso: Fase 1 (nube)

Objetivo: pasar el prototipo a app web real con Supabase y sumar lo que pidió el cliente.

1. Cuentas (las crea Chris, idealmente con un mail del proyecto): Supabase y Cloudflare.
2. Esquema sugerido (Postgres):
   - `organizaciones` (id, nombre, colores/logo)
   - `perfiles` (id = auth.users.id, organizacion_id, nombre, rol)
   - `clientes` (organizacion_id, razón social, CUIT, rubro, contacto, email, teléfono, ubicación, notas)
   - `vacantes` (organizacion_id, cliente_id, título, ubicación, banda salarial, estado [borrador/publicada/confidencial/cerrada], etapa 1–5, responsable_id, fecha apertura/cierre, tags, **perfil_puesto_path** en Storage)
   - `candidatos` (organizacion_id, nombre, email, teléfono, ubicación, puesto actual, empresa, años de experiencia, pretensión, habilidades[], fuente, **cv_path** en Storage, texto del CV extraído para búsqueda, evaluación técnica/cultural/relacional/potencial)
   - `postulaciones` (candidato_id, vacante_id, columna kanban 0–6, fecha último movimiento)
   - `notas` (sobre candidato o vacante, autor, texto, fecha)
   - `eventos` (calendario: título, fecha/hora, tipo [entrevista/cliente/onboarding], responsable, vacante_id)
   - `actividad` (log), `plantillas` (nombre, cuerpo con variables)
   - RLS: cada fila visible solo para usuarios de su `organizacion_id`.
   - Búsqueda: `tsvector` en español sobre candidatos y texto del CV.
3. Frontend: reutilizar el diseño actual. Decidir si se mantiene vanilla JS con `supabase-js` o se migra a un framework (la recomendación previa era Next.js + Supabase; para hosting estático gratis en Cloudflare conviene SPA o export estático).
4. Nuevas pantallas: **Clientes** (lista + ficha con vacantes actuales e históricas), **subida de perfil de puesto** en la vacante, subida real de CVs (PDF/Word) a Storage.
5. Exportar copia completa y backup semanal.
6. Migración opcional de lo que hayan cargado en el ejecutable (exportar desde `localStorage` a JSON e importar).

Después, la **Fase 2** (IA: extracción y clasificación de CVs al cargarlos, asistente real con la API de Claude mediante una función serverless para no exponer la API key) y la **Fase 3** (portales).

## 8. Estructura de este paquete

```
kiko-rrhh/
├─ HANDOFF.md                ← este documento
├─ PROMPT-NUEVA-SESION.md    ← mensaje para pegar en la nueva sesión
├─ web/index.html            ← prototipo web (sin persistencia)
├─ desktop/
│  ├─ app/                   ← app Electron (index.html con persistencia, main.js, fuentes)
│  ├─ build/                 ← ícono y script que aplica el ícono al exe
│  ├─ build-windows.sh       ← genera KIKO-RRHH-Windows.zip
│  └─ LEEME.txt              ← instrucciones para las usuarias
└─ referencias/              ← PDF de VISIÓN C, captura de Manatal y capturas del prototipo
```
