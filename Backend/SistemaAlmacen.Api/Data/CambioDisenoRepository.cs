using MySqlConnector;
using System.Collections.Generic;
using System.Linq;
using SistemaAlmacen.Api.Dtos;
using SistemaAlmacen.Api.Models;

namespace SistemaAlmacen.Api.Data;

// Comparaciones 5MF y transiciones de diseno (anterior vs nuevo),
// asociando siempre por proyecto. Solo cambios de diseno reales.
public sealed class CambioDisenoRepository
{

    private sealed class ArnesImportacion
    {
        public string NumeroParte { get; set; } = "";

        public string Diseno { get; set; } = "";

        public string Proyecto { get; set; } = "";

        public string Familia { get; set; } = "";

        public int Semana { get; set; }

        public DateTime FechaInicio { get; set; }


    }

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

    public async Task<List<CambioDisenoInventario>>
ObtenerInventarioAfectadoAsync(
    long idCambio)
    {
        var resultado =
            new List<CambioDisenoInventario>();

        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText = """
        SELECT
            cdm.id_material,

            m.numero_parte_material,

            cdm.tipo_cambio,

            COALESCE(
                (
                    SELECT
                        SUM(
                            mk.cantidad_disponible
                        )
                    FROM material_kit mk
                    WHERE mk.id_material =
                        cdm.id_material
                    AND mk.activo = TRUE
                ),
                0
            ) AS inventario_pics,

            COALESCE(
                (
                    SELECT
                        SUM(
                            il.cantidad_disponible
                        )
                    FROM inventario_linea il
                    WHERE il.id_material =
                        cdm.id_material
                ),
                0
            ) AS inventario_linea

        FROM cambios_diseno_material cdm

        INNER JOIN materiales m
            ON m.id_material =
            cdm.id_material

        WHERE cdm.id_cambio =
            @idCambio

        ORDER BY
            cdm.tipo_cambio,
            m.numero_parte_material;
        """;

        command.Parameters.AddWithValue(
            "@idCambio",
            idCambio
        );

        await using var reader =
            await command.ExecuteReaderAsync();

        while (await reader.ReadAsync())
        {
            resultado.Add(
                new CambioDisenoInventario
                {
                    IdMaterial =
                        reader.GetInt32(
                            "id_material"
                        ),

                    NumeroParte =
                        reader.GetString(
                            "numero_parte_material"
                        ),

                    TipoCambio =
                        reader.GetString(
                            "tipo_cambio"
                        ),

                    InventarioPics =
                        Convert.ToDecimal(
                            reader["inventario_pics"]
                        ),

                    InventarioLinea =
                        Convert.ToDecimal(
                            reader["inventario_linea"]
                        )
                }
            );
        }

        return resultado;
    }


