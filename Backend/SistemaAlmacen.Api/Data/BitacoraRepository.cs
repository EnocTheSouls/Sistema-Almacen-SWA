namespace SistemaAlmacen.Api.Data;

using SistemaAlmacen.Api.Dtos;

// Registra y consulta la bitacora de acciones del sistema.
public sealed class BitacoraRepository
{
    private readonly MySqlConnectionFactory
        _connectionFactory;

    public BitacoraRepository(
        MySqlConnectionFactory connectionFactory)
    {
        _connectionFactory = connectionFactory;
    }

    public async Task RegistrarAsync(
        int idUsuario,
        string accion,
        string? tablaAfectada,
        string? idRegistro,
        string detalle)
    {
        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText = """
            INSERT INTO bitacora (
                id_usuario,
                accion,
                tabla_afectada,
                id_registro,
                detalle
            )
            VALUES (
                @idUsuario,
                @accion,
                @tablaAfectada,
                @idRegistro,
                @detalle
            );
            """;

        command.Parameters.AddWithValue(
            "@idUsuario",
            idUsuario
        );

        command.Parameters.AddWithValue(
            "@accion",
            accion
        );

        command.Parameters.AddWithValue(
            "@tablaAfectada",
            string.IsNullOrWhiteSpace(
                tablaAfectada
            )
                ? DBNull.Value
                : tablaAfectada
        );

        command.Parameters.AddWithValue(
            "@idRegistro",
            string.IsNullOrWhiteSpace(
                idRegistro
            )
                ? DBNull.Value
                : idRegistro
        );

        command.Parameters.AddWithValue(
            "@detalle",
            detalle
        );

        await command.ExecuteNonQueryAsync();
    }

    public async Task<List<BitacoraDto>>
    ObtenerAsync()
    {
        var registros =
            new List<BitacoraDto>();

        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText = """
        SELECT
            id_log,
            fecha_hora,
            id_usuario,
            accion,
            tabla_afectada,
            id_registro,
            detalle
        FROM bitacora
        ORDER BY id_log DESC
        LIMIT 500;
        """;

        await using var reader =
            await command.ExecuteReaderAsync();

        while (await reader.ReadAsync())
        {
            registros.Add(
                new BitacoraDto
                {
                    IdLog =
                        reader.GetInt64("id_log"),

                    FechaHora =
                        reader.GetDateTime("fecha_hora"),

                    IdUsuario =
                        reader.GetInt32("id_usuario"),

                    Accion =
                        reader.GetString("accion"),

                    TablaAfectada =
                        reader.IsDBNull(
                            reader.GetOrdinal("tabla_afectada")
                        )
                            ? null
                            : reader.GetString("tabla_afectada"),

                    IdRegistro =
                        reader.IsDBNull(
                            reader.GetOrdinal("id_registro")
                        )
                            ? null
                            : reader.GetString("id_registro"),

                    Detalle =
                        reader.IsDBNull(
                            reader.GetOrdinal("detalle")
                        )
                            ? null
                            : reader.GetString("detalle")
                }
            );
        }

        return registros;
    }

    public async Task<List<BitacoraDto>>
    ObtenerPorAccionAsync(
        string accion)
    {
        var registros =
            new List<BitacoraDto>();

        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText = """
        SELECT
            id_log,
            fecha_hora,
            id_usuario,
            accion,
            tabla_afectada,
            id_registro,
            detalle
        FROM bitacora
        WHERE accion = @accion
        ORDER BY id_log DESC
        LIMIT 500;
        """;

        command.Parameters.AddWithValue(
            "@accion",
            accion
        );

        await using var reader =
            await command.ExecuteReaderAsync();

        while (await reader.ReadAsync())
        {
            registros.Add(
                new BitacoraDto
                {
                    IdLog =
                        reader.GetInt64("id_log"),

                    FechaHora =
                        reader.GetDateTime("fecha_hora"),

                    IdUsuario =
                        reader.GetInt32("id_usuario"),

                    Accion =
                        reader.GetString("accion"),

                    TablaAfectada =
                        reader.IsDBNull(
                            reader.GetOrdinal("tabla_afectada")
                        )
                            ? null
                            : reader.GetString("tabla_afectada"),

                    IdRegistro =
                        reader.IsDBNull(
                            reader.GetOrdinal("id_registro")
                        )
                            ? null
                            : reader.GetString("id_registro"),

                    Detalle =
                        reader.IsDBNull(
                            reader.GetOrdinal("detalle")
                        )
                            ? null
                            : reader.GetString("detalle")
                }
            );
        }

        return registros;
    }




}