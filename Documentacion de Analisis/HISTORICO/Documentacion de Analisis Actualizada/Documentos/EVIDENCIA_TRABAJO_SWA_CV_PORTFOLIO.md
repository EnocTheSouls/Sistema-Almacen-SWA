# SWA — Versión CV y portafolio

**Documento derivado de:** `EVIDENCIA_TRABAJO_SWA.md` (v2.0 verificada)
**Fecha:** 2026-12-08
**Uso:** CV, LinkedIn y portafolio profesional.

> **Nota de confidencialidad.** Esta versión omite nombres de clientes, programas automotrices, plantas, personas y cualquier dato operativo sensible. Las cifras técnicas provienen del repositorio y son verificables. La calificación 9.0/10 es una autoevaluación interna, no una certificación externa.

---

## Destacados

| # | Elemento | Descripción |
|---|---|---|
| **1** | **PDF resumido de SWA** | Documento técnico condensado (arquitectura, modelo de datos, casos de uso, API, seguridad) listo para compartir. |
| **2** | **Repositorio GitHub** | Código completo del sistema (backend .NET 10, frontend React 19, SQL, CI/CD, docs). Privado — acceso bajo solicitud. |
| **3** | **Publicación: De Excel y papel a sistema completo** | Artículo explicando el proceso: cómo modelé la operación real sin requisitos formales, las decisiones de arquitectura, seguridad, importaciones masivas, QR, SignalR y despliegue en ~3 meses. |

---

## Parte 1 — CV (resumen profesional)

### Perfil

Desarrollador full-stack con experiencia en el diseño y la entrega de sistemas empresariales de punta a punta: análisis funcional, arquitectura, base de datos, frontend, backend, seguridad, despliegue y soporte. Trabajo cómodo en contextos sin requisitos formales, traduciendo la operación real a reglas, datos y software en producción.

### Logros clave

- Diseñé y desarrollé de forma autónoma un **sistema web de gestión de almacén** (React 19 + TypeScript + Vite / .NET 10 / MySQL 8) para digitalizar una operación basada en Excel y papel.
- Entregué **145 endpoints REST**, **57 tablas** relacionales con claves foráneas reales y **~77,800 líneas** de código propio en **~3 meses** (121 commits).
- Implementé importaciones masivas de Excel (planes semanales, kits de producción y BOM), generación de **QR/etiquetas** y notificaciones en tiempo real con **SignalR**.
- Endurecí la seguridad: **JWT** estricto, autorización por roles, rate limiting, cabeceras HSTS/CSP, auditoría y manejo global de errores sin filtrar detalles internos.
- Monté **CI/CD** con GitHub Actions, observabilidad con **Serilog**, health checks, `X-Correlation-Id` y métricas **Prometheus/Grafana**, más despliegue con Docker, nginx y systemd.
- Asumí **análisis de negocio, arquitectura, DBA y soporte** sin levantamiento formal de requisitos ni backlog priorizado.
- Producí documentación técnica y funcional reutilizable (arquitectura, modelo de datos, casos de uso, API y operación).

### Stack

**Backend:** C#, .NET 10, ASP.NET Core, Minimal APIs, SignalR, JWT, MySqlConnector, Dapper, Serilog, ClosedXML, ZXing, xUnit.
**Frontend:** React 19, TypeScript, Vite, React Router, Axios, Vitest, Testing Library, Playwright, oxlint.
**Datos:** MySQL 8, diseño relacional, FKs, índices, scripts versionados, respaldos.
**Operación:** Docker Compose, nginx, systemd, Prometheus, Grafana, GitHub Actions.

### Experiencia

**Desarrollador Full-Stack — Sistema Web de Almacén (SWA)**
`[COMPLETAR: empresa]` · `[COMPLETAR: fechas laborales]` · `[COMPLETAR: modalidad]`

- Desarrollo full-stack y evolución de un sistema interno usado para catálogos, BOM, plan semanal de materiales, solicitudes, surtido, plan diario, inventario, QR y auditoría.
- Análisis funcional y diseño de datos a partir de la operación real, sin analista ni requisitos formales.
- Seguridad, pruebas, CI/CD, observabilidad, despliegue y soporte a usuarios.
- Documentación técnica y transferencia de conocimiento.

### Educación y certificaciones

`[COMPLETAR]`

---

## Parte 2 — Portafolio (caso de estudio)

### Resumen

SWA es un sistema de almacén de tres capas para una operación de manufactura. Reemplazó procesos en Excel y papel por un flujo centralizado con trazabilidad, importaciones masivas, escaneo, notificaciones en tiempo real y auditoría.

### El problema

- La operación dependía de hojas de cálculo y registros en papel.
- No había una fuente única de información ni trazabilidad confiable.
- Los flujos no estaban documentados y no existía un alcance formal.
- Las decisiones funcionales (cómo surtir, cómo consumir, cómo relacionar proyectos/familias/arneses) recaían en desarrollo.

### Mi rol y restricciones

Actué como único responsable técnico: análisis, arquitectura, base de datos, frontend, backend, seguridad, despliegue y soporte. Las restricciones principales fueron la ausencia de requisitos formales, de analista funcional y de un backlog priorizado, además de un plazo de aproximadamente tres meses.

### La solución

