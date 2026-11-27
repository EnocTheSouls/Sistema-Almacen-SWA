# P3 — Acceso a datos con Dapper (piloto y patrón)

## Estado
- Se agregó el paquete `Dapper` (2.1.66) al backend.
- Piloto aplicado a **un** repositorio: `Data/RolRepository.cs`.
- Los 22 repositorios restantes siguen con ADO.NET puro. La migración es gradual.

## Por qué Dapper (y no EF Core)
- Ya se usa `MySqlConnector` (ADO.NET). Dapper se monta encima sin cambiar el driver.
- Mantiene el control del SQL (útil para consultas y vistas existentes).
- Migración incremental, repo por repo, sin reescribir todo de golpe.

## Patrón del piloto (RolRepository)
1. Se conserva el mismo constructor y los mismos métodos públicos (no cambia el endpoint).
2. La conexión sigue saliendo de `MySqlConnectionFactory.CreateConnection()`.
3. Las columnas se **aliasan** al nombre de la propiedad (Dapper no ignora el guion bajo):
   `SELECT id_rol AS IdRol, nombre AS Nombre, ...`
4. Métodos usados:
   - `QueryAsync<T>` / `QuerySingleOrDefaultAsync<T>` para consultas.
   - `ExecuteAsync` para INSERT/UPDATE/DELETE (devuelve filas afectadas).
   - `ExecuteScalarAsync<T>` para `LAST_INSERT_ID()` y `SELECT EXISTS(...)`.
5. Parámetros anónimos (`new { idRol }`) → consultas parametrizadas (sin inyección SQL).

## Cómo migrar los demás repos (checklist)
- [ ] Cambiar `ExecuteReaderAsync` + `while(reader.ReadAsync())` por `QueryAsync<T>`.
- [ ] Aliasar columnas `snake_case` a propiedades `PascalCase`.
- [ ] `ExecuteNonQueryAsync` → `ExecuteAsync`.
- [ ] `ExecuteScalarAsync` → `ExecuteScalarAsync<T>`.
- [ ] Mantener constructor y firmas públicas intactos.
- [ ] Compilar (`dotnet build`) y correr pruebas (`run-integration-tests.ps1`).

## Verificación
- `dotnet build` → 0 errores, 0 warnings.
- Pruebas (unitarias + integración) → 5/5 correctas.