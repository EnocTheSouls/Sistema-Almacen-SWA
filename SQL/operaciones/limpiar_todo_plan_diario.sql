-- ============================================================
-- 01_limpiar_todo_plan_diario.sql
-- LIMPIEZA TOTAL DEL PLAN DIARIO (TODOS LOS KITS MATERIALES)
-- ============================================================
-- Elimina TODOS los registros de escaneo de TODOS los kits
-- y reactiva todos los material_kit a estado DISPONIBLE.
--
-- CUANDO USARLO: Cuando quieras reiniciar completamente el
-- plan diario de surtido (borrar todo el historial de escaneo).
--
-- ADVERTENCIA: Destructivo e irreversible. Borra todo.
-- ============================================================

USE almacen_db;

SET SQL_SAFE_UPDATES = 0;

-- ============================================================
-- 1. ESTADO ANTES (diagnostico)
-- ============================================================
SELECT 'ANTES - consumos' AS etapa, COUNT(*) AS registros FROM plan_diario_consumos;
SELECT 'ANTES - incidencias' AS etapa, COUNT(*) AS registros FROM plan_diario_incidencias;
SELECT 'ANTES - posposiciones' AS etapa, COUNT(*) AS registros FROM plan_diario_posposiciones;
SELECT 'ANTES - posposiciones_historial' AS etapa, COUNT(*) AS registros FROM plan_diario_posposicion_historial;
SELECT 'ANTES - movimientos linea' AS etapa, COUNT(*) AS registros FROM inventario_linea_movimientos;
SELECT 'ANTES - movimientos kit' AS etapa, COUNT(*) AS registros FROM material_kit_movimiento;
SELECT 'ANTES - kits CONSUMIDO' AS etapa, COUNT(*) AS registros FROM material_kit WHERE estado_kit = 'CONSUMIDO';
SELECT 'ANTES - kits DISPONIBLE' AS etapa, COUNT(*) AS registros FROM material_kit WHERE estado_kit = 'DISPONIBLE';
SELECT 'ANTES - registros entrega' AS etapa, COUNT(*) AS registros FROM plan_diario_completado;
SELECT 'ANTES - faltantes entrega' AS etapa, COUNT(*) AS registros FROM plan_diario_entrega_faltantes;

-- ============================================================
-- 2. BORRAR CONSUMOS DEL PLAN DIARIO
-- ============================================================
DELETE FROM plan_diario_consumos;

-- ============================================================
-- 3. BORRAR INCIDENCIAS DEL PLAN DIARIO
-- ============================================================
DELETE FROM plan_diario_incidencias;

-- ============================================================
-- 4. BORRAR REGISTROS DE ENTREGA Y FALTANTES
-- ============================================================
-- Primero los faltantes (FK id_completado) y luego el registro de entrega.
DELETE FROM plan_diario_entrega_faltantes;
DELETE FROM plan_diario_completado;

-- ============================================================
-- 5. BORRAR POSPOSICIONES
-- ============================================================
DELETE FROM plan_diario_posposicion_historial;
DELETE FROM plan_diario_posposiciones;

-- ============================================================
-- 6. BORRAR MOVIMIENTOS DE INVENTARIO LINEA
-- ============================================================
DELETE FROM inventario_linea_movimientos;

-- ============================================================
-- 7. BORRAR MOVIMIENTOS DE KIT
-- ============================================================
DELETE FROM material_kit_movimiento;

-- ============================================================
-- 8. REACTIVAR TODOS LOS KITS A DISPONIBLE
-- ============================================================
UPDATE material_kit
SET estado_kit = 'DISPONIBLE',
    cantidad_disponible = cantidad_inicial,
    fecha_actualizacion = CURRENT_TIMESTAMP;

-- ============================================================
-- 9. ESTADO DESPUES (verificacion)
-- ============================================================
SELECT 'DESPUES - consumos' AS etapa, COUNT(*) AS registros FROM plan_diario_consumos;
SELECT 'DESPUES - incidencias' AS etapa, COUNT(*) AS registros FROM plan_diario_incidencias;
SELECT 'DESPUES - registros entrega' AS etapa, COUNT(*) AS registros FROM plan_diario_completado;
SELECT 'DESPUES - faltantes entrega' AS etapa, COUNT(*) AS registros FROM plan_diario_entrega_faltantes;
SELECT 'DESPUES - posposiciones' AS etapa, COUNT(*) AS registros FROM plan_diario_posposiciones;
SELECT 'DESPUES - posposiciones_historial' AS etapa, COUNT(*) AS registros FROM plan_diario_posposicion_historial;
SELECT 'DESPUES - movimientos linea' AS etapa, COUNT(*) AS registros FROM inventario_linea_movimientos;
SELECT 'DESPUES - movimientos kit' AS etapa, COUNT(*) AS registros FROM material_kit_movimiento;
SELECT 'DESPUES - kits por estado' AS etapa, estado_kit, COUNT(*) AS cantidad FROM material_kit GROUP BY estado_kit;

-- Permisos requeridos por almacen_app para ejecutar esta limpieza.
GRANT SELECT, DELETE ON almacen_db.plan_diario_completado TO 'almacen_app'@'localhost';
GRANT SELECT, DELETE ON almacen_db.plan_diario_entrega_faltantes TO 'almacen_app'@'localhost';
FLUSH PRIVILEGES;

SET SQL_SAFE_UPDATES = 1;
