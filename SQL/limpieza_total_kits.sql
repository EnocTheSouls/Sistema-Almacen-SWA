-- LIMPIEZA TOTAL DE KITS PICS
-- Borra todos los kits, sus movimientos, consumos y saldos en linea
-- para volver a importar el Excel de kits desde cero.
--
-- IMPORTANTE: destructivo y no reversible.
-- Ejecutar como root/admin en MySQL Workbench.

USE almacen_db;

SET SQL_SAFE_UPDATES = 0;

-- ============================================================
-- 1. ESTADO ANTES
-- ============================================================
SELECT 'ANTES material_kit' AS tabla, COUNT(*) AS registros FROM material_kit;
SELECT 'ANTES material_kit_movimiento' AS tabla, COUNT(*) AS registros FROM material_kit_movimiento;
SELECT 'ANTES plan_diario_consumos' AS tabla, COUNT(*) AS registros FROM plan_diario_consumos;
SELECT 'ANTES importacion_pics' AS tabla, COUNT(*) AS registros FROM importacion_pics;

-- ============================================================
-- 2. BORRAR CONSUMOS (tienen FK a material_kit)
-- ============================================================
DELETE FROM plan_diario_consumos;

DELETE FROM plan_diario_incidencias;

-- ============================================================
-- 3. BORRAR POSPOSICIONES
-- ============================================================
DELETE FROM plan_diario_posposicion_historial;
DELETE FROM plan_diario_posposiciones;

-- ============================================================
-- 4. BORRAR MOVIMIENTOS DE INVENTARIO EN LINEA
-- ============================================================
DELETE FROM inventario_linea_movimientos;

UPDATE inventario_linea
SET cantidad_disponible = 0,
    fecha_actualizacion = CURRENT_TIMESTAMP
WHERE cantidad_disponible <> 0;

-- ============================================================
-- 5. BORRAR MOVIMIENTOS Y KITS
-- ============================================================
DELETE FROM material_kit_movimiento;

DELETE FROM material_kit;

-- ============================================================
-- 6. BORRAR IMPORTACIONES PICS
-- ============================================================
DELETE FROM importacion_pics;

-- ============================================================
-- 7. ESTADO DESPUES
-- ============================================================
SELECT 'DESPUES material_kit' AS tabla, COUNT(*) AS registros FROM material_kit;
SELECT 'DESPUES material_kit_movimiento' AS tabla, COUNT(*) AS registros FROM material_kit_movimiento;
SELECT 'DESPUES plan_diario_consumos' AS tabla, COUNT(*) AS registros FROM plan_diario_consumos;
SELECT 'DESPUES importacion_pics' AS tabla, COUNT(*) AS registros FROM importacion_pics;
SELECT 'DESPUES inventario_linea (saldo>0)' AS tabla, COUNT(*) AS registros
FROM inventario_linea WHERE cantidad_disponible > 0;

SET SQL_SAFE_UPDATES = 1;