#!/usr/bin/env bash
# Migration runner script for FluentMigrator

set -e

CONNECTION_STRING="${DB_CONNECTION_STRING:-Server=localhost;Port=3306;Database=almacen_db;User ID=almacen_app;Password=apppass;}"

echo "Running FluentMigrator migrations..."
echo "Connection: $CONNECTION_STRING"

dotnet tool restore
dotnet fmigrate migrate \
    --assembly "Backend/SistemaAlmacen.Api/bin/Release/net10.0/SistemaAlmacen.Api.dll" \
    --connection "$CONNECTION_STRING" \
    --provider MySql \
    --namespace SistemaAlmacen.Api.Migrations

echo "Migrations completed successfully!"