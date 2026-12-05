-- KIKO RRHH · Corrige la ubicación "Paraná" que la carga de CVs ponía por defecto.
-- Deja vacía la ubicación de los candidatos con CV que dicen "Paraná" y los marca para que la IA
-- los vuelva a leer (si el CV dice Paraná, vuelve a quedar Paraná; si dice Cerrito, Hasenkamp, etc., se corrige).
-- Después, en Base de CVs, tocar "Analizar con IA (N)". Es seguro volver a ejecutarlo.
update candidatos
   set ubicacion = null,
       ia_estado = 'pendiente',
       ia_error = null
 where ubicacion = 'Paraná'
   and cv_path is not null;

select count(*) as para_reprocesar from candidatos where ia_estado = 'pendiente' and cv_path is not null;
