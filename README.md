# Sistema Web de Almacén (SWA)

Aplicación web para gestión de almacén: catálogos, BOM, importación 5MF, solicitudes,
surtido MRP, plan diario, inventario y trazabilidad.

## Stack
- **Backend:** .NET 10 (ASP.NET Core, SignalR, JWT, MySqlConnector, Serilog, OpenAPI)
- **Frontend:** React 19 + TypeScript + Vite
- **Base de datos:** MySQL 8
- **Calidad:** xUnit (backend), Vitest + Testing Library (frontend), GitHub Actions (CI)

## Estructura
```
Backend/SistemaAlmacen.Api/   API .NET (Endpoints, Services, Data, Models, Dtos, Hubs)
Frontend/sistema-almacen-web/ SPA React
SQL/                          Esquema + respaldos + scripts
  almacen_db_v5_completo.sql  Esquema COMPLETO unificado (57 tablas + 4 vistas + semilla)
  respaldos/                  Respaldos (mysqldump) con marca de tiempo
Documentacion de Analisis/    Documentación y auditoría
  Documentacion de Analisis Actualizada/   Entregables vigentes
```

## Encendido rápido (Windows)
- Doble clic en **`encender-swa.bat`**: enciende backend (5042) y frontend (5173),
  espera a que estén listos y abre el navegador en la IP de la red.
- Doble clic en **`apagar-swa.bat`**: detiene todo y libera los puertos.

Acceso desde otras PC de la red (el nombre del equipo no cambia aunque la IP sí):
```
http://NOMBRE-DEL-EQUIPO:5173
```

## Inicio manual
```bash
# Backend
dotnet run --project Backend/SistemaAlmacen.Api/SistemaAlmacen.Api.csproj
# Frontend
cd Frontend/sistema-almacen-web && npm install && npm run dev
```

## Configuración
- Cadena de conexión: variable de entorno `ConnectionStrings__AlmacenDB`
  (o user-secrets en desarrollo). Formato:
  `Server=127.0.0.1;Port=3306;Database=almacen_db;User ID=almacen_app;Password=...;`
- JWT: `Jwt__Key`, `Jwt__Issuer`, `Jwt__Audience`, `Jwt__DuracionMinutos`.
- No hay secretos en `appsettings.json`.

## Base de datos
- La app usa la BD **`almacen_db`**.
- Para recrearla desde cero en otro equipo: ejecutar `SQL/almacen_db_v5_completo.sql`
  con un usuario root/admin (el script crea la BD y las tablas; no borra datos existentes).
- Respaldos: `SQL/respaldos/` (ver `SQL/backup.ps1`).

## Demo
- La demo vive en `../SWA-Demo` (carpeta aparte, datos 100% ficticios).
- Encender: `SWA-Demo\encender-demo.bat` (usuario `demo` / `demo123`).
- No ejecutar demo y version real a la vez (mismos puertos).
- La BD demo local es `almacen_db_demo` (seeds en `SQL/demo_seed_v1.sql` y `_v2.sql`).

## Seguridad
JWT con validación estricta, rate limit en login, CORS restringido, cabeceras de
seguridad, manejo global de errores sin exponer detalles, y bitácora de acciones.

## Pruebas y CI
```bash
dotnet test Backend/SistemaAlmacen.slnx
cd Frontend/sistema-almacen-web && npm test
```
CI en `.github/workflows/ci.yml`.

## Documentación
- `Documentacion de Analisis/Documentacion de Analisis Actualizada/MANUAL_TRASPASO_SWA.md`
  (guía para quien reciba el sistema: encendido, configuración, respaldos, fallos comunes)
- `Documentacion de Analisis/Documentacion de Analisis Actualizada/Documentacion_Sistema.txt`
- `Documentacion de Analisis/Documentacion de Analisis Actualizada/Auditoria_Seguridad_2026.md`
- `Documentacion de Analisis/Documentacion de Analisis Actualizada/MEMORIA_AGENTE_SWA.txt`

## Estado
En producción (uso interno). Calificación técnica: 9.0/10 (ver auditoría).