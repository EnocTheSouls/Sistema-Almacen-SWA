-- LIMPIEZA COMPLETA PLAN DIARIO 03/12/2026 - VERSIÓN CORREGIDA
-- Ejecutar en MySQL Workbench como root/admin

USE almacen_db;

-- Deshabilitar safe update mode para esta sesión
SET SQL_SAFE_UPDATES = 0;

-- 1. Ver estado ANTES
SELECT 'ANTES - plan_diario_consumos 03/12' AS tabla, COUNT(*) AS registros
FROM plan_diario_consumos WHERE fecha_produccion = '2026-12-03';

SELECT 'ANTES - plan_diario_posposiciones 03/12' AS tabla, COUNT(*) AS registros
FROM plan_diario_posposiciones WHERE fecha_surtido = '2026-12-03';

SELECT 'ANTES - plan_diario_posposicion_historial 03/12' AS tabla, COUNT(*) AS registros
FROM plan_diario_posposicion_historial WHERE DATE(fecha_registro) = '2026-12-03';

SELECT 'ANTES - inventario_linea total' AS tabla, SUM(cantidad_disponible) AS total_en_linea
FROM inventario_linea;

SELECT 'ANTES - inventario_linea_movimientos 03/12' AS tabla, COUNT(*) AS registros
FROM inventario_linea_movimientos WHERE fecha_operacion = '2026-12-03';

SELECT 'ANTES - material_kit CONSUMIDO (fecha>=03/12)' AS tabla, COUNT(*) AS registros
FROM material_kit WHERE estado_kit = 'CONSUMIDO' AND fecha_actualizacion >= '2026-12-03';

-- 2. BORRAR consumos del 03/12
DELETE FROM plan_diario_consumos WHERE fecha_produccion = '2026-12-03';

-- 3. BORRAR posposiciones del 03/12 (primero historial por FK)
DELETE FROM plan_diario_posposicion_historial WHERE DATE(fecha_registro) = '2026-12-03';
DELETE FROM plan_diario_posposiciones WHERE fecha_surtido = '2026-12-03';

-- 4. BORRAR movimientos de inventario en línea del 03/12
DELETE FROM inventario_linea_movimientos WHERE fecha_operacion = '2026-12-03';

-- 5. RESETEAR inventario_linea a 0 (limpieza completa)
UPDATE inventario_linea SET cantidad_disponible = 0, fecha_actualizacion = CURRENT_TIMESTAMP WHERE cantidad_disponible > 0;

-- 6. REVERTIR kits CONSUMIDO desde 03/12 a DISPONIBLE
UPDATE material_kit
SET estado_kit = 'DISPONIBLE',
    cantidad_disponible = cantidad_inicial,
    fecha_actualizacion = CURRENT_TIMESTAMP
WHERE estado_kit = 'CONSUMIDO' 
  AND fecha_actualizacion >= '2026-12-03';

-- 7. Ver estado DESPUÉS
SELECT 'DESPUÉS - plan_diario_consumos 03/12' AS tabla, COUNT(*) AS registros
FROM plan_diario_consumos WHERE fecha_produccion = '2026-12-03';

SELECT 'DESPUÉS - plan_diario_posposiciones 03/12' AS tabla, COUNT(*) AS registros
FROM plan_diario_posposiciones WHERE fecha_surtido = '2026-12-03';

SELECT 'DESPUÉS - plan_diario_posposicion_historial 03/12' AS tabla, COUNT(*) AS registros
FROM plan_diario_posposicion_historial WHERE DATE(fecha_registro) = '2026-12-03';

SELECT 'DESPUÉS - inventario_linea total' AS tabla, SUM(cantidad_disponible) AS total_en_linea
FROM inventario_linea;

SELECT 'DESPUÉS - inventario_linea_movimientos 03/12' AS tabla, COUNT(*) AS registros
FROM inventario_linea_movimientos WHERE fecha_operacion = '2026-12-03';

SELECT 'DESPUÉS - material_kit por estado' AS tabla, estado_kit, COUNT(*) AS cantidad
FROM material_kit GROUP BY estado_kit;

-- 8. Verificar materiales clave (09929771 y 09929406)
SELECT mk.id_material_kit, mk.serial_caja, mk.estado_kit, mk.cantidad_disponible, mk.cantidad_inicial, m.numero_parte_material
FROM material_kit mk
INNER JOIN materiales m ON m.id_material = mk.id_material
WHERE m.numero_parte_material IN ('09929771', '09929406')
ORDER BY m.numero_parte_material, mk.id_material_kit;

-- Rehabilitar safe update mode
SET SQL_SAFE_UPDATES = 1;