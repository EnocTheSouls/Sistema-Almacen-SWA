-- LIMPIEZA DEL PLAN DIARIO POR FECHA
-- Borra consumos, incidencias, posposiciones, movimientos y saldo en linea
-- de una fecha concreta. Los kits consumidos vuelven a DISPONIBLE.
-- Ejecutar como root/admin en MySQL Workbench.
--
-- IMPORTANTE: es destructivo y no reversible.
-- Cambia @fecha con la fecha a limpiar (formato AAAA-MM-DD).

USE almacen_db;

SET SQL_SAFE_UPDATES = 0;

SET @fecha = '2026-12-04';

-- ============================================================
-- 1. ESTADO ANTES
-- ============================================================
SELECT 'ANTES consumos' AS tabla, COUNT(*) AS registros
FROM plan_diario_consumos WHERE fecha_produccion = @fecha;

SELECT 'ANTES incidencias' AS tabla, COUNT(*) AS registros
FROM plan_diario_incidencias WHERE fecha_produccion = @fecha;

SELECT 'ANTES surtido semanal' AS tabla, COUNT(*) AS registros
FROM plan_semanal_surtido WHERE fecha = @fecha;

-- ============================================================
-- 2. IDENTIFICAR KITS AFECTADOS (antes de borrar)
-- ============================================================
DROP TEMPORARY TABLE IF EXISTS tmp_kits_afectados;

CREATE TEMPORARY TABLE tmp_kits_afectados AS
SELECT DISTINCT id_material_kit
FROM plan_diario_consumos
WHERE fecha_produccion = @fecha
  AND id_material_kit IS NOT NULL;

SELECT 'kits afectados' AS tabla, COUNT(*) AS registros
FROM tmp_kits_afectados;

-- ============================================================
-- 3. BORRAR CONSUMOS E INCIDENCIAS DE LA FECHA
-- ============================================================
DELETE FROM plan_diario_consumos
WHERE fecha_produccion = @fecha;

DELETE FROM plan_diario_incidencias
WHERE fecha_produccion = @fecha;

-- ============================================================
-- 4. BORRAR POSPOSICIONES DE LA FECHA
-- ============================================================
DELETE FROM plan_diario_posposicion_historial
WHERE fecha_solicitud = @fecha;

DELETE FROM plan_diario_posposiciones
WHERE fecha_solicitud = @fecha;

-- ============================================================
-- 5. REVERTIR KITS AFECTADOS A DISPONIBLE
-- ============================================================
UPDATE material_kit mk
INNER JOIN tmp_kits_afectados t
    ON t.id_material_kit = mk.id_material_kit
SET mk.estado_kit = 'DISPONIBLE',
    mk.cantidad_disponible = mk.cantidad_inicial,
    mk.fecha_actualizacion = CURRENT_TIMESTAMP;

-- ============================================================
-- 6. BORRAR MOVIMIENTOS Y SALDO EN LINEA DE LA FECHA
-- ============================================================
DELETE FROM inventario_linea_movimientos
WHERE fecha_operacion = @fecha;

UPDATE inventario_linea
SET cantidad_disponible = 0,
    fecha_actualizacion = CURRENT_TIMESTAMP
WHERE fecha_actualizacion >= @fecha
  AND fecha_actualizacion < DATE_ADD(@fecha, INTERVAL 1 DAY);

-- ============================================================
-- 7. BORRAR REGISTRO DE SURTIDO SEMANAL DE LA FECHA
-- ============================================================
DELETE FROM plan_semanal_surtido
WHERE fecha = @fecha;

-- ============================================================
-- 8. ESTADO DESPUES
-- ============================================================
SELECT 'DESPUES consumos' AS tabla, COUNT(*) AS registros
FROM plan_diario_consumos WHERE fecha_produccion = @fecha;

SELECT 'DESPUES incidencias' AS tabla, COUNT(*) AS registros
FROM plan_diario_incidencias WHERE fecha_produccion = @fecha;

SELECT 'DESPUES surtido semanal' AS tabla, COUNT(*) AS registros
FROM plan_semanal_surtido WHERE fecha = @fecha;

SELECT 'kits revertidos' AS tabla, COUNT(*) AS registros
FROM material_kit WHERE estado_kit = 'DISPONIBLE';

DROP TEMPORARY TABLE IF EXISTS tmp_kits_afectados;

SET SQL_SAFE_UPDATES = 1;