- **Arquitectura por capas:** Endpoints → Services → Repositories → MySQL.
- **Frontend SPA:** 15 páginas, rutas protegidas por autenticación y rol, carga diferida.
- **Backend:** 145 endpoints, 12 servicios de negocio, 22 repositorios, 52 DTOs.
- **Datos:** 57 tablas con jerarquía `proyectos → familias → arneses → BOM → materiales` y tablas de soporte para plan diario, kits, inventario y auditoría.
- **Integraciones:** importación de Excel con ClosedXML, QR con ZXing, SignalR para tiempo real.
- **Operación:** Docker Compose, nginx, systemd, Prometheus y Grafana.

### Decisiones técnicas clave

1. **SQL directo y parametrizado** para control fino del rendimiento y del modelo; migración gradual a Dapper (piloto en 2 repositorios).
2. **Minimal APIs agrupadas por dominio** para mantener 145 endpoints legibles y cerca de su módulo.
3. **JWT con `ClockSkew = 0`** y policies por rol para separar administración, operación y consulta.
4. **Importaciones en staging** antes de impactar las tablas finales, para validar y reprocesar sin corromper datos.
5. **Observabilidad desde el inicio:** logs estructurados, health checks y correlation ID para diagnosticar incidencias en producción.

### Seguridad y calidad

- Autenticación JWT, contraseñas con `PasswordHasher` (PBKDF2), anti-enumeración en login.
- 93 puntos de autorización; único endpoint anónimo: login.
- Rate limiting, CORS restringido, límite de request de 15 MB, HSTS/CSP en producción.
- Auditoría en base de datos y manejo global de errores.
- xUnit, Vitest, Testing Library y Playwright; CI con GitHub Actions.

### Resultados verificables

| Indicador | Valor |
|---|---|
| Periodo | 2026-09-11 → 2026-12-04 |
| Duración | ~3 meses |
| Commits | 121 |
| Endpoints | 145 |
| Tablas | 57 |
| Líneas de código propio | ~77,800 |
| Pruebas unitarias ejecutadas | 2/2 backend, 3/3 frontend |
| Documentos de análisis | 49 |

### Limitaciones y aprendizajes

- La ausencia de requisitos formales obliga a documentar supuestos y validar seguido con los usuarios.
- Un solo autor implica riesgo de bus factor; la documentación y la transferencia son parte del entregable.
- El rate limiting global (no particionado por IP) y la revocación de tokens en memoria son mejoras identificadas.
- Las pruebas de integración y E2E deben crecer antes de escalar el sistema.
- Sin línea base de negocio no se deben prometer porcentajes de ahorro; hay que medirlos.

### Artefactos

- Repositorio privado: `[COMPLETAR: ¿puede mostrarse?]`
- Demo con datos ficticios: `SWA-Demo`
- Documentación: arquitectura, modelo de datos, casos de uso, contratos de API y guía de operación.

### Qué haría después

1. Completar la migración a Dapper/EF Core.
2. Pruebas de integración con Testcontainers y CI bloqueante.
3. Rate limiting particionado por IP y revocación de tokens persistente.
4. Medir línea base operativa y demonstrar impacto cuantitativo.
5. Endurecer el frontend (cookies `HttpOnly` + CSRF si se migra de `localStorage`).

---

## Parte 3 — Variantes listas para usar

### LinkedIn (versión corta)

> Desarrollé de punta a punta un sistema de gestión de almacén (React 19 + .NET 10 + MySQL 8) que digitalizó una operación basada en Excel y papel: 145 endpoints, 57 tablas, importaciones Excel, QR, SignalR y seguridad JWT. Asumí análisis, arquitectura, DBA, CI/CD y soporte, y lo entregué en ~3 meses con 121 commits y documentación técnica completa.

### LinkedIn (versión orientada a impacto)

> Único responsable técnico de un sistema empresarial de almacén durante ~3 meses: análisis funcional sin requisitos formales, arquitectura de tres capas, 57 tablas relacionales y 145 endpoints. Implementé seguridad por roles, auditoría, observabilidad y CI/CD. El reto no fue solo programar: fue convertir una operación en Excel y papel en reglas, datos y software mantenible.

### Respuesta a «cuéntame de un proyecto difícil»

> El reto fue construir un sistema crítico de almacén sin requisitos formales, sin analista y con un solo desarrollador. Empecé modelando el dominio real (proyectos, familias, arneses, BOM y materiales) y validando con los usuarios. Priorizé entregar flujos completos con trazabilidad y seguridad antes que pantallas aisladas. Documenté supuestos y decisiones sobre la marcha. El resultado fue un sistema en operación con 145 endpoints, 57 tablas, importaciones masivas, QR, tiempo real y observabilidad, entregado en unos tres meses.

### Preguntas de entrevista con evidencia

- **¿Cómo manejas la ambigüedad?** Modelé el dominio y documenté supuestos; las decisiones funcionales están en la sección 11 del documento de evidencia.
- **¿Cómo garantizas seguridad?** JWT estricto, 93 autorizaciones, rate limiting, CSP/HSTS, auditoría y errores sin detalles internos.
- **¿Cómo aseguras calidad?** Pruebas xUnit/Vitest/Playwright, CI, build reproducible, lint y observabilidad.
- **¿Qué mejorarías?** Migración a Dapper/EF, rate limiting por IP, revocación persistente, más integración/E2E y métricas de negocio.
