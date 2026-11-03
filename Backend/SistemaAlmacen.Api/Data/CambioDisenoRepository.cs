using MySqlConnector;
using SistemaAlmacen.Api.Models;

namespace SistemaAlmacen.Api.Data;

public sealed class CambioDisenoRepository
{
    private readonly MySqlConnectionFactory
        _connectionFactory;

    public CambioDisenoRepository(
        MySqlConnectionFactory connectionFactory)
    {
        _connectionFactory =
            connectionFactory;
    }
    public async Task<List<CambioDisenoMaterial>>
    ObtenerMaterialesCambioAsync(
        long idCambio)
    {
        var materiales =
            new List<CambioDisenoMaterial>();

        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText = """
        SELECT
            id_cambio_material,
            id_cambio,
            id_material,
            tipo_cambio,
            cantidad_anterior,
            cantidad_nueva
        FROM cambios_diseno_material
        WHERE id_cambio = @idCambio
        ORDER BY id_cambio_material;
        """;

        command.Parameters.AddWithValue(
            "@idCambio",
            idCambio
        );

        await using var reader =
            await command.ExecuteReaderAsync();

        while (await reader.ReadAsync())
        {
            materiales.Add(
                new CambioDisenoMaterial
                {
                    IdCambioMaterial =
                        reader.GetInt64(
                            "id_cambio_material"
                        ),

                    IdCambio =
                        reader.GetInt64(
                            "id_cambio"
                        ),

                    IdMaterial =
                        reader.GetInt32(
                            "id_material"
                        ),

                    TipoCambio =
                        reader.GetString(
                            "tipo_cambio"
                        ),

                    CantidadAnterior =
                        reader.IsDBNull(
                            reader.GetOrdinal(
                                "cantidad_anterior"
                            )
                        )
                            ? null
                            : reader.GetDecimal(
                                "cantidad_anterior"
                            ),

                    CantidadNueva =
                        reader.IsDBNull(
                            reader.GetOrdinal(
                                "cantidad_nueva"
                            )
                        )
                            ? null
                            : reader.GetDecimal(
                                "cantidad_nueva"
                            )
                }
            );
        }

        return materiales;
    }


    public async Task<long>
    RegistrarCambioAsync(
        CambioDiseno cambio)
    {
        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText = """
    INSERT INTO cambios_diseno
    (
        id_familia,
        numero_arnes_anterior,
        numero_arnes_nuevo,
        nivel_diseno_anterior,
        nivel_diseno_nuevo,
        id_bom_anterior,
        id_bom_nuevo,
        fecha_detectada,
        fecha_efectiva,
        estado
    )
    VALUES
    (
        @idFamilia,
        @arnesAnterior,
        @arnesNuevo,
        @disenoAnterior,
        @disenoNuevo,
        @idBomAnterior,
        @idBomNuevo,
        @fechaDetectada,
        @fechaEfectiva,
        @estado
    );
    """;

        command.Parameters.AddWithValue(
            "@idFamilia",
            cambio.IdFamilia
        );

        command.Parameters.AddWithValue(
            "@arnesAnterior",
            cambio.NumeroArnesAnterior
        );

        command.Parameters.AddWithValue(
            "@arnesNuevo",
            cambio.NumeroArnesNuevo
        );

        command.Parameters.AddWithValue(
            "@disenoAnterior",
            cambio.NivelDisenoAnterior
        );

        command.Parameters.AddWithValue(
            "@disenoNuevo",
            cambio.NivelDisenoNuevo
        );

        command.Parameters.AddWithValue(
            "@idBomAnterior",
            cambio.IdBomAnterior
        );

        command.Parameters.AddWithValue(
            "@idBomNuevo",
            cambio.IdBomNuevo
        );

        command.Parameters.AddWithValue(
            "@fechaDetectada",
            cambio.FechaDetectada
        );

        command.Parameters.AddWithValue(
            "@fechaEfectiva",
            cambio.FechaEfectiva.HasValue
                ? cambio.FechaEfectiva.Value
                : DBNull.Value
        );

        command.Parameters.AddWithValue(
            "@estado",
            cambio.Estado
        );

        await command.ExecuteNonQueryAsync();

        return command.LastInsertedId;
    }

