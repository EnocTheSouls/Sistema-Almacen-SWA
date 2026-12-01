# AGENTS.md — Sistema Web de Almacén (SWA)

Guía de comandos y convenciones para el equipo y para agentes.
Objetivo: no adivinar cómo se construye, ejecuta, valida y migra el proyecto.

## Estructura

- `Backend/SistemaAlmacen.Api/` — API .NET 10 (repositorios en `Data/`, servicios en `Services/`, endpoints en `Endpoints/` y `Features/`).
- `Frontend/sistema-almacen-web/` — SPA React 19 + TypeScript + Vite.
- `SQL/` — scripts de esquema versionados (`almacen_db_v1.sql`, `_v2.sql`, `_v3.sql`).
- `Documentacion de Analisis/` — documentación de análisis.

## Backend (.NET 10)

Requisitos: .NET SDK 10.

```bash
# Compilar
dotnet build Backend/SistemaAlmacen.Api/SistemaAlmacen.Api.csproj

# Ejecutar (http://localhost:5042)
dotnet run --project Backend/SistemaAlmacen.Api/SistemaAlmacen.Api.csproj

# Publicar
dotnet publish Backend/SistemaAlmacen.Api/SistemaAlmacen.Api.csproj -c Release
```

- No hay proyecto de pruebas configurado aún. Cuando exista: `dotnet test`.
- La cadena de conexión se toma de la variable de entorno `DB_CONNECTION_STRING`
  (no está en `appsettings.json`). Formato:
  `Server=127.0.0.1;Port=3306;Database=almacen_db;User ID=almacen_app;Password=...;`

## Frontend (React + Vite)

Requisitos: Node.js + npm.

```bash
cd Frontend/sistema-almacen-web
npm install
npm run dev       # servidor de desarrollo
npm run build     # tsc -b + vite build
npm run lint      # oxlint
npm run preview   # sirve el build
```

- No hay tests configurados aún. Al agregarlos: `npm test`.

## Base de datos / migraciones

- El esquema se versiona en `SQL/`. Aplicar en orden con un usuario con permisos
  (root/admin); el usuario de la app (`almacen_app`) solo necesita SELECT/INSERT/UPDATE/DELETE.
- Ejemplo (crear tabla de registro de surtido + permisos, requerido por la versión actual):

```sql
-- ejecutar como root/admin
SOURCE SQL/almacen_db_v3.sql;
GRANT SELECT, INSERT ON almacen_db.solicitud_surtido_registro TO 'almacen_app'@'localhost';
FLUSH PRIVILEGES;
```

- Si una tabla nueva falta y la app la usa, el endpoint puede responder 500.
  Revisar `SQL/` antes de reportar un error de persistencia.

## Convenciones

- No borrar datos ni esquema sin pedirlo explícitamente.
- Cambios de esquema: agregar/actualizar un `.sql` en `SQL/` y documentar el `GRANT`.
- Mensajes de error al usuario en español, claros y sin exponer detalles internos.
- Estaciones: se leen del catálogo `estaciones`; la estación es opcional (solo materiales con asignación la muestran).
- QR: un único QR por material (número de parte), sin agrupar por diseño.

## Contexto portable
- Leer `Documentacion de Analisis/Documentacion de Analisis Actualizada/CONTEXTO_PARA_KILO.md` al iniciar: resume stack, rutas, puertos, comandos, tablas clave, decisiones, restricciones y pendientes.
- Actualizar ese archivo cuando cambie algo estructural.