    public async Task<
      List<Comparativo5MfDto>
  > ObtenerComparativo5MfAsync(
      long importacionAnterior,
      long importacionActual)
    {
        var resultado =
            new List<Comparativo5MfDto>();

        await using var connection =
                _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var command =
                    connection.CreateCommand();

        command.CommandText = """
    WITH importaciones AS
    (
        SELECT
            id_importacion_5mf,
            ROW_NUMBER() OVER (
                ORDER BY id_importacion_5mf DESC
            ) AS rn
        FROM importaciones_5mf
        WHERE estado LIKE 'Completado%'
    )

    SELECT

        a.numero_parte_arnes,

        a.nivel_diseno,

        COALESCE(
            anterior.sets_planeados,
            0
        ) AS sets_anterior,

        COALESCE(
            actual.sets_planeados,
            0
        ) AS sets_actual

    FROM arneses a

    LEFT JOIN
    (
        SELECT
            psa.id_arnes,
            SUM(psa.sets_planeados)
                AS sets_planeados

        FROM plan_semanal_arnes psa

        INNER JOIN importaciones i
            ON i.id_importacion_5mf =
               psa.id_importacion_5mf

        WHERE psa.id_importacion_5mf =
    @importacionAnterior

        GROUP BY psa.id_arnes
    ) anterior
        ON anterior.id_arnes =
           a.id_arnes

    LEFT JOIN
    (
        SELECT
            psa.id_arnes,
            SUM(psa.sets_planeados)
                AS sets_planeados

        FROM plan_semanal_arnes psa

        INNER JOIN importaciones i
            ON i.id_importacion_5mf =
               psa.id_importacion_5mf

        WHERE psa.id_importacion_5mf =
    @importacionActual

        GROUP BY psa.id_arnes
    ) actual
        ON actual.id_arnes =
           a.id_arnes

    WHERE
        COALESCE(
            anterior.sets_planeados,
            0
        ) <>
        COALESCE(
            actual.sets_planeados,
            0
        )

    ORDER BY
        ABS(
            COALESCE(
                actual.sets_planeados,
                0
            )
            -
            COALESCE(
                anterior.sets_planeados,
                0
            )
        ) DESC;
    """;

        command.Parameters.AddWithValue(
            "@importacionAnterior",
            importacionAnterior
        );

        command.Parameters.AddWithValue(
            "@importacionActual",
            importacionActual
        );

        await using var reader =
            await command.ExecuteReaderAsync();

        while (await reader.ReadAsync())
        {
            resultado.Add(
                new Comparativo5MfDto
                {
                    NumeroArnes =
                        reader.GetString(
                            "numero_parte_arnes"
                        ),

                    NivelDiseno =
                        reader.GetString(
                            "nivel_diseno"
                        ),

                    SetsAnterior =
                        Convert.ToDecimal(
                            reader[
                                "sets_anterior"
                            ]
                        ),

                    SetsActual =
                        Convert.ToDecimal(
                            reader[
                                "sets_actual"
                            ]
                        )
                }
            );
        }

        return resultado;
    }



