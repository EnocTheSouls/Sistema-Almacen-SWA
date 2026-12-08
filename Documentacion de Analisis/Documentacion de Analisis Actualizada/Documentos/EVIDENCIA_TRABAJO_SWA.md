# Evidencia de Trabajo — Sistema Web de Almacén (SWA)

**Versión:** 2.0 — verificada contra el repositorio
**Fecha de elaboración original:** 2026-12-02
**Fecha de verificación técnica:** 2026-12-08
**Autor:** Desarrollo SWA
**Propósito:** Documentar de forma verificable el trabajo realizado, el alcance asumido y el valor aportado. Sirve como respaldo para conversaciones de rol, compensación y reconocimiento, y como material de portafolio/CV.

> **Nota de verificación.** Las cifras de este documento se contrastaron contra el código fuente, el historial Git y los scripts SQL del repositorio `Sistema-Almacen-SWA`. Se distingue explícitamente entre hechos verificables (`[Verificado]`), afirmaciones del autor no comprobables desde el repositorio (`[Declarado]`) y datos que deben completarse (`[COMPLETAR]`). Las cifras anteriores que resultaron imprecisas se corrigen en la sección 15.

---

## 0. Ficha de identificación

| Campo | Valor |
|---|---|
| Proyecto | Sistema Web de Almacén (SWA) |
| Organización / planta | `[COMPLETAR: nombre de la empresa y planta]` |
| Área | `[COMPLETAR: Almacén / Abastecimiento / TI]` |
| Puesto o rol formal | `[COMPLETAR: título contractual]` |
| Rol de facto | Desarrollo full-stack, análisis funcional, arquitectura, base de datos y soporte |
| Periodo del proyecto | 2026-09-11 a 2026-12-04 según historial Git (`[COMPLETAR: fecha laboral de inicio y fin]`) |
| Duración | ~12 semanas (≈ 2.8 meses) |
| Equipo | `[COMPLETAR: integrantes y si hubo supervisión técnica]` |
| Repositorio | `https://github.com/EnocTheSouls/Sistema-Almacen-SWA` (rama `main`) |
| Commit de referencia | `8edb6d5` (2026-12-04) |
| Primer commit | `559831c` (2026-09-11) |
| Total de commits | 121 |
| Usuarios / alcance operativo | `[COMPLETAR: número de usuarios, turnos o volumen mensual]` |

**Cómo usar este documento.** Para una conversación de rol o compensación conviene llevar: (1) esta ficha, (2) la matriz de evidencia de la sección 9, (3) una demo funcional y (4) dos o tres capturas del sistema operando. Las secciones 1, 10 y 12 resumen el argumento en menos de cinco minutos de lectura.

---

## 1. Resumen ejecutivo

SWA es un sistema de gestión de almacén de tres capas —React 19 + TypeScript + Vite / API REST .NET 10 / MySQL 8— con notificaciones en tiempo real mediante SignalR. Se desarrolló de forma prácticamente autónoma en un periodo de **~3 meses** (121 commits entre el 11 de septiembre y el 4 de diciembre de 2026), asumiendo de facto los roles de desarrollo full-stack, análisis de negocio, arquitectura, base de datos y soporte, **sin un levantamiento formal de requisitos, sin reuniones de definición de alcance y sin documentación inicial previa**. La operación previa trabajaba en Excel y papel.

El sistema comprende **145 endpoints REST**, **57 tablas** con claves foráneas reales, **~77,800 líneas de código propio** (backend + frontend), autenticación JWT endurecida, autorización por roles, auditoría, importaciones masivas de Excel (5MF, PICS, BOM), generación de QR/etiquetas, plan diario de surtido con escaneo y un pipeline de CI/CD con observabilidad.

**Autoevaluación técnica documentada (auditoría interna del 2026-11-27): 9.0 / 10.** Es una evaluación interna por criterios, no una certificación externa; se detalla en la sección 8.4.

---

## 2. Situación inicial (antes)

