-- =====================================================================
-- SWA - demo_seed_v3.sql
-- Datos MRP para la pantalla de Surtido (almacen_db_demo).
-- Ejecutar despues de v1 y v2. Idempotente (INSERT IGNORE).
-- =====================================================================
SET FOREIGN_KEY_CHECKS=0;

-- Importacion MRP (vigente y completada)
INSERT IGNORE INTO importaciones_mrp (id_importacion, nombre_archivo, fecha_inicio, fecha_fin, total_registros, registros_importados, registros_rechazados, estado, vigente, id_usuario) VALUES
(1,'demo_mrp_nov.csv','2026-11-01','2026-11-30',8,8,0,'COMPLETADA',1,1);

-- Requerimientos MRP (proyecto/familia/material)
INSERT IGNORE INTO requerimientos_mrp (id_requerimiento, id_importacion, numero_requisicion, numero_material, id_material, nombre_material, tipo_material, familia, id_familia, proyecto, id_proyecto, fecha_eta, cantidad_requerida, pack_size, bolsas_necesarias, tipo_coincidencia, requiere_revision) VALUES
(1,1,'REQ-001','NP-DEMO-001',1,'Material demo 1','S','FAMILIA-1',1,'DEMO-A',1,'2026-11-27',10.00,1.00,10,'EXACTA',0),
(2,1,'REQ-002','NP-DEMO-002',2,'Material demo 2','S','FAMILIA-1',1,'DEMO-A',1,'2026-11-27',5.00,1.00,5,'EXACTA',0),
(3,1,'REQ-003','NP-DEMO-004',4,'Conector demo 4','C','FAMILIA-2',2,'DEMO-A',1,'2026-11-28',12.00,10.00,2,'EXACTA',0),
(4,1,'REQ-004','NP-DEMO-005',5,'Perno demo 5','P','FAMILIA-2',2,'DEMO-A',1,'2026-11-28',30.00,50.00,1,'EXACTA',0),
(5,1,'REQ-005','NP-DEMO-006',6,'Sensor demo 6','S','FAMILIA-3',3,'DEMO-B',2,'2026-11-29',6.00,5.00,2,'EXACTA',0),
(6,1,'REQ-006','NP-DEMO-007',7,'Washer demo 7','W','FAMILIA-3',3,'DEMO-B',2,'2026-11-29',100.00,100.00,1,'EXACTA',0),
(7,1,'REQ-007','NP-DEMO-008',8,'Conector demo 8','C','FAMILIA-4',4,'DEMO-B',2,'2026-11-30',8.00,10.00,1,'EXACTA',0),
(8,1,'REQ-008','NP-DEMO-010',10,'Sensor demo 10','S','FAMILIA-5',5,'DEMO-C',3,'2026-11-30',4.00,5.00,1,'EXACTA',0);

-- Importacion PICS (kits fisicos)
INSERT IGNORE INTO importacion_pics (id_importacion_pics, nombre_archivo, periodo_inicio, periodo_fin, id_usuario, total_filas, total_correctas, total_errores, total_recibidos, total_por_recibir, activo) VALUES
(1,'demo_pics_nov.csv','2026-11-01','2026-11-30',1,8,8,0,5,3,1);

-- Kits (material fisico disponible / por recibir)
INSERT IGNORE INTO material_kit (id_material_kit, id_importacion_pics, numero_fila_origen, id_material, numero_material_origen, serial_caja, numero_asn, cantidad_inicial, cantidad_disponible, estado_kit, activo) VALUES
(1,1,1,1,'NP-DEMO-001','CAJA-001','ASN-001',10.0000,10.0000,'DISPONIBLE',1),
(2,1,2,2,'NP-DEMO-002','CAJA-002','ASN-002',5.0000,5.0000,'DISPONIBLE',1),
(3,1,3,4,'NP-DEMO-004','CAJA-003','ASN-003',12.0000,8.0000,'PARCIAL',1),
(4,1,4,5,'NP-DEMO-005','CAJA-004','ASN-004',30.0000,0.0000,'POR_RECIBIR',1),
(5,1,5,6,'NP-DEMO-006','CAJA-005','ASN-005',6.0000,6.0000,'DISPONIBLE',1),
(6,1,6,7,'NP-DEMO-007','CAJA-006','ASN-006',100.0000,100.0000,'DISPONIBLE',1),
(7,1,7,8,'NP-DEMO-008','CAJA-007','ASN-007',8.0000,4.0000,'PARCIAL',1),
(8,1,8,10,'NP-DEMO-010','CAJA-008','ASN-008',4.0000,0.0000,'POR_RECIBIR',1);

SET FOREIGN_KEY_CHECKS=1;