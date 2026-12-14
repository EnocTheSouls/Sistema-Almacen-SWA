# DOCUMENTACION TECNICA - SISTEMA WEB DE ALMACEN (SWA)

Version: 1.0
Fecha: 04/12/2026
Stack: .NET 10 (API REST) + React 19 + TypeScript + Vite + MySQL 8

================================================================================
1. ARQUITECTURA
================================================================================

1.1 Vista general
--------------------------------------------------------------------------------

  [Navegador / iPad]
          |
          v
  [nginx :443]  -- TLS, reverse proxy, cabeceras de seguridad
          |
          v
  [API .NET 10 :5042]  -- Minimal APIs + Controllers
          |
          +--> [MySQL 8 :3306]  (almacen_db)
          |
          +--> [Hub SignalR /hubs/notificaciones]  (tiempo real)

1.2 Capas del backend
--------------------------------------------------------------------------------

  Endpoints/ + Features/     Definicion de rutas HTTP (Minimal APIs)
          |
  Services/                  Logica de negocio (importaciones, JWT, IPS)
          |
  Data/ + Dtos/              Acceso a datos (MySqlConnector + Dapper)
          |
  Models/                    Entidades y DTOs
          |
  Migrations/                Migraciones (FluentMigrator)
          |
  Hubs/                      SignalR (notificaciones)
          |
  Templates/                 Plantillas Excel (IPS)

1.3 Carpetas del backend
--------------------------------------------------------------------------------

  Controllers/    Controladores MVC (convive con Minimal APIs)
  Data/           Repositorios y factoria de conexiones
  Dtos/           Objetos de transferencia
  Endpoints/      Endpoints por modulo
  Features/       Modulos verticales (PlanDiario)
  Hubs/           Hub de notificaciones
  Migrations/     Migraciones de esquema
  Models/         Entidades
  Services/       Servicios (importacion, seguridad, exportacion)
  Templates/      Plantillas

1.4 Stack del frontend
--------------------------------------------------------------------------------

  React 19 + TypeScript + Vite
  React Router (rutas)
  Axios (cliente HTTP)
  SignalR client (tiempo real)
  Vitest + jsdom (pruebas)

================================================================================
2. DEPENDENCIAS PRINCIPALES
================================================================================

  ASP.NET
    Microsoft.AspNetCore.Authentication.JwtBearer  10.0.12
    Microsoft.AspNetCore.OpenApi                   10.0.12
    AspNetCore.HealthChecks.MySql                  8.0.0
    prometheus-net.AspNetCore                      8.2.1
    Serilog.AspNetCore                             10.0.0
    Swashbuckle.AspNetCore.SwaggerUI               7.3.1

  Datos
    MySqlConnector                                 2.6.2
    Dapper                                         2.1.66
    FluentMigrator / Runner.MySql                  5.0.0

  Archivos
    ClosedXML                                      0.105.1
    DocumentFormat.OpenXml                         3.5.1
    ZXing.Net.Bindings.SkiaSharp                   0.16.24

  Nube
    Azure.Extensions.AspNetCore.Configuration.Secrets 1.3.0
    Azure.Identity                                 1.12.0

  Pruebas
    xunit                                          2.9.0
    Moq                                            4.20.70
    FluentAssertions                               6.12.0
    Microsoft.AspNetCore.Mvc.Testing               8.0.0

================================================================================
3. MODELO DE DATOS (55 tablas)
================================================================================

3.1 Catalogos
--------------------------------------------------------------------------------
  roles, usuarios, proyectos, familias, estaciones, zonas, racks, ubicaciones
  materiales, arneses, lineas_produccion

3.2 BOM e importaciones
--------------------------------------------------------------------------------
  bom, bom_detalle, importaciones_bom, importacion_bom_detalle
  staging_bom, importaciones_5mf, staging_5mf, equivalencia_familia_5mf
  importaciones_mrp, requerimientos_mrp
  importacion_pics, material_kit, material_kit_movimiento

3.3 Plan diario y surtido
--------------------------------------------------------------------------------
  plan_semanal_arnes, plan_semanal_arnes_detalle, plan_semanal_surtido
  plan_diario_arnes, plan_diario_consumos, plan_diario_incidencias
  plan_diario_pics, plan_diario_posposiciones, plan_diario_posposicion_historial
  plan_diario_aplicaciones_linea, plan_diario_completado
  surtidomrpsecuencia, surtidomrpsesion, surtidomrpescaneo, surtidomrpalerta

3.4 Inventario
--------------------------------------------------------------------------------
  inventario, inventario_linea, inventario_linea_movimientos
  movimiento_inventario, saldo_material_estacion, material_estacion
  material_asignado_proyecto, material_conversion

3.5 Solicitudes
--------------------------------------------------------------------------------
  solicitudes, solicitud_detalle, solicitud_surtido_registro, estado_solicitud

3.6 Diseno y trazabilidad
--------------------------------------------------------------------------------
  cambios_diseno, cambios_diseno_detalle, cambios_diseno_material
  transiciones_diseno, bitacora

3.7 Relaciones
--------------------------------------------------------------------------------
  zona_proyecto

