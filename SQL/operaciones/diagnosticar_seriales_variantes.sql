-- ============================================================
-- diagnosticar_seriales_variantes.sql
-- Verifica el estado real de los seriales (JM/SM variants) en
-- material_kit con las CONDICIONES exactas que usa el escaneo:
--   mk.activo = TRUE AND m.activo = TRUE
--   AND mk.cantidad_disponible > 0
--   AND mk.estado_kit IN ('DISPONIBLE','PARCIAL')
-- Si el serial no aparece con esas condiciones -> "SIN RECIBIR".
-- SOLO CONSULTA. Ejecutar como root/admin.
-- ============================================================

USE almacen_db;

SET SQL_SAFE_UPDATES = 0;

-- ============================================================
-- 1. Estado de cada serial (con y sin prefijo "S") con las
--    condiciones del escaneo. 
-- ============================================================
SELECT '1. estado seriales (condiciones escaneo)' AS diagnostico,
       mk.id_material_kit,
       mk.serial_caja,
       mk.id_material,
       m.numero_parte_material AS material_numero_parte,
       mk.id_importacion_pics,
       mk.cantidad_disponible,
       mk.estado_kit,
       mk.activo,
       m.activo AS material_activo,
       -- ¿cumple las condiciones del escaneo?
       CASE
           WHEN mk.activo = TRUE AND m.activo = TRUE
                AND mk.cantidad_disponible > 0
                AND mk.estado_kit IN ('DISPONIBLE','PARCIAL')
           THEN 'ENCONTRADO_PARA_ESCANEO'
           ELSE 'NO_CUMPLE_CONDICIONES'
       END AS estado_escaneo
FROM material_kit mk
INNER JOIN materiales m ON m.id_material = mk.id_material
WHERE mk.serial_caja IN (
        'JM27813999', 'JM27993187', 'JM28064243',
        'SJM27813999', 'SJM27993187', 'SJM28064243'
    )
ORDER BY mk.serial_caja;

-- ============================================================
-- 2. Conteo por serial (para ver duplicados o ausencia).
-- ============================================================
SELECT '2. conteo por serial' AS diagnostico,
       mk.serial_caja,
       COUNT(*) AS cantidad_filas
FROM material_kit mk
WHERE mk.serial_caja IN (
        'JM27813999', 'JM27993187', 'JM28064243',
        'SJM27813999', 'SJM27993187', 'SJM28064243'
    )
GROUP BY mk.serial_caja;

-- ============================================================
-- 3. Lectura rápida:
--    - Si una fila aparece con estado_escaneo = 'ENCONTRADO_PARA_ESCANEO',
--      el serial sí es escaneable.
--    - Si no aparece o dice 'NO_CUMPLE_CONDICIONES', el escaneo dará
--      "SIN RECIBIR". Revisar activo/cantidad/estado del kit.
-- ============================================================

SET SQL_SAFE_UPDATES = 1;