- Procesos de almacén en **Excel y papel**.
- Sin sistema centralizado de información.
- Sin flujos de trabajo definidos formalmente.
- Sin requisitos documentados ni alcance acotado por la organización.
- Sin métricas de línea base (tiempos de surtido, errores de captura, exactitud de inventario).

---

## 3. Alcance y roles asumidos

| Rol asumido | Qué implicó en la práctica | Evidencia |
|---|---|---|
| Desarrollo full-stack | Frontend React, API .NET, integración y despliegue | 157 archivos `.cs` y 156 archivos `.ts/.tsx` de código |
| Análisis de negocio | Traducir la operación real (Excel/papel) a reglas y flujos sin analista funcional | Modelo de datos y flujos de las secciones 5 y 6 |
| Arquitectura | Capas Endpoints → Services → Repositories → MySQL, contratos, caché, SignalR | Estructura del backend y `README.md` |
| Base de datos / DBA | Diseño relacional, FKs, scripts versionados, índices, respaldos | `SQL/` (v1 a v6 + scripts de mantenimiento) |
| Seguridad | JWT, roles, rate limiting, cabeceras, secretos, auditoría | Sección 7 |
| DevOps / soporte | CI, contenedores, nginx, systemd, Prometheus/Grafana, atención de incidencias | `docker-compose.yml`, `deploy/`, `monitoring/`, `.github/` |
| Documentación | Documentación técnica y funcional retrospectiva | 49 archivos en `Documentacion de Analisis/` |

**Punto clave para la conversación:** el trabajo no fue «hacer pantallas». Incluyó definir cómo se surte y consume material, cómo se relacionan proyectos/familias/arneses, cómo se interpretan BOM y 5MF y cómo se garantiza trazabilidad; es decir, **desarrollo + análisis + arquitectura + DBA + soporte**.

---

## 4. Qué se construyó

### 4.1 Arquitectura

```
React 19 + TypeScript + Vite (SPA)
              │  REST /api  +  SignalR /hubs/notificaciones
              ▼
ASP.NET Core .NET 10
  Endpoints → Services → Repositories → MySQL 8
              │
              ├─ JWT + policies por rol
              ├─ Serilog + /health + X-Correlation-Id
              └─ Prometheus /metrics (protegido)
```

### 4.2 Frontend

- SPA con **React 19 + TypeScript + Vite**, 165 archivos en `src/` (156 de código `.ts/.tsx`, ~38,400 líneas).
- **15 páginas** y **14 rutas** con carga diferida (`lazy`), guardas de autenticación (`ProtectedRoute`) y de rol (`RoleRoute`).
- **6 dominios funcionales**: catálogos, dashboard, materiales, proyectos, solicitudes y surtido MRP.
- Componentes de plan diario: tabla, escáner, selector de fechas, modal de escaneo, secuencia de surtido y gráfica de avance.
- `oxlint` para lint; Vitest + Testing Library; Playwright para E2E.
- Exportación/regeneración de QR desde la tabla de materiales.

### 4.3 Backend

| Elemento | Cantidad verificada |
|---|---|
| Archivos fuente `.cs` (sin `obj/bin/publish`) | 157 |
| Líneas de código backend | ~39,400 |
| Archivos de endpoints | 24 en `Endpoints/` + 2 en `Features/PlanDiario/` |
| Endpoints REST registrados | **145** (86 GET, 36 POST, 13 PUT, 3 PATCH, 7 DELETE) |
| Grupos de rutas (`MapGroup`) | 25 |
| Servicios de negocio | 12 + 3 clases de apoyo (configuración JWT, caché de catálogos, revocación de tokens) |
| Repositorios | 22 + 1 fábrica de conexión |
| Modelos | 29 archivos (entidades y resultados de importación) |
| DTOs | 52 archivos |
| Hubs SignalR | 1 (`/hubs/notificaciones`) |

