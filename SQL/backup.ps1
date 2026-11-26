# Genera un respaldo (dump) de la base de datos con marca de tiempo.
# Uso:
#   .\backup.ps1 -User root -Password "..." -Database almacen_db -OutDir "..\respaldos"
param(
    [string]$MySqlDumpPath = "C:\Program Files\MySQL\MySQL Server 26.7\bin\mysqldump.exe",
    [string]$HostName = "127.0.0.1",
    [int]$Port = 3306,
    [Parameter(Mandatory = $true)][string]$User,
    [Parameter(Mandatory = $true)][string]$Password,
    [Parameter(Mandatory = $true)][string]$Database,
    [string]$OutDir = (Join-Path (Split-Path -Parent $MyInvocation.MyCommand.Path) "respaldos")
)

$ErrorActionPreference = "Stop"

if (-not (Test-Path -LiteralPath $OutDir)) {
    New-Item -ItemType Directory -Path $OutDir | Out-Null
}

$sello = Get-Date -Format "yyyyMMdd_HHmmss"
$archivo = Join-Path $OutDir "$Database`_$sello.sql"

& $MySqlDumpPath -h $HostName -P $Port -u $User "-p$Password" --single-transaction --routines --triggers $Database > $archivo
if ($LASTEXITCODE -ne 0) { throw "Falló el respaldo de $Database" }

Write-Host "Respaldo generado: $archivo"