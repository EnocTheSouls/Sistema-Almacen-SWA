-- Limpieza de la prueba del 30/11/2026 (RIVIAN).
-- Respaldo previo: SQL/respaldos/respaldo_prueba_30-11-2026.sql
-- Efectos: elimina consumos/entregas del 30/11, posposiciones del 30/11,
-- movimientos de excedente a linea del 30/11 y deja en 0 el inventario de linea
-- generado por esa prueba.

UPDATE inventario_linea i
JOIN (
    SELECT DISTINCT id_inventario_linea
    FROM inventario_linea_movimientos
    WHERE fecha_operacion = '2026-11-30'
) m ON m.id_inventario_linea = i.id_inventario_linea
SET i.cantidad_disponible = 0;

DELETE FROM inventario_linea_movimientos
WHERE fecha_operacion = '2026-11-30';

DELETE FROM plan_diario_consumos
WHERE fecha_surtido = '2026-11-30';

DELETE h FROM plan_diario_posposicion_historial h
JOIN plan_diario_posposiciones p
    ON p.id_posposicion = h.id_posposicion
WHERE p.fecha_surtido = '2026-11-30';

DELETE FROM plan_diario_posposiciones
WHERE fecha_surtido = '2026-11-30';