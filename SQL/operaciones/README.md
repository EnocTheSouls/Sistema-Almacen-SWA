# Scripts de mantenimiento (operaciones)

Scripts SQL para corregir datos de la base de datos `almacen_db`.
Son **destructivos** (DELETE/UPDATE): ejecutarlos solo como **root/admin** y con un
**respaldo previo** (`SQL\herramientas\backup.ps1`).

## Scripts

| Archivo | Qué hace |
|---------|----------|
| `limpiar_todo_plan_diario.sql` | Borra TODOS los consumos, incidencias, posposiciones y movimientos y reactiva TODOS los kits a `DISPONIBLE`. Reinicio total del plan diario de surtido. |
| `limpiar_kit_por_serial.sql` | Borra los registros de escaneo de un kit específico (por serial, tolera espacios) y lo reactiva a `DISPONIBLE`. Deshace solo ese kit. |
| `agregar_kit_manual.sql` | Inserta un kit manualmente en `material_kit` (cuando un kit físico llegó pero no apareció en PICS). |
| `reactivar_kits_consumidos.sql` | Cambia `estado_kit` de `CONSUMIDO` a `DISPONIBLE` y restaura `cantidad_disponible = cantidad_inicial`, conservando el historial. |
| `ver_estado_kits.sql` | Consultas de diagnóstico (kits por estado, consumos por fecha, búsqueda por serial). Ejecutar ANTES de hacer cambios. |
| `revert_final_02122026.sql` | Rollback puntual histórico (fechas concretas). Conservar solo por referencia. |

## Flujo recomendado
1. `ver_estado_kits.sql` para entender el estado actual.
2. Ejecutar el script específico según el problema.
3. Hard refresh (`Ctrl + F5`) en el frontend para ver los cambios.
