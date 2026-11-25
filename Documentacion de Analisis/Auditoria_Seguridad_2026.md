# Auditoría de Seguridad — SWA (Sistema de Almacén Web)

**Fecha:** 2026-11-25
**Alcance:** Backend (ASP.NET, `SistemaAlmacen.Api`) y Frontend (React + Vite, `sistema-almacen-web`).
**Método:** Revisión de código (solo lectura) + pruebas de intrusión no destructivas contra la API en ejecución.

---

## 1. Resumen ejecutivo

| # | Severidad | Vulnerabilidad | Zona | Estado |
|---|-----------|----------------|------|--------|
| 1 | Crítica | Endpoints sin autorización (acceso anónimo) | Backend | Corregido |
| 2 | Crítica | Sin HTTPS / redirección desactivada | Backend + Frontend | Corregido (prod) |
| 3 | Alta | Reset de contraseña predecible | Backend | Corregido |
| 4 | Alta | Sin rate limiting (fuerza bruta) | Backend | Corregido |
| 5 | Alta | Fuga de detalles internos en errores | Backend | Corregido (parcial) |
| 6 | Media | Token JWT en `localStorage` | Frontend | Pendiente |
| 7 | Media | Token SignalR en query string | Backend | Pendiente |
| 8 | Media | Subida de archivos sin límite de tamaño | Backend | Corregido |
| 9 | Media | JWT de 12h sin revocación | Backend | Pendiente |
| 10 | Baja | CORS de desarrollo amplio | Backend | Aceptable |
| 11 | Alta | `PlanDiarioEndpoints` sin autorización | Backend | Pendiente |
| 12 | Baja | Header `Server: Kestrel` visible | Backend | Pendiente |

**Positivos:** sin inyección SQL (todo parametrizado), sin XSS evidente (no hay `dangerouslySetInnerHTML`/`eval`), clave JWT fuerte (88 chars, en variable de entorno), dependencias actualizadas, login sin enumeración de usuarios.

---

## 2. Detalle de vulnerabilidades y correcciones

### 1. Endpoints sin autorización (CRÍTICA) — Backend
- **Dónde:** `Endpoints/MaterialStationImportEndpoints.cs`, `Endpoints/MaterialBarcodeExportEndpoints.cs`, `Endpoints/IpsExportEndpoints.cs`, `Endpoints/AlertaCambioDisenoEndpoints.cs`, y en `Program.cs` los endpoints `/api/database/test`, `/api/bitacora`, `/api/importaciones-5mf/{id}/errores`.
- **Riesgo:** Cualquier persona sin autenticación podía **modificar** asignaciones de estación (`POST /api/materiales/importar-estaciones`), exportar datos y consultar bitácora/base de datos.
- **Solución aplicada:** Se añadió `RequireAuthorization()` a cada grupo/endpoint. Verificado: ahora devuelven `401` sin token.

### 2. Sin HTTPS (CRÍTICA) — Backend + Frontend
- **Dónde:** `Program.cs` (`app.UseHttpsRedirection()` comentado) y `src/api/apiClient.ts` (URL `http://`).
- **Riesgo:** Tokens y contraseñas viajaban en texto plano (interceptables).
- **Solución aplicada:** `UseHttpsRedirection()` activado **solo en producción** (no rompe desarrollo). Pendiente: desplegar con certificado y usar `https://` en el frontend.

### 3. Reset de contraseña predecible (ALTA) — Backend
- **Dónde:** `Endpoints/AuthEndpoints.cs` (`POST /api/auth/reset-password/{id}`).
- **Riesgo:** Generaba `NOMBREUSUARIO123` (patrón fijo y predecible).
- **Solución aplicada:** Se reemplazó por `GenerarPasswordTemporal()` (14 caracteres aleatorios con `RandomNumberGenerator`).

### 4. Sin rate limiting (ALTA) — Backend
- **Dónde:** `Program.cs` (no existía `AddRateLimiter`).
- **Riesgo:** Fuerza bruta al login sin límite.
- **Solución aplicada:** `AddRateLimiter` con `AddFixedWindowLimiter("login")` (5 intentos/min por IP) + `UseRateLimiter()`; el login usa `.RequireRateLimiting("login")`. Verificado: `429` tras varios intentos.

