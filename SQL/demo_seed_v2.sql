-- =====================================================================
-- SWA - demo_seed_v2.sql
-- Datos de ejemplo MAS RICOS para la demo (almacen_db_demo).
-- Se apoya en demo_seed_v1.sql (ejecutar v1 primero).
-- Idempotente: INSERT IGNORE.
-- =====================================================================
SET FOREIGN_KEY_CHECKS=0;

-- Proyectos y familias extra
INSERT IGNORE INTO proyectos (id_proyecto, nombre, descripcion, activo) VALUES
(3,'DEMO-C','Proyecto de demostracion C',1);

INSERT IGNORE INTO familias (id_familia, id_proyecto, nombre, descripcion, activo) VALUES
(4,2,'FAMILIA-4','Familia demo 4',1),
(5,3,'FAMILIA-5','Familia demo 5',1);

-- Estaciones extra
INSERT IGNORE INTO estaciones (id_estacion, id_familia, nombre, activo) VALUES
(4,2,'ESTACION-4',1),
(5,3,'ESTACION-5',1);

-- Materiales extra (variedad de codigo generico C/P/S/W)
INSERT IGNORE INTO materiales (id_material, numero_parte_material, descripcion, unidad_medida, generic_code, std_pack, activo) VALUES
(4,'NP-DEMO-004','Conector demo 4','PZA','C',10.0000,1),
(5,'NP-DEMO-005','Perno demo 5','PZA','P',50.0000,1),
(6,'NP-DEMO-006','Sensor demo 6','PZA','S',5.0000,1),
(7,'NP-DEMO-007','Washer demo 7','PZA','W',100.0000,1),
(8,'NP-DEMO-008','Conector demo 8','PZA','C',10.0000,1),
(9,'NP-DEMO-009','Perno demo 9','PZA','P',50.0000,1),
(10,'NP-DEMO-010','Sensor demo 10','PZA','S',5.0000,1),
(11,'NP-DEMO-011','Washer demo 11','PZA','W',100.0000,1),
(12,'NP-DEMO-012','Conector demo 12','PZA','C',10.0000,1),
(13,'NP-DEMO-013','Perno demo 13','PZA','P',50.0000,1),
(14,'NP-DEMO-014','Sensor demo 14','PZA','S',5.0000,1),
(15,'NP-DEMO-015','Washer demo 15','PZA','W',100.0000,1);

-- Arneses extra
INSERT IGNORE INTO arneses (id_arnes, id_familia, numero_parte_arnes, descripcion, nivel_diseno, activo, estado, mostrar_plan_diario, mostrar_mrp) VALUES
(3,2,'ARN-DEMO-003','Arnes demo 3','N1',1,'ACTIVO',1,1),
(4,3,'ARN-DEMO-004','Arnes demo 4','N2',1,'ACTIVO',1,1),
(5,3,'ARN-DEMO-005','Arnes demo 5','N1',1,'ACTIVO',1,1);

-- Importaciones 5MF
INSERT IGNORE INTO importaciones_5mf (id_importacion_5mf, nombre_archivo, id_usuario, total_filas, filas_correctas, filas_advertencia, filas_con_error, estado, mensaje) VALUES
(1,'demo_5mf_enero.csv',1,12,12,0,0,'COMPLETADA','Importacion demo 5MF'),
(2,'demo_5mf_febrero.csv',1,10,9,1,0,'COMPLETADA','Importacion demo 5MF con 1 advertencia');

-- Cambios de diseno (para la pantalla de alertas)
INSERT IGNORE INTO cambios_diseno (id_cambio, id_familia, numero_arnes_anterior, numero_arnes_nuevo, nivel_diseno_anterior, nivel_diseno_nuevo, id_bom_anterior, id_bom_nuevo, fecha_detectada, fecha_efectiva, estado, observaciones, estado_transicion) VALUES
(1,1,'ARN-DEMO-001','ARN-DEMO-001','N1','N2',1,2,'2026-11-20 09:15:00','2026-12-01','PENDIENTE','Cambio de nivel de diseno detectado por 5MF','DETECTADO'),
(2,2,'ARN-DEMO-002','ARN-DEMO-002','N1','N3',2,2,'2026-11-22 14:30:00','2026-12-05','PENDIENTE','Actualizacion de BOM por 5MF','DETECTADO');

