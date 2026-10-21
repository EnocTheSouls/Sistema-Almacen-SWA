using SistemaAlmacen.Api.Data;

namespace SistemaAlmacen.Api.Features.PlanDiario;

public sealed class PlanDiarioRepository
{
    private readonly MySqlConnectionFactory
        _connectionFactory;

    private readonly MaterialKitRepository
        _materialKitRepository;

    public PlanDiarioRepository(
        MySqlConnectionFactory connectionFactory,
        MaterialKitRepository materialKitRepository)
    {
        _connectionFactory =
            connectionFactory;

        _materialKitRepository =
            materialKitRepository;
    }

    // Obtiene los materiales del plan diario
    // filtrados por proyecto y familia.
    public async Task<
        List<MaterialPlanDiarioDto>
    > ObtenerMaterialesAsync(
        string proyecto,
        string familia)
    {
        var materiales =
            new List<MaterialPlanDiarioDto>();

        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText = """
            SELECT
                bd.id_detalle
                    AS id_bom_detalle,

                a.id_arnes,

                UPPER(
                    TRIM(
                        a.numero_parte_arnes
                    )
                ) AS numero_arnes,

                UPPER(
                    TRIM(
                        COALESCE(
                            a.nivel_diseno,
                            ''
                        )
                    )
                ) AS nivel_diseno,

                m.id_material,

                UPPER(
                    TRIM(
                        m.numero_parte_material
                    )
                ) AS numero_parte_material,

                TRIM(
                    COALESCE(
                        m.descripcion,
                        ''
                    )
                ) AS descripcion,

                bd.plan_diario,

                COALESCE(
                    consumos.consumido,
                    0
                ) AS consumido,

                GREATEST(
                    bd.plan_diario
                    -
                    COALESCE(
                        consumos.consumido,
                        0
                    ),
                    0
                ) AS pendiente,

                f.nombre AS familia,

                p.nombre AS proyecto

            FROM bom_detalle AS bd

            INNER JOIN materiales AS m
                ON m.id_material =
                   bd.id_material

            INNER JOIN bom AS b
                ON b.id_bom =
                   bd.id_bom

            INNER JOIN arneses AS a
                ON a.id_arnes =
                   b.id_arnes

            INNER JOIN familias AS f
                ON f.id_familia =
                   a.id_familia

            INNER JOIN proyectos AS p
                ON p.id_proyecto =
                   f.id_proyecto

            LEFT JOIN (
                SELECT
                    id_bom_detalle,

                    SUM(
                        cantidad_consumida
                    ) AS consumido

                FROM plan_diario_consumos

                WHERE fecha_surtido =
                      CURRENT_DATE

                GROUP BY
                    id_bom_detalle
            ) AS consumos
                ON consumos.id_bom_detalle =
                   bd.id_detalle

            WHERE UPPER(
                      TRIM(p.nombre)
                  ) =
                  UPPER(
                      TRIM(@proyecto)
                  )

              AND UPPER(
                      TRIM(f.nombre)
                  ) =
                  UPPER(
                      TRIM(@familia)
                  )

              AND bd.plan_diario > 0

              AND NOT (
                  bd.numero_fila >= 9000

                  AND UPPER(
                      TRIM(
                          COALESCE(
                              bd.localizacion_bom,
                              ''
                          )
                      )
                  ) = 'CONVEYER'
              )

            ORDER BY
                a.numero_parte_arnes,
                a.nivel_diseno,
                m.numero_parte_material;
            """;

        command.Parameters.AddWithValue(
            "@proyecto",
            proyecto.Trim()
        );

        command.Parameters.AddWithValue(
            "@familia",
            familia.Trim()
        );

        await using var reader =
            await command.ExecuteReaderAsync();

        while (await reader.ReadAsync())
        {
            materiales.Add(
                new MaterialPlanDiarioDto
                {
                    IdBomDetalle =
                        reader.GetInt64(
                            "id_bom_detalle"
                        ),

                    IdArnes =
                        reader.GetInt32(
                            "id_arnes"
                        ),

                    NumeroArnes =
                        reader.GetString(
                            "numero_arnes"
                        ),

                    NivelDiseno =
                        reader.GetString(
                            "nivel_diseno"
                        ),

                    IdMaterial =
                        reader.GetInt32(
                            "id_material"
                        ),

                    NumeroParte =
                        reader.GetString(
                            "numero_parte_material"
                        ),

                    Descripcion =
                        reader.GetString(
                            "descripcion"
                        ),

                    PlanDiario =
                        reader.GetDecimal(
                            "plan_diario"
                        ),

                    Consumido =
                        reader.GetDecimal(
                            "consumido"
                        ),

                    Pendiente =
                        reader.GetDecimal(
                            "pendiente"
                        )
                }
            );
        }

        return materiales;
    }