    public async Task
    RegistrarMaterialAsync(
        CambioDisenoMaterial material)
    {
        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText = """
    INSERT INTO cambios_diseno_material
    (
        id_cambio,
        id_material,
        tipo_cambio,
        cantidad_anterior,
        cantidad_nueva
    )
    VALUES
    (
        @idCambio,
        @idMaterial,
        @tipoCambio,
        @cantidadAnterior,
        @cantidadNueva
    );
    """;

        command.Parameters.AddWithValue(
            "@idCambio",
            material.IdCambio
        );

        command.Parameters.AddWithValue(
            "@idMaterial",
            material.IdMaterial
        );

        command.Parameters.AddWithValue(
            "@tipoCambio",
            material.TipoCambio
        );

        command.Parameters.AddWithValue(
            "@cantidadAnterior",
            material.CantidadAnterior.HasValue
                ? material.CantidadAnterior.Value
                : DBNull.Value
        );
        command.Parameters.AddWithValue(
            "@cantidadNueva",
            material.CantidadNueva.HasValue
                ? material.CantidadNueva.Value
                : DBNull.Value
        );

        await command.ExecuteNonQueryAsync();
    }
    public async Task<List<CambioDiseno>>
        ObtenerPendientesAsync()
    {
        var cambios =
            new List<CambioDiseno>();

        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText = """
    SELECT
        *
    FROM cambios_diseno
    WHERE estado = 'DETECTADO'
    ORDER BY fecha_detectada DESC;
    """;

        await using var reader =
            await command.ExecuteReaderAsync();

        while (await reader.ReadAsync())
        {
            cambios.Add(
                new CambioDiseno
                {
                    IdCambio =
                        reader.GetInt64(
                            "id_cambio"
                        ),

                    IdFamilia =
                        reader.GetInt32(
                            "id_familia"
                        ),

                    NumeroArnesAnterior =
                        reader.GetString(
                            "numero_arnes_anterior"
                        ),

                    NumeroArnesNuevo =
                        reader.GetString(
                            "numero_arnes_nuevo"
                        ),

                    NivelDisenoAnterior =
                        reader.GetString(
                            "nivel_diseno_anterior"
                        ),

                    NivelDisenoNuevo =
                        reader.GetString(
                            "nivel_diseno_nuevo"
                        ),

                    IdBomAnterior =
                        reader.GetInt32(
                            "id_bom_anterior"
                        ),

                    IdBomNuevo =
                        reader.GetInt32(
                            "id_bom_nuevo"
                        ),

                    FechaDetectada =
                        reader.GetDateTime(
                            "fecha_detectada"
                        ),

                    Estado =
                        reader.GetString(
                            "estado"
                        )
                }
            );
        }

        return cambios;
    }

    public async Task
        AutorizarAsync(
            long idCambio,
            int idUsuario,
            string? observaciones)
    {
        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText = """
    UPDATE cambios_diseno
    SET
        estado = 'AUTORIZADO',
        autorizado_por =
            @idUsuario,
        fecha_autorizacion =
            NOW(),
        observaciones =
            @observaciones
    WHERE id_cambio =
        @idCambio;
    """;

        command.Parameters.AddWithValue(
            "@idCambio",
            idCambio
        );

        command.Parameters.AddWithValue(
            "@idUsuario",
            idUsuario
        );

        command.Parameters.AddWithValue(
            "@observaciones",
            string.IsNullOrWhiteSpace(
                observaciones
            )
                ? DBNull.Value
                : observaciones
        );

        await command.ExecuteNonQueryAsync();
    }





}

