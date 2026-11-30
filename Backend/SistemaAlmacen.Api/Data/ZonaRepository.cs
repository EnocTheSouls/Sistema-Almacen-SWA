using Dapper;
using SistemaAlmacen.Api.Models;

namespace SistemaAlmacen.Api.Data;

// Gestiona las operaciones de zonas en MySQL.
public sealed class ZonaRepository
{
    private readonly MySqlConnectionFactory _connectionFactory;

    public ZonaRepository(
        MySqlConnectionFactory connectionFactory)
    {
        _connectionFactory = connectionFactory;
    }

    // Obtiene todas las zonas ordenadas por código.
    public async Task<List<Zona>> ObtenerTodasAsync()
    {
        await using var connection =
            _connectionFactory.CreateConnection();

        var zonas = await connection.QueryAsync<Zona>(
            """
            SELECT
                id_zona AS IdZona,
                codigo AS Codigo,
                nombre AS Nombre,
                descripcion AS Descripcion,
                activo AS Activo
            FROM zonas
            ORDER BY codigo;
            """);

        return zonas.AsList();
    }

    // Obtiene una zona por su identificador.
    public async Task<Zona?> ObtenerPorIdAsync(
        int idZona)
    {
        await using var connection =
            _connectionFactory.CreateConnection();

        return await connection
            .QuerySingleOrDefaultAsync<Zona>(
                """
                SELECT
                    id_zona AS IdZona,
                    codigo AS Codigo,
                    nombre AS Nombre,
                    descripcion AS Descripcion,
                    activo AS Activo
                FROM zonas
                WHERE id_zona = @idZona;
                """,
                new { idZona });
    }

    // Crea una zona y devuelve el registro creado.
    public async Task<Zona> CrearAsync(
        string codigo,
        string nombre,
        string? descripcion)
    {
        var codigoLimpio =
            codigo.Trim().ToUpperInvariant();

        var nombreLimpio = nombre.Trim();

        var descripcionLimpia =
            string.IsNullOrWhiteSpace(descripcion)
                ? null
                : descripcion.Trim();

        await using var connection =
            _connectionFactory.CreateConnection();

        var idZona =
            await connection.ExecuteScalarAsync<int>(
                """
                INSERT INTO zonas (
                    codigo,
                    nombre,
                    descripcion,
                    activo
                )
                VALUES (
                    @codigo,
                    @nombre,
                    @descripcion,
                    TRUE
                );
                SELECT LAST_INSERT_ID();
                """,
                new
                {
                    codigo = codigoLimpio,
                    nombre = nombreLimpio,
                    descripcion = descripcionLimpia
                });

        return new Zona
        {
            IdZona = idZona,
            Codigo = codigoLimpio,
            Nombre = nombreLimpio,
            Descripcion = descripcionLimpia,
            Activo = true
        };
    }
}