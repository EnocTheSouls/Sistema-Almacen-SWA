using MySqlConnector;
using System.Linq;
using SistemaAlmacen.Api.Models;

namespace SistemaAlmacen.Api.Data;

public sealed class AlertaCambioDisenoRepository
{
    private readonly MySqlConnectionFactory _connectionFactory;

    private readonly CambioDisenoRepository
    _cambioDisenoRepository;

    public AlertaCambioDisenoRepository(
    MySqlConnectionFactory connectionFactory,
    CambioDisenoRepository cambioDisenoRepository)
    {
        _connectionFactory =
            connectionFactory;

        _cambioDisenoRepository =
            cambioDisenoRepository;
    }


    public async Task<(List<AlertaCambioDiseno> Alertas, int TotalCount)>
    ObtenerAlertasAsync(
        int page,
        int pageSize)
    {
        var alertas =
            new List<AlertaCambioDiseno>();

        var importaciones =
            await ObtenerUltimasImportacionesAsync();

        if (importaciones.Count < 2)
        {
            return (alertas, 0);
        }

        var comparativo =
            await _cambioDisenoRepository
                .ObtenerComparativoArnesesAsync(
                    importaciones[1],
                    importaciones[0]
                );

        // Solo cambios de diseño reales (diseño distinto).
        // Se descarta cualquier fila donde el diseño anterior
        // y el nuevo sean iguales (no es un cambio).
        var cambiosReales =
            comparativo
                .Where(x =>
                    x.TipoCambio ==
                    "DISEÑO_MODIFICADO" &&
                    !string.Equals(
                        x.DisenoAnterior?.Trim(),
                        x.DisenoNuevo?.Trim(),
                        StringComparison.OrdinalIgnoreCase
                    ))
                .OrderBy(x =>
                    x.DiasRestantes)
                .ToList();

        var totalCount =
            cambiosReales.Count;

        var alertasPaginadas =
            cambiosReales
                .Skip(
                    (page - 1) * pageSize
                )
                .Take(pageSize)
                .Select(
                    cambio =>
                    {
                        var nivel =
                            cambio.DiasRestantes <= 14
                                ? "Critica"
                                : cambio.DiasRestantes <= 30
                                    ? "Alta"
                                    : "Media";

                        return new AlertaCambioDiseno
                        {
                            Proyecto =
                                cambio.Proyecto,

                            Familia =
                                cambio.Familia,

                            ArnesActual =
                                cambio.NumeroParteAnterior,

                            DisenoActual =
                                cambio.DisenoAnterior,

                            ArnesSiguiente =
                                cambio.NumeroParteNuevo,

                            DisenoSiguiente =
                                cambio.DisenoNuevo,

                            FechaCambio =
                                DateOnly.FromDateTime(
                                    cambio.FechaInicio
                                ),

                            DiasRestantes =
                                cambio.DiasRestantes,

                            NivelAlerta =
                                nivel
                        };
                    }
                )
                .ToList();

        return (alertasPaginadas, totalCount);
    }

    private async Task<List<long>>
        ObtenerUltimasImportacionesAsync()
    {
        var resultado =
            new List<long>();

        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText = """
    SELECT
        id_importacion_5mf
    FROM importaciones_5mf
    WHERE estado LIKE 'Completado%'
    ORDER BY id_importacion_5mf DESC
    LIMIT 2;
    """;

        await using var reader =
            await command.ExecuteReaderAsync();

        while (
            await reader.ReadAsync()
        )
        {
            resultado.Add(
                reader.GetInt64(
                    "id_importacion_5mf"
                )
            );
        }

        return resultado;
    }

}