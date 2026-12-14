-- Limpieza de faltantes duplicados de la entrega parcial.
-- Ejecutar sobre almacen_db con un usuario con permisos de
-- ALTER/DROP sobre plan_diario_entrega_faltantes (root/admin).
-- Conserva, por cada (id_completado, id_bom_detalle), la fila
-- mas reciente (MAX(id_faltante)) y borra las demas.
-- Despues deja una llave unica para que no se dupliquen de nuevo.
--
-- NOTA 2026-12-14: la llave unica uk_faltantes_completado_bom ya
-- fue creada en la BD (ALTER sin error). Solo falta correr el
-- DELETE; por eso el ALTER quedo comentado abajo.

SET SQL_SAFE_UPDATES = 0;

-- Conteo de duplicados ANTES (debe ser 0 si no hay duplicados).
SELECT id_completado, id_bom_detalle, COUNT(*) AS filas
FROM plan_diario_entrega_faltantes
GROUP BY id_completado, id_bom_detalle
HAVING COUNT(*) > 1;

DELETE f
FROM plan_diario_entrega_faltantes AS f
INNER JOIN plan_diario_entrega_faltantes AS conservar
    ON conservar.id_completado = f.id_completado
    AND conservar.id_bom_detalle = f.id_bom_detalle
    AND conservar.id_faltante > f.id_faltante;

-- Conteo de duplicados DESPUES (debe salir vacio).
SELECT id_completado, id_bom_detalle, COUNT(*) AS filas
FROM plan_diario_entrega_faltantes
GROUP BY id_completado, id_bom_detalle
HAVING COUNT(*) > 1;

SET SQL_SAFE_UPDATES = 1;

-- Solo si la llave unica aun no existe en la BD:
-- ALTER TABLE plan_diario_entrega_faltantes
--     ADD UNIQUE KEY uk_faltantes_completado_bom (id_completado, id_bom_detalle);
