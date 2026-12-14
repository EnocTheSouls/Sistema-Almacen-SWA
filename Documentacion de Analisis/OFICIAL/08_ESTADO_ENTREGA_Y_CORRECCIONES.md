# 08 - Estado de entrega y correcciones (SWA)

**Fecha:** 2026-12-14  
**Propósito:** dejar claro qué se revisó, qué se corrigió y qué queda pendiente para una entrega ordenada.

## 1. Correcciones aplicadas en esta revisión

### 1.1 Bug UI: “Entregado” mostraba 0 cuando el material ya estaba cubierto
- **Síntoma reportado:** en “Surtido Plan Producción / Plan diario”, filas con estado `COMPLETADO` (ej. 68106764, 68107618) mostraban `Plan diario = 450`, `Pendiente = 0`, `Sobrante en línea = 135` pero **Entregado = 0**.
- **Causa:** la tabla mostraba `material.consumido` (consumo registrado por escaneo). En estos casos el pendiente llegó a 0 por cobertura/ajuste de inventario en línea (no por escaneo), por eso “consumido” era 0 aunque el plan estuviera cubierto. La gráfica también usaba `consumido` para marcar “en proceso”.
- **Corrección (frontend):**
  - `Frontend/sistema-almacen-web/src/features/surtido-mrp/components/TablaPlanDiario.tsx`
    - La columna **Entregado** ahora muestra: `max(planDiario - pendiente, 0)` (cantidad cubierta del plan del día).
  - `Frontend/sistema-almacen-web/src/features/surtido-mrp/components/GraficaAvancePlan.tsx`
    - El estado “EN_PROCESO” considera cantidad cubierta (`planDiario - pendiente`) además de consumos escaneados.
- **Impacto:** solo visualización (no cambia BD ni lógica de backend). Alinea la tabla con el estado real.

### 1.2 Build frontend reparado (errores TS preexistentes)
- `npm run build` (tsc + vite) fallaba por componentes UI no usados pero con errores (`src/components/ui/*`, `src/components/layout/*`).
- Se sanearon esos componentes para que compilen (tipado de props, sin dependencia `lucide-react`, corrección de estilos/refs): `Button`, `IconButton`, `Badge`, `Card`, `Input`, `Select`, `Modal`, `Table`, `Pagination`, `Filters`, `PageContainer`.
- **Resultado:** `npm run build` pasa correctamente.

### 1.3 Documentación consolidada (reducción de ruido)
- Se creó carpeta oficial: `Documentacion de Analisis/OFICIAL/` con un set reducido de documentos vigentes.
- Se agregó `Documentacion de Analisis/LEER_PRIMERO.md` para señalar la fuente oficial.
- Se copiaron los documentos clave a nombres claros (manual, contexto técnico, seguridad, pendiente, regla de negocio, doc técnica).

### 1.4 Higiene de repo
- Se actualizó `.gitignore` para ignorar basura local: `.claude/worktrees/`, `nul`, `tmp/`.

## 2. Hallazgos / riesgos (pendientes de validar en ambiente real)

1. **Dispersión histórica de documentación**: queda material duplicado en `Documentacion de Analisis Actualizada/Documentos`, `Documentacion_Word_SWA` y `dumps/`. Se marcó como histórico; conviene no usarlo como fuente (mover a `Historico/` solo si se valida).
2. **Encoding/mojibake** en algunos `.md` antiguos (acentos/ñ corruptos) heredado de versiones anteriores. No se reescribieron para evitar perder contenido; la carpeta OFICIAL prioriza los docs legibles.
3. **Validación funcional pendiente en datos reales**: la corrección de “Entregado” fue de UI; falta confirmar en ambiente real el caso reportado (RIVIAN/IP 8506/2026-12-14, materiales 68106764 y 68107618) y el flujo completo.
4. **Secretos/credenciales**: confirmar `.env`/variables en equipo destino (`ConnectionStrings__AlmacenDB`, `Jwt__Key`, etc.) y que no queden credenciales por defecto en uso.
5. **Archivos locales sin seguimiento** (no tocados): `Documentacion de Analisis/Documentacion de Analisis Actualizada/`, scripts SQL de limpieza y otros. Revisar qué debe versionarse antes de salir.

## 3. Qué validar manualmente (recomendado)
- Abrir “Surtido Plan Producción”, filtrar proyecto/familia/fecha y confirmar:
  - Si `Pendiente = 0` y estado `COMPLETADO`, la columna **Entregado** debe ser igual al **Plan diario** (o al cubierto).
  - La gráfica de avance debe reflejar “en proceso” cuando hay cobertura parcial aunque no haya escaneo.
- Caso real reportado: materiales `68106764` y `68107618` (RIVIAN / IP 8506 / 2026-12-14).
- Flujo crítico: importar MRP/5MF/BOM -> plan diario -> surtido/escaneo -> inventario/movimientos.

## 4. Checklist de entrega (mínimo)
- [x] `npm run build` frontend pasa.
- [ ] Confirmar `.env`/variables (`ConnectionStrings__AlmacenDB`, `Jwt__Key`) en el equipo destino.
- [ ] Verificar backup funcional (`SQL/backup.ps1` / contenedor backup en docker).
- [ ] Probar flujo crítico end-to-end en datos reales.
- [ ] Revisar usuarios/roles y cambiar credenciales por defecto.
- [ ] Limpiar/archivar documentación histórica (mover a `Historico/` si se desea) dejando solo `OFICIAL/`.
- [ ] Revisar archivos untracked antes de commit/handoff.

## 5. Nota de alcance
Esta revisión se enfocó en: **corregir el bug reportado**, **reparar el build** y **ordenar documentación oficial**. No se hicieron cambios masivos de refactor ni de esquema para evitar riesgo antes de tu salida.