- Importaciones masivas con **ClosedXML**: 5MF (Rivian/Stellantis), PICS y BOM.
- Generación de QR/etiquetas con **ZXing**: un QR por material (número de parte), sin agrupar por diseño.
- Acceso a datos con **MySqlConnector** y SQL parametrizado; migración a Dapper iniciada como piloto en 2 de 22 repositorios.

### 4.4 Base de datos

- Modelo relacional en **MySQL 8** (`almacen_db`) con **57 tablas** y claves foráneas reales.
- Jerarquía principal: `proyectos → familias → arneses → bom → bom_detalle → materiales`.
- Tablas de soporte: estaciones, `material_estacion`, `saldo_material_estacion`, `inventario_linea`, `plan_diario_*`, `requerimientos_mrp`, `material_kit`, `importaciones_*`, `equivalencia_familia_5mf`, `staging_*`, `bitacora`, etc.
- Esquema versionado en `SQL/` (`almacen_db_v1.sql` … `almacen_db_v6_historial_5mf.sql`) más scripts de limpieza y respaldo.

---

## 5. Módulos y funcionalidades entregadas

| Módulo | Backend | Dónde se usa en el frontend | Estado |
|---|---|---|---|
| Autenticación | Login JWT, revocación, rate limit | `/login`, `/sesion-expirada` | Terminado |
| Catálogos | Proyectos, familias, arneses, estaciones, zonas, racks, ubicaciones, roles, usuarios | `/catalogos`, pestañas de proyectos, `/usuarios` | Terminado |
| BOM / diseños | Importación, listas, cambios de diseño, alertas | `/administracion-disenos`, `/cambios-diseno` | Terminado |
| 5MF | Importación Rivian/Stellantis, plan semanal, comparativo por proyecto, alertas | `/cambios-5mf`, `/materiales` | Terminado |
| Solicitudes y surtido | Crear, surtir, consumos, movimientos | `/solicitudes` | Terminado |
| Plan diario MRP | Materiales del día, escaneo, consumos, posposiciones | `/surtido-mrp` | Terminado |
| MRP / kits (PICS) | Importación PICS, requerimientos, kits | `/surtido-mrp` (modales de importación y kits) | Terminado |
| Inventario | Endpoints de material/ubicación/línea y movimientos | Detalle de material y movimientos (sin pantalla dedicada) | Terminado |
| QR / etiquetas | Exportación y regeneración con ZXing | Acciones en la tabla de materiales (sin pantalla dedicada) | Terminado |
| Bitácora / auditoría | Registro de acciones | `/kardex` | Terminado |
| Notificaciones | SignalR | Avisos en la SPA | Terminado |

---

## 6. Flujos clave implementados

- **Autenticación:** login → validación de contraseña con `PasswordHasher` de ASP.NET Core Identity (PBKDF2) → JWT con expiración → revocación por `jti`.
- **Solicitudes:** crear → surtir → `solicitud_surtido_registro` → `movimiento_inventario`.
- **Plan diario:** materiales del día → escaneo/consumos → posposición por día.
- **5MF:** importar → `plan_semanal_arnes` → comparativo por proyecto → alertas.
- **QR:** un QR por material (número de parte).
- **MRP/Kits:** importar MRP/PICS → requerimientos → kits.

---

## 7. Seguridad implementada

