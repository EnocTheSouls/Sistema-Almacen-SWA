-- ============================================================
-- diagnosticar_material_09930312.sql
-- Diagnostico del material 09930312 (COAX-01491145E, kit):
--   - si el material existe en materiales
--   - si ya tiene kits en material_kit
--   - si esta ligado a alguna importacion PICS
--   - si aparece en requerimientos MRP (plan diario)
-- Ejecutar como root/admin. Solo consulta (no modifica nada).
-- ============================================================

USE almacen_db;

SET SQL_SAFE_UPDATES = 0;

-- ============================================================
-- 1. El material existe?
-- ============================================================
SELECT '1. material 09930312' AS etapa,
       id_material,
       numero_parte_material,
       descripcion,
       unidad_medida,
       codigo_barras,
       generic_code,
       tipo_empaque,
       std_pack,
       activo
FROM materiales
WHERE numero_parte_material = '09930312';

-- ============================================================
-- 2. Kits registrados para ese material
-- ============================================================
SELECT '2. kits del material' AS etapa,
       mk.id_material_kit,
       mk.serial_caja,
       mk.cantidad_inicial,
       mk.cantidad_disponible,
       mk.estado_kit,
       mk.activo,
       mk.id_importacion_pics
FROM material_kit mk
INNER JOIN materiales m ON m.id_material = mk.id_material
WHERE m.numero_parte_material = '09930312';

-- ============================================================
-- 3. ¿Hay importacion PICS que incluya ese material?
-- ============================================================
SELECT '3. importaciones PIC del material' AS etapa,
       ip.id_importacion_pics,
       ip.numero_fila_origen,
       ip.numero_material,
       ip.serial_kit,
       ip.estado_origen,
       ip.fecha_importacion
FROM importacion_pics ip
INNER JOIN materiales m ON m.id_material = ip.id_material
WHERE m.numero_parte_material = '09930312';

-- ============================================================
-- 4. ¿Aparece en requerimientos MRP (plan diario)?
-- ============================================================
SELECT '4. requerimientos MRP' AS etapa,
       r.id_requerimiento,
       r.numero_requisicion,
       r.numero_material,
       r.nombre_material,
       r.proyecto,
       r.familia,
       r.fecha_eta,
       r.cantidad_requerida
FROM requerimientos_mrp r
INNER JOIN materiales m ON m.id_material = r.id_material
WHERE m.numero_parte_material = '09930312';

-- ============================================================
-- 5. Consumos/surtidos ya registrados del material
-- ============================================================
SELECT '5. consumos del material' AS etapa,
       pc.id_consumo,
       pc.fecha_surtido,
       pc.fecha_produccion,
       pc.id_material_kit,
       mk.serial_caja,
       pc.cantidad_consumida
FROM plan_diario_consumos pc
LEFT JOIN material_kit mk ON mk.id_material_kit = pc.id_material_kit
INNER JOIN materiales m ON m.id_material = pc.id_material
WHERE m.numero_parte_material = '09930312';

SET SQL_SAFE_UPDATES = 1;
