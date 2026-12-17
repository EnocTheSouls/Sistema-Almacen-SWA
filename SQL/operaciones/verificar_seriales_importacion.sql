-- ============================================================
-- verificar_seriales_importacion.sql
-- Busca los seriales JM27813999, JM27993187 y JM28064243 (y sus
-- variantes con prefijo "S": SJM27813999, etc.) en material_kit para
-- ver si ya aparecen tras la nueva importacion, y muestran su material,
-- cantidad, estado e importacion PICS.
-- SOLO CONSULTA. Ejecutar como root/admin.
-- ============================================================

USE almacen_db;

SET SQL_SAFE_UPDATES = 0;

-- ============================================================
-- 1. Los 3 seriales buscados, con todos sus datos.
--    Si no aparece ninguna fila -> el serial NO esta en material_kit.
-- ============================================================
SELECT '1. seriales buscados' AS verificación,
       mk.id_material_kit,
       mk.serial_caja,
       mk.id_material,
       m.numero_parte_material AS material_numero_parte,
       m.descripcion AS material_descripcion,
       mk.id_importacion_pics,
       mk.cantidad_inicial,
       mk.cantidad_disponible,
       mk.estado_kit,
       mk.activo
FROM material_kit mk
LEFT JOIN materiales m ON m.id_material = mk.id_material
WHERE mk.serial_caja IN (
        'JM27813999', 'JM27993187', 'JM28064243',
        'SJM27813999', 'SJM27993187', 'SJM28064243'
    )
ORDER BY mk.serial_caja;

-- ============================================================
-- 2. Conteo por serial (cuantas filas hay por cada serial).
--    Deberia ser 1 por serial si no hay duplicados.
-- ============================================================
SELECT '2. conteo por serial' AS verificación,
       mk.serial_caja,
       COUNT(*) AS cantidad_filas
FROM material_kit mk
WHERE mk.serial_caja IN (
        'JM27813999', 'JM27993187', 'JM28064243',
        'SJM27813999', 'SJM27993187', 'SJM28064243'
    )
GROUP BY mk.serial_caja;

-- ============================================================
-- 3. ¿Que material tiene cada serial? (para confirmar que es 09930312)
-- ============================================================
SELECT '3. material por serial' AS verificación,
       mk.serial_caja,
       mk.id_material,
       m.numero_parte_material AS material_numero_parte,
       m.descripcion AS material_descripcion,
       mk.id_importacion_pics,
       mk.cantidad_inicial,
       mk.cantidad_disponible,
       mk.estado_kit,
       mk.activo
FROM material_kit mk
INNER JOIN materiales m ON m.id_material = mk.id_material
WHERE mk.serial_caja IN (
        'JM27813999', 'JM27993187', 'JM28064243',
        'SJM27813999', 'SJM27993187', 'SJM28064243'
    )
ORDER BY mk.serial_caja;

-- ============================================================
-- Lectura rapida:
--   - Si la consulta 1 NO devuelve filas -> ninguno de los 3 seriales
--     existe en material_kit (aun con la nueva importacion).
--   - Si devuelve filas -> el serial ya esta registrado como kit.
--   - Comparar id_importacion_pics (275 = importacion reciente).
-- ============================================================

SET SQL_SAFE_UPDATES = 1;
