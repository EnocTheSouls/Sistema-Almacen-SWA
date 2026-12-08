# CONTEXTO PARA KILO — SWA

Archivo de contexto portable. Sirve para que cualquier sesión de Kilo (incluida la del
PC de casa) entienda el proyecto sin volver a investigarlo. Si cambias algo importante,
actualízalo.

## 1. Qué es

Sistema Web de Almacén (SWA), uso interno en planta. Controla catálogos, BOM, importación
5MF/PICS, MRP, surtido, plan diario con escaneo, inventario de línea y trazabilidad.

## 2. Stack y rutas

- Backend: .NET 10 — `Backend/SistemaAlmacen.Api/` (Endpoints, Features, Data, Models, Dtos, Hubs).
- Frontend: React 19 + TypeScript + Vite — `Frontend/sistema-almacen-web/`.
- Base de datos: MySQL `almacen_db` (57 tablas + 4 vistas).
- SQL versionado: `SQL/` (`almacen_db_v5_completo.sql`, `almacen_db_v6_historial_5mf.sql`).
- Documentación: `Documentacion de Analisis/Documentacion de Analisis Actualizada/`.
- Despliegue: `deploy/` (Nginx, systemd, publicar.ps1, swa.env.example).

## 3. Puertos y arranque

- Backend `http://0.0.0.0:5042`, frontend `http://0.0.0.0:5173`.
- Encender: `encender-swa.bat`. Apagar: `apagar-swa.bat`.
- Manual: `dotnet run --project Backend/SistemaAlmacen.Api/SistemaAlmacen.Api.csproj`
  y `cd Frontend/sistema-almacen-web; npm run dev`.

## 4. Configuración

- Cadena de conexión: variable `ConnectionStrings__AlmacenDB` o user-secrets del backend.
- JWT: `Jwt__Key`, `Jwt__Issuer`, `Jwt__Audience`, `Jwt__DuracionMinutos`.
- Nunca secretos en `appsettings.json` ni en el repo.
- Usuario de app `almacen_app`: SELECT/INSERT/UPDATE/DELETE. Crear tablas y aplicar `.sql`
  requiere root/admin.

## 5. Comandos

```bash
dotnet build Backend/SistemaAlmacen.Api/SistemaAlmacen.Api.csproj
dotnet test Backend/SistemaAlmacen.slnx
cd Frontend/sistema-almacen-web; npm run build; npm run lint; npm test
```

## 6. Tablas clave del flujo diario

- `plan_semanal_arnes`: plan semanal por arnés (semana, sets, proyecto, familia).
- `plan_diario_consumos`: entregas/escaneos (consumido, excedente a línea).
- `plan_diario_posposiciones` + `_historial`.
- `material_kit`: kits físicos PICS.
- `bom` / `bom_detalle`.
- `inventario_linea` / `inventario_linea_movimientos`.
- `importaciones_5mf`, `staging_5mf` (crudo por importación).

Regla del plan diario: `sets_planeados < 100` se usa tal cual; `>= 100` se divide entre 5.
"Sobrante en línea" = `inventario_linea.cantidad_disponible`.

## 7. Decisiones vigentes

- Dapper en vez de EF Core (control del SQL).
- `PlanDiarioRepository` dividido en 4 parciales (ctor+materiales, Escaneo, EscaneoAvanzado, Cierre).
- JWT con `jti` y revocación en logout; lockout 5 intentos → 429/60 s.
- 5MF: UPSERT que ignora filas "Total" y no pisa `SETS` con `SETS (Supp Cal)`.
- 4 variantes: `SWA` (real, documentada), `SWA-Demo` (demo), `SWA-Real-Limpia` (sin comentarios),
  `SWA-Real-Segura` (endurecida, sin comentarios ni documentación).
- Stack actual no se migra a PHP.

## 8. Restricciones

- No borrar datos ni esquema sin pedirlo explícitamente; respaldar antes.
- No romper código: verificar build tras cada cambio.
- `SWA-Real-Segura` se mantiene sin comentarios.
- Detener la API antes de `dotnet build` (evita MSB3027/MSB3021).
- Mensajes de error al usuario en español, sin detalles internos.

## 9. Pendientes

1. Aplicar `SQL/almacen_db_v6_historial_5mf.sql` como root y probar `GET /api/5mf/plan-historial`.
2. HTTPS y renovación de certificados.
3. Regla de firewall para acceso por red (5173/5042).
4. Prueba mensual de restauración de respaldo.
5. Sacar del repo los archivos personales de `Entrevistas/` (CV, guion, inglés, preguntas).

## 10. Política de datos personales

Este repo no debe contener datos personales.