| Medida | Implementación verificada |
|---|---|
| Autenticación | JWT con `issuer`, `audience`, `lifetime` y `ClockSkew = 0` |
| Contraseñas | `PasswordHasher<Usuario>` (ASP.NET Core Identity, PBKDF2); **no BCrypt** |
| Anti-enumeración | Hash ficticio para usuarios inexistentes en el login |
| Autorización | 93 usos de `RequireAuthorization`; `AllowAnonymous` solo en login; `/health` y `/version` públicos por diseño |
| Roles | Policies `Admin` (ADMINISTRADOR/ADMIN/SUPERVISOR), `Operativo` (incluye MATERIALISTA/PRODUCCION/SURTIDOR) y `Lectura` (cualquier autenticado) |
| Rate limiting | Login: 5 intentos por minuto en ventana fija, sin cola, respuesta 429. **El limiter es global, no está particionado por IP**, aunque el comentario del código lo describa así |
| CORS | Desarrollo: red local; producción: orígenes desde configuración |
| Límite de request | **15 MB** en Kestrel (`MaxRequestBodySize`) |
| Cabeceras | `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, HSTS y CSP en producción |
| Errores | Manejo global sin exponer SQL, rutas ni detalles internos |
| Secretos | Variables de entorno / user-secrets; no en `appsettings.json` |
| Auditoría | Tabla `bitacora` |
| Revocación de tokens | Almacén en memoria por `jti` + purga cada 5 minutos |

---

## 8. Calidad, pruebas, CI/CD y observabilidad

### 8.1 Pruebas

| Tipo | Herramienta | Cantidad | Resultado de la verificación (2026-12-08) |
|---|---|---|---|
| Unitarias backend | xUnit | 2 | **2/2 aprobadas** (`JwtServiceTests`) |
| Integración backend | xUnit + `WebApplicationFactory` | 6 | Requieren MySQL de prueba; no ejecutadas en esta verificación |
| Unitarias frontend | Vitest + Testing Library | 3 (2 archivos) | **3/3 aprobadas** |
| E2E frontend | Playwright | 18 (4 archivos) | No ejecutadas en esta verificación |

### 8.2 CI/CD

- Dos workflows: `.github/workflows/ci.yml` y `.github/workflows/ci-cd.yml`.
- Backend: restore, build Release, test y publicación de resultados.
- Frontend: `npm ci`, lint, test y build.
- **Matiz importante:** en `ci.yml` el paso de pruebas backend tiene `continue-on-error: true`, por lo que un fallo de pruebas **no bloquea** el pipeline. Es una mejora pendiente.

### 8.3 Observabilidad y operación

- **Serilog** con logging estructurado y `UseSerilogRequestLogging`.
- Salud: `/health`, `/health/ready`, `/health/live`.
- Correlación: `X-Correlation-Id` entrante o generado, propagado al log.
- Métricas Prometheus en `/metrics`, protegidas con policy `Admin`.
- Dashboard de Grafana (`monitoring/grafana-dashboard.json`).
- Despliegue: `docker-compose.yml` (MySQL, backend, frontend, respaldo, Prometheus, Grafana), nginx, unidad systemd y scripts de publicación.

### 8.4 Autoevaluación técnica (auditoría interna 2026-11-27)

| Criterio | Nota |
|---|---|
| Arquitectura | 9.0 |
| Seguridad | 8.5 |
| Datos | 8.0 |
| Calidad | 8.0 |
| Pruebas | 7.0 |
| Frontend | 8.0 |
| DevOps | 8.0 |
| Observabilidad | 9.0 |
| Documentación | 9.0 |
| **Calificación global (según la auditoría)** | **9.0 / 10** |

Fuente: `Documentacion de Analisis/Documentacion de Analisis Actualizada/Documentos/Auditoria_Seguridad_2026.md`. La nota global es la conclusión de la auditoría, no un promedio aritmético de los criterios. Debe presentarse como **autoevaluación interna**, no como certificación externa.

---

## 9. Matriz de evidencia verificable

| # | Afirmación | Evidencia en el repositorio | Resultado |
|---|---|---|---|
| 1 | Stack de tres capas | `package.json`, `SistemaAlmacen.Api.csproj`, `SQL/almacen_db_v5_completo.sql` | Confirmado |
| 2 | 145 endpoints REST | Conteo de `MapGet/Post/Put/Patch/Delete` en `Endpoints/` y `Features/PlanDiario/` | Confirmado |
| 3 | 25 grupos de rutas | `MapGroup` en `Endpoints/` | Confirmado |
| 4 | 57 tablas | `CREATE TABLE` en `almacen_db_v5_completo.sql` | Confirmado |
| 5 | 22 repositorios + fábrica | `Backend/SistemaAlmacen.Api/Data/` | Confirmado |
| 6 | 12 servicios + 3 clases de apoyo | `Backend/SistemaAlmacen.Api/Services/` | Confirmado |
| 7 | 52 DTOs y 29 modelos | `Dtos/` y `Models/` | Confirmado |
| 8 | SignalR en `/hubs/notificaciones` | `Program.cs` y `Hubs/NotificacionHub.cs` | Confirmado |
| 9 | JWT estricto | `Program.cs` (`Validate*`, `ClockSkew = 0`) | Confirmado |
| 10 | Rate limit 5/min | `Program.cs` (`PermitLimit = 5`, ventana de 1 minuto) | Confirmado (limiter **global**, no particionado por IP) |
| 11 | Límite de request | `Program.cs`: 15 MB en Kestrel | Confirmado (corrige el dato previo de 10 MB) |
| 12 | Cabeceras de seguridad | `Program.cs` (nosniff, DENY, Referrer-Policy, Permissions-Policy, HSTS, CSP) | Confirmado |
| 13 | Hash de contraseñas | `Services/PasswordService.cs` usa `PasswordHasher` (PBKDF2) | Confirmado (corrige «BCrypt») |
| 14 | Endpoints protegidos | 93 `RequireAuthorization`; `AllowAnonymous` solo en login | Confirmado |
| 15 | Pruebas existen y ejecutan | xUnit 2/2 y Vitest 3/3 ejecutadas el 2026-12-08 | Confirmado |
| 16 | CI configurado | `.github/workflows/ci.yml` y `ci-cd.yml` | Confirmado (con matiz de `continue-on-error`) |
| 17 | Observabilidad | Serilog, health, correlación y métricas en `Program.cs` | Confirmado |
| 18 | Duración ~3 meses | 121 commits del 2026-09-11 al 2026-12-04 | Confirmado |
| 19 | Calificación 9.0/10 | `Auditoria_Seguridad_2026.md` | Autoevaluación interna |
| 20 | Sistema operando con datos reales | No verificable desde el repositorio | Declarado por el autor |
| 21 | Sin requisitos formales previos | No verificable desde el repositorio | Declarado por el autor |
| 22 | Repositorio archivado | No verificable en este equipo (sin `gh` autenticado) | Pendiente de confirmar |

---

## 10. Métricas del proyecto

| Métrica | Valor |
|---|---|
| Periodo | 2026-09-11 → 2026-12-04 |
| Duración | ~12 semanas (≈ 2.8 meses) |
| Commits | 121 |
| Archivos rastreados por Git | 451 |
| Líneas de código backend | ~39,400 |
| Líneas de código frontend | ~38,400 |
| **Total de código propio** | **~77,800 líneas** (incluye comentarios y líneas en blanco) |
| Endpoints REST | 145 |
| Tablas MySQL | 57 |
| Páginas frontend | 15 |
| Documentos de análisis | 49 archivos |

> Las líneas de código son una medida de magnitud, no de productividad. Lo relevante es la combinación de alcance funcional, seguridad, datos y operación en un solo autor y en ~3 meses.

---

## 11. Decisiones de negocio asumidas sin alcance formal

Al no existir reuniones de definición ni analista funcional, se tomaron decisiones funcionales como:

- Cómo se surte y se consume material.
- Cómo se relacionan proyectos, familias y arneses.
- Manejo de equivalencias (5MF).
- Trazabilidad de inventario.
- Interpretación y procesamiento de BOM y 5MF.
- Reglas de visibilidad y plan diario.
- Priorización implícita de correcciones y mejoras.

Estas decisiones explican por qué el trabajo abarcó **desarrollo + análisis + arquitectura + DBA + soporte**, y no solo implementación.

---

## 12. Impacto y valor aportado

### 12.1 Valor técnico verificable

- Digitalización de una operación basada en Excel y papel.
- Centralización de información y trazabilidad en una base relacional con FKs reales.
- Base técnica escalable: arquitectura por capas, autenticación y autorización, CI, observabilidad y despliegue automatizable.
- Reducción del trabajo manual y de errores de captura por importaciones masivas y validaciones de servidor.

### 12.2 Valor organizacional (declarado)

- Un solo desarrollador cubrió análisis, arquitectura, base de datos, implementación, seguridad, despliegue y soporte.
- Se evitó depender de un proveedor externo o de un equipo completo para poner el sistema en operación.
- Se generó documentación técnica y funcional reutilizable para mantenimiento y transferencia.

### 12.3 Sobre las métricas de impacto

No existe una línea base documentada (tiempos previos, volumen mensual, tasa de error). Por transparencia, **no se inventan porcentajes de ahorro**. Para fortalecer una conversación de compensación se recomienda medir durante 4–8 semanas:

- Tiempo promedio por solicitud/surtido antes y después.
- Número de errores de captura o ajustes de inventario por semana.
- Exactitud de inventario (conteo físico vs sistema).
- Usuarios activos y operaciones registradas por día.
- Incidencias de soporte por semana.

Una vez medidos, estos indicadores pueden agregarse a la sección 12.1 como evidencia cuantitativa.

---

## 13. Limitaciones, riesgos y pendientes

| Tema | Estado actual | Impacto / siguiente paso |
|---|---|---|
| Acceso a datos | SQL directo con MySqlConnector; Dapper solo en 2 de 22 repositorios | Continuar migración (P3) |
| Pruebas de integración | 6 pruebas requieren MySQL; no se ejecutan en esta verificación | Automatizar con Testcontainers |
| CI | Paso de pruebas backend con `continue-on-error: true` | Hacerlo bloqueante |
| Cobertura frontend | 3 pruebas unitarias y 18 E2E | Ampliar casos críticos |
| Revocación de tokens | En memoria; no sobrevive reinicios ni múltiples instancias | Persistir en BD o caché distribuida |
| Rate limiting de login | Limiter global de 5/min: cualquier cliente puede agotar la cuota y bloquear el login de todos | Particionar por IP (`AddPolicy` + `RateLimitPartition`) |
| CORS de desarrollo | Subred fija `172.30.83.*` y puertos 5173/5174 | Parametrizar por configuración para otras redes |
| JWT en `localStorage` | Auditado como riesgo XSS | Evaluar cookies `HttpOnly` + CSRF |
| nginx | No define `client_max_body_size`; el valor por defecto (1 MB) es menor que los 15 MB de Kestrel | Configurarlo antes del despliegue oficial |
| Repositorio / CI | Archivado según el reporte previo; no verificable aquí | Desarchivar y validar el pipeline |
| Demo | Seed incompleto de BOM/solicitudes | Completar para portafolio |
| Requisitos y backlog | Sin levantamiento formal ni backlog priorizado | Documentar acuerdos y prioridades |
| Documentación | Producida de forma retrospectiva | Mantenerla junto con el código |
| Factor bus | Un solo autor principal | Transferencia de conocimiento y manual de traspaso |
| Métricas de impacto | Sin línea base | Instrumentar y medir (sección 12.3) |

---

## 14. Solicitudes adicionales recibidas

- Carga de nuevos roles y responsabilidades además del mantenimiento y desarrollo de SWA.
- Ajustes y correcciones continuas sin un backlog priorizado formalmente.
- Soporte a la operación y atención de incidencias.

---

## 15. Correcciones respecto a la versión 1.0

| Dato en v1.0 | Dato verificado | Acción |
|---|---|---|
| Login con BCrypt | `PasswordHasher` de ASP.NET Core Identity (PBKDF2) | Corregido |
| Rate limit «5/min por IP» | 5/min con limiter global, sin partición por IP | Corregido |
| Límite de request de 10 MB | 15 MB en Kestrel | Corregido |
| ~23 repositorios | 22 repositorios + 1 fábrica | Precisado |
| ~12 servicios | 12 servicios + 3 clases de apoyo | Precisado |
| ~47 DTOs | 52 archivos de DTO | Corregido |
| ~29 entidades | 29 archivos de modelos (entidades y resultados) | Precisado |
| ~24 archivos de rutas | 24 + 2 en `Features/PlanDiario/` | Precisado |
| «Calificación 9.0/10» sin contexto | Autoevaluación interna por criterios | Aclarado |
| «Inventario» y «QR» como pantallas | Funcionalidad de backend y acciones dentro de materiales | Precisado |
| Pendiente P3 «migrar a Dapper/EF» | Piloto Dapper en 2 de 22 repositorios | Actualizado |
| Sin métricas de esfuerzo | 121 commits, ~77,800 líneas, 145 endpoints, 57 tablas | Agregado |
| Sin matriz de evidencia | Sección 9 con 22 afirmaciones verificadas | Agregado |

---

## Anexo A. Comandos de verificación reproducibles

Ejecutar desde la raíz del repositorio.

```powershell
# Periodo y volumen de commits
git log --reverse --format="%ad" --date=short | Select-Object -First 1
git log -1 --format="%ad" --date=short
git rev-list --count HEAD

