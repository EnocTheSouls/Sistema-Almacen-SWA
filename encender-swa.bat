@echo off
REM Enciende SWA: backend (.NET 5042) + frontend (Vite 5173) en ventanas separadas.
REM Espera a que backend y frontend esten listos y abre el navegador en la IP de la red.
cd /d "%~dp0"
echo ============================================
echo   Iniciando SWA...
echo   Backend  -> http://localhost:5042
echo   Frontend -> http://localhost:5173
echo ============================================
start "SWA Backend" /D "%~dp0Backend\SistemaAlmacen.Api" cmd /k dotnet run
echo.
echo Esperando a que el backend responda en el puerto 5042...
powershell -NoProfile -Command "for($i=0;$i -lt 90;$i++){ try{ $c=New-Object Net.Sockets.TcpClient; $c.Connect('127.0.0.1',5042); $c.Close(); exit 0 }catch{ Start-Sleep -Seconds 1 } }; exit 1"
if %errorlevel% neq 0 (
    echo El backend no respondio a tiempo. Abre el frontend manualmente.
    start "SWA Frontend" /D "%~dp0Frontend\sistema-almacen-web" cmd /k npm run dev
    pause
    exit /b
)
start "SWA Frontend" /D "%~dp0Frontend\sistema-almacen-web" cmd /k npm run dev
echo.
echo Esperando a que el frontend responda en el puerto 5173...
powershell -NoProfile -Command "for($i=0;$i -lt 60;$i++){ try{ $c=New-Object Net.Sockets.TcpClient; $c.Connect('127.0.0.1',5173); $c.Close(); exit 0 }catch{ Start-Sleep -Seconds 1 } }; exit 1"
echo.
echo Abriendo el navegador en la IP de la red...
powershell -NoProfile -Command "$ip=(Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.IPAddress -notmatch '^(127\.|169\.254\.)' } | Select-Object -First 1).IPAddress; if($ip){ Start-Process ('http://'+$ip+':5173') } else { Start-Process 'http://localhost:5173' }"
echo.
echo Para detener todo: ejecuta apagar-swa.bat
echo.
pause