3.8 Tablas clave y proposito
--------------------------------------------------------------------------------

  usuarios                  Credenciales, rol y estado del usuario
  material_kit              Kits fisicos PICS (estado, cantidad, serial)
  requerimientos_mrp        Necesidad semanal MRP (reqd_qty, fecha_eta)
  bom_detalle               Componentes del BOM (cantidad_requerida)
  plan_semanal_arnes        Sets planeados por semana y arnes
  plan_diario_consumos      Consumos registrados por escaneo
  inventario_linea          Saldo en linea (solo lectura)
  plan_diario_posposiciones Posposiciones y su historial
  bitacora                  Auditoria de acciones

================================================================================
4. CONTRATOS DE API
================================================================================

4.1 Convenciones
--------------------------------------------------------------------------------

  Base URL: /api
  Autenticacion: header  Authorization: Bearer <JWT>
  Content-Type: application/json (multipart/form-data en importaciones)
  Errores: application/problem+json
  CORS: origenes configurados en CORS_ORIGINS
  Rate limit: 5 req/min en /api/auth/login

4.2 Autenticacion
--------------------------------------------------------------------------------

POST /api/auth/login
  Request:
    { "nombreUsuario": "admin", "password": "..." }
  Response 200:
    { "token": "<jwt>", "usuario": { "idUsuario": 1, "nombre": "...", "rol": "ADMINISTRADOR" } }
  Errores: 401 credenciales invalidas, 429 bloqueo temporal

POST /api/auth/logout
  Response 204. Revoca el jti del token.

GET /api/auth/me
  Response 200: claims del token (id, nombre, rol).

PUT /api/auth/cambiar-password
  Request: { "passwordActual": "...", "passwordNueva": "..." }

POST /api/auth/reset-password/{id}
  Response 200: { "passwordTemporal": "..." }  (auditado en bitacora)

4.3 Plan diario
--------------------------------------------------------------------------------

GET /api/plan-diario/materiales?fecha=2026-12-04&proyecto=RIVIAN&familia=IP+8506&idArnes=761
  Response 200:
    [
      {
        "idBomDetalle": 21794,
        "numeroParte": "09929406",
        "descripcion": "WH01491129B1375",
        "planDiario": 380,
        "consumido": 0,
        "pendiente": 380,
        "enLinea": 0,
        "estado": "PENDIENTE"
      }
    ]

POST /api/plan-diario/validar-serial
  Request: { "idBomDetalle": 21794, "serialKit": "KITS69902555" }
  Response 200: { "valido": true, "mensaje": "..." }

POST /api/plan-diario/escanear
  Request:
    {
      "idBomDetalle": 21794,
      "serialKit": "KITS69902555",
      "proyecto": "RIVIAN",
      "familia": "IP 8506",
      "fechaSurtido": "2026-12-04",
      "idUsuario": 1,
      "modoPrueba": false
    }
  Response 200:
    {
      "exitoso": true,
      "consumido": 380,
      "pendiente": 0,
      "enLinea": 20,
      "mensaje": "..."
    }
  Regla: aplicado = MIN(cantidadKit, pendientePlan)

POST /api/plan-diario/surtir-tape
POST /api/plan-diario/sin-kit-pics
POST /api/plan-diario/serial-alternativo
POST /api/plan-diario/cerrar
PUT  /api/plan-diario/planes/{idPlanSemanal}/fecha-corrida
GET  /api/plan-diario/fechas-disponibles
GET  /api/plan-diario/arneses
GET  /api/plan-diario/materiales/{idBomDetalle}/disponibilidad-pics
GET  /api/plan-diario/{idBomDetalle}/seriales

4.4 Posposiciones
--------------------------------------------------------------------------------

POST /api/plan-diario/posposiciones
POST /api/plan-diario/posposiciones/resolver      (ADMINISTRADOR)
POST /api/plan-diario/posposiciones/reactivar     (ADMINISTRADOR)
GET  /api/plan-diario/posposiciones/pendientes

4.5 Importaciones
--------------------------------------------------------------------------------

POST /api/mrp/importar            multipart/form-data  (archivo MRP)
POST /api/material-kits/importar  multipart/form-data  (archivo PICS)
POST /api/bom/importar            multipart/form-data
POST /api/5mf/importar            multipart/form-data
POST /api/materiales/importar-estaciones

GET  /api/mrp/requerimientos
GET  /api/mrp/filtros
GET  /api/bom/historial
GET  /api/5mf/cambios
GET  /api/5mf/historial

4.6 Catalogos (CRUD)
--------------------------------------------------------------------------------

  /api/usuarios     GET, GET/{id}, POST, PUT/{id}
  /api/roles        GET, GET/{id}, POST, PUT/{id}, DELETE/{id}
  /api/proyectos    GET, GET/{id}, POST, PUT/{id}, DELETE/{id}
  /api/familias     GET, GET/{id}, POST, PUT/{id}, DELETE/{id}
  /api/estaciones   GET, GET/{id}, GET/familia/{id}, POST, PUT/{id},
                    PATCH/{id}/estado, DELETE/{id}
  /api/materiales   GET, GET/{id}, GET/numero-parte/{np}, POST, PUT/{id},
                    PATCH/{id}/estado, DELETE/{id}
  /api/arneses      GET, GET/{id}, POST, PUT/{id}
  /api/inventario   GET, GET/{id}, POST/entrada, POST/salida
  /api/solicitudes  GET, GET/{id}, POST, PATCH/{id}/estado,
                    POST/{id}/surtir, DELETE/{id}/materiales/{idDetalle}

