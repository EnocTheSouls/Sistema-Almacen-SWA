-- ============================================================
-- corregir_importacion_kit_09930312.sql
-- El kit JM28064243 (id 991779) del material 09930312 esta ligado
-- a la importacion PICS 274, mientras que los otros 2 seriales
-- (JM27813999, JM27993187) estan en 275.
--
-- Si el MRP/consulta solo considera la importacion mas reciente (275),
-- este kit no apareceria. Este script lo mueve a 275.
--
-- ANTES de ejecutar:
--   - respaldar la base (SQL\herramientas\backup.ps1)
--   - confirmar con negocio que el kit debe pertenecer a 275 y no a 274.
-- Ejecutar como root/admin.
-- ============================================================

USE almacen_db;

SET SQL_SAFE_UPDATES = 0;

-- ============================================================
-- 1. Ver estado actual del kit antes de moverlo
-- ============================================================
SELECT 'ANTES - kit JM28064243' AS accion,
       id_material_kit,
       serial_caja,
       id_material,
       id_importacion_pics,
       cantidad_inicial,
       cantidad_disponible,
       estado_kit,
       activo
FROM material_kit
WHERE serial_caja = 'JM28064243'
  AND numero_material_origen = '09930312';

-- ============================================================
-- 2. Mover el kit a la importacion 275
-- ============================================================
UPDATE material_kit
SET id_importacion_pics = 275
WHERE serial_caja = 'JM28064243'
  AND numero_material_origen = '09930312';

-- ============================================================
-- 3. Ver despues (debe mostrar id_importacion_pics = 275)
-- ============================================================
SELECT 'DESPUES - kit JM28064243' AS accion,
       id_material_kit,
       serial_caja,
       id_material,
       id_importacion_pics,
       cantidad_inicial,
       cantidad_disponible,
       estado_kit,
       activo
FROM material_kit
WHERE serial_caja = 'JM28064243'
  AND numero_material_origen = '09930312';

SET SQL_SAFE_UPDATES = 1;