    public async Task<
    List<ComparativoArnes5MfDto>
> ObtenerComparativoArnesesAsync(
    long importacionAnterior,
    long importacionActual)
    {
        var resultado =
            new List<ComparativoArnes5MfDto>();

        var anterior =
            new List<ArnesImportacion>();

        var actual =
            new List<ArnesImportacion>();

        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        // IMPORTACION ANTERIOR

        await using (var command =
            connection.CreateCommand())
        {
            command.CommandText = """
        SELECT DISTINCT
            a.numero_parte_arnes,
            a.nivel_diseno,
            p.nombre AS proyecto,
            f.nombre AS familia,
            psa.semana_iso,
            psa.fecha_inicio
        FROM plan_semanal_arnes psa
        INNER JOIN arneses a
            ON a.id_arnes = psa.id_arnes
        INNER JOIN familias f
            ON f.id_familia = a.id_familia
        INNER JOIN proyectos p
            ON p.id_proyecto = f.id_proyecto
        WHERE psa.id_importacion_5mf =
            @importacionAnterior
        """;

            command.Parameters.AddWithValue(
                "@importacionAnterior",
                importacionAnterior
            );

            await using var reader =
                await command.ExecuteReaderAsync();

            while (await reader.ReadAsync())
            {
                anterior.Add(
                    new ArnesImportacion
                    {
                        NumeroParte =
                            reader.GetString(
                                "numero_parte_arnes"
                            ),

                        Diseno =
                            reader.GetString(
                                "nivel_diseno"
                            ),

                        Proyecto =
                            reader.GetString(
                                "proyecto"
                            ),

                        Familia =
                            reader.GetString(
                                "familia"
                            ),

                        Semana =
                            reader.GetInt32(
                                "semana_iso"
                            ),
                        FechaInicio =
                            reader.GetDateTime(
                                "fecha_inicio"
                            )
                    });
            }
        }

        // IMPORTACION ACTUAL

        await using (var command =
            connection.CreateCommand())
        {
            command.CommandText = """
        SELECT DISTINCT
            a.numero_parte_arnes,
            a.nivel_diseno,
            p.nombre AS proyecto,
            f.nombre AS familia,
            psa.semana_iso,
            psa.fecha_inicio
        FROM plan_semanal_arnes psa
        INNER JOIN arneses a
            ON a.id_arnes = psa.id_arnes

        INNER JOIN familias f
            ON f.id_familia = a.id_familia

        INNER JOIN proyectos p
            ON p.id_proyecto = f.id_proyecto

        WHERE psa.id_importacion_5mf =
            @importacionActual
        """;

            command.Parameters.AddWithValue(
                "@importacionActual",
                importacionActual
            );

            await using var reader =
                await command.ExecuteReaderAsync();

            while (await reader.ReadAsync())
            {
                actual.Add(
                    new ArnesImportacion
                    {
                        NumeroParte =
                            reader.GetString(
                                "numero_parte_arnes"
                            ),
                        Diseno =
                            reader.GetString(
                                "nivel_diseno"
                            ),
                        Proyecto =
                            reader.GetString(
                                "proyecto"
                            ),
                        Familia =
                            reader.GetString(
                                "familia"
                            ),
                        Semana =
                            reader.GetInt32(
                                "semana_iso"
                            ),
                        FechaInicio =
                            reader.GetDateTime(
                                "fecha_inicio"
                            )

                    });
            }
        }

        var catalogoAnterior =
            anterior
                .Select(x =>
                    $"{x.NumeroParte}|{x.Diseno}")
                .ToHashSet();

        var catalogoActual =
            actual
                .Select(x =>
                    $"{x.NumeroParte}|{x.Diseno}")
                .ToHashSet();



        var numeroParteActual =
            actual
                .GroupBy(x => x.NumeroParte)
                .ToDictionary(
                    g => g.Key,
                    g => g.First().Diseno
                );


        var cambiosDiseno =
            new HashSet<string>();


        foreach (var item in anterior)
        {
            if (!numeroParteActual.TryGetValue(
                item.NumeroParte,
                out var disenoActual))
            {
                continue;
            }

            if (item.Diseno != disenoActual)
            {
                cambiosDiseno.Add(
                    item.NumeroParte
                );

                resultado.Add(
                    new ComparativoArnes5MfDto
                    {
                        TipoCambio =
                                    "DISEÑO_MODIFICADO",

                        Proyecto = item.Proyecto,

                        Familia = item.Familia,

                        Semana = item.Semana,

                        FechaInicio =
                        item.FechaInicio,

                        DiasRestantes =
                        (item.FechaInicio.Date -
                        DateTime.Today).Days,

                        NumeroParteAnterior =
                        item.NumeroParte,

                        DisenoAnterior =
                        item.Diseno,

                        NumeroParteNuevo =
                        item.NumeroParte,

                        DisenoNuevo =
                        disenoActual
                    });
            }
        }

        // NUEVOS

        foreach (var item in actual)
        {
            if (
                cambiosDiseno.Contains(
                    item.NumeroParte
                )
            )
            {
                continue;
            }

            var llave =
                $"{item.NumeroParte}|{item.Diseno}";

            if (!catalogoAnterior.Contains(
                llave))
            {
                resultado.Add(
                    new ComparativoArnes5MfDto
                    {
                        TipoCambio =
                            "NUEVO",
                        Proyecto = item.Proyecto,

                        Familia = item.Familia,

                        Semana = item.Semana,

                        FechaInicio =
                            item.FechaInicio,

                        DiasRestantes =
                            (item.FechaInicio.Date -
                            DateTime.Today).Days,

                        NumeroParteAnterior =
                            item.NumeroParte,

                        DisenoAnterior =
                            item.Diseno,

                        NumeroParteNuevo =
                            item.NumeroParte,

                        DisenoNuevo =
                            item.Diseno


                    });
            }
        }

        // ELIMINADOS

        foreach (var item in anterior)
        {
            if (
                cambiosDiseno.Contains(
                    item.NumeroParte
                )
            )
            {
                continue;
            }

            var llave =
                $"{item.NumeroParte}|{item.Diseno}";

            if (!catalogoActual.Contains(
                llave))
            {
                resultado.Add(
    new ComparativoArnes5MfDto
    {
        TipoCambio =
            "ELIMINADO",
        Proyecto = item.Proyecto,

        Familia = item.Familia,

        Semana = item.Semana,

        FechaInicio =
        item.FechaInicio,

        DiasRestantes =
        (item.FechaInicio.Date -
         DateTime.Today).Days,

        NumeroParteAnterior =
        item.NumeroParte,

        DisenoAnterior =
        item.Diseno,

        NumeroParteNuevo =
        item.NumeroParte,

        DisenoNuevo =
        item.Diseno


    });

            }
        }

        return resultado;

    }

