# Regla de Negocio: Sobrante en L�nea (Plan Diario)

## Separar excedente hist�rico (inmutable, fecha de origen) del saldo f�sico disponible (inventario_linea) usado para compensar planes futuros.

### Fecha origen
Sobrante en L�nea = Cantidad Surtida - Cantidad Aplicada al Plan
Fuente: plan_diario_consumos.cantidad_excedente_linea. El valor hist�rico nunca se modifica por consumos posteriores.

### Fecha futura
Pendiente = MAX(Plan Diario - Consumido del D�a - Saldo Disponible en inventario_linea, 0)
Sobrante en L�nea = MAX(Saldo Disponible en inventario_linea - Plan Diario, 0)
Entregado = cantidad realmente surtida en la fecha consultada (sin modificaciones).

### Saldo secuencial
Disponible en fecha N+1 = Disponible en fecha N - Plan aplicado en fecha N.

### Trazabilidad del kit origen
Mostrar: Kit, Fecha de surtido del kit, Saldo original generado, Cantidad aplicada autom�ticamente a planes posteriores, Saldo disponible actual. Cuando el plan se cubre autom�ticamente con saldo disponible, 'Aplicado al plan' debe mostrar la cantidad efectivamente aplicada (no 0).

### Adicionales
- El saldo disponible se aplica autom�ticamente al cargar fechas posteriores.
- Los materiales siguen apareciendo aunque el pendiente sea 0.
- Nunca generar negativos.
- Nunca recalcular ni sobrescribir el excedente hist�rico de la fecha de origen.



- PlanDiario = MRP.reqd_qty || BOM_fallback
- Entregado = SUM(consumos del día)
- Pendiente = MAX(PlanDiario - Entregado, 0)
- SaldoDisponibleHistórico = Último saldo_nuevo <= fechaConsulta
- SobranteEnLinea = MAX(SaldoDisponibleHistórico - PlanDiario, 0)
- Estado = (Pendiente == 0) ? COMPLETADO : PENDIENTE
