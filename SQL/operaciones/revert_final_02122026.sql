-- REVERTIR PLAN DIARIO 02/12/2026 - VERSIÓN FINAL (corregida)
-- Ejecutar en MySQL Workbench / CLI directamente

USE almacen_db;

-- 1. Ver estado actual
SELECT 'ANTES - material_kit CONSUMIDO (fecha>=2026-12-02)' AS tabla, COUNT(*) AS registros
FROM material_kit WHERE estado_kit = 'CONSUMIDO' AND fecha_actualizacion >= '2026-12-02';

SELECT 'ANTES - inventario_linea total' AS tabla, SUM(cantidad_disponible) AS total_en_linea
FROM inventario_linea;

-- 2. Revertir kits CONSUMIDO desde 02/12 a DISPONIBLE (usa cantidad_inicial)
UPDATE material_kit
SET estado_kit = 'DISPONIBLE',
    cantidad_disponible = cantidad_inicial,
    fecha_actualizacion = CURRENT_TIMESTAMP
WHERE estado_kit = 'CONSUMIDO' 
  AND fecha_actualizacion >= '2026-12-02';

-- 3. Resetear inventario_linea a 0 para TODOS los materiales (limpieza completa)
UPDATE inventario_linea
SET cantidad_disponible = 0,
    fecha_actualizacion = CURRENT_TIMESTAMP
WHERE cantidad_disponible > 0;

-- 4. Verificar resultado
SELECT 'DESPUÉS - material_kit CONSUMIDO (fecha>=2026-12-02)' AS tabla, COUNT(*) AS registros
FROM material_kit WHERE estado_kit = 'CONSUMIDO' AND fecha_actualizacion >= '2026-12-02';

SELECT 'DESPUÉS - material_kit por estado' AS tabla, estado_kit, COUNT(*) AS cantidad
FROM material_kit GROUP BY estado_kit;

SELECT 'DESPUÉS - inventario_linea total' AS tabla, SUM(cantidad_disponible) AS total_en_linea
FROM inventario_linea;

-- 5. Verificar kits específicos del 02/12
SELECT id_material_kit, serial_caja, estado_kit, cantidad_disponible, cantidad_inicial
FROM material_kit 
WHERE id_material_kit IN (69516,70204,70205,70206,70207,70209,70211,70212,70213,70214,70215,70216,70218,70220,70225,70227);