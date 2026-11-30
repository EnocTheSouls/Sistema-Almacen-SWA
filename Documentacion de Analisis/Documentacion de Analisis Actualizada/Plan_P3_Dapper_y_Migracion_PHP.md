# Plan P3: Dapper, migración a PHP y firewall LAN

Fecha: 2026-11-30
Alcance: backend .NET 10 (`SistemaAlmacen.Api`), frontend React 19 y base `almacen_db`.

## 1. Decisión de acceso a datos

**Se mantiene Dapper.** Motivos:

- Ya está declarado en `SistemaAlmacen.Api.csproj` (`Dapper 2.1.66`); no añade dependencias nuevas.
- Conserva el SQL existente y los 23 repositorios ADO.NET sin reescribir la lógica de negocio.
- No introduce un modelo de entidades paralelo ni choca con `FluentMigrator` (migraciones SQL versionadas en `SQL/`).
- El mapeo por alias (`SELECT id_zona AS IdZona`) cubre los nombres `PascalCase` de los modelos sin atributos.

**EF Core se descarta por ahora**: obligaría a duplicar el modelo, a convivir con FluentMigrator y a reescribir 23 repos; el beneficio (tracking, LINQ) no compensa el riesgo de regresión en un sistema en operación.

### Estado de la migración

| Repositorio | Estado |
|---|---|
| `RolRepository` | Dapper (piloto 1) |
| `ZonaRepository` | Dapper (piloto 2) |
| Resto (21) | ADO.NET |

Criterio de migración: 1 repositorio por lote, build 0/0 y `dotnet test` 8/8 antes de continuar.
Orden sugerido por tamaño/riesgo: `RackRepository` (190), `UbicacionRepository` (224), `BitacoraRepository` (245), `MaterialKitRepository` (286), `UsuarioRepository` (393), `ProyectoRepository` (409), `MovimientoInventarioRepository` (495), `MaterialEstacionRepository` (496), `EstacionRepository` (580), `InventarioRepository` (734), `FamiliaRepository` (739), `MaterialRepository` (808), `ImportacionBomRepository` (487), `AlertaCambioDisenoRepository` (156), `ImportacionFiveMfRepository` (902), `ArnesRepository` (1092), `CambioDisenoRepository` (1550), `BomRepository` (1981), `MrpRepository` (2052), `SolicitudRepository` (2343).

## 2. Estimación de migración a PHP

Base: variante `SWA-Real-Segura` (sin comentarios). No incluye rediseño de UI ni nuevas funciones.

| Bloque | Contenido | Esfuerzo estimado |
|---|---|---|
| Backend PHP (API REST) | 23 repos, endpoints, auth JWT, rate limit, lockout, revocación | 3–4 semanas |
| Importación 5MF/BOM | `FiveMfImportService`, `ImportacionFiveMfRepository`, ClosedXML → PhpSpreadsheet | 1–1.5 semanas |
| Plan diario y surtido MRP | Escaneo, tape, pics, cierre, posposición | 2–3 semanas |
| Frontend | React se conserva; solo cambio de `baseURL`/auth | 0.5 semana |
| Pruebas y despliegue | 8 tests actuales + E2E, nginx/PHP-FPM, systemd | 1–1.5 semanas |
| **Total** | | **7.5–10.5 semanas** (1 persona) |

Riesgos: paridad de fechas/zona horaria, decimales MySQL, transacciones del escaneo, y regresión funcional sin suite E2E (bloqueada por falta de Chrome).

## 3. Firewall LAN (documentado, no ejecutado)

Requiere PowerShell de administrador. Permite 5042/5173 solo en la LAN y mantiene 80/443 públicos:

```powershell
New-NetFirewallRule -DisplayName "SWA API LAN" -Direction Inbound -Protocol TCP -LocalPort 5042 -RemoteAddress 172.30.0.0/16 -Action Allow
New-NetFirewallRule -DisplayName "SWA Frontend LAN" -Direction Inbound -Protocol TCP -LocalPort 5173 -RemoteAddress 172.30.0.0/16 -Action Allow
New-NetFirewallRule -DisplayName "SWA API publico" -Direction Inbound -Protocol TCP -LocalPort 80,443 -Action Allow
```

Verificación: `Get-NetFirewallRule -DisplayName "SWA*"`.

## 4. Pendientes

- Continuar la migración Dapper repo por repo (siguiente: `RackRepository`).
- Añadir Chrome para habilitar E2E.
- Definir variables de despliegue (HTTPS, respaldos) y ejecutar la regla de firewall.
- Commit de los cambios actuales cuando se confirme qué archivos pertenecen a esta sesión.