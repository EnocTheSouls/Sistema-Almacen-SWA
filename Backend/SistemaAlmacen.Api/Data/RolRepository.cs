using Dapper;
using SistemaAlmacen.Api.Models;

namespace SistemaAlmacen.Api.Data;

// Gestiona las operaciones de roles en MySQL (piloto con Dapper).
public sealed class RolRepository
{
    private readonly MySqlConnectionFactory _connectionFactory;

    public RolRepository(MySqlConnectionFactory connectionFactory)
    {
        _connectionFactory = connectionFactory;
    }

    // Obtiene todos los roles ordenados por nombre.
    public async Task<List<Rol>> ObtenerTodosAsync()
    {
        await using var connection =
            _connectionFactory.CreateConnection();

        var roles = await connection.QueryAsync<Rol>(
            """
            SELECT
                id_rol AS IdRol,
                nombre AS Nombre,
                descripcion AS Descripcion
            FROM roles
            ORDER BY nombre;
            """);

        return roles.AsList();
    }

    // Busca un rol por su identificador.
    public async Task<Rol?> ObtenerPorIdAsync(int idRol)
    {
        await using var connection =
            _connectionFactory.CreateConnection();

        return await connection.QuerySingleOrDefaultAsync<Rol>(
            """
            SELECT
                id_rol AS IdRol,
                nombre AS Nombre,
                descripcion AS Descripcion
            FROM roles
            WHERE id_rol = @idRol;
            """,
            new { idRol });
    }

    // Inserta un rol y devuelve el registro creado.
    public async Task<Rol> CrearAsync(
        string nombre,
        string? descripcion)
    {
        var nombreLimpio = nombre.Trim();

        var descripcionLimpia =
            string.IsNullOrWhiteSpace(descripcion)
                ? null
                : descripcion.Trim();

        await using var connection =
            _connectionFactory.CreateConnection();

        var idRol = await connection.ExecuteScalarAsync<int>(
            """
            INSERT INTO roles (nombre, descripcion)
            VALUES (@nombre, @descripcion);
            SELECT LAST_INSERT_ID();
            """,
            new { nombre = nombreLimpio, descripcion = descripcionLimpia });

        return new Rol
        {
            IdRol = idRol,
            Nombre = nombreLimpio,
            Descripcion = descripcionLimpia
        };
    }

    // Actualiza los datos de un rol existente.
    public async Task<bool> ActualizarAsync(
        int idRol,
        string nombre,
        string? descripcion)
    {
        var nombreLimpio = nombre.Trim();

        var descripcionLimpia =
            string.IsNullOrWhiteSpace(descripcion)
                ? null
                : descripcion.Trim();

        await using var connection =
            _connectionFactory.CreateConnection();

        var filasAfectadas =
            await connection.ExecuteAsync(
                """
                UPDATE roles
                SET nombre = @nombre,
                    descripcion = @descripcion
                WHERE id_rol = @idRol;
                """,
                new { idRol, nombre = nombreLimpio, descripcion = descripcionLimpia });

        return filasAfectadas > 0;
    }

    // Verifica si el rol esta asignado a uno o mas usuarios.
    public async Task<bool> EstaAsignadoAUsuariosAsync(int idRol)
    {
        await using var connection =
            _connectionFactory.CreateConnection();

        return await connection.ExecuteScalarAsync<bool>(
            """
            SELECT EXISTS (
                SELECT 1
                FROM usuarios
                WHERE id_rol = @idRol
            );
            """,
            new { idRol });
    }

    // Elimina un rol por su identificador.
    public async Task<bool> EliminarAsync(int idRol)
    {
        await using var connection =
            _connectionFactory.CreateConnection();

        var filasAfectadas =
            await connection.ExecuteAsync(
                "DELETE FROM roles WHERE id_rol = @idRol;",
                new { idRol });

        return filasAfectadas > 0;
    }
}