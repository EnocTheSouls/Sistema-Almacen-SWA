# Aplica los scripts SQL versionados (almacen_db_v*.sql) en orden,
# registrando cada uno en la tabla schema_migrations para no repetirlos.
# Uso:
#   .\run_migrations.ps1 -User root -Password "..." -Database almacen_db
param(
    [string]$MySqlPath = "C:\Program Files\MySQL\MySQL Server 26.7\bin\mysql.exe",
    [string]$HostName = "127.0.0.1",
    [int]$Port = 3306,
    [Parameter(Mandatory = $true)][string]$User,
    [Parameter(Mandatory = $true)][string]$Password,
    [Parameter(Mandatory = $true)][string]$Database
)

$ErrorActionPreference = "Stop"
$directorio = Split-Path -Parent $MyInvocation.MyCommand.Path

# Asegura la tabla de control.
$crearControl = @"
CREATE TABLE IF NOT EXISTS schema_migrations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  archivo VARCHAR(255) NOT NULL UNIQUE,
  aplicado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
"@
$crearControl | & $MySqlPath -h $HostName -P $Port -u $User "-p$Password" -D $Database | Out-Null

$aplicados = @(& $MySqlPath -h $HostName -P $Port -u $User "-p$Password" -D $Database -N -e "SELECT archivo FROM schema_migrations;")
# Scripts que se aplican sobre una BD que ya tiene todas_las_tablas.sql.
$scripts = Get-ChildItem -LiteralPath $directorio -Filter "almacen_db_v*.sql" | Sort-Object Name

foreach ($script in $scripts) {
    if ($aplicados -contains $script.Name) {
        Write-Host "OK (ya aplicado): $($script.Name)"
        continue
    }

    Write-Host "Aplicando: $($script.Name)"
    Get-Content -LiteralPath $script.FullName -Raw | & $MySqlPath -h $HostName -P $Port -u $User "-p$Password" -D $Database
    if ($LASTEXITCODE -ne 0) { throw "Falló $($script.Name)" }

    "& $MySqlPath -h $HostName -P $Port -u $User '-p$Password' -D $Database -e `"INSERT INTO schema_migrations(archivo) VALUES('$($script.Name)');`"" | Out-Null
    Write-Host "Aplicado: $($script.Name)"
}

Write-Host "Migraciones al día."