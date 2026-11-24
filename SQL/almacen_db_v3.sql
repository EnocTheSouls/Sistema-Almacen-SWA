-- =====================================================================
-- SWA - v3
-- Tabla de registro de surtido de solicitudes (material faltante).
-- Ejecutar con un usuario con permisos de administrador (root).
-- El usuario de la aplicacion (almacen_app) solo necesita
-- SELECT/INSERT sobre esta tabla.
-- =====================================================================

CREATE TABLE IF NOT EXISTS solicitud_surtido_registro (
    id_registro          BIGINT AUTO_INCREMENT PRIMARY KEY,
    id_solicitud         BIGINT       NOT NULL,
    id_detalle           BIGINT       NOT NULL,
    id_proyecto          INT          NULL,
    id_familia           INT          NULL,
    id_estacion          INT          NULL,
    id_material          INT          NULL,
    numero_parte_material VARCHAR(100) NULL,
    descripcion_material VARCHAR(400) NULL,
    nombre_proyecto      VARCHAR(150) NULL,
    nombre_familia       VARCHAR(150) NULL,
    nombre_estacion      VARCHAR(150) NULL,
    cantidad_solicitada  DECIMAL(18,4) NOT NULL,
    cantidad_surtida     DECIMAL(18,4) NOT NULL,
    cantidad_bolsas      INT          NULL,
    id_usuario           INT          NULL,
    fecha_surtido        DATETIME     NOT NULL,
    INDEX idx_reg_solicitud (id_solicitud),
    INDEX idx_reg_fecha (fecha_surtido),
    INDEX idx_reg_estacion (id_estacion)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Otorga permisos de lectura/escritura al usuario de la aplicacion.
-- GRANT SELECT, INSERT ON almacen_db.solicitud_surtido_registro
--   TO 'almacen_app'@'localhost';
-- FLUSH PRIVILEGES;