# Inicia SWA en produccion local: API (5042) + Frontend (5173).
# Lee la configuracion desde user-secrets (no muestra valores).
$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$id = 'b11e20b0-253c-4ea7-be48-000347280236'
$secretsPath = Join-Path $env:APPDATA "Microsoft\UserSecrets\$id\secrets.json"

if (-not (Test-Path $secretsPath)) {
    throw "No se encontro secrets.json en $secretsPath"
}

$secrets = Get-Content $secretsPath -Raw | ConvertFrom-Json

$env:ConnectionStrings__AlmacenDB = $secrets.'ConnectionStrings:AlmacenDB'
$env:Jwt__Key = $secrets.'Jwt:Key'
$env:Jwt__Issuer = $secrets.'Jwt:Issuer'
$env:Jwt__Audience = $secrets.'Jwt:Audience'
$env:ASPNETCORE_ENVIRONMENT = 'Production'

$apiDll = Join-Path $root 'Backend\SistemaAlmacen.Api\publish\SistemaAlmacen.Api.dll'
$frontDir = Join-Path $root 'Frontend\sistema-almacen-web'

Start-Process -FilePath 'dotnet' -ArgumentList "`"$apiDll`"", '--urls', 'http://0.0.0.0:5042' -WorkingDirectory (Split-Path $apiDll)
Start-Process -FilePath 'cmd.exe' -ArgumentList '/c', 'npm run preview -- --port 5173 --host 0.0.0.0' -WorkingDirectory $frontDir

Write-Host 'SWA iniciado: API http://localhost:5042  Frontend http://localhost:5173'