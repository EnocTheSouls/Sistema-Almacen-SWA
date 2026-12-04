-- LIMPIEZA TOTAL PLAN DIARIO / SURTIDO
-- Deja plan_diario_consumos, inventario_linea, movimientos, incidencias,
-- posposiciones y surtido semanal sin residuos.
-- Los kits CONSUMIDO vuelven a DISPONIBLE con su cantidad_inicial.
-- Ejecutar como root/admin en MySQL Workbench.

USE almacen_db;

SET SQL_SAFE_UPDATES = 0;

-- ============================================================
-- 1. ESTADO ANTES
-- ============================================================
SELECT 'ANTES plan_diario_consumos' AS tabla, COUNT(*) AS registros FROM plan_diario_consumos;
SELECT 'ANTES plan_diario_incidencias' AS tabla, COUNT(*) AS registros FROM plan_diario_incidencias;
SELECT 'ANTES plan_diario_posposiciones' AS tabla, COUNT(*) AS registros FROM plan_diario_posposiciones;
SELECT 'ANTES inventario_linea (saldo>0)' AS tabla, COUNT(*) AS registros FROM inventario_linea WHERE cantidad_disponible > 0;
SELECT 'ANTES inventario_linea_movimientos' AS tabla, COUNT(*) AS registros FROM inventario_linea_movimientos;
SELECT 'ANTES plan_semanal_surtido' AS tabla, COUNT(*) AS registros FROM plan_semanal_surtido;
SELECT 'ANTES material_kit CONSUMIDO' AS tabla, COUNT(*) AS registros FROM material_kit WHERE estado_kit = 'CONSUMIDO';

-- ============================================================
-- 2. BORRAR CONSUMOS E INCIDENCIAS
-- ============================================================
DELETE FROM plan_diario_consumos;
DELETE FROM plan_diario_incidencias;

-- ============================================================
-- 3. BORRAR POSPOSICIONES (historial primero por FK)
-- ============================================================
DELETE FROM plan_diario_posposicion_historial;
DELETE FROM plan_diario_posposiciones;

-- ============================================================
-- 4. BORRAR MOVIMIENTOS DE INVENTARIO EN LINEA
-- ============================================================
DELETE FROM inventario_linea_movimientos;

-- ============================================================
-- 5. RESETEAR INVENTARIO EN LINEA A CERO
-- ============================================================
UPDATE inventario_linea
SET cantidad_disponible = 0,
    fecha_actualizacion = CURRENT_TIMESTAMP
WHERE cantidad_disponible <> 0;

-- ============================================================
-- 6. REVERTIR KITS CONSUMIDOS A DISPONIBLE
-- ============================================================
UPDATE material_kit
SET estado_kit = 'DISPONIBLE',
    cantidad_disponible = cantidad_inicial,
    fecha_actualizacion = CURRENT_TIMESTAMP
WHERE estado_kit = 'CONSUMIDO';

-- ============================================================
-- 7. BORRAR REGISTRO DE SURTIDO SEMANAL
-- ============================================================
DELETE FROM plan_semanal_surtido;

-- ============================================================
-- 8. ESTADO DESPUES
-- ============================================================
SELECT 'DESPUES plan_diario_consumos' AS tabla, COUNT(*) AS registros FROM plan_diario_consumos;
SELECT 'DESPUES plan_diario_incidencias' AS tabla, COUNT(*) AS registros FROM plan_diario_incidencias;
SELECT 'DESPUES plan_diario_posposiciones' AS tabla, COUNT(*) AS registros FROM plan_diario_posposiciones;
SELECT 'DESPUES inventario_linea (saldo>0)' AS tabla, COUNT(*) AS registros FROM inventario_linea WHERE cantidad_disponible > 0;
SELECT 'DESPUES inventario_linea_movimientos' AS tabla, COUNT(*) AS registros FROM inventario_linea_movimientos;
SELECT 'DESPUES plan_semanal_surtido' AS tabla, COUNT(*) AS registros FROM plan_semanal_surtido;

SELECT 'DESPUES material_kit por estado' AS tabla, estado_kit, COUNT(*) AS cantidad
FROM material_kit GROUP BY estado_kit;

-- ============================================================
-- 9. VERIFICAR MATERIALES CLAVE
-- ============================================================
SELECT mk.id_material_kit, mk.serial_caja, mk.estado_kit,
       mk.cantidad_disponible, mk.cantidad_inicial,
       m.numero_parte_material
FROM material_kit mk
INNER JOIN materiales m ON m.id_material = mk.id_material
WHERE m.numero_parte_material IN ('09929771', '09929406')
ORDER BY m.numero_parte_material, mk.id_material_kit;

SET SQL_SAFE_UPDATES = 1;