### 5. Fuga de detalles internos en errores (ALTA) — Backend
- **Dónde:** ~55 respuestas `Results.Problem(... detail: ex.Message ...)` en `Endpoints/*.cs` y `Features/**/*.cs`.
- **Riesgo:** Exponía mensajes de SQL, rutas y detalles internos.
- **Solución aplicada:** Manejador global de excepciones en `Program.cs` (solo producción) que devuelve un 500 genérico; se sanearon 6 respuestas `detail: ex.Message` → mensaje genérico. Los mensajes de **validación** (`mensaje = ex.Message`, importaciones) se conservaron para no romper la UX.

### 6. Token JWT en `localStorage` (MEDIA) — Frontend
- **Dónde:** `src/api/apiClient.ts`, `src/auth/authService.ts`.
- **Riesgo:** Accesible por JavaScript; robo de token ante un XSS.
- **Estado:** Pendiente. Requiere migrar a cookie `HttpOnly` (refactor de autenticación).

### 7. Token SignalR en query string (MEDIA) — Backend
- **Dónde:** `Program.cs` (`OnMessageReceived` lee `access_token` de la query).
- **Riesgo:** Tokens en URL (quedan en logs/pantallas).
- **Estado:** Pendiente (requiere cambios en el cliente SignalR).

### 8. Subida de archivos sin límite (MEDIA) — Backend
- **Dónde:** `Program.cs` (Kestrel sin `MaxRequestBodySize`).
- **Riesgo:** DoS con archivos enormes.
- **Solución aplicada:** `MaxRequestBodySize = 10 MB`.

### 9. JWT de 12h sin revocación (MEDIA) — Backend
- **Dónde:** `Services/JwtService.cs` (`expiresInHours = 12`).
- **Estado:** Pendiente (refresh token / revocación).

### 10. CORS de desarrollo amplio (BAJA) — Backend
- **Dónde:** `Program.cs` (orígenes `172.30.83.*` con `AllowCredentials` en desarrollo).
- **Estado:** Aceptable en red interna; en producción ya usa `https://swa.empresa.com`.

### 11. `PlanDiarioEndpoints` sin autorización (ALTA) — Backend
- **Dónde:** `Features/PlanDiario/PlanDiarioEndpoints.cs` (escanear, surtir-tape, incidencias, etc. **sin** `RequireAuthorization`).
- **Riesgo:** Operación de surtido sin autenticación.
- **Estado:** Pendiente. Solo se protegió el nuevo endpoint `POST /api/plan-diario/cerrar`. Recomendado aplicar `RequireAuthorization()` al grupo completo.

### 12. Header `Server: Kestrel` (BAJA) — Backend
- **Dónde:** `Program.cs`.
- **Estado:** Pendiente (ocultar con `AddServerHeaderRemoval`).

---

## 3. Verificación (pruebas de intrusión no destructivas)

| Prueba | Resultado |
|--------|-----------|
| Acceso sin token a endpoints protegidos | 401 |
| SQL injection en login (`' OR '1'='1`) | 400/401 (rechazado) |
| Enumeración de usuarios | 401 genérico |
| Fuerza bruta al login | 429 (rate limit) |
| Token JWT `alg:none` falsificado | 401 |
| Escritura anónima (`importar-estaciones`) | 401 |
| Reset de contraseña sin admin | 401 |
| CORS con `Origin: http://evil.com` | Sin `Access-Control-Allow-Origin` |
| Path traversal (`..%2f..%2fappsettings.json`) | 404 |
| Fuga de detalles en 401 | Cuerpo vacío |

---

## 4. Pendientes recomendados
1. Autorizar `PlanDiarioEndpoints` completo (punto 11).
2. Cookie `HttpOnly` para el token (punto 6).
3. HTTPS real con certificado + frontend `https://` (punto 2).
4. Refresh token / revocación JWT (punto 9).
5. Ocultar header `Server` (punto 12).
6. Revisar `modo_prueba` en consumos del plan diario (no descuenta del pendiente).

---

## 5. Notas
- Las correcciones son aditivas y no rompen el flujo existente.
- Requieren **reiniciar el backend** para tomar efecto.
- No se modificó el esquema de base de datos para estas correcciones (la tabla `solicitud_surtido_registro` es un desarrollo funcional aparte).