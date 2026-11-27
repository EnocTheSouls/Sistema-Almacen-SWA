# Publica el backend en Release para desplegar en un servidor.
# Uso: .\publicar.ps1
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$proj = Join-Path $root "Backend\SistemaAlmacen.Api\SistemaAlmacen.Api.csproj"
$out  = Join-Path $root "Backend\SistemaAlmacen.Api\publish"

Write-Host "Publicando backend (Release) en $out ..."
dotnet publish $proj -c Release -o $out
Write-Host "Listo. Copia la carpeta publish al servidor (por ejemplo /opt/swa/backend)."