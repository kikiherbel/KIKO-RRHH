-- KIKO RRHH · Esquema multi-tenant con RLS
-- Pegar completo en Supabase → SQL Editor → Run. Es seguro volver a ejecutarlo.

-- ============ Tablas base ============
create table if not exists organizaciones (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  colores jsonb,
  logo_path text,
  created_at timestamptz default now()
);

create table if not exists perfiles (
  id uuid primary key references auth.users on delete cascade,
  organizacion_id uuid not null references organizaciones,
  nombre text not null,
  rol text not null default 'consultora'
    check (rol in ('admin','consultora','analista','administracion')),
  created_at timestamptz default now()
);

-- Organización y rol de la usuaria logueada (security definer: evita recursión de RLS)
create or replace function mi_org() returns uuid
  language sql stable security definer set search_path = public
  as $$ select organizacion_id from perfiles where id = auth.uid() $$;

create or replace function soy_admin() returns boolean
  language sql stable security definer set search_path = public
  as $$ select coalesce((select rol = 'admin' from perfiles where id = auth.uid()), false) $$;

-- ============ Negocio ============
create table if not exists clientes (
  id uuid primary key default gen_random_uuid(),
  organizacion_id uuid not null default mi_org() references organizaciones,
  razon_social text not null,
  cuit text, rubro text, contacto text, email text, telefono text, ubicacion text, notas text,
  created_at timestamptz default now()
);

create table if not exists vacantes (
  id uuid primary key default gen_random_uuid(),
  organizacion_id uuid not null default mi_org() references organizaciones,
  cliente_id uuid references clientes on delete set null,
  titulo text not null,
  ubicacion text,
  banda_salarial text,
  estado text not null default 'borrador'
    check (estado in ('borrador','publicada','confidencial','cerrada')),
  etapa int not null default 1 check (etapa between 1 and 5),
  responsable_id uuid references perfiles on delete set null,
  fecha_apertura date default current_date,
  fecha_cierre date,
  tags text[] not null default '{}',
  portales jsonb not null default '{}',
  perfil_puesto_path text,
  perfil_puesto_nombre text,
  created_at timestamptz default now()
);

create table if not exists candidatos (
  id uuid primary key default gen_random_uuid(),
  organizacion_id uuid not null default mi_org() references organizaciones,
  nombre text not null,
  email text, telefono text, ubicacion text,
  puesto_actual text, empresa text,
  anios_exp int, pretension numeric,
  habilidades text[] not null default '{}',
  fuente text,
  cv_path text, cv_nombre text, cv_texto text,
  eval_tecnica int check (eval_tecnica between 1 and 5),
  eval_cultural int check (eval_cultural between 1 and 5),
  eval_relacional int check (eval_relacional between 1 and 5),
  eval_potencial int check (eval_potencial between 1 and 5),
  created_at timestamptz default now(),
  busqueda tsvector
);

-- La columna de búsqueda se mantiene con un trigger (una columna "generated" no admite array_to_string).
create or replace function candidatos_actualizar_busqueda() returns trigger
  language plpgsql as $f$
begin
  new.busqueda := to_tsvector('spanish',
    coalesce(new.nombre,'')||' '||coalesce(new.puesto_actual,'')||' '||coalesce(new.empresa,'')||' '||
    coalesce(new.ubicacion,'')||' '||coalesce(new.fuente,'')||' '||
    coalesce(array_to_string(new.habilidades,' '),'')||' '||coalesce(new.cv_texto,''));
  return new;
end $f$;

drop trigger if exists candidatos_busqueda_trg on candidatos;
create trigger candidatos_busqueda_trg before insert or update on candidatos
  for each row execute function candidatos_actualizar_busqueda();
create index if not exists candidatos_busqueda_idx on candidatos using gin (busqueda);
create unique index if not exists candidatos_email_uq on candidatos (organizacion_id, lower(email)) where email is not null and email <> '';

create table if not exists postulaciones (
  id uuid primary key default gen_random_uuid(),
  organizacion_id uuid not null default mi_org() references organizaciones,
  candidato_id uuid not null references candidatos on delete cascade,
  vacante_id uuid not null references vacantes on delete cascade,
  columna int not null default 0 check (columna between 0 and 6),
  movido_en timestamptz default now(),
  unique (candidato_id, vacante_id)
);

