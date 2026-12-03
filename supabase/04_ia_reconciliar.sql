-- KIKO RRHH · Fase 2 (IA): deja las columnas de la IA correctas, sin importar cómo estén hoy.
-- Sirve tanto si las columnas no existen como si se crearon a mano como texto.
-- Pegar completo en Supabase → SQL Editor → Run. Es seguro volver a ejecutarlo.

-- 1) Columnas que pueden faltar
alter table candidatos
  add column if not exists area text,
  add column if not exists nivel text,
  add column if not exists resumen_ia text,
  add column if not exists ia_error text,
  add column if not exists nombre_auto boolean not null default false,
  add column if not exists ia_procesado_en timestamptz;

-- 2) "titulos" tiene que ser una lista de textos (text[])
do $$
begin
  if not exists (select 1 from information_schema.columns
                 where table_schema = 'public' and table_name = 'candidatos' and column_name = 'titulos') then
    alter table candidatos add column titulos text[] not null default '{}';
  elsif (select data_type from information_schema.columns
         where table_schema = 'public' and table_name = 'candidatos' and column_name = 'titulos') <> 'ARRAY' then
    alter table candidatos alter column titulos drop default;
    alter table candidatos alter column titulos type text[]
      using case when titulos is null or btrim(titulos::text) = '' then '{}'::text[]
                 else string_to_array(btrim(regexp_replace(titulos::text, '\s*,\s*', ',', 'g'), ', '), ',') end;
  end if;
  update candidatos set titulos = '{}' where titulos is null;
  alter table candidatos alter column titulos set default '{}';
  alter table candidatos alter column titulos set not null;
end $$;

-- 3) "ia_estado": valores válidos, por defecto 'pendiente'
do $$
begin
  if not exists (select 1 from information_schema.columns
                 where table_schema = 'public' and table_name = 'candidatos' and column_name = 'ia_estado') then
    alter table candidatos add column ia_estado text;
  end if;
  update candidatos set ia_estado = 'pendiente'
    where ia_estado is null or ia_estado not in ('pendiente','procesando','listo','error','no_soportado');
  alter table candidatos alter column ia_estado set default 'pendiente';
  alter table candidatos alter column ia_estado set not null;
  if not exists (select 1 from pg_constraint where conrelid = 'public.candidatos'::regclass and conname = 'candidatos_ia_estado_chk') then
    alter table candidatos add constraint candidatos_ia_estado_chk
      check (ia_estado in ('pendiente','procesando','listo','error','no_soportado'));
  end if;
end $$;

-- 4) Índices
create index if not exists candidatos_area_idx on candidatos (organizacion_id, area);
create index if not exists candidatos_ia_dia_idx on candidatos (organizacion_id, ia_procesado_en);

-- 5) La búsqueda también mira área, nivel, títulos, resumen y el contenido del CV
create or replace function candidatos_actualizar_busqueda() returns trigger
  language plpgsql as $f$
begin
  new.busqueda := to_tsvector('spanish',
    coalesce(new.nombre,'')||' '||coalesce(new.puesto_actual,'')||' '||coalesce(new.empresa,'')||' '||
    coalesce(new.ubicacion,'')||' '||coalesce(new.fuente,'')||' '||coalesce(new.area,'')||' '||coalesce(new.nivel,'')||' '||
    coalesce(array_to_string(new.habilidades,' '),'')||' '||coalesce(array_to_string(new.titulos,' '),'')||' '||
    coalesce(new.resumen_ia,'')||' '||coalesce(new.cv_texto,''));
  return new;
end $f$;

drop trigger if exists candidatos_busqueda_trg on candidatos;
create trigger candidatos_busqueda_trg before insert or update on candidatos
  for each row execute function candidatos_actualizar_busqueda();

-- Reindexar lo ya cargado (dispara el trigger) y refrescar la API
update candidatos set id = id;
notify pgrst, 'reload schema';
