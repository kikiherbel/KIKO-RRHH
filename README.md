# KIKO RRHH

ATS para consultoras de selección (primer cliente: VISIÓN C). App web estática (JS vanilla) + Supabase (base, login y archivos).

## Estructura
- `web/` — la app (se publica tal cual en Cloudflare Pages; no hay paso de compilación).
- `supabase/` — SQL: `01_schema.sql` (tablas, seguridad RLS, permisos, búsqueda), `02_organizacion_y_usuarias.sql`.
- `desktop/` — prototipo anterior (Electron con datos locales). Ya no se actualiza.
- `.github/workflows/backup-semanal.yml` — copia semanal de la base.
- `HANDOFF.md` — contexto y decisiones del proyecto.

## Publicar en Cloudflare Pages
Cloudflare → Workers & Pages → Create → Pages → Connect to Git → repo `KIKO-RRHH`.
- Framework preset: **None**
- Build command: *(vacío)*
- Build output directory: **web**

Después: en Supabase → Authentication → URL Configuration, poner como *Site URL* la dirección que da Cloudflare (`https://<proyecto>.pages.dev`).

## Backup semanal
En GitHub → Settings → Secrets and variables → Actions → New repository secret:
`SUPABASE_DB_URL` = cadena de conexión de Supabase (Connect → Session pooler, con la contraseña de la base).
Se puede probar a mano en la pestaña Actions → "Backup semanal" → Run workflow.

Además, los administradores tienen el botón **Exportar copia completa** (JSON) dentro de la app.

## Pendiente (Fase 2 y 3)
IA para leer y clasificar CVs, asistente real (vía función serverless para no exponer la API key), integración con portales.
