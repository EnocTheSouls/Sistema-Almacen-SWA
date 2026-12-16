-- ============================================================
-- localizar_material_y_serial.sql
-- Localiza el material 68118539 y su serial JM28057756:
--   1) el material en materiales (numero_parte_material)
--   2) el serial en material_kit (serial_caja), con su material e importacion
--   3) si el serial existe pero sin material ligado (huérfano)
--   4) todos los kits del material 68118539
-- SOLO CONSULTA. Ejecutar como root/admin.
-- ============================================================

USE almacen_db;

SET SQL_SAFE_UPDATES = 0;

-- ============================================================
-- 1. ¿Existe el material 68118539?
-- ============================================================
SELECT '1. material 68118539' AS localizacion,
       id_material,
       numero_parte_material,
       descripcion,
       generic_code,
       activo
FROM materiales
WHERE numero_parte_material = '68118539';

-- ============================================================
-- 2. ¿Existe el serial JM28057756 en material_kit?
-- ============================================================
SELECT '2. serial JM28057756 en kits' AS localizacion,
       mk.id_material_kit,
       mk.serial_caja,
       mk.id_material,
       m.numero_parte_material AS material_numero_parte,
       m.descripcion AS material_descripcion,
       mk.id_importacion_pics,
       mk.cantidad_inicial,
       mk.cantidad_disponible,
       mk.estado_kit,
       mk.activo
FROM material_kit mk
LEFT JOIN materiales m ON m.id_material = mk.id_material
WHERE mk.serial_caja = 'JM28057756';

-- ============================================================
-- 3. ¿Hay kits del serial en la hoja/PICS? (por numero_material_origen)
--    Si el serial no esta en material_kit, puede estar solo en el PICS.
-- ============================================================
SELECT '3. kits con numero_material_origen 68118539' AS localizacion,
       mk.id_material_kit,
       mk.serial_caja,
       mk.id_material,
       mk.id_importacion_pics,
       mk.cantidad_inicial,
       mk.cantidad_disponible,
       mk.estado_kit
FROM material_kit mk
INNER JOIN materiales m ON m.id_material = mk.id_material
WHERE m.numero_parte_material = '68118539';

-- ============================================================
-- 4. Resumen para leer rapido:
--    - Si la consulta 1 NO devuelve filas -> el material NO existe en materiales.
--    - Si la consulta 2 devuelve 1 fila -> el serial existe y esta registrado.
--    - Si la consulta 2 NO devuelve filas pero la 1 si -> el serial no esta
--      como kit (puede venir solo en el PICS o no haber sido importado).
-- ============================================================

SET SQL_SAFE_UPDATES = 1;