# Endpoints por verbo
Get-ChildItem Backend/SistemaAlmacen.Api/Endpoints -File |
  Get-Content -Raw |
  Select-String -Pattern 'Map(Get|Post|Put|Patch|Delete)\b' -AllMatches |
  ForEach-Object { $_.Matches.Count }

# Tablas del esquema
Select-String -Path SQL/almacen_db_v5_completo.sql -Pattern 'CREATE TABLE' |
  Measure-Object

# Repositorios y servicios
(Get-ChildItem Backend/SistemaAlmacen.Api/Data -Filter '*Repository.cs').Count
(Get-ChildItem Backend/SistemaAlmacen.Api/Services -Filter '*.cs').Count

# Pruebas
dotnet test Backend/Tests/SistemaAlmacen.Api.Tests/SistemaAlmacen.Api.Tests.csproj
cd Frontend/sistema-almacen-web; npm test

# Líneas de código
Get-ChildItem Backend/SistemaAlmacen.Api -Recurse -File -Filter *.cs |
  Where-Object { $_.FullName -notmatch '\\(obj|bin|publish)\\' } |
  Get-Content | Measure-Object -Line
Get-ChildItem Frontend/sistema-almacen-web/src -Recurse -File -Include *.ts,*.tsx,*.css |
  Get-Content | Measure-Object -Line
