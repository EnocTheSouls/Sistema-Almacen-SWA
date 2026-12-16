-- ============================================================
-- verificar_y_corregir_importacion_kits_09930312.sql
-- 1) Verifica si hay filas DUPLICADAS reales en material_kit para
--    los seriales del material 09930312 (la clave uq_material_kit_serial
--    deberia impedirlas; si salen duplicados, hay problema).
-- 2) Muestra el id_importacion_pics de cada serial esperado.
-- 3) Opcional: actualiza JM28064243 (id 991779) a la importacion 275
--    si corresponde (descomentar el UPDATE).
-- ============================================================

USE almacen_db;

SET SQL_SAFE_UPDATES = 0;

-- ============================================================
-- 1. ¿Hay seriales duplicados en material_kit? (debe salir vacio:
--    la clave unica serial_caja lo impide; si sale algo, hay problema)
-- ============================================================
SELECT '1. seriales duplicados' AS verificacion,
       serial_caja,
       COUNT(*) AS veces
FROM material_kit
GROUP BY serial_caja
HAVING COUNT(*) > 1;

-- ============================================================
-- 2. Detalle de los 3 seriales esperados, incluyendo importacion
--    y material (para confirmar que todos apuntan a 275 / 715).
-- ============================================================
SELECT '2. los 3 seriales con su importacion' AS verificacion,
       mk.id_material_kit,
       mk.serial_caja,
       mk.id_material,
       mk.id_importacion_pics,
       mk.cantidad_inicial,
       mk.cantidad_disponible,
       mk.estado_kit,
       mk.activo
FROM material_kit mk
INNER JOIN materiales m ON m.id_material = mk.id_material
WHERE m.numero_parte_material = '09930312'
  AND mk.serial_caja IN ('JM27813999', 'JM27993187', 'JM28064243')
ORDER BY mk.serial_caja;

-- ============================================================
-- 3. (OPCIONAL) Si confirmas que JM28064243 debe estar en 275 y no
--    en 274, descomenta el UPDATE siguiente para moverlo:
--
-- UPDATE material_kit
-- SET id_importacion_pics = 275
-- WHERE serial_caja = 'JM28064243'
--   AND numero_material_origen = '09930312';
--
-- ADVERTENCIA: mover un kit de importacion cambia a que importacion
-- "posee" el kit. Verifica antes con negocio si corresponde.
-- ============================================================

SET SQL_SAFE_UPDATES = 1;
