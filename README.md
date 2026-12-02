# KIKO RRHH

ATS para consultoras de selección (primer cliente: VISIÓN C). App web estática (JS vanilla) + Supabase (base, login y archivos).

## Estructura
- `web/` — la app (se publica tal cual en Cloudflare Pages; no hay paso de compilación).
- `supabase/` — SQL: `01_schema.sql` (tablas, seguridad RLS, permisos, búsqueda), `02_organizacion_y_usuarias.sql`.
- `desktop/` — prototipo anterior (Electron con datos locales). Ya no se actualiza.
- `.github/workflows/backup-nocturno.yml` y `scripts/backup-archivos.mjs` — copias automáticas.
- `tests/` — pruebas de punta a punta con base simulada.
- `HANDOFF.md` — contexto y decisiones del proyecto.

## Publicar en Cloudflare Pages
Cloudflare → Workers & Pages → Create → Pages → Connect to Git → repo `KIKO-RRHH`.
- Framework preset: **None**
- Build command: *(vacío)*
- Build output directory: **web**

Después: en Supabase → Authentication → URL Configuration, poner como *Site URL* la dirección que da Cloudflare (`https://<proyecto>.pages.dev`).

## Copias de seguridad
**1. En la nube, automática (GitHub Actions, gratis).** Todas las noches copia los datos; los lunes además los archivos (CVs y perfiles de puesto). Se guardan 30 días como "artifacts" privados (Actions → la corrida → Artifacts). Un repositorio gratis admite hasta 500 MB de artifacts en total: si los CVs crecen, bajar `retention-days` o descargar y borrar copias viejas.

Configuración (una sola vez):
1. En Supabase → Authentication → Users → *Add user*: crear un usuario de servicio (por ejemplo `backup@kiko.local`, con contraseña larga y "Auto Confirm User").
2. En el Editor SQL de Supabase, vincularlo a la organización con rol de solo lectura práctica (`analista`):
   ```sql
   insert into perfiles (id, organizacion_id, nombre, rol)
   select u.id, (select id from organizaciones limit 1), 'Copia automática', 'analista'
   from auth.users u where u.email = 'backup@kiko.local';
   ```
3. En GitHub → Settings → Secrets and variables → Actions, crear `BACKUP_EMAIL` y `BACKUP_PASSWORD` con esos datos.
4. Probar en la pestaña Actions → "Backup nocturno" → Run workflow.
5. Opcional: secreto `SUPABASE_DB_URL` (Connect → Session pooler) para sumar un volcado completo de la base.

**2. Manual, a la computadora de la persona.** Los administradores ven "Exportar copia completa" (abajo a la izquierda): descarga un ZIP con los datos en Excel/JSON y, si se elige, los CVs y perfiles. La pantalla de Inicio recuerda hacerlo si pasaron más de 7 días.

## Pruebas
`node tests/test.cjs` (requiere `playwright`): recorre la app contra una base simulada (`tests/fake-supabase.js`). No reemplaza probar con Supabase real.

## Pendiente (Fase 2 y 3)
IA para leer y clasificar CVs, asistente real (vía función serverless para no exponer la API key), integración con portales.
