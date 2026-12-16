-- ============================================================
-- 02_limpiar_kit_por_serial.sql
-- LIMPIEZA Y REACTIVACION DE UN KIT POR SERIAL
-- ============================================================
-- Busca un kit por su serial_caja (con LIKE para tolerar espacios),
-- borra sus registros de escaneo y lo reactiva a estado DISPONIBLE.
--
-- CUANDO USARLO: Cuando un kit específico fue escaneado por error
-- y quieres deshacer solo ese kit sin afectar a los demas.
--
-- CAMBIA: 'SKITS68X24733' por el serial real del kit.
-- ============================================================

USE almacen_db;

SET SQL_SAFE_UPDATES = 0;

-- Serial a limpiar (cambia este valor)
SET @serial_buscar = 'SKITS68X24733';

-- ============================================================
-- 1. DIAGNOSTICO: mostrar kits que coinciden
-- ============================================================
SELECT 'DIAGNOSTICO - kits con serial similar' AS etapa,
       mk.id_material_kit,
       mk.serial_caja,
       mk.estado_kit,
       mk.cantidad_disponible,
       mk.cantidad_inicial,
       m.numero_parte_material
FROM material_kit mk
INNER JOIN materiales m ON m.id_material = mk.id_material
WHERE mk.serial_caja COLLATE utf8mb4_0900_ai_ci LIKE CONCAT('%', @serial_buscar, '%') COLLATE utf8mb4_0900_ai_ci;

-- ============================================================
-- 2. IDENTIFICAR KIT AFECTADO
-- ============================================================
DROP TEMPORARY TABLE IF EXISTS tmp_kit_afectado;

CREATE TEMPORARY TABLE tmp_kit_afectado AS
SELECT mk.id_material_kit
FROM material_kit mk
INNER JOIN materiales m ON m.id_material = mk.id_material
WHERE mk.serial_caja COLLATE utf8mb4_0900_ai_ci LIKE CONCAT('%', @serial_buscar, '%') COLLATE utf8mb4_0900_ai_ci;

SELECT 'kit afectado encontrado' AS etapa, COUNT(*) AS registros
FROM tmp_kit_afectado;

-- ============================================================
-- 3. BORRAR CONSUMOS DEL PLAN DIARIO DEL KIT
-- ============================================================
SELECT 'ANTES - consumos del kit' AS etapa, COUNT(*) AS registros
FROM plan_diario_consumos
WHERE id_material_kit IN (SELECT id_material_kit FROM tmp_kit_afectado);

DELETE FROM plan_diario_consumos
WHERE id_material_kit IN (SELECT id_material_kit FROM tmp_kit_afectado);

SELECT 'DESPUES - consumos del kit' AS etapa, COUNT(*) AS registros
FROM plan_diario_consumos
WHERE id_material_kit IN (SELECT id_material_kit FROM tmp_kit_afectado);

-- ============================================================
-- 4. BORRAR INCIDENCIAS DEL PLAN DIARIO DEL KIT
-- ============================================================
DELETE FROM plan_diario_incidencias
WHERE id_bom_detalle IN (
    SELECT bd.id_detalle
    FROM bom_detalle bd
    WHERE bd.id_material_kit IN (SELECT id_material_kit FROM tmp_kit_afectado)
);

-- ============================================================
-- 5. BORRAR POSPOSICIONES DEL KIT
-- ============================================================
DELETE FROM plan_diario_posposicion_historial
WHERE id_bom_detalle IN (
    SELECT bd.id_detalle
    FROM bom_detalle bd
    WHERE bd.id_material_kit IN (SELECT id_material_kit FROM tmp_kit_afectado)
);

DELETE FROM plan_diario_posposiciones
WHERE id_bom_detalle IN (
    SELECT bd.id_detalle
    FROM bom_detalle bd
    WHERE bd.id_material_kit IN (SELECT id_material_kit FROM tmp_kit_afectado)
);

-- ============================================================
-- 6. BORRAR MOVIMIENTOS DE INVENTARIO LINEA DEL KIT
-- ============================================================
SELECT 'ANTES - movimientos del kit' AS etapa, COUNT(*) AS registros
FROM inventario_linea_movimientos
WHERE id_material_kit IN (SELECT id_material_kit FROM tmp_kit_afectado);

DELETE FROM inventario_linea_movimientos
WHERE id_material_kit IN (SELECT id_material_kit FROM tmp_kit_afectado);

SELECT 'DESPUES - movimientos del kit' AS etapa, COUNT(*) AS registros
FROM inventario_linea_movimientos
WHERE id_material_kit IN (SELECT id_material_kit FROM tmp_kit_afectado);

-- ============================================================
-- 7. BORRAR MOVIMIENTOS DE KIT (material_kit_movimiento)
-- ============================================================
DELETE FROM material_kit_movimiento
WHERE id_material_kit IN (SELECT id_material_kit FROM tmp_kit_afectado);

-- ============================================================
-- 8. REACTIVAR KIT A DISPONIBLE
-- ============================================================
UPDATE material_kit mk
INNER JOIN tmp_kit_afectado t ON t.id_material_kit = mk.id_material_kit
SET mk.estado_kit = 'DISPONIBLE',
    mk.cantidad_disponible = mk.cantidad_inicial,
    mk.fecha_actualizacion = CURRENT_TIMESTAMP;

-- ============================================================
-- 9. ESTADO FINAL DEL KIT
-- ============================================================
SELECT 'FINAL - kit reactivado' AS etapa,
       mk.id_material_kit,
       mk.serial_caja,
       mk.estado_kit,
       mk.cantidad_disponible,
       mk.cantidad_inicial,
       m.numero_parte_material
FROM material_kit mk
INNER JOIN materiales m ON m.id_material = mk.id_material
WHERE mk.serial_caja COLLATE utf8mb4_0900_ai_ci LIKE CONCAT('%', @serial_buscar, '%') COLLATE utf8mb4_0900_ai_ci;

DROP TEMPORARY TABLE IF EXISTS tmp_kit_afectado;

SET SQL_SAFE_UPDATES = 1;
