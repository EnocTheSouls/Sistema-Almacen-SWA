# 03 - Contexto técnico (SWA)

> Copia consolidada para entrega (fuente original: `Documentacion de Analisis/Documentacion de Analisis Actualizada/Documentos/CONTEXTO_PARA_KILO.md`). Si hay diferencias con el código, prevalece el código.

# Contexto SWA para agente (KILO)

Resumen corto para retomar el proyecto sin releer todo el repositorio.

## 1) Que es
- Sistema Web de Almacen (SWA), uso interno.
- Modulos: catalogos, materiales/BOM, importacion 5MF, solicitudes/surtido, plan diario/MRP, inventario, usuarios/roles, bitacora.
- Repo principal: `C:\Proyectos\SWA`.
- Carpeta demo separada (no mezclar): `C:\Proyectos\SWA-Demo` (BD `almacen_db_demo`, puertos 5043/5174).

## 2) Stack y estructura
- Backend: .NET 10 / ASP.NET Core (`Backend/SistemaAlmacen.Api`).
- Frontend: React 19 + TypeScript + Vite (`Frontend/sistema-almacen-web`).
- BD: MySQL 8 (`almacen_db`).
- SQL versionado: `SQL/almacen_db_v1.sql` ... `v5_completo.sql` (+ scripts de limpieza).
- Docs vigentes: `Documentacion de Analisis/Documentacion de Analisis Actualizada/`.

## 3) Como correr (Windows local)
- Rapido: doble clic `encender-swa.bat` (levanta backend+frontend y abre navegador).
- Apagar: `apagar-swa.bat`.
- Manual:
  - Backend: `dotnet run --project Backend/SistemaAlmacen.Api/SistemaAlmacen.Api.csproj` (puerto 5042).
  - Frontend: `cd Frontend/sistema-almacen-web && npm install && npm run dev` (puerto 5173).
- Red local: `http://NOMBRE-DEL-EQUIPO:5173` (preferir hostname, la IP puede cambiar).
- CORS en desarrollo permite localhost/127.0.0.1/::1 y hosts `.local` en puertos 5173/5174.

## 4) Configuracion sensible
- NO hay secretos en `appsettings.json`.
- Cadena BD: `ConnectionStrings__AlmacenDB` (o `DB_CONNECTION_STRING` / user-secrets). Formato: `Server=127.0.0.1;Port=3306;Database=almacen_db;User ID=almacen_app;Password=...;`
- JWT: `Jwt__Key`, `Jwt__Issuer`, `Jwt__Audience`, `Jwt__DuracionMinutos`.
- Usuario de app con permisos minimos (SELECT/INSERT/UPDATE/DELETE); DDL con root/admin.

## 5) Rutas y modulos clave (backend)
- Endpoints en `Backend/SistemaAlmacen.Api/Endpoints/` (Auth, Material, BomImport/BomList, FiveMfImport, Solicitud, SurtidoMrp, Inventario/Movimientos, AlertaCambioDiseno, MaterialStationImport, etc.).
- `Program.cs`: JWT, CORS, autorizacion, ProblemDetails, rate limit login, SignalR, versionado API.
- Repos/servicios: `Data/` y `Services/` (logica de importacion BOM/5MF, MRP, surtido, alertas).

## 6) Rutas clave (frontend)
- Paginas: `Frontend/sistema-almacen-web/src/pages/` (SurtidoMrpPage, MaterialesPage, SolicitudesPage, Cambios5MfPage, Usuarios/Roles, etc.).
- Modulo surtido/MRP: `src/features/surtido-mrp/` (importar MRP/PICS, plan diario, secuencia, modales).
- Servicios HTTP: `src/services/` (surtidoMrpService, mrpService, materialKitService, planDiarioService...).
- Rutas protegidas por rol (`src/app/Router.tsx` / `guards.tsx`).

## 7) Modelo/BD (tablas importantes)
- Catalogos: proyectos, familias, arneses, zonas, racks, ubicaciones, estaciones, materiales, material_estacion.
- BOM/import: bom, bom_detalle, importaciones_bom, staging_bom.
- 5MF: importaciones_5mf, staging_5mf, historial_cambios_5mf, alertas_cambio_diseno.
- MRP/surtido: importaciones_mrp, requerimientos_mrp, surtido_mrp, surtido_mrp_detalle; PICS/kits: importaciones_pics, material_kit, material_kit_movimiento.
- Inventario: inventario, movimiento_inventario.
- Seguridad: usuarios, roles, bitacora, refresh_tokens.

## 8) Decisiones y reglas (no romper)
- Estacion es opcional (solo materiales con asignacion la muestran). Estaciones vienen de BD.
- No borrar datos ni esquema sin pedirlo; cambios de esquema = nuevo script en `SQL/` + GRANT.
- Surtido FIFO/FEFO por lote/kits; no revivir renglones completados.
- Re-importacion 5MF: UPSERT/soft-delete y no borrar alertas historicas resueltas.
- Comparacion de familia normalizada para que plan diario no quede vacio por formato.
- Errores al usuario en espanol, claros y sin detalles internos.

## 9) Estado reciente (commits)
- 8edb6d5: autorizacion endpoints, endurecimiento, importacion MRP por lotes, documentacion.
- 1715f2b: unifica calculo escaneo plan diario con MRP (reqd_qty+BOM).
- 27325fd / 23b39d2: ajustes plan diario (descuento inventario, sobrante por dia, cantidad desde MRP).
- Trabajo local previo: correccion surtido (no revivir completados), cambios 5MF (historial/alertas/refresco) y mejoras UI surtido.

## 10) Pendientes / puntos a vigilar
- Hay cambios locales y archivos untracked (incluye Documentacion de Analisis Actualizada y scripts SQL de limpieza) y basura local (`.claude/worktrees/agent-afc5c4c0`, `nul`): revisar antes de commitear.
- `dotnet build` puede fallar si `SistemaAlmacen.Api.exe` esta en uso (detener proceso/dotnet run y reintentar).
- Validar en ambiente real: plan diario (conteos/escaneo), cambios 5MF (filtros/historial/alertas) y surtido MRP.
