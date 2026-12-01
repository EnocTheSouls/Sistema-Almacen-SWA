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