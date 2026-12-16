-- ============================================================
-- 05_ver_estado_kits.sql
-- DIAGNOSTICO: Consultas de estado de kits y consumos
-- ============================================================
-- Usa este script para investigar el estado actual antes
-- de ejecutar cualquier script de limpieza o modificacion.
-- ============================================================

USE almacen_db;

SET SQL_SAFE_UPDATES = 0;

-- ============================================================
-- 1. KITS POR ESTADO
-- ============================================================
SELECT 'KITS POR ESTADO' AS reporte, estado_kit, COUNT(*) AS cantidad
FROM material_kit
GROUP BY estado_kit
ORDER BY estado_kit;

-- ============================================================
-- 2. KITS CONSUMIDO (detalle)
-- ============================================================
SELECT 'KITS CONSUMIDO - DETALLE' AS reporte,
       mk.id_material_kit,
       mk.serial_caja,
       m.numero_parte_material,
       m.descripcion,
       mk.cantidad_inicial,
       mk.cantidad_disponible,
       mk.fecha_actualizacion
FROM material_kit mk
INNER JOIN materiales m ON m.id_material = mk.id_material
WHERE mk.estado_kit = 'CONSUMIDO'
ORDER BY mk.fecha_actualizacion DESC;

-- ============================================================
-- 3. CONSUMOS POR FECHA (plan_diario_consumos)
-- ============================================================
SELECT 'CONSUMOS POR FECHA' AS reporte,
       fecha_produccion,
       COUNT(*) AS total_consumos
FROM plan_diario_consumos
GROUP BY fecha_produccion
ORDER BY fecha_produccion DESC;

-- ============================================================
-- 4. BUSCAR KIT POR SERIAL (cambia el serial)
-- ============================================================
-- Cambia 'SKITS68X24733' por el serial que buscas
SELECT 'BUSQUEDA POR SERIAL' AS reporte,
       mk.id_material_kit,
       mk.serial_caja,
       mk.estado_kit,
       mk.cantidad_disponible,
       mk.cantidad_inicial,
       m.numero_parte_material,
       m.descripcion
FROM material_kit mk
INNER JOIN materiales m ON m.id_material = mk.id_material
WHERE mk.serial_caja COLLATE utf8mb4_0900_ai_ci = 'SKITS68X24733' COLLATE utf8mb4_0900_ai_ci;

-- ============================================================
-- 5. MOVIMIENTOS DE INVENTARIO LINEA POR FECHA
-- ============================================================
SELECT 'MOVIMIENTOS LINEA POR FECHA' AS reporte,
       fecha_operacion,
       tipo_movimiento,
       COUNT(*) AS total_movimientos
FROM inventario_linea_movimientos
GROUP BY fecha_operacion, tipo_movimiento
ORDER BY fecha_operacion DESC;

SET SQL_SAFE_UPDATES = 1;
