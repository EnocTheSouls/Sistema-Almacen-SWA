-- ============================================================
-- almacen_db_completo_v8.sql
-- Esquema COMPLETO y actualizado de la base de datos almacen_db
-- Version: v5 (base completa) + v6 + v7 + v8 (incrementos)
--
-- Para crear una BD limpia desde cero, ejecutar este archivo UNICO.
-- Sustituye a v1-v8 para despliegue nuevo.
-- ADVERTENCIA: incluye datos iniciales de semilla (roles, estado_solicitud).
-- ============================================================

USE almacen_db;

-- ============================================================
-- BASE v5: esquema completo
-- ============================================================
-- =====================================================================
-- SWA - almacen_db - Esquema COMPLETO consolidado (v5)
-- Generado desde la BD real. Solo estructura. Excluye respaldos.
-- =====================================================================
CREATE DATABASE IF NOT EXISTS almacen_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE almacen_db;
SET FOREIGN_KEY_CHECKS=0;

CREATE TABLE `arneses` (
  `id_arnes` int NOT NULL AUTO_INCREMENT,
  `id_familia` int NOT NULL,
  `numero_parte_arnes` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `descripcion` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `nivel_diseno` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `fecha_vigencia` date DEFAULT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT '1',
  `estado` enum('ACTIVO','OBSOLETO','INACTIVO') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'ACTIVO',
  `mostrar_plan_diario` tinyint(1) NOT NULL DEFAULT '1',
  `mostrar_mrp` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`id_arnes`),
  UNIQUE KEY `uq_arnes_diseno` (`numero_parte_arnes`,`nivel_diseno`),
  KEY `fk_arnes_familia` (`id_familia`),
  CONSTRAINT `fk_arnes_familia` FOREIGN KEY (`id_familia`) REFERENCES `familias` (`id_familia`)
) ENGINE=InnoDB AUTO_INCREMENT=989 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `bitacora` (
  `id_log` bigint NOT NULL AUTO_INCREMENT,
  `fecha_hora` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `id_usuario` int NOT NULL,
  `accion` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `tabla_afectada` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `id_registro` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `detalle` text COLLATE utf8mb4_unicode_ci,
  PRIMARY KEY (`id_log`),
  KEY `fk_bitacora_usuario` (`id_usuario`),
  CONSTRAINT `fk_bitacora_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id_usuario`)
) ENGINE=InnoDB AUTO_INCREMENT=209 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `bom` (
  `id_bom` int NOT NULL AUTO_INCREMENT,
  `id_importacion` bigint NOT NULL,
  `id_arnes` int NOT NULL,
  `version` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `fecha_inicio` date NOT NULL,
  `fecha_final` date DEFAULT NULL,
  `archivo_origen` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `fecha_importacion` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `usuario_importacion` int NOT NULL,
  `vigente` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`id_bom`),
  UNIQUE KEY `uq_bom_arnes_version` (`id_arnes`,`version`),
  KEY `fk_bom_importacion` (`id_importacion`),
  KEY `fk_bom_usuario` (`usuario_importacion`),
  CONSTRAINT `fk_bom_arnes` FOREIGN KEY (`id_arnes`) REFERENCES `arneses` (`id_arnes`),
  CONSTRAINT `fk_bom_importacion` FOREIGN KEY (`id_importacion`) REFERENCES `importaciones_bom` (`id_importacion`),
  CONSTRAINT `fk_bom_usuario` FOREIGN KEY (`usuario_importacion`) REFERENCES `usuarios` (`id_usuario`)
) ENGINE=InnoDB AUTO_INCREMENT=498 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `bom_detalle` (
  `id_detalle` bigint NOT NULL AUTO_INCREMENT,
  `id_bom` int NOT NULL,
  `id_material` int NOT NULL,
  `id_estacion` int DEFAULT NULL,
  `numero_fila` int NOT NULL,
  `cantidad_requerida` decimal(18,4) NOT NULL,
  `plan_diario` decimal(18,4) DEFAULT NULL,
  `localizacion_bom` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `std_pack_bom` decimal(18,4) DEFAULT NULL,
  `tiene_advertencia` tinyint(1) NOT NULL DEFAULT '0',
  `detalle_advertencia` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id_detalle`),
  UNIQUE KEY `uq_bom_numero_fila` (`id_bom`,`numero_fila`),
  UNIQUE KEY `uq_bom_material_estacion` (`id_bom`,`id_material`,`localizacion_bom`),
  KEY `fk_bomdetalle_material` (`id_material`),
  KEY `ix_bom_detalle_estacion` (`id_estacion`),
  CONSTRAINT `fk_bom_detalle_estacion` FOREIGN KEY (`id_estacion`) REFERENCES `estaciones` (`id_estacion`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_bomdetalle_bom` FOREIGN KEY (`id_bom`) REFERENCES `bom` (`id_bom`),
  CONSTRAINT `fk_bomdetalle_material` FOREIGN KEY (`id_material`) REFERENCES `materiales` (`id_material`),
  CONSTRAINT `chk_bom_cantidad` CHECK ((`cantidad_requerida` >= 0))
) ENGINE=InnoDB AUTO_INCREMENT=32322 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `cambios_diseno` (
  `id_cambio` bigint NOT NULL AUTO_INCREMENT,
  `id_familia` int NOT NULL,
  `numero_arnes_anterior` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `numero_arnes_nuevo` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `nivel_diseno_anterior` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `nivel_diseno_nuevo` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `id_bom_anterior` int NOT NULL,
  `id_bom_nuevo` int NOT NULL,
  `fecha_detectada` datetime NOT NULL,
  `fecha_efectiva` date DEFAULT NULL,
  `estado` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `autorizado_por` int DEFAULT NULL,
  `fecha_autorizacion` datetime DEFAULT NULL,
  `observaciones` text COLLATE utf8mb4_unicode_ci,
  `estado_transicion` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id_cambio`),
  KEY `idx_familia` (`id_familia`),
  KEY `idx_estado` (`estado`),
  KEY `fk_cambio_bom_anterior` (`id_bom_anterior`),
  KEY `fk_cambio_bom_nuevo` (`id_bom_nuevo`),
  KEY `fk_cambio_usuario` (`autorizado_por`),
  CONSTRAINT `fk_cambio_bom_anterior` FOREIGN KEY (`id_bom_anterior`) REFERENCES `bom` (`id_bom`),
  CONSTRAINT `fk_cambio_bom_nuevo` FOREIGN KEY (`id_bom_nuevo`) REFERENCES `bom` (`id_bom`),
  CONSTRAINT `fk_cambio_familia` FOREIGN KEY (`id_familia`) REFERENCES `familias` (`id_familia`),
  CONSTRAINT `fk_cambio_usuario` FOREIGN KEY (`autorizado_por`) REFERENCES `usuarios` (`id_usuario`)
) ENGINE=InnoDB AUTO_INCREMENT=183 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `cambios_diseno_detalle` (
  `id_detalle_cambio` bigint NOT NULL AUTO_INCREMENT,
  `id_cambio` bigint NOT NULL,
  `id_material_anterior` int DEFAULT NULL,
  `id_material_nuevo` int DEFAULT NULL,
  `numero_parte_material` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `tipo_cambio` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `cantidad_anterior` decimal(18,6) DEFAULT NULL,
  `cantidad_nueva` decimal(18,6) DEFAULT NULL,
  `descripcion` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `fecha_registro` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_detalle_cambio`),
  KEY `idx_cambio` (`id_cambio`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `cambios_diseno_material` (
  `id_cambio_material` bigint NOT NULL AUTO_INCREMENT,
  `id_cambio` bigint NOT NULL,
  `id_material` int NOT NULL,
  `tipo_cambio` enum('AGREGADO','ELIMINADO','MODIFICADO','SIN_CAMBIO') COLLATE utf8mb4_unicode_ci NOT NULL,
  `cantidad_anterior` decimal(18,4) DEFAULT NULL,
  `cantidad_nueva` decimal(18,4) DEFAULT NULL,
  PRIMARY KEY (`id_cambio_material`),
  KEY `fk_cambio_material_cambio` (`id_cambio`),
  KEY `fk_cambio_material_material` (`id_material`),
  CONSTRAINT `fk_cambio_material_cambio` FOREIGN KEY (`id_cambio`) REFERENCES `cambios_diseno` (`id_cambio`),
  CONSTRAINT `fk_cambio_material_material` FOREIGN KEY (`id_material`) REFERENCES `materiales` (`id_material`)
) ENGINE=InnoDB AUTO_INCREMENT=3293 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `equivalencia_familia_5mf` (
  `id_equivalencia` int NOT NULL AUTO_INCREMENT,
  `id_familia` int NOT NULL,
  `nombre_familia_5mf` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`id_equivalencia`),
  UNIQUE KEY `uq_equivalencia_nombre_5mf` (`nombre_familia_5mf`),
  KEY `ix_equivalencia_familia` (`id_familia`),
  CONSTRAINT `fk_equivalencia_familia_5mf` FOREIGN KEY (`id_familia`) REFERENCES `familias` (`id_familia`)
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `estaciones` (
  `id_estacion` int NOT NULL AUTO_INCREMENT,
  `id_familia` int NOT NULL,
  `nombre` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`id_estacion`),
  UNIQUE KEY `uq_estacion_familia` (`id_familia`,`nombre`),
  CONSTRAINT `fk_estacion_familia` FOREIGN KEY (`id_familia`) REFERENCES `familias` (`id_familia`)
) ENGINE=InnoDB AUTO_INCREMENT=77 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `estado_solicitud` (
  `id_estado` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `descripcion` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `color` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`id_estado`),
  UNIQUE KEY `uq_estado_solicitud_nombre` (`nombre`)
) ENGINE=InnoDB AUTO_INCREMENT=401 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `familias` (
  `id_familia` int NOT NULL AUTO_INCREMENT,
  `id_proyecto` int NOT NULL,
  `nombre` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `descripcion` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`id_familia`),
  UNIQUE KEY `uq_familia_proyecto` (`id_proyecto`,`nombre`),
  CONSTRAINT `fk_familia_proyecto` FOREIGN KEY (`id_proyecto`) REFERENCES `proyectos` (`id_proyecto`)
) ENGINE=InnoDB AUTO_INCREMENT=272 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `importacion_bom_detalle` (
  `id_detalle` bigint NOT NULL AUTO_INCREMENT,
  `id_importacion` bigint NOT NULL,
  `numero_fila` int NOT NULL,
  `tipo` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `product_number` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `material_number` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `mensaje` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL,
  `fecha_registro` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_detalle`),
  KEY `ix_importacion_bom_detalle_importacion` (`id_importacion`),
  CONSTRAINT `fk_importacion_bom_detalle` FOREIGN KEY (`id_importacion`) REFERENCES `importaciones_bom` (`id_importacion`) ON DELETE CASCADE,
  CONSTRAINT `chk_importacion_bom_tipo` CHECK ((`tipo` in (_utf8mb4'Error',_utf8mb4'Advertencia')))
) ENGINE=InnoDB AUTO_INCREMENT=1214 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `importacion_pics` (
  `id_importacion_pics` bigint NOT NULL AUTO_INCREMENT,
  `nombre_archivo` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `periodo_inicio` date NOT NULL,
  `periodo_fin` date NOT NULL,
  `fecha_importacion` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `id_usuario` int DEFAULT NULL,
  `total_filas` int NOT NULL DEFAULT '0',
  `total_correctas` int NOT NULL DEFAULT '0',
  `total_errores` int NOT NULL DEFAULT '0',
  `total_recibidos` int NOT NULL DEFAULT '0',
  `total_por_recibir` int NOT NULL DEFAULT '0',
  `activo` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`id_importacion_pics`),
  KEY `fk_importacion_pics_usuario` (`id_usuario`),
  KEY `ix_importacion_pics_periodo` (`periodo_inicio`,`periodo_fin`),
  KEY `ix_importacion_pics_fecha` (`fecha_importacion`),
  CONSTRAINT `fk_importacion_pics_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id_usuario`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=224 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `importaciones_5mf` (
  `id_importacion_5mf` bigint NOT NULL AUTO_INCREMENT,
  `nombre_archivo` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `fecha_importacion` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `id_usuario` int NOT NULL,
  `total_filas` int NOT NULL DEFAULT '0',
  `filas_correctas` int NOT NULL DEFAULT '0',
  `filas_advertencia` int NOT NULL DEFAULT '0',
  `filas_con_error` int NOT NULL DEFAULT '0',
  `estado` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `mensaje` text COLLATE utf8mb4_unicode_ci,
  PRIMARY KEY (`id_importacion_5mf`),
  KEY `ix_importaciones_5mf_usuario` (`id_usuario`),
  CONSTRAINT `fk_importaciones_5mf_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id_usuario`)
) ENGINE=InnoDB AUTO_INCREMENT=136 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `importaciones_bom` (
  `id_importacion` bigint NOT NULL AUTO_INCREMENT,
  `nombre_archivo` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `fecha_importacion` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `id_usuario` int NOT NULL,
  `total_filas` int NOT NULL DEFAULT '0',
  `filas_correctas` int NOT NULL DEFAULT '0',
  `filas_advertencia` int NOT NULL DEFAULT '0',
  `filas_con_error` int NOT NULL DEFAULT '0',
  `estado` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `mensaje` text COLLATE utf8mb4_unicode_ci,
  PRIMARY KEY (`id_importacion`),
  KEY `fk_importacion_bom_usuario` (`id_usuario`),
  CONSTRAINT `fk_importacion_bom_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id_usuario`)
) ENGINE=InnoDB AUTO_INCREMENT=116 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `importaciones_mrp` (
  `id_importacion` bigint NOT NULL AUTO_INCREMENT,
  `nombre_archivo` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `fecha_inicio` date NOT NULL,
  `fecha_fin` date NOT NULL,
  `total_registros` int NOT NULL DEFAULT '0',
  `registros_importados` int NOT NULL DEFAULT '0',
  `registros_rechazados` int NOT NULL DEFAULT '0',
  `estado` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PROCESANDO',
  `vigente` tinyint(1) NOT NULL DEFAULT '1',
  `id_usuario` int NOT NULL,
  `fecha_importacion` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_importacion`),
  KEY `fk_importaciones_mrp_usuario` (`id_usuario`),
  KEY `ix_importaciones_mrp_periodo` (`fecha_inicio`,`fecha_fin`,`vigente`),
  CONSTRAINT `fk_importaciones_mrp_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id_usuario`)
) ENGINE=InnoDB AUTO_INCREMENT=215 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `inventario` (
  `id_inventario` bigint NOT NULL AUTO_INCREMENT,
  `id_material` int NOT NULL,
  `id_ubicacion` int NOT NULL,
  `disponible` decimal(18,2) NOT NULL DEFAULT '0.00',
  `reservado` decimal(18,2) NOT NULL DEFAULT '0.00',
  `no_disponible` decimal(18,2) NOT NULL DEFAULT '0.00',
  `ultima_actualizacion` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_inventario`),
  UNIQUE KEY `uq_inventario` (`id_material`,`id_ubicacion`),
  KEY `fk_inventario_ubicacion` (`id_ubicacion`),
  CONSTRAINT `fk_inventario_material` FOREIGN KEY (`id_material`) REFERENCES `materiales` (`id_material`),
  CONSTRAINT `fk_inventario_ubicacion` FOREIGN KEY (`id_ubicacion`) REFERENCES `ubicaciones` (`id_ubicacion`),
  CONSTRAINT `chk_inventario_cantidades` CHECK (((`disponible` >= 0) and (`reservado` >= 0) and (`no_disponible` >= 0)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `inventario_linea` (
  `id_inventario_linea` bigint NOT NULL AUTO_INCREMENT,
  `id_proyecto` int NOT NULL,
  `id_familia` int NOT NULL,
  `id_linea` int DEFAULT NULL,
  `id_bom` int DEFAULT NULL,
  `id_material` int NOT NULL,
  `cantidad_disponible` decimal(18,4) NOT NULL DEFAULT '0.0000',
  `unidad_control` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'UNIDAD',
  `factor_conversion` decimal(18,4) DEFAULT NULL,
  `fecha_actualizacion` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_inventario_linea`),
  UNIQUE KEY `uk_inventario_linea_bom` (`id_proyecto`,`id_familia`,`id_bom`,`id_material`),
  KEY `fk_inventario_linea_familia` (`id_familia`),
  KEY `fk_inventario_linea_material` (`id_material`),
  KEY `fk_inventario_linea_linea` (`id_linea`),
  KEY `fk_inventario_linea_bom` (`id_bom`),
  CONSTRAINT `fk_inventario_linea_bom` FOREIGN KEY (`id_bom`) REFERENCES `bom` (`id_bom`),
  CONSTRAINT `fk_inventario_linea_familia` FOREIGN KEY (`id_familia`) REFERENCES `familias` (`id_familia`),
  CONSTRAINT `fk_inventario_linea_linea` FOREIGN KEY (`id_linea`) REFERENCES `lineas_produccion` (`id_linea`),
  CONSTRAINT `fk_inventario_linea_material` FOREIGN KEY (`id_material`) REFERENCES `materiales` (`id_material`),
  CONSTRAINT `fk_inventario_linea_proyecto` FOREIGN KEY (`id_proyecto`) REFERENCES `proyectos` (`id_proyecto`),
  CONSTRAINT `chk_inventario_linea_factor` CHECK (((`factor_conversion` is null) or (`factor_conversion` > 0))),
  CONSTRAINT `chk_inventario_linea_unidad` CHECK ((`unidad_control` in (_utf8mb4'UNIDAD',_utf8mb4'ROLLO')))
) ENGINE=InnoDB AUTO_INCREMENT=209 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `inventario_linea_movimientos` (
  `id_movimiento` bigint NOT NULL AUTO_INCREMENT,
  `id_inventario_linea` bigint NOT NULL,
  `fecha_operacion` date NOT NULL,
  `id_bom_detalle` bigint DEFAULT NULL,
  `id_material_kit` bigint DEFAULT NULL,
  `tipo_movimiento` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `cantidad` decimal(18,4) NOT NULL,
  `unidad_control` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'UNIDAD',
  `factor_conversion` decimal(18,4) DEFAULT NULL,
  `cantidad_equivalente` decimal(18,4) DEFAULT NULL,
  `saldo_anterior` decimal(18,4) NOT NULL,
  `saldo_nuevo` decimal(18,4) NOT NULL,
  `observaciones` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `id_usuario` int NOT NULL,
  `fecha_registro` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_movimiento`),
  KEY `ix_movimiento_inventario` (`id_inventario_linea`),
  KEY `ix_movimiento_fecha` (`fecha_operacion`),
  KEY `ix_movimiento_bom` (`id_bom_detalle`),
  KEY `ix_movimiento_kit` (`id_material_kit`),
  CONSTRAINT `fk_movimiento_bom` FOREIGN KEY (`id_bom_detalle`) REFERENCES `bom_detalle` (`id_detalle`),
  CONSTRAINT `fk_movimiento_inventario` FOREIGN KEY (`id_inventario_linea`) REFERENCES `inventario_linea` (`id_inventario_linea`),
  CONSTRAINT `fk_movimiento_kit` FOREIGN KEY (`id_material_kit`) REFERENCES `material_kit` (`id_material_kit`),
  CONSTRAINT `chk_movimiento_linea_factor` CHECK (((`factor_conversion` is null) or (`factor_conversion` > 0))),
  CONSTRAINT `chk_movimiento_linea_unidad` CHECK ((`unidad_control` in (_utf8mb4'UNIDAD',_utf8mb4'ROLLO')))
) ENGINE=InnoDB AUTO_INCREMENT=22 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `lineas_produccion` (
  `id_linea` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`id_linea`),
  UNIQUE KEY `uq_linea_nombre` (`nombre`)
) ENGINE=InnoDB AUTO_INCREMENT=52 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `material_asignado_proyecto` (
  `id_material_asignado` bigint NOT NULL AUTO_INCREMENT,
  `id_material` int NOT NULL,
  `id_proyecto` int NOT NULL,
  `id_ubicacion` int DEFAULT NULL,
  `localizacion_bom` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `origen_localizacion` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `estado_localizacion` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Pendiente',
  `prioridad` int DEFAULT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`id_material_asignado`),
  KEY `fk_map_material` (`id_material`),
  KEY `fk_map_proyecto` (`id_proyecto`),
  KEY `fk_map_ubicacion` (`id_ubicacion`),
  CONSTRAINT `fk_map_material` FOREIGN KEY (`id_material`) REFERENCES `materiales` (`id_material`),
  CONSTRAINT `fk_map_proyecto` FOREIGN KEY (`id_proyecto`) REFERENCES `proyectos` (`id_proyecto`),
  CONSTRAINT `fk_map_ubicacion` FOREIGN KEY (`id_ubicacion`) REFERENCES `ubicaciones` (`id_ubicacion`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `material_conversion` (
  `id_material_conversion` bigint NOT NULL AUTO_INCREMENT,
  `id_material` int NOT NULL,
  `tipo_control` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'ROLLO',
  `unidad_plan` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'METRO',
  `unidad_surtido` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'ROLLO',
  `metros_por_rollo` decimal(18,4) NOT NULL,
  `rollos_por_caja_referencia` decimal(18,4) NOT NULL,
  `permite_entrega_completa` tinyint(1) NOT NULL DEFAULT '1',
  `permite_entrega_parcial` tinyint(1) NOT NULL DEFAULT '1',
  `activo` tinyint(1) NOT NULL DEFAULT '1',
  `observaciones` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `fecha_creacion` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `fecha_actualizacion` datetime DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_material_conversion`),
  UNIQUE KEY `uq_material_conversion_material` (`id_material`),
  CONSTRAINT `fk_material_conversion_material` FOREIGN KEY (`id_material`) REFERENCES `materiales` (`id_material`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `chk_conversion_metros` CHECK ((`metros_por_rollo` > 0)),
  CONSTRAINT `chk_conversion_rollos_caja` CHECK ((`rollos_por_caja_referencia` > 0)),
  CONSTRAINT `chk_conversion_tipo_control` CHECK ((`tipo_control` = _utf8mb4'ROLLO')),
  CONSTRAINT `chk_conversion_unidad_plan` CHECK ((`unidad_plan` = _utf8mb4'METRO')),
  CONSTRAINT `chk_conversion_unidad_surtido` CHECK ((`unidad_surtido` = _utf8mb4'ROLLO'))
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `material_estacion` (
  `id_material_estacion` int NOT NULL AUTO_INCREMENT,
  `id_material` int NOT NULL,
  `id_estacion` int NOT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT '1',
  `fecha_registro` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `fecha_actualizacion` datetime DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_material_estacion`),
  UNIQUE KEY `uq_material_estacion` (`id_material`,`id_estacion`),
  KEY `ix_material_estacion_material` (`id_material`),
  KEY `ix_material_estacion_estacion` (`id_estacion`),
  KEY `ix_material_estacion_activo` (`activo`),
  CONSTRAINT `fk_material_estacion_estacion` FOREIGN KEY (`id_estacion`) REFERENCES `estaciones` (`id_estacion`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_material_estacion_material` FOREIGN KEY (`id_material`) REFERENCES `materiales` (`id_material`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=130 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `material_kit` (
  `id_material_kit` bigint NOT NULL AUTO_INCREMENT,
  `id_importacion_pics` bigint DEFAULT NULL,
  `numero_fila_origen` int DEFAULT NULL,
  `id_material` int DEFAULT NULL,
  `numero_material_origen` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `serial_caja` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `numero_asn` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `numero_req` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `fecha_orden` date DEFAULT NULL,
  `numero_camion` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `numero_pallet` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `localidad` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `rack` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `cantidad_inicial` decimal(18,4) NOT NULL,
  `cantidad_disponible` decimal(18,4) NOT NULL,
  `unidad_cantidad` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'UNIDAD',
  `cantidad_rollos` decimal(18,4) DEFAULT NULL,
  `estado_origen` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `ship_from` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `estado_kit` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'DISPONIBLE',
  `activo` tinyint(1) NOT NULL DEFAULT '1',
  `fecha_importacion` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `fecha_actualizacion` datetime DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_material_kit`),
  UNIQUE KEY `uq_material_kit_serial` (`serial_caja`),
  KEY `ix_material_kit_material` (`id_material`),
  KEY `ix_material_kit_estado` (`estado_kit`),
  KEY `ix_material_kit_disponible` (`cantidad_disponible`),
  KEY `ix_material_kit_importacion_pics` (`id_importacion_pics`),
  KEY `ix_material_kit_numero_fila` (`id_importacion_pics`,`numero_fila_origen`),
  KEY `idx_material_fecha_orden` (`id_material`,`fecha_orden`),
  CONSTRAINT `fk_material_kit_importacion_pics` FOREIGN KEY (`id_importacion_pics`) REFERENCES `importacion_pics` (`id_importacion_pics`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_material_kit_material` FOREIGN KEY (`id_material`) REFERENCES `materiales` (`id_material`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `chk_material_kit_unidad` CHECK ((`unidad_cantidad` in (_utf8mb4'UNIDAD',_utf8mb4'ROLLO',_utf8mb4'METRO')))
) ENGINE=InnoDB AUTO_INCREMENT=60635 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `material_kit_movimiento` (
  `id_movimiento` bigint NOT NULL AUTO_INCREMENT,
  `id_material_kit` bigint NOT NULL,
  `id_requerimiento_mrp` bigint DEFAULT NULL,
  `id_material_estacion` int DEFAULT NULL,
  `id_solicitud` bigint DEFAULT NULL,
  `id_solicitud_detalle` bigint DEFAULT NULL,
  `id_usuario` int NOT NULL,
  `tipo_movimiento` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `cantidad` decimal(18,4) NOT NULL,
  `existencia_anterior` decimal(18,4) NOT NULL,
  `existencia_nueva` decimal(18,4) NOT NULL,
  `observacion` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `fecha_movimiento` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_movimiento`),
  KEY `fk_kit_movimiento_material_estacion` (`id_material_estacion`),
  KEY `fk_kit_movimiento_usuario` (`id_usuario`),
  KEY `ix_kit_movimiento_kit` (`id_material_kit`),
  KEY `ix_kit_movimiento_solicitud` (`id_solicitud`),
  KEY `ix_kit_movimiento_fecha` (`fecha_movimiento`),
  KEY `ix_kit_movimiento_requerimiento_mrp` (`id_requerimiento_mrp`),
  KEY `ix_kit_movimiento_mrp_tipo` (`id_requerimiento_mrp`,`tipo_movimiento`),
  CONSTRAINT `fk_kit_movimiento_kit` FOREIGN KEY (`id_material_kit`) REFERENCES `material_kit` (`id_material_kit`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_kit_movimiento_material_estacion` FOREIGN KEY (`id_material_estacion`) REFERENCES `material_estacion` (`id_material_estacion`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_kit_movimiento_requerimiento_mrp` FOREIGN KEY (`id_requerimiento_mrp`) REFERENCES `requerimientos_mrp` (`id_requerimiento`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_kit_movimiento_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id_usuario`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `materiales` (
  `id_material` int NOT NULL AUTO_INCREMENT,
  `numero_parte_material` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `descripcion` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `unidad_medida` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `codigo_barras` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `serial_kits` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `generic_code` char(1) COLLATE utf8mb4_unicode_ci NOT NULL,
  `tipo_empaque` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `std_pack` decimal(18,4) DEFAULT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`id_material`),
  UNIQUE KEY `uq_numero_parte` (`numero_parte_material`),
  UNIQUE KEY `uq_codigo_barras` (`codigo_barras`),
  UNIQUE KEY `uq_serial_kits` (`serial_kits`),
  CONSTRAINT `chk_material_generic_code` CHECK ((`generic_code` in (_utf8mb4'C',_utf8mb4'P',_utf8mb4'S',_utf8mb4'W')))
) ENGINE=InnoDB AUTO_INCREMENT=1804 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `movimiento_inventario` (
  `id_movimiento` bigint NOT NULL AUTO_INCREMENT,
  `id_solicitud` bigint DEFAULT NULL,
  `id_arnes` int DEFAULT NULL,
  `fecha_hora` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `id_material` int NOT NULL,
  `cantidad` decimal(18,2) NOT NULL,
  `tipo_movimiento` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `id_ubicacion_origen` int DEFAULT NULL,
  `id_ubicacion_destino` int DEFAULT NULL,
  `id_usuario` int NOT NULL,
  `referencia` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `comentarios` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id_movimiento`),
  KEY `fk_mov_solicitud` (`id_solicitud`),
  KEY `fk_mov_arnes` (`id_arnes`),
  KEY `fk_mov_material` (`id_material`),
  KEY `fk_mov_origen` (`id_ubicacion_origen`),
  KEY `fk_mov_destino` (`id_ubicacion_destino`),
  KEY `fk_mov_usuario` (`id_usuario`),
  CONSTRAINT `fk_mov_arnes` FOREIGN KEY (`id_arnes`) REFERENCES `arneses` (`id_arnes`),
  CONSTRAINT `fk_mov_destino` FOREIGN KEY (`id_ubicacion_destino`) REFERENCES `ubicaciones` (`id_ubicacion`),
  CONSTRAINT `fk_mov_material` FOREIGN KEY (`id_material`) REFERENCES `materiales` (`id_material`),
  CONSTRAINT `fk_mov_origen` FOREIGN KEY (`id_ubicacion_origen`) REFERENCES `ubicaciones` (`id_ubicacion`),
  CONSTRAINT `fk_mov_solicitud` FOREIGN KEY (`id_solicitud`) REFERENCES `solicitudes` (`id_solicitud`),
  CONSTRAINT `fk_mov_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id_usuario`),
  CONSTRAINT `chk_movimiento_cantidad` CHECK ((`cantidad` > 0)),
  CONSTRAINT `chk_tipo_movimiento` CHECK ((`tipo_movimiento` in (_utf8mb4'Entrada',_utf8mb4'Salida',_utf8mb4'Transferencia',_utf8mb4'Ajuste',_utf8mb4'Surtido')))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `plan_diario_aplicaciones_linea` (
  `id_aplicacion` bigint NOT NULL AUTO_INCREMENT,
  `fecha_surtido` date NOT NULL,
  `id_proyecto` int NOT NULL,
  `id_familia` int NOT NULL,
  `id_linea` int DEFAULT NULL,
  `id_material` int NOT NULL,
  `id_bom_detalle` bigint NOT NULL,
  `cantidad_aplicada` decimal(18,4) NOT NULL,
  `id_usuario` int NOT NULL,
  `fecha_registro` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_aplicacion`),
  UNIQUE KEY `uk_aplicacion_linea_diaria` (`fecha_surtido`,`id_bom_detalle`),
  KEY `ix_aplicacion_material_fecha` (`id_material`,`fecha_surtido`),
  KEY `fk_aplicacion_linea_proyecto` (`id_proyecto`),
  KEY `fk_aplicacion_linea_familia` (`id_familia`),
  KEY `fk_aplicacion_linea_bom` (`id_bom_detalle`),
  KEY `fk_aplicacion_linea_linea` (`id_linea`),
  CONSTRAINT `fk_aplicacion_linea_bom` FOREIGN KEY (`id_bom_detalle`) REFERENCES `bom_detalle` (`id_detalle`),
  CONSTRAINT `fk_aplicacion_linea_familia` FOREIGN KEY (`id_familia`) REFERENCES `familias` (`id_familia`),
  CONSTRAINT `fk_aplicacion_linea_linea` FOREIGN KEY (`id_linea`) REFERENCES `lineas_produccion` (`id_linea`),
  CONSTRAINT `fk_aplicacion_linea_material` FOREIGN KEY (`id_material`) REFERENCES `materiales` (`id_material`),
  CONSTRAINT `fk_aplicacion_linea_proyecto` FOREIGN KEY (`id_proyecto`) REFERENCES `proyectos` (`id_proyecto`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `plan_diario_arnes` (
  `id_plan_diario_arnes` bigint NOT NULL AUTO_INCREMENT,
  `id_plan_semanal` bigint NOT NULL,
  `id_linea` int NOT NULL,
  `fecha` date NOT NULL,
  `cantidad` decimal(18,2) NOT NULL,
  `id_usuario` int DEFAULT NULL,
  `fecha_creacion` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_plan_diario_arnes`),
  KEY `idx_plan_semanal` (`id_plan_semanal`),
  KEY `idx_fecha` (`fecha`),
  KEY `fk_plan_diario_linea` (`id_linea`),
  CONSTRAINT `fk_plan_diario_linea` FOREIGN KEY (`id_linea`) REFERENCES `lineas_produccion` (`id_linea`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `plan_diario_completado` (
  `id_completado` bigint NOT NULL AUTO_INCREMENT,
  `id_plan_semanal` bigint NOT NULL,
  `id_arnes` int NOT NULL,
  `fecha_surtido` date NOT NULL,
  `fecha_produccion` date DEFAULT NULL,
  `proyecto` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `familia` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `materiales_totales` int NOT NULL,
  `materiales_completados` int NOT NULL,
  `porcentaje_completado` decimal(5,2) NOT NULL,
  `fecha_completado` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `id_usuario` int NOT NULL,
  PRIMARY KEY (`id_completado`),
  UNIQUE KEY `uk_plan_diario_completado` (`id_plan_semanal`,`fecha_surtido`),
  KEY `idx_fecha` (`fecha_surtido`),
  KEY `idx_arnes` (`id_arnes`),
  KEY `idx_proyecto_familia` (`proyecto`,`familia`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `plan_diario_consumos` (
  `id_consumo` bigint NOT NULL AUTO_INCREMENT,
  `fecha_surtido` date NOT NULL,
  `fecha_produccion` date NOT NULL,
  `id_proyecto` int NOT NULL,
  `id_familia` int NOT NULL,
  `id_material` int NOT NULL,
  `id_bom_detalle` bigint DEFAULT NULL,
  `id_material_kit` bigint DEFAULT NULL,
  `id_requerimiento` bigint DEFAULT NULL,
  `serial_kit` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `tipo_control` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'UNIDAD',
  `unidad_plan` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'UNIDAD',
  `unidad_surtido` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'UNIDAD',
  `tipo_entrega` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `metros_por_rollo` decimal(18,4) DEFAULT NULL,
  `rollos_disponibles_antes` decimal(18,4) DEFAULT NULL,
  `rollos_entregados` decimal(18,4) DEFAULT NULL,
  `rollos_aplicados` decimal(18,4) DEFAULT NULL,
  `rollos_restantes_kit` decimal(18,4) DEFAULT NULL,
  `rollos_excedente_linea` decimal(18,4) DEFAULT NULL,
  `metros_aplicados_plan` decimal(18,4) DEFAULT NULL,
  `metros_excedente_linea` decimal(18,4) DEFAULT NULL,
  `cantidad_consumida` decimal(18,4) NOT NULL DEFAULT '0.0000',
  `cantidad_entregada` decimal(18,4) DEFAULT NULL,
  `cantidad_excedente_linea` decimal(18,4) NOT NULL DEFAULT '0.0000',
  `cantidad_aplicada_linea` decimal(18,4) NOT NULL DEFAULT '0.0000',
  `numero_req` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `fecha_orden` date DEFAULT NULL,
  `id_usuario` int NOT NULL,
  `fecha_consumo` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_consumo`),
  KEY `idx_material` (`id_material`),
  KEY `idx_fecha` (`fecha_surtido`),
  KEY `idx_consumo_bom_detalle` (`id_bom_detalle`),
  KEY `idx_consumo_material_kit` (`id_material_kit`),
  KEY `idx_consumo_requerimiento` (`id_requerimiento`),
  KEY `idx_consumo_serial` (`serial_kit`),
  CONSTRAINT `chk_consumo_rollos` CHECK ((((`rollos_entregados` is null) or (`rollos_entregados` > 0)) and ((`rollos_aplicados` is null) or (`rollos_aplicados` >= 0)) and ((`rollos_restantes_kit` is null) or (`rollos_restantes_kit` >= 0)) and ((`rollos_excedente_linea` is null) or (`rollos_excedente_linea` >= 0)))),
  CONSTRAINT `chk_consumo_tipo_control` CHECK ((`tipo_control` in (_utf8mb4'UNIDAD',_utf8mb4'ROLLO'))),
  CONSTRAINT `chk_consumo_tipo_entrega` CHECK (((`tipo_entrega` is null) or (`tipo_entrega` in (_utf8mb4'COMPLETA',_utf8mb4'PARCIAL'))))
) ENGINE=InnoDB AUTO_INCREMENT=72 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `plan_diario_incidencias` (
  `id_incidencia` bigint NOT NULL AUTO_INCREMENT,
  `fecha_surtido` date NOT NULL,
  `fecha_produccion` date NOT NULL,
  `id_proyecto` int NOT NULL,
  `id_familia` int NOT NULL,
  `id_material` int NOT NULL,
  `id_bom_detalle` bigint NOT NULL,
  `tipo_incidencia` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `serial_referencia` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `captura_manual` tinyint(1) NOT NULL DEFAULT '0',
  `cantidad_reportada` decimal(18,4) DEFAULT NULL,
  `observaciones` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `id_usuario` int NOT NULL,
  `fecha_registro` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_incidencia`),
  UNIQUE KEY `uk_incidencia_plan_material` (`fecha_surtido`,`id_bom_detalle`,`tipo_incidencia`),
  KEY `idx_incidencia_fecha` (`fecha_surtido`),
  KEY `idx_incidencia_material` (`id_material`),
  KEY `idx_incidencia_bom` (`id_bom_detalle`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `plan_diario_pics` (
  `id_registro` bigint NOT NULL AUTO_INCREMENT,
  `id_material` int DEFAULT NULL,
  `material_no` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `material_name` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `no_req` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `proyecto` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `familia` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `due_date` date NOT NULL,
  `serial_kit` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `plan_diario_requerido` decimal(18,4) DEFAULT NULL,
  `semana_iso` int DEFAULT NULL,
  `id_importacion_5mf` bigint DEFAULT NULL,
  PRIMARY KEY (`id_registro`),
  UNIQUE KEY `uk_serial` (`serial_kit`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `plan_diario_posposicion_historial` (
  `id_historial` bigint NOT NULL AUTO_INCREMENT,
  `id_posposicion` bigint NOT NULL,
  `accion` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `estado_anterior` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `estado_nuevo` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `comentario` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `id_usuario` int NOT NULL,
  `fecha_registro` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_historial`),
  KEY `ix_historial_posposicion` (`id_posposicion`),
  KEY `ix_historial_usuario` (`id_usuario`),
  CONSTRAINT `fk_historial_posposicion` FOREIGN KEY (`id_posposicion`) REFERENCES `plan_diario_posposiciones` (`id_posposicion`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_historial_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id_usuario`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `chk_historial_accion` CHECK ((`accion` in (_utf8mb4'SOLICITAR',_utf8mb4'AUTORIZAR',_utf8mb4'RECHAZAR',_utf8mb4'REACTIVAR',_utf8mb4'CANCELAR')))
) ENGINE=InnoDB AUTO_INCREMENT=195 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `plan_diario_posposiciones` (
  `id_posposicion` bigint NOT NULL AUTO_INCREMENT,
  `fecha_surtido` date NOT NULL,
  `fecha_produccion` date DEFAULT NULL,
  `id_proyecto` int NOT NULL,
  `id_familia` int NOT NULL,
  `id_material` int NOT NULL,
  `id_bom_detalle` bigint NOT NULL,
  `causa` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `observaciones` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `prioridad` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'NORMAL',
  `estado` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PENDIENTE_AUTORIZACION',
  `id_usuario_solicita` int NOT NULL,
  `fecha_solicitud` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `id_usuario_resuelve` int DEFAULT NULL,
  `fecha_resolucion` datetime DEFAULT NULL,
  `comentario_resolucion` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `id_usuario_reactiva` int DEFAULT NULL,
  `fecha_reactivacion` datetime DEFAULT NULL,
  `comentario_reactivacion` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id_posposicion`),
  KEY `ix_posposicion_fecha` (`fecha_surtido`),
  KEY `ix_posposicion_bom` (`id_bom_detalle`),
  KEY `ix_posposicion_estado` (`estado`),
  KEY `ix_posposicion_material` (`id_material`),
  KEY `ix_posposicion_solicita` (`id_usuario_solicita`),
  KEY `ix_posposicion_resuelve` (`id_usuario_resuelve`),
  KEY `ix_posposicion_reactiva` (`id_usuario_reactiva`),
  KEY `fk_posposicion_proyecto` (`id_proyecto`),
  KEY `fk_posposicion_familia` (`id_familia`),
  CONSTRAINT `fk_posposicion_bom` FOREIGN KEY (`id_bom_detalle`) REFERENCES `bom_detalle` (`id_detalle`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_posposicion_familia` FOREIGN KEY (`id_familia`) REFERENCES `familias` (`id_familia`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_posposicion_material` FOREIGN KEY (`id_material`) REFERENCES `materiales` (`id_material`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_posposicion_proyecto` FOREIGN KEY (`id_proyecto`) REFERENCES `proyectos` (`id_proyecto`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_posposicion_reactiva` FOREIGN KEY (`id_usuario_reactiva`) REFERENCES `usuarios` (`id_usuario`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_posposicion_resuelve` FOREIGN KEY (`id_usuario_resuelve`) REFERENCES `usuarios` (`id_usuario`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_posposicion_solicita` FOREIGN KEY (`id_usuario_solicita`) REFERENCES `usuarios` (`id_usuario`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `chk_posposicion_causa` CHECK ((`causa` in (_utf8mb4'SIN_MATERIAL_PICS',_utf8mb4'MATERIAL_POR_RECIBIR',_utf8mb4'SERIAL_NO_LOCALIZADO',_utf8mb4'DIFERENCIA_INVENTARIO',_utf8mb4'MATERIAL_DANADO',_utf8mb4'PENDIENTE_VALIDACION',_utf8mb4'AUTORIZACION_PENDIENTE',_utf8mb4'OTRO'))),
  CONSTRAINT `chk_posposicion_estado` CHECK ((`estado` in (_utf8mb4'PENDIENTE_AUTORIZACION',_utf8mb4'AUTORIZADA',_utf8mb4'RECHAZADA',_utf8mb4'REACTIVADA',_utf8mb4'CANCELADA'))),
  CONSTRAINT `chk_posposicion_prioridad` CHECK ((`prioridad` in (_utf8mb4'NORMAL',_utf8mb4'URGENTE',_utf8mb4'CRITICA')))
) ENGINE=InnoDB AUTO_INCREMENT=176 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `plan_semanal_arnes` (
  `id_plan_semanal` bigint NOT NULL AUTO_INCREMENT,
  `id_importacion_5mf` bigint NOT NULL,
  `id_arnes` int NOT NULL,
  `cliente_5mf` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `fecha_inicio` date NOT NULL,
  `fecha_final` date NOT NULL,
  `fecha_corrida` date DEFAULT NULL,
  `numero_requisicion` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sets_planeados` decimal(18,4) NOT NULL DEFAULT '0.0000',
  `fecha_registro` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `activo` tinyint NOT NULL DEFAULT '1',
  `semana_iso` int DEFAULT NULL,
  PRIMARY KEY (`id_plan_semanal`),
  UNIQUE KEY `uq_plan_arnes_semana` (`id_arnes`,`cliente_5mf`,`fecha_inicio`,`numero_requisicion`),
  KEY `ix_plan_semanal_fecha` (`fecha_inicio`),
  KEY `ix_plan_semanal_arnes` (`id_arnes`),
  KEY `ix_plan_semanal_importacion` (`id_importacion_5mf`),
  CONSTRAINT `fk_plan_semanal_arnes` FOREIGN KEY (`id_arnes`) REFERENCES `arneses` (`id_arnes`),
  CONSTRAINT `fk_plan_semanal_importacion` FOREIGN KEY (`id_importacion_5mf`) REFERENCES `importaciones_5mf` (`id_importacion_5mf`)
) ENGINE=InnoDB AUTO_INCREMENT=57115 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `plan_semanal_arnes_detalle` (
  `id_plan_detalle` bigint NOT NULL AUTO_INCREMENT,
  `id_plan_semanal` bigint NOT NULL,
  `fecha` date NOT NULL,
  `sets_planeados` decimal(18,4) NOT NULL DEFAULT '0.0000',
  PRIMARY KEY (`id_plan_detalle`),
  UNIQUE KEY `uk_plan_fecha` (`id_plan_semanal`,`fecha`),
  KEY `idx_fecha` (`fecha`),
  CONSTRAINT `fk_plan_detalle_semanal` FOREIGN KEY (`id_plan_semanal`) REFERENCES `plan_semanal_arnes` (`id_plan_semanal`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `plan_semanal_surtido` (
  `id_surtido` bigint NOT NULL AUTO_INCREMENT,
  `id_plan_semanal` bigint NOT NULL,
  `fecha_surtido` date NOT NULL,
  `id_usuario` int NOT NULL,
  `fecha_registro` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_surtido`),
  UNIQUE KEY `uk_plan_semanal` (`id_plan_semanal`)
) ENGINE=InnoDB AUTO_INCREMENT=136 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `proyectos` (
  `id_proyecto` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `descripcion` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`id_proyecto`),
  UNIQUE KEY `uq_proyectos_nombre` (`nombre`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `racks` (
  `id_rack` int NOT NULL AUTO_INCREMENT,
  `id_zona` int NOT NULL,
  `id_familia` int DEFAULT NULL,
  `nombre` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `altura_total` int DEFAULT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`id_rack`),
  UNIQUE KEY `uq_rack_zona` (`id_zona`,`nombre`),
  KEY `ix_racks_id_familia` (`id_familia`),
  CONSTRAINT `fk_rack_zona` FOREIGN KEY (`id_zona`) REFERENCES `zonas` (`id_zona`),
  CONSTRAINT `fk_racks_familias` FOREIGN KEY (`id_familia`) REFERENCES `familias` (`id_familia`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `requerimientos_mrp` (
  `id_requerimiento` bigint NOT NULL AUTO_INCREMENT,
  `id_importacion` bigint NOT NULL,
  `numero_requisicion` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `numero_material` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `id_material` int DEFAULT NULL,
  `nombre_material` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `tipo_material` char(1) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `familia` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `id_familia` int DEFAULT NULL,
  `proyecto` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `id_proyecto` int DEFAULT NULL,
  `fecha_eta` date NOT NULL,
  `cantidad_requerida` decimal(14,2) NOT NULL,
  `pack_size` decimal(14,2) NOT NULL,
  `bolsas_necesarias` int NOT NULL,
  `tipo_coincidencia` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'SIN_COINCIDENCIA',
  `requiere_revision` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`id_requerimiento`),
  KEY `ix_requerimientos_mrp_importacion` (`id_importacion`),
  KEY `ix_requerimientos_mrp_material` (`numero_material`),
  KEY `ix_requerimientos_mrp_fecha` (`fecha_eta`),
  KEY `ix_requerimientos_mrp_proyecto` (`proyecto`),
  KEY `ix_requerimientos_mrp_familia` (`familia`),
  KEY `ix_mrp_id_material` (`id_material`),
  KEY `ix_mrp_tipo_material` (`tipo_material`),
  CONSTRAINT `fk_mrp_material` FOREIGN KEY (`id_material`) REFERENCES `materiales` (`id_material`),
  CONSTRAINT `fk_requerimientos_mrp_importacion` FOREIGN KEY (`id_importacion`) REFERENCES `importaciones_mrp` (`id_importacion`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=77502 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `roles` (
  `id_rol` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `descripcion` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id_rol`),
  UNIQUE KEY `uq_roles_nombre` (`nombre`)
) ENGINE=InnoDB AUTO_INCREMENT=100 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `saldo_material_estacion` (
  `id_saldo` bigint NOT NULL AUTO_INCREMENT,
  `id_material` int NOT NULL,
  `id_estacion` int NOT NULL,
  `cantidad_disponible` decimal(18,4) NOT NULL DEFAULT '0.0000',
  `ultima_actualizacion` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_saldo`),
  UNIQUE KEY `uq_saldo_material_estacion` (`id_material`,`id_estacion`),
  KEY `fk_saldo_estacion` (`id_estacion`),
  CONSTRAINT `fk_saldo_estacion` FOREIGN KEY (`id_estacion`) REFERENCES `estaciones` (`id_estacion`),
  CONSTRAINT `fk_saldo_material` FOREIGN KEY (`id_material`) REFERENCES `materiales` (`id_material`),
  CONSTRAINT `chk_saldo_cantidad` CHECK ((`cantidad_disponible` >= 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `solicitud_detalle` (
  `id_detalle` bigint NOT NULL AUTO_INCREMENT,
  `id_solicitud` bigint NOT NULL,
  `id_material` int NOT NULL,
  `id_bom_detalle` bigint DEFAULT NULL,
  `id_arnes` int DEFAULT NULL,
  `id_estacion` int DEFAULT NULL,
  `requiere_cantidad` tinyint(1) NOT NULL DEFAULT '1',
  `cantidad_bolsas` int DEFAULT NULL,
  `std_pack_historico` decimal(18,4) DEFAULT NULL,
  `cantidad_solicitada` decimal(18,2) NOT NULL,
  `cantidad_surtida` decimal(18,2) NOT NULL DEFAULT '0.00',
  PRIMARY KEY (`id_detalle`),
  UNIQUE KEY `uq_solicitud_material` (`id_solicitud`,`id_material`),
  KEY `fk_soldet_material` (`id_material`),
  KEY `ix_solicitud_detalle_bom_detalle` (`id_bom_detalle`),
  KEY `ix_solicitud_detalle_arnes` (`id_arnes`),
  KEY `ix_solicitud_detalle_estacion` (`id_estacion`),
  CONSTRAINT `fk_soldet_material` FOREIGN KEY (`id_material`) REFERENCES `materiales` (`id_material`),
  CONSTRAINT `fk_soldet_solicitud` FOREIGN KEY (`id_solicitud`) REFERENCES `solicitudes` (`id_solicitud`),
  CONSTRAINT `fk_solicitud_detalle_arnes` FOREIGN KEY (`id_arnes`) REFERENCES `arneses` (`id_arnes`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_solicitud_detalle_bom_detalle` FOREIGN KEY (`id_bom_detalle`) REFERENCES `bom_detalle` (`id_detalle`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_solicitud_detalle_estacion` FOREIGN KEY (`id_estacion`) REFERENCES `estaciones` (`id_estacion`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `chk_solicitud_cantidades` CHECK (((`cantidad_solicitada` > 0) and (`cantidad_surtida` >= 0)))
) ENGINE=InnoDB AUTO_INCREMENT=86 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `solicitud_surtido_registro` (
  `id_registro` bigint NOT NULL AUTO_INCREMENT,
  `id_solicitud` bigint NOT NULL,
  `id_detalle` bigint NOT NULL,
  `id_proyecto` int DEFAULT NULL,
  `id_familia` int DEFAULT NULL,
  `id_estacion` int DEFAULT NULL,
  `id_material` int DEFAULT NULL,
  `numero_parte_material` varchar(100) DEFAULT NULL,
  `descripcion_material` varchar(400) DEFAULT NULL,
  `nombre_proyecto` varchar(150) DEFAULT NULL,
  `nombre_familia` varchar(150) DEFAULT NULL,
  `nombre_estacion` varchar(150) DEFAULT NULL,
  `cantidad_solicitada` decimal(18,4) NOT NULL,
  `cantidad_surtida` decimal(18,4) NOT NULL,
  `cantidad_bolsas` int DEFAULT NULL,
  `id_usuario` int DEFAULT NULL,
  `fecha_surtido` datetime NOT NULL,
  PRIMARY KEY (`id_registro`),
  KEY `idx_reg_solicitud` (`id_solicitud`),
  KEY `idx_reg_fecha` (`fecha_surtido`),
  KEY `idx_reg_estacion` (`id_estacion`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `solicitudes` (
  `id_solicitud` bigint NOT NULL AUTO_INCREMENT,
  `id_estado` int NOT NULL,
  `fecha_solicitud` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `id_familia` int DEFAULT NULL,
  `nombre_familia_historico` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `id_proyecto` int DEFAULT NULL,
  `nombre_proyecto_historico` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `id_estacion` int DEFAULT NULL,
  `nombre_estacion_historico` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `usuario_solicitud` int NOT NULL,
  `origen_solicitud` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'ESCANEO',
  PRIMARY KEY (`id_solicitud`),
  KEY `fk_solicitud_estado` (`id_estado`),
  KEY `fk_solicitud_usuario` (`usuario_solicitud`),
  KEY `fk_solicitud_estacion` (`id_estacion`),
  KEY `fk_solicitud_proyecto` (`id_proyecto`),
  KEY `fk_solicitud_familia` (`id_familia`),
  CONSTRAINT `fk_solicitud_estacion` FOREIGN KEY (`id_estacion`) REFERENCES `estaciones` (`id_estacion`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_solicitud_estado` FOREIGN KEY (`id_estado`) REFERENCES `estado_solicitud` (`id_estado`),
  CONSTRAINT `fk_solicitud_familia` FOREIGN KEY (`id_familia`) REFERENCES `familias` (`id_familia`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_solicitud_proyecto` FOREIGN KEY (`id_proyecto`) REFERENCES `proyectos` (`id_proyecto`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_solicitud_usuario` FOREIGN KEY (`usuario_solicitud`) REFERENCES `usuarios` (`id_usuario`),
  CONSTRAINT `chk_solicitud_origen` CHECK ((`origen_solicitud` in (_utf8mb4'ESCANEO',_utf8mb4'MANUAL')))
) ENGINE=InnoDB AUTO_INCREMENT=78 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `staging_5mf` (
  `id_staging_5mf` bigint NOT NULL AUTO_INCREMENT,
  `id_importacion_5mf` bigint NOT NULL,
  `numero_fila` int NOT NULL,
  `familia_archivo` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `numero_arnes` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `nivel_diseno` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `cliente_5mf` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `fecha_inicio` date DEFAULT NULL,
  `fecha_final` date DEFAULT NULL,
  `numero_requisicion` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sets_planeados` decimal(18,4) DEFAULT NULL,
  `id_familia_coincidente` int DEFAULT NULL,
  `id_arnes_coincidente` int DEFAULT NULL,
  `es_valido` tinyint NOT NULL DEFAULT '0',
  `tiene_advertencia` tinyint NOT NULL DEFAULT '0',
  `detalle_validacion` text COLLATE utf8mb4_unicode_ci,
  `semana_iso` int DEFAULT NULL,
  PRIMARY KEY (`id_staging_5mf`),
  KEY `ix_staging_5mf_importacion` (`id_importacion_5mf`),
  KEY `ix_staging_5mf_arnes_diseno` (`numero_arnes`,`nivel_diseno`),
  KEY `ix_staging_5mf_familia` (`id_familia_coincidente`),
  KEY `ix_staging_5mf_arnes` (`id_arnes_coincidente`),
  CONSTRAINT `fk_staging_5mf_arnes` FOREIGN KEY (`id_arnes_coincidente`) REFERENCES `arneses` (`id_arnes`),
  CONSTRAINT `fk_staging_5mf_familia` FOREIGN KEY (`id_familia_coincidente`) REFERENCES `familias` (`id_familia`),
  CONSTRAINT `fk_staging_5mf_importacion` FOREIGN KEY (`id_importacion_5mf`) REFERENCES `importaciones_5mf` (`id_importacion_5mf`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=70849 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `staging_bom` (
  `id_staging` bigint NOT NULL AUTO_INCREMENT,
  `id_importacion` bigint NOT NULL,
  `numero_fila` int NOT NULL,
  `linea` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `material_number` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `material_name` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `generic_code` char(1) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `bom_qty` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `localizacion` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `std_pack` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `arnes` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `nivel_diseno_1` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `nivel_diseno_2` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `nivel_diseno_3` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `nivel_diseno_completo` varchar(70) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `familia` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `es_valido` tinyint(1) NOT NULL DEFAULT '0',
  `tiene_advertencia` tinyint(1) NOT NULL DEFAULT '0',
  `detalle_validacion` text COLLATE utf8mb4_unicode_ci,
  PRIMARY KEY (`id_staging`),
  UNIQUE KEY `uq_staging_fila` (`id_importacion`,`numero_fila`),
  CONSTRAINT `fk_staging_importacion` FOREIGN KEY (`id_importacion`) REFERENCES `importaciones_bom` (`id_importacion`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `surtidomrpalerta` (
  `IdAlerta` bigint NOT NULL AUTO_INCREMENT,
  `IdSesion` bigint NOT NULL,
  `SerialKit` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `NumeroMaterialEsperado` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `NumeroMaterialDetectado` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `Motivo` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Estado` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `IdUsuarioRegistro` int NOT NULL,
  `FechaRegistro` datetime NOT NULL,
  `IdUsuarioConfirmacion` int DEFAULT NULL,
  `FechaConfirmacion` datetime DEFAULT NULL,
  PRIMARY KEY (`IdAlerta`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `surtidomrpescaneo` (
  `IdEscaneo` bigint NOT NULL AUTO_INCREMENT,
  `IdSesion` bigint NOT NULL,
  `IdSecuencia` bigint DEFAULT NULL,
  `SerialKit` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `NumeroMaterial` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `Cantidad` decimal(18,4) NOT NULL DEFAULT '0.0000',
  `ExisteEnPics` tinyint(1) NOT NULL,
  `EsExcepcion` tinyint(1) NOT NULL DEFAULT '0',
  `IdUsuarioEscaneo` int NOT NULL,
  `FechaEscaneo` datetime NOT NULL,
  PRIMARY KEY (`IdEscaneo`),
  UNIQUE KEY `UX_SurtidoMrpEscaneo_Serial` (`IdSesion`,`SerialKit`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `surtidomrpsecuencia` (
  `IdSecuencia` bigint NOT NULL AUTO_INCREMENT,
  `IdSesion` bigint NOT NULL,
  `IdPlanDetalle` bigint NOT NULL,
  `Orden` int NOT NULL,
  `NumeroMaterial` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `CantidadRequerida` decimal(18,4) NOT NULL,
  `CantidadSurtida` decimal(18,4) NOT NULL DEFAULT '0.0000',
  `Estado` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`IdSecuencia`),
  UNIQUE KEY `UX_SurtidoMrpSecuencia_Orden` (`IdSesion`,`Orden`),
  CONSTRAINT `FK_SurtidoMrpSecuencia_Sesion` FOREIGN KEY (`IdSesion`) REFERENCES `surtidomrpsesion` (`IdSesion`)
) ENGINE=InnoDB AUTO_INCREMENT=194 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `surtidomrpsesion` (
  `IdSesion` bigint NOT NULL AUTO_INCREMENT,
  `Fecha` date NOT NULL,
  `Proyecto` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Familia` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `Turno` tinyint NOT NULL DEFAULT '1',
  `IdUsuarioInicio` int NOT NULL,
  `Estado` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `FechaInicio` datetime NOT NULL,
  `FechaFin` datetime DEFAULT NULL,
  PRIMARY KEY (`IdSesion`),
  UNIQUE KEY `UX_SurtidoMrpSesion_Contexto_Turno` (`Fecha`,`Proyecto`,`Familia`,`Turno`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `transiciones_diseno` (
  `id_transicion` bigint NOT NULL AUTO_INCREMENT,
  `id_cambio` bigint NOT NULL,
  `estado` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `fecha_propuesta` date DEFAULT NULL,
  `fecha_liberacion` date DEFAULT NULL,
  `fecha_cierre` date DEFAULT NULL,
  `dias_extension` int NOT NULL DEFAULT '0',
  `observaciones` text COLLATE utf8mb4_unicode_ci,
  `fecha_registro` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_transicion`),
  KEY `idx_cambio` (`id_cambio`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `ubicaciones` (
  `id_ubicacion` int NOT NULL AUTO_INCREMENT,
  `id_rack` int NOT NULL,
  `nivel` char(1) COLLATE utf8mb4_unicode_ci NOT NULL,
  `posicion` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL,
  `capacidad_maxima` decimal(18,2) DEFAULT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`id_ubicacion`),
  UNIQUE KEY `uq_ubicacion` (`id_rack`,`nivel`,`posicion`),
  CONSTRAINT `fk_ubicacion_rack` FOREIGN KEY (`id_rack`) REFERENCES `racks` (`id_rack`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `usuarios` (
  `id_usuario` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `usuario` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password_hash` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL,
  `id_rol` int NOT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT '1',
  `fecha_registro` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_usuario`),
  UNIQUE KEY `uq_usuarios_usuario` (`usuario`),
  KEY `fk_usuario_rol` (`id_rol`),
  CONSTRAINT `fk_usuario_rol` FOREIGN KEY (`id_rol`) REFERENCES `roles` (`id_rol`)
) ENGINE=InnoDB AUTO_INCREMENT=60 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `zona_proyecto` (
  `id_zona_proyecto` int NOT NULL AUTO_INCREMENT,
  `id_zona` int NOT NULL,
  `id_proyecto` int NOT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`id_zona_proyecto`),
  UNIQUE KEY `uq_zona_proyecto` (`id_zona`,`id_proyecto`),
  KEY `fk_zona_proyecto_proyecto` (`id_proyecto`),
  CONSTRAINT `fk_zona_proyecto_proyecto` FOREIGN KEY (`id_proyecto`) REFERENCES `proyectos` (`id_proyecto`),
  CONSTRAINT `fk_zona_proyecto_zona` FOREIGN KEY (`id_zona`) REFERENCES `zonas` (`id_zona`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `zonas` (
  `id_zona` int NOT NULL AUTO_INCREMENT,
  `codigo` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL,
  `nombre` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `descripcion` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`id_zona`),
  UNIQUE KEY `uq_zona_codigo` (`codigo`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS=1;


-- Datos iniciales (semilla)
INSERT INTO roles (nombre, descripcion) VALUES
('Administrador','Acceso general al sistema'),
('Supervisor','Administracion operativa y supervision'),
('Materialista','Operacion de almacen'),
('Produccion','Solicitud de materiales'),
('Consulta','Acceso de solo lectura');

INSERT INTO estado_solicitud (nombre, descripcion, color, activo) VALUES
('Pendiente','Solicitud registrada y pendiente de asignacion','Amarillo',TRUE),
('Asignada','Solicitud asignada para atencion','Azul',TRUE),
('En surtido','Solicitud en proceso de surtido','Azul',TRUE),
('Parcial','Solicitud surtida parcialmente','Naranja',TRUE),
('Faltante','Solicitud con material faltante','Rojo',TRUE),
('Completada','Todos los materiales fueron surtidos','Verde',TRUE),
('Entregada','Material entregado a produccion','Verde',TRUE),
('Cancelada','Solicitud cancelada','Gris',TRUE);

-- Vistas
CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `vista_mrp_disponibilidad_kits` AS select `mrp`.`id_importacion_mrp` AS `id_importacion_mrp`,`mrp`.`id_proyecto` AS `id_proyecto`,`mrp`.`proyecto` AS `proyecto`,`mrp`.`id_familia` AS `id_familia`,`mrp`.`familia` AS `familia`,`mrp`.`id_material` AS `id_material`,`mrp`.`numero_material` AS `numero_material`,`mrp`.`nombre_material` AS `nombre_material`,`catalogo`.`generic_code` AS `tipo_material`,`mrp`.`cantidad_requerida_mrp` AS `cantidad_requerida_mrp`,coalesce(`kits`.`kits_disponibles`,0) AS `kits_disponibles`,coalesce(`kits`.`cantidad_disponible`,0) AS `cantidad_disponible`,coalesce(`kits`.`kits_por_recibir`,0) AS `kits_por_recibir`,coalesce(`kits`.`cantidad_por_recibir`,0) AS `cantidad_por_recibir`,least(`mrp`.`cantidad_requerida_mrp`,coalesce(`kits`.`cantidad_disponible`,0)) AS `cantidad_surtible`,greatest((`mrp`.`cantidad_requerida_mrp` - coalesce(`kits`.`cantidad_disponible`,0)),0) AS `cantidad_faltante_actual`,greatest(((`mrp`.`cantidad_requerida_mrp` - coalesce(`kits`.`cantidad_disponible`,0)) - coalesce(`kits`.`cantidad_por_recibir`,0)),0) AS `cantidad_faltante_total`,greatest((coalesce(`kits`.`cantidad_disponible`,0) - `mrp`.`cantidad_requerida_mrp`),0) AS `cantidad_sobrante`,(case when (coalesce(`kits`.`cantidad_disponible`,0) >= `mrp`.`cantidad_requerida_mrp`) then 'DISPONIBLE' when (coalesce(`kits`.`cantidad_disponible`,0) > 0) then 'DISPONIBLE_PARCIAL' when (coalesce(`kits`.`cantidad_por_recibir`,0) > 0) then 'POR_RECIBIR' else 'SIN_KITS' end) AS `estado_abastecimiento` from (((select `r`.`id_importacion` AS `id_importacion_mrp`,max(`r`.`id_proyecto`) AS `id_proyecto`,trim(`r`.`proyecto`) AS `proyecto`,max(`r`.`id_familia`) AS `id_familia`,trim(`r`.`familia`) AS `familia`,max(`r`.`id_material`) AS `id_material`,upper(trim(`r`.`numero_material`)) AS `numero_material`,max(`r`.`nombre_material`) AS `nombre_material`,sum(`r`.`cantidad_requerida`) AS `cantidad_requerida_mrp` from (`requerimientos_mrp` `r` join `importaciones_mrp` `im` on((`im`.`id_importacion` = `r`.`id_importacion`))) where ((`im`.`vigente` = 1) and (`im`.`estado` = 'COMPLETADA') and (nullif(trim(`r`.`proyecto`),'') is not null) and (nullif(trim(`r`.`familia`),'') is not null)) group by `r`.`id_importacion`,trim(`r`.`proyecto`),trim(`r`.`familia`),upper(trim(`r`.`numero_material`))) `mrp` left join `materiales` `catalogo` on((((`mrp`.`id_material` is not null) and (`catalogo`.`id_material` = `mrp`.`id_material`)) or (upper(trim(`catalogo`.`numero_parte_material`)) = `mrp`.`numero_material`)))) left join (select upper(trim(`mk`.`numero_material_origen`)) AS `numero_material`,count((case when (`mk`.`estado_kit` in ('DISPONIBLE','PARCIAL')) then 1 end)) AS `kits_disponibles`,sum((case when (`mk`.`estado_kit` in ('DISPONIBLE','PARCIAL')) then `mk`.`cantidad_disponible` else 0 end)) AS `cantidad_disponible`,count((case when (`mk`.`estado_kit` = 'POR_RECIBIR') then 1 end)) AS `kits_por_recibir`,sum((case when (`mk`.`estado_kit` = 'POR_RECIBIR') then `mk`.`cantidad_disponible` else 0 end)) AS `cantidad_por_recibir` from (`material_kit` `mk` join `importacion_pics` `ip` on((`ip`.`id_importacion_pics` = `mk`.`id_importacion_pics`))) where ((`mk`.`activo` = true) and (`ip`.`activo` = true)) group by upper(trim(`mk`.`numero_material_origen`))) `kits` on((`kits`.`numero_material` = `mrp`.`numero_material`)));

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `vista_mrp_plan_semanal` AS select `psa`.`id_plan_semanal` AS `id_plan_semanal`,`a`.`id_arnes` AS `id_arnes`,`a`.`numero_parte_arnes` AS `numero_parte_arnes`,`a`.`nivel_diseno` AS `nivel_diseno`,`bd`.`id_material` AS `id_material`,`psa`.`sets_planeados` AS `sets_planeados`,`bd`.`cantidad_requerida` AS `cantidad_por_arnes`,(`psa`.`sets_planeados` * `bd`.`cantidad_requerida`) AS `cantidad_total_requerida` from (((`plan_semanal_arnes` `psa` join `arneses` `a` on((`a`.`id_arnes` = `psa`.`id_arnes`))) join `bom` `b` on((`b`.`id_arnes` = `a`.`id_arnes`))) join `bom_detalle` `bd` on((`bd`.`id_bom` = `b`.`id_bom`))) where (`psa`.`activo` = 1);

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `vista_surtido_mrp_diario` AS select `diario`.`id_requerimiento` AS `id_requerimiento`,`diario`.`id_importacion_mrp` AS `id_importacion_mrp`,`diario`.`numero_requisicion` AS `numero_requisicion`,`diario`.`fecha_eta` AS `fecha_eta`,`diario`.`id_proyecto` AS `id_proyecto`,`diario`.`proyecto` AS `proyecto`,`diario`.`id_familia` AS `id_familia`,`diario`.`familia` AS `familia`,`diario`.`id_material` AS `id_material`,`diario`.`numero_material` AS `numero_material`,`diario`.`nombre_material` AS `nombre_material`,`diario`.`tipo_material` AS `tipo_material`,`diario`.`cantidad_requerida_dia` AS `cantidad_requerida_dia`,coalesce(`movimientos`.`cantidad_surtida_dia`,0) AS `cantidad_surtida_dia`,greatest((`diario`.`cantidad_requerida_dia` - coalesce(`movimientos`.`cantidad_surtida_dia`,0)),0) AS `cantidad_pendiente_dia`,coalesce(`kits`.`kits_disponibles`,0) AS `kits_disponibles`,coalesce(`kits`.`cantidad_disponible`,0) AS `cantidad_disponible`,coalesce(`kits`.`kits_no_recibidos`,0) AS `kits_no_recibidos`,coalesce(`kits`.`cantidad_no_recibida`,0) AS `cantidad_no_recibida`,least(greatest((`diario`.`cantidad_requerida_dia` - coalesce(`movimientos`.`cantidad_surtida_dia`,0)),0),coalesce(`kits`.`cantidad_disponible`,0)) AS `cantidad_surtible`,(case when (greatest((`diario`.`cantidad_requerida_dia` - coalesce(`movimientos`.`cantidad_surtida_dia`,0)),0) = 0) then 'COMPLETADO' when (coalesce(`kits`.`cantidad_disponible`,0) >= greatest((`diario`.`cantidad_requerida_dia` - coalesce(`movimientos`.`cantidad_surtida_dia`,0)),0)) then 'DISPONIBLE' when (coalesce(`kits`.`cantidad_disponible`,0) > 0) then 'DISPONIBLE_PARCIAL' when (coalesce(`kits`.`cantidad_no_recibida`,0) > 0) then 'NO_RECIBIDO' else 'SIN_KITS' end) AS `estado_surtido` from (((select `r`.`id_requerimiento` AS `id_requerimiento`,`r`.`id_importacion` AS `id_importacion_mrp`,`r`.`numero_requisicion` AS `numero_requisicion`,`r`.`fecha_eta` AS `fecha_eta`,`r`.`id_proyecto` AS `id_proyecto`,trim(`r`.`proyecto`) AS `proyecto`,`r`.`id_familia` AS `id_familia`,trim(`r`.`familia`) AS `familia`,`r`.`id_material` AS `id_material`,upper(trim(`r`.`numero_material`)) AS `numero_material`,`r`.`nombre_material` AS `nombre_material`,coalesce(`m`.`generic_code`,`r`.`tipo_material`) AS `tipo_material`,`r`.`cantidad_requerida` AS `cantidad_requerida_dia` from ((`requerimientos_mrp` `r` join `importaciones_mrp` `im` on((`im`.`id_importacion` = `r`.`id_importacion`))) left join `materiales` `m` on((upper(trim(`m`.`numero_parte_material`)) = upper(trim(`r`.`numero_material`))))) where ((`im`.`vigente` = true) and (`im`.`estado` = 'COMPLETADA') and (nullif(trim(`r`.`proyecto`),'') is not null) and (nullif(trim(`r`.`familia`),'') is not null))) `diario` left join (select `mkm`.`id_requerimiento_mrp` AS `id_requerimiento_mrp`,sum((case when (`mkm`.`tipo_movimiento` = 'SURTIDO_MRP') then `mkm`.`cantidad` else 0 end)) AS `cantidad_surtida_dia` from `material_kit_movimiento` `mkm` where (`mkm`.`id_requerimiento_mrp` is not null) group by `mkm`.`id_requerimiento_mrp`) `movimientos` on((`movimientos`.`id_requerimiento_mrp` = `diario`.`id_requerimiento`))) left join (select upper(trim(`mk`.`numero_material_origen`)) AS `numero_material`,count((case when ((`mk`.`estado_kit` in ('DISPONIBLE','PARCIAL')) and (`mk`.`cantidad_disponible` > 0)) then 1 end)) AS `kits_disponibles`,sum((case when (`mk`.`estado_kit` in ('DISPONIBLE','PARCIAL')) then `mk`.`cantidad_disponible` else 0 end)) AS `cantidad_disponible`,count((case when (`mk`.`estado_kit` = 'POR_RECIBIR') then 1 end)) AS `kits_no_recibidos`,sum((case when (`mk`.`estado_kit` = 'POR_RECIBIR') then `mk`.`cantidad_disponible` else 0 end)) AS `cantidad_no_recibida` from (`material_kit` `mk` join `importacion_pics` `ip` on((`ip`.`id_importacion_pics` = `mk`.`id_importacion_pics`))) where ((`mk`.`activo` = true) and (`ip`.`activo` = true)) group by upper(trim(`mk`.`numero_material_origen`))) `kits` on((`kits`.`numero_material` = `diario`.`numero_material`)));

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `vista_surtido_mrp_acumulado` AS select `calculo`.`id_requerimiento` AS `id_requerimiento`,`calculo`.`id_importacion_mrp` AS `id_importacion_mrp`,`calculo`.`numero_requisicion` AS `numero_requisicion`,`calculo`.`fecha_eta` AS `fecha_eta`,`calculo`.`id_proyecto` AS `id_proyecto`,`calculo`.`proyecto` AS `proyecto`,`calculo`.`id_familia` AS `id_familia`,`calculo`.`familia` AS `familia`,`calculo`.`id_material` AS `id_material`,`calculo`.`numero_material` AS `numero_material`,`calculo`.`nombre_material` AS `nombre_material`,`calculo`.`tipo_material` AS `tipo_material`,`calculo`.`cantidad_requerida_dia` AS `cantidad_requerida_dia`,`calculo`.`cantidad_surtida_dia` AS `cantidad_surtida_dia`,`calculo`.`cantidad_requerida_acumulada` AS `cantidad_requerida_acumulada`,`calculo`.`cantidad_surtida_acumulada` AS `cantidad_surtida_acumulada`,greatest((`calculo`.`cantidad_requerida_acumulada` - `calculo`.`cantidad_surtida_acumulada`),0) AS `cantidad_pendiente_acumulada`,`calculo`.`kits_disponibles` AS `kits_disponibles`,`calculo`.`cantidad_disponible` AS `cantidad_disponible`,`calculo`.`kits_no_recibidos` AS `kits_no_recibidos`,`calculo`.`cantidad_no_recibida` AS `cantidad_no_recibida`,least(greatest((`calculo`.`cantidad_requerida_acumulada` - `calculo`.`cantidad_surtida_acumulada`),0),`calculo`.`cantidad_disponible`) AS `cantidad_surtible_acumulada`,(case when (greatest((`calculo`.`cantidad_requerida_acumulada` - `calculo`.`cantidad_surtida_acumulada`),0) = 0) then 'COMPLETADO' when (`calculo`.`cantidad_disponible` >= greatest((`calculo`.`cantidad_requerida_acumulada` - `calculo`.`cantidad_surtida_acumulada`),0)) then 'DISPONIBLE' when (`calculo`.`cantidad_disponible` > 0) then 'DISPONIBLE_PARCIAL' when (`calculo`.`cantidad_no_recibida` > 0) then 'NO_RECIBIDO' else 'SIN_KITS' end) AS `estado_surtido` from (select `diario`.`id_requerimiento` AS `id_requerimiento`,`diario`.`id_importacion_mrp` AS `id_importacion_mrp`,`diario`.`numero_requisicion` AS `numero_requisicion`,`diario`.`fecha_eta` AS `fecha_eta`,`diario`.`id_proyecto` AS `id_proyecto`,`diario`.`proyecto` AS `proyecto`,`diario`.`id_familia` AS `id_familia`,`diario`.`familia` AS `familia`,`diario`.`id_material` AS `id_material`,`diario`.`numero_material` AS `numero_material`,`diario`.`nombre_material` AS `nombre_material`,`diario`.`tipo_material` AS `tipo_material`,`diario`.`cantidad_requerida_dia` AS `cantidad_requerida_dia`,`diario`.`cantidad_surtida_dia` AS `cantidad_surtida_dia`,`diario`.`cantidad_pendiente_dia` AS `cantidad_pendiente_dia`,`diario`.`kits_disponibles` AS `kits_disponibles`,`diario`.`cantidad_disponible` AS `cantidad_disponible`,`diario`.`kits_no_recibidos` AS `kits_no_recibidos`,`diario`.`cantidad_no_recibida` AS `cantidad_no_recibida`,`diario`.`cantidad_surtible` AS `cantidad_surtible`,`diario`.`estado_surtido` AS `estado_surtido`,sum(`diario`.`cantidad_requerida_dia`) OVER (PARTITION BY `diario`.`id_importacion_mrp`,`diario`.`proyecto`,`diario`.`familia`,`diario`.`numero_material` ORDER BY `diario`.`fecha_eta`,`diario`.`id_requerimiento` ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)  AS `cantidad_requerida_acumulada`,sum(`diario`.`cantidad_surtida_dia`) OVER (PARTITION BY `diario`.`id_importacion_mrp`,`diario`.`proyecto`,`diario`.`familia`,`diario`.`numero_material` ORDER BY `diario`.`fecha_eta`,`diario`.`id_requerimiento` ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)  AS `cantidad_surtida_acumulada` from `vista_surtido_mrp_diario` `diario`) `calculo`;



-- ============================================================
-- INCREMENTO v6: plan_semanal_arnes_historial
-- ============================================================

-- Historial de planes semanales de arnes (5MF).
-- Conserva los valores anteriores cuando una nueva importacion 5MF
-- sobrescribe la semana del mismo arnes.
-- Ejecutar como root/admin.

CREATE TABLE IF NOT EXISTS plan_semanal_arnes_historial (
    id_historial BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    id_plan_semanal BIGINT NULL,
    id_importacion_5mf BIGINT NOT NULL,
    id_arnes INT NOT NULL,
    cliente_5mf VARCHAR(50) NULL,
    fecha_inicio DATE NOT NULL,
    fecha_final DATE NOT NULL,
    fecha_corrida DATE NULL,
    numero_requisicion VARCHAR(100) NULL,
    sets_planeados DECIMAL(18,4) NOT NULL DEFAULT 0.0000,
    fecha_registro DATETIME NULL,
    activo TINYINT NOT NULL DEFAULT 1,
    semana_iso INT NULL,
    fecha_archivo DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    KEY ix_hist_arnes (id_arnes),
    KEY ix_hist_semana (fecha_inicio),
    KEY ix_hist_importacion (id_importacion_5mf)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

GRANT SELECT, INSERT ON almacen_db.plan_semanal_arnes_historial TO 'almacen_app'@'localhost';
FLUSH PRIVILEGES;

-- ============================================================
-- INCREMENTO v7: plan_diario_entrega_faltantes
-- ============================================================

-- Entrega parcial del plan diario (una sola BD: almacen_db).
-- El tipo COMPLETO/PARCIAL se deriva del porcentaje_completado
-- (>=100 COMPLETO, <100 PARCIAL); no requiere columna adicional.
-- plan_diario_entrega_faltantes conserva el detalle de lo que falto
-- en cada registro de plan_diario_completado.
-- Ejecutar sobre almacen_db. El usuario almacen_app tiene CREATE
-- sobre esta BD, por lo que tambien puede correrlo el mismo.

CREATE TABLE IF NOT EXISTS plan_diario_entrega_faltantes (
    id_faltante BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    id_completado BIGINT NOT NULL,
    id_bom_detalle BIGINT NOT NULL,
    id_material INT NULL,
    numero_parte VARCHAR(100) NULL,
    descripcion VARCHAR(500) NULL,
    plan_diario DECIMAL(18,4) NOT NULL DEFAULT 0,
    entregado DECIMAL(18,4) NOT NULL DEFAULT 0,
    pendiente DECIMAL(18,4) NOT NULL DEFAULT 0,
    sobrante_en_linea DECIMAL(18,4) NOT NULL DEFAULT 0,
    fecha_registro DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    KEY ix_faltantes_completado (id_completado),
    KEY ix_faltantes_fecha (fecha_registro)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- INCREMENTO v8: deduplicar plan_diario_entrega_faltantes
-- ============================================================

-- Limpieza de faltantes duplicados de la entrega parcial.
-- Ejecutar sobre almacen_db con un usuario con permisos de
-- ALTER/DROP sobre plan_diario_entrega_faltantes (root/admin).
-- Conserva, por cada (id_completado, id_bom_detalle), la fila
-- mas reciente (MAX(id_faltante)) y borra las demas.
-- Despues deja una llave unica para que no se dupliquen de nuevo.
--
-- NOTA 2026-12-14: la llave unica uk_faltantes_completado_bom ya
-- fue creada en la BD (ALTER sin error). Solo falta correr el
-- DELETE; por eso el ALTER quedo comentado abajo.

SET SQL_SAFE_UPDATES = 0;

-- Conteo de duplicados ANTES (debe ser 0 si no hay duplicados).
SELECT id_completado, id_bom_detalle, COUNT(*) AS filas
FROM plan_diario_entrega_faltantes
GROUP BY id_completado, id_bom_detalle
HAVING COUNT(*) > 1;

DELETE f
FROM plan_diario_entrega_faltantes AS f
INNER JOIN plan_diario_entrega_faltantes AS conservar
    ON conservar.id_completado = f.id_completado
    AND conservar.id_bom_detalle = f.id_bom_detalle
    AND conservar.id_faltante > f.id_faltante;

-- Conteo de duplicados DESPUES (debe salir vacio).
SELECT id_completado, id_bom_detalle, COUNT(*) AS filas
FROM plan_diario_entrega_faltantes
GROUP BY id_completado, id_bom_detalle
HAVING COUNT(*) > 1;

SET SQL_SAFE_UPDATES = 1;

-- Solo si la llave unica aun no existe en la BD:
-- ALTER TABLE plan_diario_entrega_faltantes
--     ADD UNIQUE KEY uk_faltantes_completado_bom (id_completado, id_bom_detalle);

-- ============================================================
-- FIN
-- ============================================================