4.7 Salud y metricas
--------------------------------------------------------------------------------

GET /health           API + MySQL
GET /health/ready     Disponibilidad (incluye BD)
GET /health/live      Proceso vivo
GET /metrics          Prometheus (ADMINISTRADOR)
GET /version          Version del sistema

================================================================================
5. SEGURIDAD
================================================================================

5.1 Autenticacion
--------------------------------------------------------------------------------

  JWT firmado con HMAC-SHA256 (clave en configuracion/Key Vault).
  Claims: sub, unique_name, nameidentifier, name, role, idRol, jti, exp.
  Validacion: issuer, audience, expiracion, ClockSkew = 0.
  Revocacion: almacen en memoria por jti + purga periodica (5 min).
  Logout: revoca el jti actual.

5.2 Autorizacion
--------------------------------------------------------------------------------

  Roles: ADMINISTRADOR, SUPERVISOR, OPERADOR, CONSULTA.
  Políticas: "Admin" y "Operativo".
  Todas las rutas /api/plan-diario y /api/solicitudes exigen autenticacion.
  /metrics y /api/database/test restringidos a ADMINISTRADOR.

5.3 Controles aplicados
--------------------------------------------------------------------------------

  - Cabeceras: X-Content-Type-Options, X-Frame-Options DENY,
    Referrer-Policy, Permissions-Policy, CSP.
  - CORS con origenes explicitos y AllowCredentials.
  - Rate limiting por IP en login (5/min).
  - Bloqueo progresivo por usuario (5/15/30 min).
  - Contraseñas hasheadas (PasswordHasher).
  - Consultas SQL parametrizadas (MySqlConnector).
  - Tokens no se registran en consola en produccion.
  - Archivos de respaldo y credenciales fuera del repositorio.

5.4 Pendientes de seguridad
--------------------------------------------------------------------------------

  - Token en localStorage (migrar a cookie HttpOnly).
  - Bloqueo por usuario en memoria (persistir).
  - reset-password devuelve la temporal (requiere cambio obligatorio).

================================================================================
6. DESPLIEGUE
================================================================================

6.1 Requisitos
--------------------------------------------------------------------------------

  .NET SDK 10
  Node.js + npm
  MySQL 8
  nginx (produccion)

6.2 Variables de entorno
--------------------------------------------------------------------------------

  DB_CONNECTION_STRING   Cadena de conexion MySQL
  JWT_KEY                Clave de firma (>= 32 caracteres)
  JWT_ISSUER             Emisor del token
  JWT_AUDIENCE           Audiencia del token
  CORS_ORIGINS           Origenes permitidos
  ASPNETCORE_ENVIRONMENT Development | Production

6.3 Comandos
--------------------------------------------------------------------------------

  Backend
    dotnet build Backend/SistemaAlmacen.Api/SistemaAlmacen.Api.csproj
    dotnet run   --project Backend/SistemaAlmacen.Api/SistemaAlmacen.Api.csproj
    dotnet publish -c Release

  Frontend
    cd Frontend/sistema-almacen-web
    npm install
    npm run dev
    npm run build
    npm run lint
    npm test

  Base de datos
    SOURCE SQL/almacen_db_v1.sql;
    SOURCE SQL/almacen_db_v2.sql;
    SOURCE SQL/almacen_db_v3.sql;
    SOURCE SQL/almacen_db_v5_completo.sql;

6.4 Docker
--------------------------------------------------------------------------------

  docker compose up -d
  Servicios: db (MySQL), backend (API), prometheus, grafana.
  Puertos de infraestructura limitados a 127.0.0.1.

6.5 nginx (produccion)
--------------------------------------------------------------------------------

  TLS en 443, proxy /api y /hubs al backend 127.0.0.1:5042,
  cabeceras de seguridad, compresion gzip.

================================================================================
7. PRUEBAS
================================================================================

  Backend:  dotnet test  (xunit, 7/8 - 1 requiere BD)
  Frontend: npm test     (Vitest, 3/3)

  Cobertura actual: componentes base, formatos, ErrorBoundary,
  integracion de salud.

================================================================================
8. LIMITACIONES CONOCIDAS
================================================================================

  1. Importacion MRP inserta por lote de 500 (optimizada desde 1 por fila).
  2. El plan diario se calcula del MRP (reqd_qty) y del BOM seleccionado.
  3. La tabla del plan se auto-refresca cada 30 s con la pestana visible.
  4. Al completar un material, el modal cierra y la tabla vuelve a la pagina 1.
  5. No hay migracion de datos automatica entre versiones de esquema.

================================================================================
FIN DEL DOCUMENTO
================================================================================