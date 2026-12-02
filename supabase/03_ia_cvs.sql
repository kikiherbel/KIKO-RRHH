-- KIKO RRHH · Fase 2: clasificación de CVs con IA
-- Pegar completo en Supabase → SQL Editor → Run. Es seguro volver a ejecutarlo.

alter table candidatos
  add column if not exists area text,                 -- rubro/área profesional (lista cerrada)
  add column if not exists nivel text,                -- operativo, analista, supervisión, gerencia…
  add column if not exists titulos text[] not null default '{}',   -- títulos y estudios
  add column if not exists resumen_ia text,           -- resumen corto del perfil
  add column if not exists nombre_auto boolean not null default false,  -- el nombre salió del archivo: la IA puede corregirlo
  add column if not exists ia_estado text not null default 'pendiente'
    check (ia_estado in ('pendiente','procesando','listo','error','no_soportado')),
  add column if not exists ia_error text,
  add column if not exists ia_procesado_en timestamptz;

create index if not exists candidatos_area_idx on candidatos (organizacion_id, area);
create index if not exists candidatos_ia_dia_idx on candidatos (organizacion_id, ia_procesado_en);

-- La búsqueda ahora también mira el contenido leído del CV, el área, el nivel, los títulos y el resumen.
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

-- Reindexar lo ya cargado (dispara el trigger)
update candidatos set id = id;

