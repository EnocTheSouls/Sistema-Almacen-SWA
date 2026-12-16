-- ============================================================
-- agregar_kits_por_serial.sql
-- Agrega KITS (no materiales) de un mismo numero de parte,
-- cada uno con su propio serial de caja, LIGADOS a una importacion PICS
-- (para que el MRP los reconozca como recibidos/disponibles).
--
-- Contexto del caso:
--   Material 09930312 (COAX-01491145E) EXISTE y esta ACTIVO en materiales,
--   pero NO tiene kits en PICS en todo el anio -> el MRP lo muestra pero
--   no se puede surtir/escanear.
--   '240PZ' es el EMPAQUE (bolsa), NO la cantidad del kit.
--
-- Datos (seriales a registrar; no necesitan ser los del MRP):
--   JM27813999, JM27993187, JM28064243
--
-- IMPORTANTE: ejecutar como root/admin y con respaldo previo.
-- El material '09930312' debe existir y estar ACTIVO en materiales
-- (el diagnostico confirmo que si: id_material=715, activo=1).
-- El id_importacion_pics se setea a 275 (la PICS mas reciente); ajutalo
-- si corresponde otra importacion.
-- ============================================================
-- ============================================================

USE almacen_db;

SET SQL_SAFE_UPDATES = 0;

-- Cantidad por kit. El kit = 1 bolsa de 240 (empaque 240PZ).
-- Segun como cuenta el sistema:
--   - si cuenta piezas dentro de la bolsa -> 240
--   - si cuenta la bolsa como 1 unidad  -> 1
-- Por defecto se pone 240 (piezas por bolsa). Cambia a 1 si el sistema
-- cuenta la bolsa como una unidad.
SET @cantidad_kit = 240;

-- Importacion PICS a la que se ligaran los kits (para que el MRP los
-- reconozca). 275 = la mas reciente (12/14-12/16). Cambia si aplica otra.
SET @id_importacion_pics = 275;

-- ============================================================
-- 1. DIAGNOSTICO: material 09930312 y kits existentes
-- ============================================================
SELECT 'material 09930312' AS etapa, id_material, numero_parte_material, descripcion, generic_code, tipo_empaque, std_pack
FROM materiales
WHERE numero_parte_material = '09930312';

SELECT 'kits ya existentes para 09930312' AS etapa, COUNT(*) AS cantidad
FROM material_kit
WHERE numero_material_origen = '09930312';

-- ============================================================
-- 2. Insertar los 3 kits (seriales distintos del mismo material)
--    id_material se obtiene del material 09930312.
--    numero_material_origen = '09930312', serial_caja = JM...,
--    cantidad = @cantidad_kit, ligados a la importacion PICS 275.
-- ============================================================
INSERT INTO material_kit (
    id_importacion_pics,
    numero_fila_origen,
    id_material,
    numero_material_origen,
    serial_caja,
    cantidad_inicial,
    cantidad_disponible,
    unidad_cantidad,
    estado_kit,
    activo
)
SELECT
    @id_importacion_pics,
    NULL,
    m.id_material,
    '09930312',
    k.serial_caja,
    @cantidad_kit,
    @cantidad_kit,
    'UNIDAD',
    'DISPONIBLE',
    1
FROM materiales m
INNER JOIN (
    SELECT 'JM27813999' AS serial_caja
    UNION ALL SELECT 'JM27993187'
    UNION ALL SELECT 'JM28064243'
) k
WHERE m.numero_parte_material = '09930312';

-- ============================================================
-- 3. Verificar los kits insertados
-- ============================================================
SELECT 'kits para 09930312' AS etapa,
       mk.id_material_kit,
       mk.serial_caja,
       mk.cantidad_inicial,
       mk.cantidad_disponible,
       mk.estado_kit,
       mk.activo,
       m.numero_parte_material
FROM material_kit mk
INNER JOIN materiales m ON m.id_material = mk.id_material
WHERE mk.numero_material_origen = '09930312';

SET SQL_SAFE_UPDATES = 1;
