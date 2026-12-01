# Auditoría técnica y de seguridad — SWA (2026)

## 1. Calificación: 9.0 / 10

| Criterio | Nota | Comentario |
|---|---|---|
| Arquitectura | 9 | 3 capas claras; separación Endpoints/Services/Data |
| Seguridad | 8.5 | JWT estricto, rate limit, CORS, cabeceras, roles |
| Datos | 8 | SQL parametrizado (393 AddWithValue, 0 interpolado) |
| Calidad | 8 | ProblemDetails, versionado, async consistente |
| Pruebas | 7 | xUnit + Vitest (base) |
| Frontend | 8 | ErrorBoundary, tests, build reproducible |
| DevOps | 8 | CI/CD (pendiente desarchivar repo) |
| Observabilidad | 9 | Serilog, health, correlation ID |
| Documentación | 9 | Arquitectura, ER, flujos, FK reales |

## 2. Medidas de seguridad implementadas
- Autenticación JWT (issuer/audience/lifetime, ClockSkew 0).
- Autorización por roles (policies Admin/Operativo/Lectura).
- Rate limit en login (5/min por IP).
- CORS restringido por origen/puerto.
- Límite de tamaño de request (10 MB).
- Manejo global de errores sin exponer detalles internos.
- Cabeceras: X-Content-Type-Options, X-Frame-Options, Referrer-Policy,
  Permissions-Policy, HSTS y CSP en producción.
- Secretos fuera de `appsettings.json` (variables de entorno).
- Bitácora de acciones (`bitacora`).

## 3. Recomendaciones pendientes
- Migrar acceso a datos a Dapper/EF Core (P3).
- Pruebas de integración con Testcontainers.
- Rotación de secretos y política de contraseñas.
- Desarchivar el repositorio para habilitar CI.
- Revisar CSRF si se migra a cookies (hoy JWT en localStorage).

## 4. Herramientas
- Backend: .NET 10, ASP.NET Core, SignalR, JWT, MySqlConnector, Serilog, ClosedXML, ZXing.
- Frontend: React 19, TypeScript, Vite, oxlint, Vitest, Testing Library.
- Calidad/CI: xUnit, GitHub Actions.
- BD: MySQL 8, scripts versionados en `SQL/`.

## 5. Conclusión
Base sólida, segura y documentada, por encima del promedio para un sistema interno.
Con P3 y pruebas de integración, alcanza ~9.5/10.