    public async Task<Cambio5MfDetalleDto?>
ObtenerDetalleCambioAsync(
    string numeroParte)
    {
        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        var sqlCambio =
            """
        SELECT
            id_cambio,
            nivel_diseno_anterior,
            nivel_diseno_nuevo
        FROM cambios_diseno
        WHERE
            numero_arnes_nuevo = @numeroParte
            OR numero_arnes_anterior = @numeroParte
        ORDER BY id_cambio DESC
        LIMIT 1
        """;

        await using var commandCambio =
            connection.CreateCommand();

        commandCambio.CommandText =
            sqlCambio;

        commandCambio.Parameters.Add(
            new MySqlParameter(
                "@numeroParte",
                numeroParte
            )
        );

        await using var reader =
            await commandCambio
                .ExecuteReaderAsync();

        if (!await reader.ReadAsync())
        {
            return null;
        }

        var idCambio =
            reader.GetInt64(
                "id_cambio"
            );

        var resultado =
            new Cambio5MfDetalleDto
            {
                NumeroParte =
                    numeroParte,

                DisenoAnterior =
                    reader[
                        "nivel_diseno_anterior"
                    ]?.ToString() ?? "",

                DisenoNuevo =
                    reader[
                        "nivel_diseno_nuevo"
                    ]?.ToString() ?? ""
            };

        await reader.CloseAsync();

        var sqlMateriales =
            """
        SELECT
            cdm.tipo_cambio,
            m.numero_parte_material,
            m.descripcion
        FROM cambios_diseno_material cdm
        INNER JOIN materiales m
            ON m.id_material =
               cdm.id_material
        WHERE cdm.id_cambio =
              @idCambio
          AND UPPER(TRIM(m.generic_code)) IN ('C','P')
        ORDER BY
              m.numero_parte_material
        """;

        await using var commandMateriales =
            connection.CreateCommand();

        commandMateriales.CommandText =
            sqlMateriales;

        commandMateriales.Parameters.Add(
            new MySqlParameter(
                "@idCambio",
                idCambio
            )
        );

        await using var readerMaterial =
            await commandMateriales
                .ExecuteReaderAsync();

        while (
            await readerMaterial.ReadAsync()
        )
        {
            var material =
                new MaterialCambioDto
                {
                    NumeroParte =
                        readerMaterial[
                            "numero_parte_material"
                        ]?.ToString() ?? "",

                    Descripcion =
                        readerMaterial[
                            "descripcion"
                        ]?.ToString() ?? ""
                };

            var tipo =
                readerMaterial[
                    "tipo_cambio"
                ]?.ToString();

            if (tipo == "AGREGADO")
            {
                resultado
                    .MaterialesAgregados
                    .Add(material);
            }
            else if (
                tipo == "ELIMINADO"
            )
            {
                resultado
                    .MaterialesObsoletos
                    .Add(material);
            }
        }

        return resultado;
    }


