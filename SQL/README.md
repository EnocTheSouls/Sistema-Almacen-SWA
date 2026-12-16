# Base de datos (SQL)

Esta carpeta contiene el esquema y las herramientas de la base de datos `almacen_db`.

## Estructura

```
SQL/
├── almacen_db_completo_v8.sql           <- TODO el esquema en un solo archivo (para base nueva).
├── almacen_db_v1.sql ... almacen_db_v8_dedup_faltantes.sql  <- versiones de la base.
├── almacen_db_v5_test.sql               <- copia para pruebas (no produccion).
├── run_migrations.ps1                   <- aplica las versiones en orden.
├── backup.ps1                           <- guarda una copia de seguridad.
├── revert_final_02122026.sql            <- rollback puntual historico.
├── operaciones/                         <- mantenimiento (borra/corrige datos; destructivo)
│   ├── README.md
│   ├── limpiar_todo_plan_diario.sql
│   ├── limpiar_kit_por_serial.sql
│   ├── agregar_kit_manual.sql
│   ├── reactivar_kits_consumidos.sql
│   ├── ver_estado_kits.sql
│   └── revert_final_02122026.sql
└── respaldos/                           <- copias de seguridad generadas.
```

## Guia de uso

1. **Base nueva desde cero**: correr `almacen_db_completo_v8.sql` una sola vez (root/admin).
2. **Migrar una base existente**: usar `run_migrations.ps1` (aplica las `almacen_db_v*.sql` que falten).
3. **Copia de seguridad**: `backup.ps1` (genera un dump con fecha en `respaldos/`).
4. **Corregir datos**: usar los scripts de `operaciones/` (destructivos; con respaldo previo).

## Reglas
- Los `almacen_db_v*.sql` son el esquema y las migraciones; no borrarlos sin reemplazar por el consolidado.
- `operaciones/` es para mantenimiento; ejecutar solo como root/admin y con respaldo.
- `almacen_db_v5_test.sql` es para pruebas, no para producción.
