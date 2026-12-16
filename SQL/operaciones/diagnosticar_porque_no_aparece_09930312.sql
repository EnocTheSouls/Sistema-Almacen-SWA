-- ============================================================
-- diagnosticar_porque_no_aparece_09930312.sql
-- Para que el material 09930312 (COAX-01491145E, kit) NO aparezca
-- en la importacion PICS / no se pueda surtir.
--
-- POSIBLES CAUSAS (segun el codigo de importacion PICS):
--   A) El material no existe en materiales, o esta INACTIVO (activo=0).
--      El mapa de materiales de la importacion solo carga activos=TRUE,
--      asi que el kit queda con id_material=NULL (huérfano).
--   B) El serial del kit ya existia en material_kit (duplicado) y la
--      importacion lo salto.
--   C) La fila del PICS tenia error: serial vacio, numero de material
--      vacio, o cantidad <= 0 (se cuenta como error y no se inserta).
--
-- Este script SOLO CONSULTA (no modifica nada).
-- Ejecutar como root/admin.
-- ============================================================

USE almacen_db;

SET SQL_SAFE_UPDATES = 0;

-- ============================================================
-- 1. ¿Existe el material 09930312 y esta ACTIVO?
-- ============================================================
SELECT '1. material 09930312 (existe/activo)' AS diagnostico,
       id_material,
       numero_parte_material,
       descripcion,
       generic_code,
       activo
FROM materiales
WHERE numero_parte_material = '09930312';

-- ============================================================
-- 2. ¿Hay kits con numero_material_origen = 09930312?
--    (incluye huérfanos con id_material = NULL)
-- ============================================================
SELECT '2. kits con numero_material_origen = 09930312' AS diagnostico,
       mk.id_material_kit,
       mk.serial_caja,
       mk.id_material,
       mk.id_importacion_pics,
       mk.cantidad_inicial,
       mk.cantidad_disponible,
       mk.estado_kit,
       mk.activo,
       m.numero_parte_material AS material_numero_parte,
       m.activo AS material_activo
FROM material_kit mk
LEFT JOIN materiales m ON m.id_material = mk.id_material
WHERE mk.numero_material_origen = '09930312';

-- ============================================================
-- 3. ¿Hay kits con serial_caja = '09930312'? (por si el numero
--    de parte se guardo como serial en alguna fila)
-- ============================================================
SELECT '3. kits con serial_caja = 09930312' AS diagnostico,
       mk.id_material_kit,
       mk.serial_caja,
       mk.id_material,
       mk.id_importacion_pics,
       mk.estado_kit
FROM material_kit mk
WHERE mk.serial_caja = '09930312';

-- ============================================================
-- 4. ¿Hay consumos/surtidos del material 09930312?
-- ============================================================
SELECT '4. consumos del material 09930312' AS diagnostico,
       pc.id_consumo,
       pc.fecha_surtido,
       pc.fecha_produccion,
       pc.id_material_kit,
       mk.serial_caja,
       pc.cantidad_consumida
FROM plan_diario_consumos pc
LEFT JOIN material_kit mk ON mk.id_material_kit = pc.id_material_kit
INNER JOIN materiales m ON m.id_material = pc.id_material
WHERE m.numero_parte_material = '09930312';

-- ============================================================
-- 5. Resumen para leer rapido:
--    - Si la consulta 1 NO devuelve filas -> el material NO existe
--      en materiales (faltaria crearlo).
--    - Si la consulta 1 devuelve fila con activo = 0 -> esta INACTIVO.
--    - Si la consulta 2 devuelve filas con id_material = NULL ->
--      kits huérfanos (vinculados al numero pero sin material).
--    - Si la consulta 2 NO devuelve filas y la 1 si -> el PICS nunca
--      creo kits para este material (fila ausente/error en el archivo).
-- ============================================================

SET SQL_SAFE_UPDATES = 1;
