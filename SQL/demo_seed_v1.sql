-- =====================================================================
-- SWA - demo_seed_v1.sql
-- Datos de ejemplo para la BD demo (almacen_db_demo).
-- Idempotente: usa INSERT IGNORE (no duplica si ya existen).
-- Ejecutar como root/admin:  mysql -uroot -p almacen_db_demo < demo_seed_v1.sql
-- =====================================================================
SET FOREIGN_KEY_CHECKS=0;

-- Estados de solicitud (flujo)
INSERT IGNORE INTO estado_solicitud (id_estado, nombre, descripcion, color, activo) VALUES
(1,'Pendiente','Solicitud registrada y pendiente de asignacion','Amarillo',1),
(2,'Asignada','Solicitud asignada para atencion','Azul',1),
(3,'En surtido','Solicitud en proceso de surtido','Azul',1),
(4,'Parcial','Solicitud surtida parcialmente','Naranja',1),
(5,'Faltante','Solicitud con material faltante','Rojo',1),
(6,'Completada','Todos los materiales fueron surtidos','Verde',1),
(7,'Entregada','Material entregado a produccion','Verde',1),
(8,'Cancelada','Solicitud cancelada','Gris',1);

-- Zonas
INSERT IGNORE INTO zonas (id_zona, codigo, nombre, descripcion, activo) VALUES
(1,'Z1','Zona Almacen','Zona principal de almacen','1'),
(2,'Z2','Zona Produccion','Zona de produccion','1');

-- Racks (pertenecen a zona y familia)
INSERT IGNORE INTO racks (id_rack, id_zona, id_familia, nombre, altura_total, activo) VALUES
(1,1,1,'RACK-A1',5,1),
(2,1,2,'RACK-A2',5,1),
(3,2,3,'RACK-B1',4,1);

-- Ubicaciones (pertenecen a rack)
INSERT IGNORE INTO ubicaciones (id_ubicacion, id_rack, nivel, posicion, capacidad_maxima, activo) VALUES
(1,1,'A','01',100.00,1),
(2,1,'A','02',100.00,1),
(3,2,'A','01',100.00,1),
(4,3,'A','01',80.00,1);

-- Importacion BOM (cabecera)
INSERT IGNORE INTO importaciones_bom (id_importacion, nombre_archivo, id_usuario, total_filas, filas_correctas, filas_advertencia, filas_con_error, estado, mensaje) VALUES
(1,'demo_bom.csv',1,5,5,0,0,'COMPLETADA','Importacion demo');

-- BOM (una por arnes)
INSERT IGNORE INTO bom (id_bom, id_importacion, id_arnes, version, fecha_inicio, archivo_origen, usuario_importacion, vigente) VALUES
(1,1,1,'N1','2026-01-01','demo_bom.csv',1,1),
(2,1,2,'N1','2026-01-01','demo_bom.csv',1,1);

-- Detalle BOM
INSERT IGNORE INTO bom_detalle (id_detalle, id_bom, id_material, id_estacion, numero_fila, cantidad_requerida, plan_diario, localizacion_bom, std_pack_bom) VALUES
(1,1,1,1,1,2.0000,1.0000,'A-01',1.0000),
(2,1,2,1,2,1.0000,1.0000,'A-01',1.0000),
(3,1,3,2,3,3.0000,1.0000,'A-02',1.0000),
(4,2,1,3,1,1.0000,1.0000,'B-01',1.0000),
(5,2,2,3,2,2.0000,1.0000,'B-01',1.0000);

-- Solicitudes (cabecera)
INSERT IGNORE INTO solicitudes (id_solicitud, id_estado, id_familia, id_proyecto, id_estacion, usuario_solicitud, origen_solicitud) VALUES
(1,1,1,1,1,1,'ESCANEO'),
(2,4,2,1,3,1,'ESCANEO');

-- Detalle de solicitudes
INSERT IGNORE INTO solicitud_detalle (id_detalle, id_solicitud, id_material, id_bom_detalle, id_arnes, id_estacion, requiere_cantidad, cantidad_solicitada, cantidad_surtida) VALUES
(1,1,1,1,1,1,1,10.00,0.00),
(2,1,2,2,1,1,1,5.00,0.00),
(3,2,1,4,2,3,1,8.00,3.00);

-- Inventario (material en ubicacion)
INSERT IGNORE INTO inventario (id_inventario, id_material, id_ubicacion, disponible, reservado, no_disponible) VALUES
(1,1,1,50.00,0.00,0.00),
(2,2,2,20.00,0.00,0.00),
(3,3,3,0.00,0.00,0.00),
(4,1,4,15.00,0.00,0.00);

SET FOREIGN_KEY_CHECKS=1;