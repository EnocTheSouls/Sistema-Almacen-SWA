-- ============================================================
-- buscar_importacion_pics_1610.sql
-- Para poder agregar kits del material 09930312 a una importacion PICS,
-- necesitamos el id_importacion_pics correspondiente (la del proyecto/familia
-- y fecha del MRP, ej. 1610 / semana del 12/10/2026).
--
-- Este script SOLO CONSULTA. Ejecutar como root/admin.
-- ============================================================

USE almacen_db;

SET SQL_SAFE_UPDATES = 0;

-- ============================================================
-- 1. Importaciones PICS (resumen) para ubicar la del proyecto 1610 / fecha
--    (ajusta el rango de fechas si la tuya es otra).
-- ============================================================
SELECT '1. importaciones PICS' AS diagnostico,
       id_importacion_pics,
       nombre_archivo,
       periodo_inicio,
       periodo_fin,
       fecha_importacion,
       total_filas,
       total_correctas,
       total_errores,
       activo
FROM importacion_pics
ORDER BY fecha_importacion DESC;

-- ============================================================
-- 2. Filas de esas importaciones para el material 09930312
--    (si aparece alguna fila del material en alguna importacion)
-- ============================================================
SELECT '2. filas PICS con material 09930312' AS diagnostico,
       ip.id_importacion_pics,
       ip.numero_fila_origen,
       ip.numero_material,
       ip.serial_kit,
       ip.estado_origen,
       ip.fecha_importacion
FROM importacion_pics ip
INNER JOIN materiales m ON m.id_material = ip.id_material
WHERE m.numero_parte_material = '09930312';

SET SQL_SAFE_UPDATES = 1;
