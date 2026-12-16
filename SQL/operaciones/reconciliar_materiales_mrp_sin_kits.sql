-- ============================================================
-- reconciliar_materiales_mrp_sin_kits.sql
-- Reporte: materiales que aparecen en el plan diario / MRP pero NO
-- tienen kits en PICS (material_kit). Son los que no se pueden
-- surtir/escanear porque no hay stock registrado.
--
-- Sirve para DETECTAR el problema sistemicamente y decidir que
-- materiales dar de alta kits (ver agregar_kits_por_serial.sql).
--
-- SOLO CONSULTA. Ejecutar como root/admin.
-- Ajusta el rango de fechas / proyecto / familia a tu caso.
-- ============================================================

USE almacen_db;

SET SQL_SAFE_UPDATES = 0;

-- ============================================================
-- 1. Materiales del plan diario (requerimientos MRP) SIN kits
--    (no tienen ninguna fila en material_kit).
-- ============================================================
SELECT '1. materiales en MRP sin kits' AS diagnostico,
       r.id_requerimiento,
       r.numero_requisicion,
       r.numero_material,
       r.nombre_material,
       r.proyecto,
       r.familia,
       r.fecha_eta,
       r.cantidad_requerida,
       COUNT(mk.id_material_kit) AS kits_registrados
FROM requerimientos_mrp r
LEFT JOIN materiales m ON m.id_material = r.id_material
LEFT JOIN material_kit mk ON mk.id_material = r.id_material
GROUP BY r.id_requerimiento, r.numero_requisicion, r.numero_material,
         r.nombre_material, r.proyecto, r.familia, r.fecha_eta, r.cantidad_requerida
HAVING COUNT(mk.id_material_kit) = 0
ORDER BY r.fecha_eta DESC;

-- ============================================================
-- 2. Materiales que SI tienen kits, para contrastar (opcional).
-- ============================================================
SELECT '2. materiales con kits' AS diagnostico,
       r.id_requerimiento,
       r.numero_material,
       r.proyecto,
       r.familia,
       COUNT(mk.id_material_kit) AS kits_registrados
FROM requerimientos_mrp r
LEFT JOIN materiales m ON m.id_material = r.id_material
LEFT JOIN material_kit mk ON mk.id_material = r.id_material
GROUP BY r.id_requerimiento, r.numero_material, r.proyecto, r.familia
HAVING COUNT(mk.id_material_kit) > 0
ORDER BY r.id_requerimiento DESC;

SET SQL_SAFE_UPDATES = 1;
