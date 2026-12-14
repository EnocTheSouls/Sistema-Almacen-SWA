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
