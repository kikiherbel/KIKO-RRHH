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

## Fase 2: lectura y clasificación de CVs con IA
Al cargar un CV (individual o masivo) o con el botón "Analizar con IA", una función de Supabase (`supabase/functions/procesar-cv`) lee el archivo (PDF o Word .docx) con Claude y completa la ficha: puesto, empresa, localidad, años de experiencia, habilidades, títulos, **área**, nivel y un resumen. No pisa lo que el equipo ya cargó; solo completa lo vacío (y corrige el nombre cuando salió del nombre del archivo en una carga masiva). La búsqueda de la Base de CVs ahora también encuentra texto que está dentro del CV.

Activación (una sola vez):
1. **Anthropic:** crear cuenta en console.anthropic.com, cargar crédito (con USD 5 alcanza para miles de CVs), definir un **límite de gasto mensual** y crear una API key.
2. **Base de datos:** pegar `supabase/04_ia_reconciliar.sql` en el SQL Editor y ejecutarlo (sirve con la base nueva o con columnas creadas a mano; `03_ia_cvs.sql` solo es para instalaciones nuevas).
3. **Función:** Supabase → Edge Functions → *Deploy a new function* (editor del panel) → nombre exacto `procesar-cv` → pegar el contenido de `supabase/functions/procesar-cv/index.ts` → Deploy. Dejar activada la verificación de JWT.
4. **Clave:** Supabase → Edge Functions → Secrets → agregar `ANTHROPIC_API_KEY` con la key del paso 1. Opcionales: `ANTHROPIC_MODEL` (por defecto `claude-haiku-5-5`) y `MAX_CVS_POR_DIA` (por defecto 300).
5. **Encender:** en `web/config.js` poner `IA_ENABLED = true` y publicar (solo después de los pasos 2 a 4, si no la app falla).
6. **Probar:** cargar un CV en PDF desde Base de CVs; en unos segundos la ficha se completa.

Costo orientativo con Haiku 5.5: unos USD 0,001–0,002 por CV de 2 páginas (precios publicados: USD 0,10 por millón de tokens de entrada y 0,50 de salida; un PDF consume ~3.000–4.600 tokens por página).
Límites: archivos de hasta 5 MB; Word antiguo (.doc) no se lee (guardar como .docx o PDF); PDFs escaneados como imagen se leen pero con menos precisión.

**Datos personales:** al analizar, el contenido del CV se envía a la API de Anthropic. Conviene reflejarlo en la política de privacidad / consentimiento de los candidatos (Ley 25.326).

## Pendiente
Asistente real (vía la misma función-proxy, para no exponer la clave), integración con portales de empleo, recepción de CVs por email y link público de postulación, cambio y recuperación de contraseña.