create table if not exists notas (
  id uuid primary key default gen_random_uuid(),
  organizacion_id uuid not null default mi_org() references organizaciones,
  candidato_id uuid references candidatos on delete cascade,
  vacante_id uuid references vacantes on delete cascade,
  autor_id uuid default auth.uid() references perfiles on delete set null,
  texto text not null,
  created_at timestamptz default now(),
  check (num_nonnulls(candidato_id, vacante_id) = 1)
);

create table if not exists eventos (
  id uuid primary key default gen_random_uuid(),
  organizacion_id uuid not null default mi_org() references organizaciones,
  titulo text not null,
  inicio timestamptz not null,
  tipo text check (tipo in ('entrevista','cliente','onboarding')),
  responsable_id uuid references perfiles on delete set null,
  vacante_id uuid references vacantes on delete set null
);

create table if not exists actividad (
  id bigint generated always as identity primary key,
  organizacion_id uuid not null default mi_org() references organizaciones,
  usuario_id uuid default auth.uid() references perfiles on delete set null,
  texto text not null,
  created_at timestamptz default now()
);

create table if not exists plantillas (
  id uuid primary key default gen_random_uuid(),
  organizacion_id uuid not null default mi_org() references organizaciones,
  clave text not null,
  nombre text not null,
  cuerpo text not null,
  unique (organizacion_id, clave)
);

-- Índices de apoyo
create index if not exists vacantes_cliente_idx on vacantes (cliente_id);
create index if not exists postulaciones_vacante_idx on postulaciones (vacante_id);
create index if not exists notas_candidato_idx on notas (candidato_id);
create index if not exists eventos_inicio_idx on eventos (organizacion_id, inicio);

-- ============ Seguridad (RLS) ============
-- Tablas de negocio: cada usuaria solo ve y escribe filas de SU organización.
do $$
declare t text;
begin
  foreach t in array array['clientes','vacantes','candidatos','postulaciones','notas','eventos','actividad','plantillas']
  loop
    execute format('alter table %I enable row level security', t);
    execute format('drop policy if exists org_all on %I', t);
    execute format('create policy org_all on %I for all to authenticated using (organizacion_id = mi_org()) with check (organizacion_id = mi_org())', t);
  end loop;
end $$;

alter table organizaciones enable row level security;
drop policy if exists org_ver on organizaciones;
create policy org_ver on organizaciones for select to authenticated using (id = mi_org());

alter table perfiles enable row level security;
drop policy if exists perfiles_ver on perfiles;
create policy perfiles_ver on perfiles for select to authenticated using (organizacion_id = mi_org());
-- Solo admin edita perfiles, y siempre dentro de su organización (nadie puede cambiarse de organización).
drop policy if exists perfiles_admin on perfiles;
create policy perfiles_admin on perfiles for update to authenticated
  using (soy_admin() and organizacion_id = mi_org())
  with check (soy_admin() and organizacion_id = mi_org());

-- ============ Almacenamiento de archivos ============
insert into storage.buckets (id, name, public) values ('cvs','cvs',false), ('perfiles','perfiles',false)
  on conflict (id) do nothing;

drop policy if exists org_files on storage.objects;
create policy org_files on storage.objects for all to authenticated
  using (bucket_id in ('cvs','perfiles') and (storage.foldername(name))[1] = mi_org()::text)
  with check (bucket_id in ('cvs','perfiles') and (storage.foldername(name))[1] = mi_org()::text);
-- Convención de rutas: <organizacion_id>/<uuid>.<extensión>

-- ============ Búsqueda de CVs ============
-- Acepta frases entre comillas, "or" y -exclusión (websearch). Respeta RLS (security invoker).
create or replace function buscar_candidatos(q text)
  returns setof uuid
  language sql stable security invoker
  as $$
    select id from candidatos
    where busqueda @@ websearch_to_tsquery('spanish', q)
    order by ts_rank(busqueda, websearch_to_tsquery('spanish', q)) desc
    limit 500
  $$;

-- ============ Permisos de acceso a la API ============
-- Solo usuarias con sesión iniciada ("authenticated"). El rol anónimo no recibe nada.
-- La seguridad real por fila la da RLS (arriba); esto solo habilita llegar a las tablas.
grant usage on schema public to authenticated;
grant select, insert, update, delete on
  clientes, vacantes, candidatos, postulaciones, notas, eventos, actividad, plantillas
  to authenticated;
grant select on organizaciones to authenticated;
grant select, update on perfiles to authenticated;
grant execute on function mi_org(), soy_admin(), buscar_candidatos(text) to authenticated;
revoke all on all tables in schema public from anon;