    // Valida el serial antes de registrar el consumo.
    // Este método todavía no modifica información.
    public async Task<ResultadoEscaneoDto>
        ValidarSerialAsync(
            EscaneoPlanDiarioDto request)
    {
        var serialLimpio =
            request.SerialKit
                .Trim()
                .ToUpperInvariant();

        var proyectoLimpio =
            request.Proyecto
                .Trim()
                .ToUpperInvariant();

        var familiaLimpia =
            request.Familia
                .Trim()
                .ToUpperInvariant();

        if (string.IsNullOrWhiteSpace(
            serialLimpio))
        {
            return new ResultadoEscaneoDto
            {
                Exitoso = false,

                Mensaje =
                    "Debe escanear un serial kit."
            };
        }

        if (request.IdBomDetalle <= 0)
        {
            return new ResultadoEscaneoDto
            {
                Exitoso = false,

                Mensaje =
                    "Debe seleccionar un material del plan diario."
            };
        }

        if (string.IsNullOrWhiteSpace(
            proyectoLimpio))
        {
            return new ResultadoEscaneoDto
            {
                Exitoso = false,

                Mensaje =
                    "Debe seleccionar un proyecto."
            };
        }

        if (string.IsNullOrWhiteSpace(
            familiaLimpia))
        {
            return new ResultadoEscaneoDto
            {
                Exitoso = false,

                Mensaje =
                    "Debe seleccionar una familia."
            };
        }

        if (request.FechaSurtido == default)
        {
            return new ResultadoEscaneoDto
            {
                Exitoso = false,

                Mensaje =
                    "Debe seleccionar la fecha de surtido."
            };
        }

        // Busca el serial en los kits importados
        // desde el archivo PICS.
        var kit =
            await _materialKitRepository
                .ObtenerPorSerialAsync(
                    serialLimpio
                );

        if (kit is null)
        {
            return new ResultadoEscaneoDto
            {
                Exitoso = false,

                Mensaje =
                    "El serial no existe en la importación PICS."
            };
        }

        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText = """
            SELECT
                bd.id_detalle
                    AS id_bom_detalle,

                bd.id_material,

                bd.plan_diario,

                COALESCE(
                    (
                        SELECT
                            SUM(
                                pdc.cantidad_consumida
                            )

                        FROM plan_diario_consumos
                            AS pdc

                        WHERE pdc.id_bom_detalle =
                              bd.id_detalle

                          AND pdc.fecha_surtido =
                              @fechaSurtido
                    ),
                    0
                ) AS consumido

            FROM bom_detalle AS bd

            INNER JOIN bom AS b
                ON b.id_bom =
                   bd.id_bom

            INNER JOIN arneses AS a
                ON a.id_arnes =
                   b.id_arnes

            INNER JOIN familias AS f
                ON f.id_familia =
                   a.id_familia

            INNER JOIN proyectos AS p
                ON p.id_proyecto =
                   f.id_proyecto

            WHERE bd.id_detalle =
                  @idBomDetalle

              AND UPPER(
                      TRIM(p.nombre)
                  ) =
                  @proyecto

              AND UPPER(
                      TRIM(f.nombre)
                  ) =
                  @familia

              AND bd.plan_diario > 0

              AND NOT (
                  bd.numero_fila >= 9000

                  AND UPPER(
                      TRIM(
                          COALESCE(
                              bd.localizacion_bom,
                              ''
                          )
                      )
                  ) = 'CONVEYER'
              )

            LIMIT 1;
            """;

        command.Parameters.AddWithValue(
            "@idBomDetalle",
            request.IdBomDetalle
        );

        command.Parameters.AddWithValue(
            "@proyecto",
            proyectoLimpio
        );

        command.Parameters.AddWithValue(
            "@familia",
            familiaLimpia
        );

        command.Parameters.AddWithValue(
            "@fechaSurtido",
            request.FechaSurtido.Date
        );

        await using var reader =
            await command.ExecuteReaderAsync();

        if (!await reader.ReadAsync())
        {
            return new ResultadoEscaneoDto
            {
                Exitoso = false,

                Mensaje =
                    "El material seleccionado no pertenece al proyecto y familia indicados."
            };
        }

        var idMaterialPlan =
            reader.GetInt32(
                "id_material"
            );

        var planDiario =
            reader.GetDecimal(
                "plan_diario"
            );

        var consumido =
            reader.GetDecimal(
                "consumido"
            );

        if (kit.IdMaterial !=
            idMaterialPlan)
        {
            return new ResultadoEscaneoDto
            {
                Exitoso = false,

                Mensaje =
                    "El serial escaneado pertenece a otro material.",

                IdMaterialKit =
                    kit.IdMaterialKit,

                IdMaterial =
                    kit.IdMaterial,

                NumeroParte =
                    kit.NumeroParteMaterial,

                SerialKit =
                    kit.SerialCaja,

                CantidadDisponible =
                    kit.CantidadDisponible,

                PlanDiario =
                    planDiario,

                Consumido =
                    consumido,

                Pendiente =
                    Math.Max(
                        planDiario -
                        consumido,
                        0
                    )
            };
        }

        var pendiente =
            Math.Max(
                planDiario -
                consumido,
                0
            );

        if (pendiente <= 0)
        {
            return new ResultadoEscaneoDto
            {
                Exitoso = false,

                Mensaje =
                    "El plan diario de este material ya está completo.",

                IdMaterialKit =
                    kit.IdMaterialKit,

                IdMaterial =
                    kit.IdMaterial,

                NumeroParte =
                    kit.NumeroParteMaterial,

                SerialKit =
                    kit.SerialCaja,

                CantidadDisponible =
                    kit.CantidadDisponible,

                PlanDiario =
                    planDiario,

                Consumido =
                    consumido,

                Pendiente =
                    pendiente
            };
        }

        if (kit.CantidadDisponible <= 0)
        {
            return new ResultadoEscaneoDto
            {
                Exitoso = false,

                Mensaje =
                    "El kit escaneado no tiene cantidad disponible.",

                IdMaterialKit =
                    kit.IdMaterialKit,

                IdMaterial =
                    kit.IdMaterial,

                NumeroParte =
                    kit.NumeroParteMaterial,

                SerialKit =
                    kit.SerialCaja,

                CantidadDisponible =
                    kit.CantidadDisponible,

                PlanDiario =
                    planDiario,

                Consumido =
                    consumido,

                Pendiente =
                    pendiente
            };
        }

        // Todavía no descuenta ni registra.
        return new ResultadoEscaneoDto
        {
            Exitoso = true,

            Mensaje =
                "Serial validado correctamente.",

            IdMaterialKit =
                kit.IdMaterialKit,

            IdMaterial =
                kit.IdMaterial,

            NumeroParte =
                kit.NumeroParteMaterial,

            SerialKit =
                kit.SerialCaja,

            CantidadDisponible =
                kit.CantidadDisponible,

            CantidadConsumida =
                null,

            PlanDiario =
                planDiario,

            Consumido =
                consumido,

            Pendiente =
                pendiente
        };
    }
}