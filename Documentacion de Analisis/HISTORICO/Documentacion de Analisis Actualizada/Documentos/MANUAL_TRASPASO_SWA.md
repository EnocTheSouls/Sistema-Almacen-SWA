# MANUAL DE TRASPASO — Sistema Web de Almacén (SWA)

Para quien reciba el sistema. Explica qué es, cómo se enciende, dónde está cada cosa,
cómo se respalda y cómo resolver los fallos más comunes.
Última actualización: 2026-12-01.

---

## 1. Qué es el sistema

Aplicación web de uso interno para el almacén de producción. Controla:

- Catálogos: proyectos, familias, arneses, materiales, estaciones, racks, ubicaciones.
- BOM (lista de materiales por arnés) e importación de archivos 5MF y PICS.
- MRP: requerimientos, disponibilidad de kits, surtido.
- **Plan diario**: qué materiales hay que surtir por arnés y fecha, con escaneo,
  entregas, excedentes a línea, incidencias y posposiciones.
- Trazabilidad: bitácora de acciones y respaldos de cada importación.

Tecnología: backend .NET 10 (C#, ASP.NET Core, MySqlConnector, JWT, SignalR),
frontend React 19 + TypeScript + Vite, base de datos MySQL (`almacen_db`).

---

## 2. Encendido y apagado (Windows)

- **Encender:** doble clic en `encender-swa.bat` (raíz del proyecto).
  Levanta backend en el puerto **5042** y frontend en **5173**, espera a que respondan
  y abre el navegador en la IP de red del equipo.
- **Apagar:** doble clic en `apagar-swa.bat` (libera 5042 y 5173).
- Desde otra PC de la red: `http://NOMBRE-DEL-EQUIPO:5173` (el nombre no cambia aunque
  la IP sí). Si no carga, agregar regla de firewall para 5173 y 5042.
- Inicio manual:
  - Backend: `dotnet run --project Backend/SistemaAlmacen.Api/SistemaAlmacen.Api.csproj`
  - Frontend: `cd Frontend/sistema-almacen-web` → `npm install` → `npm run dev`

Requisitos: .NET SDK 10, Node.js + npm, MySQL 8.

---

## 3. Dónde está cada cosa

```
Backend/SistemaAlmacen.Api/
  Endpoints/     Rutas HTTP (auth, proyectos, familias, arneses, 5mf, plan-diario, mrp...)
  Features/      Lógica por caso de uso (PlanDiario, SurtidoMrp, ...)
  Data/          Repositorios SQL (uno por tema)
  Models/ Dtos/  Entidades y contratos de salida
  Hubs/          SignalR (notificaciones en vivo)
Frontend/sistema-almacen-web/src/
  pages/         Pantallas
  services/      Llamadas a la API
  components/    Componentes reutilizables
SQL/
  almacen_db_v5_completo.sql   Esquema completo (57 tablas + 4 vistas + semilla)
  almacen_db_v6_historial_5mf.sql  Pendiente de aplicar (historial de versiones 5MF)
  respaldos/     Respaldos con marca de tiempo
  backup.ps1     Script de respaldo
Documentacion de Analisis/Documentacion de Analisis Actualizada/
  MANUAL_TRASPASO_SWA.md   Este documento
  Documentacion_Sistema.txt, Auditoria_Seguridad_2026.md, MEMORIA_AGENTE_SWA.txt
deploy/          Configuración para servidor (Nginx, systemd, publicar.ps1)
```

---

## 4. Configuración y secretos

- **Cadena de conexión:** variable de entorno `ConnectionStrings__AlmacenDB`
  (en desarrollo, user-secrets del backend).
  Formato: `Server=127.0.0.1;Port=3306;Database=almacen_db;User ID=almacen_app;Password=...;`
- **JWT:** `Jwt__Key`, `Jwt__Issuer`, `Jwt__Audience`, `Jwt__DuracionMinutos`.
- Nunca poner secretos en `appsettings.json` ni subirlos al repositorio.
- Usuario de aplicación `almacen_app`: solo SELECT/INSERT/UPDATE/DELETE.
  Crear tablas y aplicar scripts SQL requiere root/admin.
- `start-swa.ps1` levanta la versión publicada leyendo los secretos sin mostrarlos.

---

## 5. Base de datos

- Tablas principales del flujo diario:
  - `plan_semanal_arnes`: plan semanal por arnés (semana, sets, proyecto, familia).
  - `plan_diario_consumos`: entregas/escaneos del día (consumido, excedente a línea).
  - `plan_diario_posposiciones` + `_historial`: materiales pospuestos y su historial.
  - `material_kit`: kits físicos (PICS) con serial de caja y cantidad disponible.
  - `bom` / `bom_detalle`: lista de materiales por arnés.
  - `inventario_linea` / `inventario_linea_movimientos`: stock y movimientos en línea.
  - `importaciones_5mf`, `staging_5mf`: importaciones y datos crudos por archivo.
- **Respaldo:** `SQL\backup.ps1` (o `mysqldump`). Los respaldos van a `SQL\respaldos\`.
- **Restaurar:** `mysql -uroot -p almacen_db < SQL\respaldos\ARCHIVO.sql`.
- **Recrear desde cero:** ejecutar `SQL\almacen_db_v5_completo.sql` como root.
- Antes de borrar datos de un día, generar respaldo de las filas afectadas
  (ejemplo real: `SQL\respaldos\respaldo_prueba_30-11-2026.sql`).

---

## 6. Operación diaria

1. **Importar 5MF** (pantalla *Plan Producción → Importar Plan*):
   - El import ignora filas de "Total" y no sobrescribe `SETS` con `SETS (Supp Cal)`.
   - Si el arnés y la semana ya existen, actualiza el plan (UPSERT) sin dejar duplicados.
   - Cada importación queda registrada en `importaciones_5mf` y el crudo en `staging_5mf`.
2. **Consultar plan diario:** elegir fecha, proyecto, familia y arnés. Muestra materiales,
   plan diario, entregado, pendiente y sobrante en línea.
3. **Escanear / entregar:** desde el material pendiente. Los excedentes pasan a
   `inventario_linea` y quedan como "sobrante en línea".
4. **Surtido MRP:** revisar requerimientos y disponibilidad de kits.
5. **Administración de Diseño:** activar/desactivar la visibilidad de un diseño
   (plan diario y MRP) con un solo botón por diseño.

Regla de cálculo del plan diario: si `sets_planeados < 100` se usa el valor tal cual;
si es `>= 100` se divide entre 5.

---

## 7. Usuarios y roles

| Rol | Uso |
|---|---|
| Administrador | Acceso general |
| Supervisor | Administración operativa |
| Materialista | Operación de almacén |
| Producción | Solicitud de materiales |
| Surtidor | Surtido y consulta de inventario |
| Consulta | Solo lectura |

Usuarios actuales: `ADMIN`, `MATERIALISTA`, `PROD`, `SUPERVISOR`, `SURTIDOR`.
Las contraseñas se cambian desde la pantalla de usuarios; no se guardan en texto plano.

---

## 8. Problemas frecuentes

| Síntoma | Causa | Solución |
|---|---|---|
| Error 500 al guardar | Falta una tabla o un GRANT | Revisar `SQL/` y aplicar el script que falta como root |
| `MSB3027/MSB3021` al compilar | El `.exe` de la API está en uso | Detener la API antes de `dotnet build` |
| Puerto 5173/5042 ocupado | Otra instancia corriendo | Ejecutar `apagar-swa.bat` y volver a encender |
| `ERROR 1045` con root | Credenciales root incorrectas | Usar el usuario root real; `almacen_app` no crea tablas |
| Login 401 | JWT vencido o revocado | Volver a iniciar sesión |
| No carga desde otra PC | Firewall | Abrir 5173 y 5042 en el firewall del equipo |
| Plan diario vacío | Fecha/proyecto/familia/arnés sin plan esa semana | Verificar que el 5MF de esa semana incluya ese proyecto |

---

## 9. Actualizar y desplegar

- **Desarrollo:** cambiar código, `dotnet build`, `npm run build`, probar, commitear.
- **Servidor (Linux):** `deploy\publicar.ps1` → copiar `publish` a `/opt/swa/backend`,
  `npm run build` → copiar `dist`, `sudo systemctl restart swa-api`.
  Guía completa en `deploy/DESPLIEGUE_SERVIDOR.md`.
- **Servidor (Windows):** `start-swa.ps1` (usa la versión publicada).
- No desplegar con la API corriendo sobre los mismos archivos.

---

## 10. Seguridad (no relajar)

- JWT con validación estricta y revocación por logout.
- Rate limit en login (5 intentos → bloqueo 60 s).
- CORS restringido al dominio real; cabeceras de seguridad; errores sin detalles internos.
- Puertos 5042/5173 cerrados al exterior en producción (solo 80/443 vía Nginx).
- Respaldos y secretos fuera del repositorio.

---

## 11. Pendientes conocidos

1. Aplicar `SQL/almacen_db_v6_historial_5mf.sql` como root (historial de versiones 5MF)
   y probar `GET /api/5mf/plan-historial`.
2. Configurar HTTPS y renovación automática de certificados.
3. Documentar/ejecutar la regla de firewall para acceso por red.
4. Probar la restauración de un respaldo al menos una vez al mes.

---

## 12. Rutina de mantenimiento sugerida

- Diario: respaldo automático (`SQL\backup.ps1`).
- Semanal: revisar que los respaldos se estén generando y revisar bitácora.
- Mensual: prueba de restauración en una base de prueba.
- Cada cambio: actualizar este manual y `MEMORIA_AGENTE_SWA.txt`.