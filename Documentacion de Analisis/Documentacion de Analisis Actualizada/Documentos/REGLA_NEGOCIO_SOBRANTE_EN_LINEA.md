# Regla de Negocio: Sobrante en Línea (Plan Diario)

## Separar excedente histórico (inmutable, fecha de origen) del saldo físico disponible (inventario_linea) usado para compensar planes futuros.

### Fecha origen
Sobrante en Línea = Cantidad Surtida - Cantidad Aplicada al Plan
Fuente: plan_diario_consumos.cantidad_excedente_linea. El valor histórico nunca se modifica por consumos posteriores.

### Fecha futura
Pendiente = MAX(Plan Diario - Consumido del Día - Saldo Disponible en inventario_linea, 0)
Sobrante en Línea = MAX(Saldo Disponible en inventario_linea - Plan Diario, 0)
Entregado = cantidad realmente surtida en la fecha consultada (sin modificaciones).

### Saldo secuencial
Disponible en fecha N+1 = Disponible en fecha N - Plan aplicado en fecha N.

### Trazabilidad del kit origen
Mostrar: Kit, Fecha de surtido del kit, Saldo original generado, Cantidad aplicada automáticamente a planes posteriores, Saldo disponible actual. Cuando el plan se cubre automáticamente con saldo disponible, 'Aplicado al plan' debe mostrar la cantidad efectivamente aplicada (no 0).

### Adicionales
- El saldo disponible se aplica automáticamente al cargar fechas posteriores.
- Los materiales siguen apareciendo aunque el pendiente sea 0.
- Nunca generar negativos.
- Nunca recalcular ni sobrescribir el excedente histórico de la fecha de origen.