INSERT IGNORE INTO cambios_diseno_detalle (id_detalle_cambio, id_cambio, id_material_anterior, id_material_nuevo, numero_parte_material, tipo_cambio, cantidad_anterior, cantidad_nueva, descripcion) VALUES
(1,1,1,4,'NP-DEMO-001','DISEÑO_MODIFICADO',2.000000,3.000000,'Se cambia conector por modelo nuevo'),
(2,1,2,5,'NP-DEMO-002','DISEÑO_MODIFICADO',1.000000,2.000000,'Cantidad de pernos actualizada'),
(3,2,3,6,'NP-DEMO-003','DISEÑO_MODIFICADO',3.000000,1.000000,'Se reemplaza material por sensor');

-- BOM extra para arneses 3 y 4
INSERT IGNORE INTO bom (id_bom, id_importacion, id_arnes, version, fecha_inicio, archivo_origen, usuario_importacion, vigente) VALUES
(3,1,3,'N1','2026-02-01','demo_bom.csv',1,1),
(4,1,4,'N2','2026-02-01','demo_bom.csv',1,1);

INSERT IGNORE INTO bom_detalle (id_detalle, id_bom, id_material, id_estacion, numero_fila, cantidad_requerida, plan_diario, localizacion_bom, std_pack_bom) VALUES
(6,3,4,4,1,2.0000,1.0000,'A-03',10.0000),
(7,3,5,4,2,5.0000,1.0000,'A-03',50.0000),
(8,3,6,5,3,1.0000,1.0000,'A-04',5.0000),
(9,4,7,5,1,10.0000,1.0000,'B-02',100.0000),
(10,4,8,5,2,2.0000,1.0000,'B-02',10.0000);

-- Solicitudes extra (variedad de estados)
INSERT IGNORE INTO solicitudes (id_solicitud, id_estado, id_familia, id_proyecto, id_estacion, usuario_solicitud, origen_solicitud) VALUES
(3,2,1,1,1,1,'ESCANEO'),
(4,3,2,1,3,1,'ESCANEO'),
(5,5,3,2,4,1,'ESCANEO'),
(6,6,1,1,1,1,'ESCANEO'),
(7,7,2,1,3,1,'ESCANEO'),
(8,1,3,3,5,1,'ESCANEO');

INSERT IGNORE INTO solicitud_detalle (id_detalle, id_solicitud, id_material, id_bom_detalle, id_arnes, id_estacion, requiere_cantidad, cantidad_solicitada, cantidad_surtida) VALUES
(4,3,4,6,3,4,1,12.00,0.00),
(5,3,5,7,3,4,1,20.00,0.00),
(6,4,6,8,3,5,1,6.00,3.00),
(7,5,7,9,4,5,1,30.00,0.00),
(8,6,8,10,4,5,1,8.00,8.00),
(9,7,9,1,1,1,1,15.00,15.00),
(10,8,10,2,1,1,1,5.00,0.00),
(11,8,11,3,1,2,1,5.00,0.00);

-- Inventario extra
INSERT IGNORE INTO inventario (id_inventario, id_material, id_ubicacion, disponible, reservado, no_disponible) VALUES
(5,4,1,40.00,0.00,0.00),
(6,5,2,200.00,0.00,0.00),
(7,6,3,8.00,0.00,0.00),
(8,7,4,500.00,0.00,0.00),
(9,8,1,25.00,0.00,0.00),
(10,9,2,120.00,0.00,0.00),
(11,10,3,4.00,0.00,0.00),
(12,11,4,300.00,0.00,0.00);

SET FOREIGN_KEY_CHECKS=1;