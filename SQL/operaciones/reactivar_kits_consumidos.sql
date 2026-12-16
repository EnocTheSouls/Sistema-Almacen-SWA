-- ============================================================
-- 04_reactivar_kits_consumidos.sql
-- REACTIVAR KITS CONSUMIDO SIN BORRAR HISTORIAL
-- ============================================================
-- Cambia estado_kit de 'CONSUMIDO' a 'DISPONIBLE' y restaura
-- cantidad_disponible = cantidad_inicial para todos los kits
-- que esten en estado CONSUMIDO.
--
-- CUANDO USARLO: Cuando necesitas recuperar kits consumidos
-- PERO quieres conservar el historial de consumos en
-- plan_diario_consumos y otros registros.
--
-- DIFERENCIA con 01_limpiar_todo_plan_diario.sql:
--   - Este solo reactiva los kits, NO borra consumos.
--   - El 01 borra todo y luego reactiva.
-- ============================================================

USE almacen_db;

SET SQL_SAFE_UPDATES = 0;

-- ============================================================
-- 1. ESTADO ANTES
-- ============================================================
SELECT 'ANTES - kits CONSUMIDO' AS etapa, COUNT(*) AS registros FROM material_kit WHERE estado_kit = 'CONSUMIDO';
SELECT 'ANTES - kits DISPONIBLE' AS etapa, COUNT(*) AS registros FROM material_kit WHERE estado_kit = 'DISPONIBLE';

-- ============================================================
-- 2. REACTIVAR TODOS LOS KITS CONSUMIDO A DISPONIBLE
-- ============================================================
UPDATE material_kit
SET estado_kit = 'DISPONIBLE',
    cantidad_disponible = cantidad_inicial,
    fecha_actualizacion = CURRENT_TIMESTAMP
WHERE estado_kit = 'CONSUMIDO';

-- ============================================================
-- 3. ESTADO DESPUES
-- ============================================================
SELECT 'DESPUES - kits CONSUMIDO' AS etapa, COUNT(*) AS registros FROM material_kit WHERE estado_kit = 'CONSUMIDO';
SELECT 'DESPUES - kits DISPONIBLE' AS etapa, COUNT(*) AS registros FROM material_kit WHERE estado_kit = 'DISPONIBLE';
SELECT 'DESPUES - kits por estado' AS etapa, estado_kit, COUNT(*) AS cantidad FROM material_kit GROUP BY estado_kit;

SET SQL_SAFE_UPDATES = 1;
