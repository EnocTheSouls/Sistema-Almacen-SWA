# Guía de despliegue local — SWA

## Requisitos
- .NET SDK 10
- Node.js + npm
- MySQL 8 (BD `almacen_db`)
- Windows (los `.bat` están pensados para Windows)

## Primera vez (solo una vez)
1. Crear la BD (con root/admin):
   ```
   "C:\Program Files\MySQL\MySQL Server 26.7\bin\mysql.exe" -uroot -p < "SQL\almacen_db_v5_completo.sql"
   ```
2. Configurar la cadena de conexión (variable de entorno `ConnectionStrings__AlmacenDB`
   o user-secrets). No poner secretos en `appsettings.json`.
3. Instalar dependencias del frontend:
   ```
   cd Frontend\sistema-almacen-web
   npm install
   ```

## Encender (cada día)
- Doble clic en **`encender-swa.bat`**.
  - Abre backend en `http://localhost:5042` y frontend en `http://localhost:5173`.
  - Espera a que ambos estén listos y abre el navegador en la IP de la red.

## Acceso desde otras computadoras
- Usar el **nombre del equipo** (no cambia aunque la IP cambie):
  `http://NOMBRE-DEL-EQUIPO:5173`
- Si no carga, agregar regla de firewall para los puertos 5173 y 5042.

## Apagar
- Doble clic en **`apagar-swa.bat`** (libera 5042 y 5173).

## Respaldos
- Generar: `SQL\backup.ps1` (o `mysqldump` con `--result-file`).
- Los respaldos se guardan en `SQL\respaldos\`.

## Demo
- La demo usa la BD `almacen_db_demo` y los mismos puertos.
- No ejecutar demo y versión real al mismo tiempo (chocan los puertos).

## Problemas comunes
- **Puerto 5173/5042 ocupado:** ejecutar `apagar-swa.bat` y volver a encender.
- **La IP cambió:** usar el nombre del equipo o dejar que `encender-swa.bat` abra el navegador.
- **Error 500 al guardar:** revisar que la BD tenga las tablas (ejecutar el script v5).