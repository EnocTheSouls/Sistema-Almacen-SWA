# Despliegue local (producción en esta PC)

## 1. Compilar
```powershell
dotnet publish Backend/SistemaAlmacen.Api/SistemaAlmacen.Api.csproj -c Release -o Backend/SistemaAlmacen.Api/publish
cd Frontend/sistema-almacen-web; npm run build
```

## 2. Iniciar
```powershell
# En la raíz del proyecto
powershell -ExecutionPolicy Bypass -File .\start-swa.ps1
```
- API: http://localhost:5042
- Frontend: http://localhost:5173

## 3. Configuración
- `start-swa.ps1` lee user-secrets (Jwt y ConnectionStrings) y no muestra valores.
- Producción: `ASPNETCORE_ENVIRONMENT=Production` (activa HSTS/CSP y oculta OpenAPI).

## 4. Detener
Cierra las ventanas de API y frontend, o:
```powershell
Get-Process dotnet,node -ErrorAction SilentlyContinue | Stop-Process -Force
```

## 5. Notas
- La BD es `almacen_db` (real).
- Si MySQL no está activo, la API responde 500 en endpoints de datos.
- Para exponer en red, abre los puertos 5042 y 5173 en el firewall.