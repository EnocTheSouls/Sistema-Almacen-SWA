-- ============================================================
-- 03_agregar_kit_manual.sql
-- AGREGAR UN KIT MANUALMENTE A material_kit
-- ============================================================
-- Inserta un kit fisico que llegó pero no aparecio en la
-- importacion PICS, para que este disponible en el surtido.
--
-- PASOS:
-- 1. Ejecuta el PASO 1 para obtener el id_material de cada numero_parte.
-- 2. Rellena todos los valores marcados con --- en el PASO 2.
-- 3. Ejecuta el PASO 2 para insertar los kits.
-- 4. Ejecuta el PASO 3 para verificar.
-- ============================================================

USE almacen_db;

SET SQL_SAFE_UPDATES = 0;

-- ============================================================
-- PASO 1: Verificar materiales existentes (para obtener id_material)
-- ============================================================
-- Ejecuta esta consulta y anota el id_material de cada numero_parte_material
SELECT id_material, numero_parte_material, descripcion, unidad_medida
FROM materiales
WHERE numero_parte_material IN ('---NUMERO_PARTE_1---', '---NUMERO_PARTE_2---', '---NUMERO_PARTE_3---');

-- ============================================================
-- PASO 2: Insertar los kits (RELLENA TODOS LOS ---VALOR---)
-- ============================================================
-- Cambia los valores marcados con --- por los datos reales de cada kit.
-- id_material lo obtienes del PASO 1.
-- serial_caja es el codigo de barras / serial fisico de la caja del kit.
-- cantidad_inicial y cantidad_disponible suelen ser iguales (ej: 1.0000).

INSERT INTO material_kit (
    id_importacion_pics,
    numero_fila_origen,
    id_material,
    numero_material_origen,
    serial_caja,
    numero_asn,
    numero_req,
    fecha_orden,
    numero_camion,
    numero_pallet,
    localidad,
    rack,
    cantidad_inicial,
    cantidad_disponible,
    unidad_cantidad,
    cantidad_rollos,
    estado_origen,
    ship_from,
    estado_kit,
    activo
) VALUES 
-- Kit 1: rellena todos los ---
(NULL, NULL, ---ID_MATERIAL_1---, '---NUMERO_MATERIAL_ORIGEN_1---', '---SERIAL_CAJA_1---', NULL, NULL, NULL, NULL, NULL, NULL, NULL, ---CANTIDAD_1---, ---CANTIDAD_1---, 'UNIDAD', NULL, NULL, NULL, 'DISPONIBLE', 1),
-- Kit 2: rellena todos los ---
(NULL, NULL, ---ID_MATERIAL_2---, '---NUMERO_MATERIAL_ORIGEN_2---', '---SERIAL_CAJA_2---', NULL, NULL, NULL, NULL, NULL, NULL, NULL, ---CANTIDAD_2---, ---CANTIDAD_2---, 'UNIDAD', NULL, NULL, NULL, 'DISPONIBLE', 1),
-- Kit 3: rellena todos los ---
(NULL, NULL, ---ID_MATERIAL_3---, '---NUMERO_MATERIAL_ORIGEN_3---', '---SERIAL_CAJA_3---', NULL, NULL, NULL, NULL, NULL, NULL, NULL, ---CANTIDAD_3---, ---CANTIDAD_3---, 'UNIDAD', NULL, NULL, NULL, 'DISPONIBLE', 1);

-- ============================================================
-- PASO 3: Verificar que se insertaron correctamente
-- ============================================================
SELECT mk.id_material_kit, mk.serial_caja, mk.estado_kit, mk.cantidad_disponible, m.numero_parte_material, m.descripcion
FROM material_kit mk
INNER JOIN materiales m ON m.id_material = mk.id_material
WHERE mk.serial_caja IN ('---SERIAL_CAJA_1---', '---SERIAL_CAJA_2---', '---SERIAL_CAJA_3---');

SET SQL_SAFE_UPDATES = 1;