```

## Anexo B. Glosario

| Término | Significado |
|---|---|
| 5MF | Reporte/plan semanal de materiales por familia y proyecto (Rivian/Stellantis) |
| BOM | *Bill of Materials*; lista de materiales de un arnés/diseño |
| PICS | Reporte de kits/requerimientos de producción (PICSFR010) |
| MRP | *Material Requirements Planning*; planificación de requerimientos |
| Surtido | Entrega física de materiales contra una solicitud o plan |
| Kit | Conjunto de materiales agrupados para una estación/producción |
| Posposición | Reprogramación de un material del plan diario a otro día |
| JWT | Token firmado usado para autenticar peticiones |
| SignalR | Canal de notificaciones en tiempo real entre API y SPA |

## Anexo C. Checklist para completar antes de usarlo externamente

- [ ] Nombre de la empresa, planta y área.
- [ ] Título contractual y rol formal.
- [ ] Fechas laborales exactas de inicio y fin.
- [ ] Tamaño y composición del equipo; quién supervisaba.
- [ ] Número de usuarios y volumen operativo (solicitudes, materiales, turnos).
- [ ] Métricas de impacto con línea base (sección 12.3).
- [ ] Capturas o demo autorizada (sin datos sensibles).
- [ ] Confirmar si el repositorio puede mostrarse o solo describirse.
- [ ] Sustituir `[COMPLETAR]` y eliminar este anexo en la versión final.

---

**Fin del documento.**
