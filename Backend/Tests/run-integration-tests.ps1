# Prepara la BD de prueba (desechable) y ejecuta las pruebas de integracion.
# Uso:
#   .\run-integration-tests.ps1 -Password "CLAVE_ROOT"
# Requiere un usuario con permisos CREATE/DROP (root/admin).
param(
    [Parameter(Mandatory = $true)][string]$Password,
    [string]$User = "root",
    [string]$MySqlPath = "C:\Program Files\MySQL\MySQL Server 26.7\bin",
    [string]$TestDb = "almacen_db_v5_test"
)
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)   # raiz Proyectos/SWA
$sql = Join-Path $root "SQL"
$v5 = Join-Path $sql "almacen_db_v5_test.sql"
$seed = Join-Path $sql "demo_seed_v1.sql"

Write-Host "Creando BD de prueba '$TestDb' desde v5 + seed..."
& "$MySqlPath\mysql.exe" "-u$User" "-p$Password" -e "DROP DATABASE IF EXISTS $TestDb;" | Out-Null
Get-Content $v5 -Raw | & "$MySqlPath\mysql.exe" "-u$User" "-p$Password" | Out-Null
Get-Content $seed -Raw | & "$MySqlPath\mysql.exe" "-u$User" "-p$Password" $TestDb | Out-Null

$env:ConnectionStrings__AlmacenDB = "Server=127.0.0.1;Port=3306;Database=$TestDb;User ID=$User;Password=$Password;"
Write-Host "Ejecutando pruebas..."
dotnet test (Join-Path $PSScriptRoot "SistemaAlmacen.Api.Tests.csproj") --nologo