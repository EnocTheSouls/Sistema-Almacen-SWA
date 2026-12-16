-- ============================================================
-- verificar_kits_09930312.sql  (version con detalle de duplicados)
-- Verifica:
--   1) Si hay filas DUPLICADAS reales por serial_caja (debe salir vacio:
--      la clave unica serial_caja lo impide; si sale algo, hay problema).
--   2) Los 3 seriales esperados con su id_importacion_pics y id_material.
-- SOLO CONSULTA. Ejecutar como root/admin.
-- ============================================================

USE almacen_db;

SET SQL_SAFE_UPDATES = 0;

SELECT '1. seriales duplicados (debe salir vacio)' AS verificacion,
       serial_caja,
       COUNT(*) AS veces
FROM material_kit
GROUP BY serial_caja
HAVING COUNT(*) > 1;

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

SET SQL_SAFE_UPDATES = 1;