    public async Task ActualizarVisibilidadPlanAsync(
    string numeroParte,
    bool visible)
    {
        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText = """
        UPDATE arneses
        SET mostrar_plan_diario = @visible
        WHERE numero_parte_arnes = @numeroParte;
        """;

        command.Parameters.AddWithValue(
            "@visible",
            visible
        );

        command.Parameters.AddWithValue(
            "@numeroParte",
            numeroParte
        );

        await command.ExecuteNonQueryAsync();
    }



    public async Task CrearPlanSemanalSiNoExisteAsync(
        string numeroParte)
    {
        await Task.CompletedTask;
    }

    // Compara el 5MF del periodo anterior contra el nuevo,
    // pero asociando SIEMPRE por proyecto: para cada proyecto
    // se toman sus dos importaciones mas recientes (nuevo vs
    // anterior) y se comparan entre si. Nunca se compara un
    // proyecto contra otro (p.ej. Rivian vs Stellantis).
    // Solo devuelve cambios de diseno reales.
    public async Task<List<ComparativoArnes5MfDto>>
        ObtenerComparativoUltimoPeriodoAsync()
    {
        var resultado =
            new List<ComparativoArnes5MfDto>();

        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        // Importaciones completadas que tienen datos de plan,
        // de la mas reciente a la mas antigua.
        var importsOrdenados =
            new List<long>();

        await using (var command =
            connection.CreateCommand())
        {
            command.CommandText = """
        SELECT DISTINCT
            psa.id_importacion_5mf
        FROM plan_semanal_arnes psa
        INNER JOIN importaciones_5mf i
            ON i.id_importacion_5mf =
               psa.id_importacion_5mf
        WHERE i.estado LIKE 'Completado%'
        ORDER BY
            psa.id_importacion_5mf DESC;
        """;

            await using var reader =
                await command.ExecuteReaderAsync();

            while (await reader.ReadAsync())
            {
                importsOrdenados.Add(
                    reader.GetInt64(
                        "id_importacion_5mf"
                    )
                );
            }
        }

        if (importsOrdenados.Count < 2)
        {
            return resultado;
        }

        // Proyectos que contiene cada importacion y la firma
        // de diseno (arnes|nivel) por proyecto, para detectar
        // importaciones repetidas sin cambios.
        var proyectosPorImport =
            new Dictionary<long, HashSet<int>>();

        var firmasPorImportProyecto =
            new Dictionary<long, Dictionary<int, HashSet<string>>>();

        await using (var command =
            connection.CreateCommand())
        {
            command.CommandText = """
        SELECT
            psa.id_importacion_5mf,
            p.id_proyecto,
            a.numero_parte_arnes,
            a.nivel_diseno
        FROM plan_semanal_arnes psa
        INNER JOIN importaciones_5mf i
            ON i.id_importacion_5mf =
               psa.id_importacion_5mf
        INNER JOIN arneses a
            ON a.id_arnes = psa.id_arnes
        INNER JOIN familias f
            ON f.id_familia = a.id_familia
        INNER JOIN proyectos p
            ON p.id_proyecto = f.id_proyecto
        WHERE i.estado LIKE 'Completado%';
        """;

            await using var reader =
                await command.ExecuteReaderAsync();

            while (await reader.ReadAsync())
            {
                var idImport =
                    reader.GetInt64(
                        "id_importacion_5mf"
                    );

                var idProyecto =
                    reader.GetInt32(
                        "id_proyecto"
                    );

                var numeroParte =
                    reader.GetString(
                        "numero_parte_arnes"
                    );

                var nivelDiseno =
                    reader.GetString(
                        "nivel_diseno"
                    );

                if (!proyectosPorImport
                    .TryGetValue(
                        idImport,
                        out var set))
                {
                    set = new HashSet<int>();

                    proyectosPorImport[
                        idImport
                    ] = set;
                }

                set.Add(idProyecto);

                if (!firmasPorImportProyecto
                    .TryGetValue(
                        idImport,
                        out var porProyecto))
                {
                    porProyecto =
                        new Dictionary<int, HashSet<string>>();

                    firmasPorImportProyecto[
                        idImport
                    ] = porProyecto;
                }

                if (!porProyecto
                    .TryGetValue(
                        idProyecto,
                        out var elementos))
                {
                    elementos =
                        new HashSet<string>();

                    porProyecto[
                        idProyecto
                    ] = elementos;
                }

                elementos.Add(
                    $"{numeroParte}|{nivelDiseno}"
                );
            }
        }

        // Firma estable (ordenada) por importacion y proyecto.
        var firmas =
            new Dictionary<long, Dictionary<int, string>>();

        foreach (var kvpImport in firmasPorImportProyecto)
        {
            var porProyecto =
                new Dictionary<int, string>();

            foreach (var kvpProyecto in kvpImport.Value)
            {
                porProyecto[
                    kvpProyecto.Key
                ] = string.Join(
                    ";",
                    kvpProyecto.Value
                        .OrderBy(x => x)
                );
            }

            firmas[kvpImport.Key] = porProyecto;
        }

        // Para cada proyecto, empareja su importacion mas
        // reciente (nuevo) con la anterior (previo).
        var importsPorProyecto =
            new Dictionary<int, List<long>>();

        foreach (var idImport in importsOrdenados)
        {
            if (!proyectosPorImport.TryGetValue(
                idImport,
                out var proyectos))
            {
                continue;
            }

            foreach (var idProyecto in proyectos)
            {
                if (!importsPorProyecto
                    .TryGetValue(
                        idProyecto,
                        out var lista))
                {
                    lista = new List<long>();

                    importsPorProyecto[
                        idProyecto
                    ] = lista;
                }

                // Omite importaciones repetidas (misma firma de
                // diseno que la mas reciente ya tomada) para que
                // un re-import del mismo archivo no oculte un
                // cambio real anterior.
                if (lista.Count > 0)
                {
                    var idUltimo =
                        lista[^1];

                    var firmaActual =
                        ObtenerFirma(
                            firmas,
                            idImport,
                            idProyecto
                        );

                    var firmaUltima =
                        ObtenerFirma(
                            firmas,
                            idUltimo,
                            idProyecto
                        );

                    if (firmaActual == firmaUltima)
                    {
                        continue;
                    }
                }

                lista.Add(idImport);
            }
        }

        var paresProcesados =
            new HashSet<string>();

        foreach (var kvp in importsPorProyecto)
        {
            var lista = kvp.Value;

            if (lista.Count < 2)
            {
                continue;
            }

            var actual = lista[0];

            var anterior = lista[1];

            var clave =
                $"{anterior}|{actual}";

            if (!paresProcesados.Add(clave))
            {
                continue;
            }

            var comparativo =
                await ObtenerComparativoArnesesAsync(
                    anterior,
                    actual
                );

            foreach (var cambio in comparativo)
            {
                if (cambio.TipoCambio !=
                    "DISEÑO_MODIFICADO")
                {
                    continue;
                }

                if (string.Equals(
                    cambio.DisenoAnterior?.Trim(),
                    cambio.DisenoNuevo?.Trim(),
                    StringComparison
                        .OrdinalIgnoreCase))
                {
                    continue;
                }

                // Descarta cambios cuya fecha ya paso: solo
                // interesan los vigentes o futuros.
                if (cambio.DiasRestantes < 0)
                {
                    continue;
                }

                resultado.Add(cambio);
            }
        }

        return resultado;
    }

    private static string ObtenerFirma(
        Dictionary<long, Dictionary<int, string>> firmas,
        long idImport,
        int idProyecto)
    {
        if (firmas.TryGetValue(
            idImport,
            out var porProyecto) &&
            porProyecto.TryGetValue(
                idProyecto,
                out var firma))
        {
            return firma;
        }

        return string.Empty;
    }
}