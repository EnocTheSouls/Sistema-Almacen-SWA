#!/usr/bin/env powershell
# Migration runner script for FluentMigrator (Windows)

param(
    [string]$ConnectionString = $env:DB_CONNECTION_STRING ?? "Server=localhost;Port=3306;Database=almacen_db;User ID=almacen_app;Password=apppass;"
)

Write-Host "Running FluentMigrator migrations..."
Write-Host "Connection: $ConnectionString"

# Restore tools
dotnet tool restore

# Run migrations
dotnet fmigrate migrate `
    --assembly "Backend/SistemaAlmacen.Api/bin/Release/net10.0/SistemaAlmacen.Api.dll" `
    --connection $ConnectionString `
    --provider MySql `
    --namespace "SistemaAlmacen.Api.Migrations"

Write-Host "Migrations completed successfully!"