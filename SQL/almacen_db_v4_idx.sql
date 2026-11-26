-- Índices recomendados para rendimiento (OPCIONAL).
-- No se aplican automáticamente: revisar y ejecutar como root/admin.
-- MySQL 8 no soporta CREATE INDEX IF NOT EXISTS; verificar antes de correr.

-- Solicitudes por estado y fecha (listados frecuentes).
CREATE INDEX ix_solicitudes_estado ON solicitudes (id_estado);
CREATE INDEX ix_solicitudes_proyecto ON solicitudes (id_proyecto);

-- Detalle por solicitud.
CREATE INDEX ix_solicitud_detalle_solicitud ON solicitud_detalle (id_solicitud);

-- Plan diario por fecha de surtido (consulta del día).
CREATE INDEX ix_posposiciones_fecha ON plan_diario_posposiciones (fecha_surtido);
CREATE INDEX ix_plan_diario_material ON plan_diario_posposiciones (id_material);

-- BOM por arnés y material.
CREATE INDEX ix_bom_arnes ON bom (id_arnes);
CREATE INDEX ix_bom_detalle_material ON bom_detalle (id_material);

-- Inventario por material y ubicación.
CREATE INDEX ix_inventario_material ON inventario (id_material);
CREATE INDEX ix_inventario_ubicacion ON inventario (id_ubicacion);

-- Material por estación.
CREATE INDEX ix_material_estacion_estacion ON material_estacion (id_estacion);

-- 5MF / plan semanal por importación.
CREATE INDEX ix_plan_semanal_importacion ON plan_semanal_arnes (id_importacion_5mf);