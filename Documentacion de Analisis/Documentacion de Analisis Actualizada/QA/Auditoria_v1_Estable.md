# Auditoría v1 — ¿está estable para desplegar?

Fecha: 2026-11-28 · Alcance: backend .NET 10, frontend React 19, MySQL.

## Resultado automatizado
- Backend `dotnet build`: 0 errores / 0 warnings.
- Backend `dotnet test`: 5/5.
- Frontend `npm run build`: OK.
- Frontend `npm run lint`: exit 0 (warnings preexistentes).
- Smoke: `/health` 200, `/api/solicitudes` 401 sin token.

## Riesgos altos
1. **CORS en producción hardcodeado** a `https://swa.empresa.com`.
   - Fix aplicado: ahora se lee de `Cors:Origins` (appsettings) o variable
     `Cors__Origins__0`. Configurar el dominio real al desplegar.
2. **JWT sin revocación ni bloqueo por intentos** (fuerza bruta).
   - Pendiente: rate limiting / lockout.
3. **Sin pruebas E2E ni de carga** (import PICS/MRP grande, escaneo concurrente).
   - Pendiente: prueba controlada con archivo real y carga.
4. **Despliegue**: variables de entorno (DB, Jwt:Key), HTTPS y respaldos.

## Riesgos medios
- Warnings de hooks en `ProyectosPage`/`NuevaSolicitudModal` (no bloquean).
- Rendimiento de tablas grandes (ya hay scroll y filas compactas).
- Stub 501 `/surtido-mrp/escanear-kit` sin uso (no afecta; el real es
  `/api/plan-diario/escanear`).

## Riesgos bajos
- `console.log` ya eliminados.
- SQL dinámico revisado: condiciones fijas + parámetros (sin concatenación de
  entrada de usuario).

## Checklist de salida a producción (v1)
- [ ] `Cors__Origins__0` = dominio real.
- [ ] `ConnectionStrings:AlmacenDB` y `Jwt:Key` por variables de entorno.
- [ ] `ASPNETCORE_ENVIRONMENT=Production`.
- [ ] HTTPS (nginx/IIS) y firewall (80/443 abiertos, 5042/5173 cerrados).
- [ ] Respaldos automáticos de MySQL.
- [ ] Prueba de import PICS/MRP con archivo real.
- [ ] Prueba de escaneo y cierre de plan diario.
- [ ] Revisar `/health` y logs (Serilog).

## Conclusión
La v1 es **funcional y desplegable** con los fixes aplicados. Para llamarla
"estable" formalmente, cerrar los 4 riesgos altos (CORS resuelto; faltan
rate limiting, E2E/carga y variables de despliegue).