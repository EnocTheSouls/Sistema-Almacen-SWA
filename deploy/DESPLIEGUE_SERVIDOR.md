# Despliegue en servidor (producción) — SWA

Esta guía deja todo listo para subir a un servidor. **No** hace el despliegue por ti.

## 0. Qué se necesita en el servidor
- Linux (Ubuntu/Debian) con .NET 10, MySQL 8 y Nginx (recomendado), o Windows con IIS.
- Un dominio (ej. `swa.empresa.com`) y certificado HTTPS (Let's Encrypt).

## 1. Base de datos
1. Crear la BD y tablas (como root/admin):
   ```
   mysql -uroot -p < SQL/almacen_db_v5_completo.sql
   ```
2. Crear usuario de app con permisos mínimos:
   ```sql
   CREATE USER 'almacen_app'@'localhost' IDENTIFIED BY 'CLAVE_FUERTE';
   GRANT SELECT, INSERT, UPDATE, DELETE ON almacen_db.* TO 'almacen_app'@'localhost';
   FLUSH PRIVILEGES;
   ```
3. Programar respaldos (usar `SQL/backup.ps1` o `mysqldump` en cron).

## 2. Backend
1. Publicar: `deploy\publicar.ps1` (genera `Backend/SistemaAlmacen.Api/publish`).
2. Copiar `publish` a `/opt/swa/backend`.
3. Crear `/etc/swa/swa.env` (basado en `deploy/swa.env.example`) con los secretos reales.
4. Instalar el servicio:
   ```
   sudo cp deploy/swa-api.service /etc/systemd/system/
   sudo systemctl daemon-reload
   sudo systemctl enable --now swa-api
   sudo systemctl status swa-api
   ```

## 3. Frontend
1. Compilar: `cd Frontend/sistema-almacen-web; npm run build`.
2. Copiar `dist` a `/opt/swa/frontend/dist`.

## 4. Nginx (HTTPS)
1. `sudo cp deploy/nginx-swa.conf /etc/nginx/sites-available/swa`
2. Ajustar `server_name` y rutas de certificados.
3. `sudo ln -s /etc/nginx/sites-available/swa /etc/nginx/sites-enabled/`
4. `sudo nginx -t && sudo systemctl reload nginx`

## 5. CORS
- En `Program.cs` la política de producción usa `https://swa.empresa.com`.
  Cámbiala por tu dominio real (o hazla configurable por `Cors:Origins`).

## 6. Verificación
- `curl https://swa.empresa.com/health` → Healthy.
- Login desde el frontend.
- Revisar logs: `journalctl -u swa-api -f`.

## 7. Seguridad
- Puertos abiertos: 80/443. Cerrar 5042/5173 al exterior.
- `ASPNETCORE_ENVIRONMENT=Production` (ya en el servicio).
- No subir secretos al repo.

## Nota
El asistente no despliega en la nube (sin Docker ni cuentas). Estos archivos dejan
la configuración lista para que tú hagas el despliegue en tu servidor.