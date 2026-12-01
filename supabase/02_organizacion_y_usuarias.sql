-- KIKO RRHH · Alta de la organización VISIÓN C y de sus usuarias
-- Orden:
--   1) Authentication → Users → "Add user" → "Create new user" (email + contraseña, tildar "Auto Confirm User").
--      Crear una por cada persona (hasta 4).
--   2) Completar los emails y nombres de abajo y ejecutar este script en SQL Editor.

with org as (
  insert into organizaciones (nombre, colores)
  values ('VISIÓN C | Coaching y Desarrollo Integral', '{"primario":"#202F74","acento":"#27B4C9"}')
  returning id
)
insert into perfiles (id, organizacion_id, nombre, rol)
select u.id, org.id, v.nombre, v.rol
from org
join (values
  ('email.evelyn@ejemplo.com',  'Evelyn Molina',    'admin'),
  ('email.adriana@ejemplo.com', 'Adriana Albornoz', 'consultora'),
  ('email.lucia@ejemplo.com',   'Lucía Correa',     'analista'),
  ('email.martin@ejemplo.com',  'Martín Paz',       'administracion')
) as v(email, nombre, rol) on true
join auth.users u on lower(u.email) = lower(v.email);

-- Verificación: debe listar las usuarias creadas
select p.nombre, p.rol, u.email from perfiles p join auth.users u on u.id = p.id;
