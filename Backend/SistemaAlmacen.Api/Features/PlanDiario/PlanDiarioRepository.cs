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
    DateTime fechaSurtido,
    string proyecto,
    string familia)
    {
        var proyectoConsulta =
             proyecto
        .Trim()
        .ToUpperInvariant();

        if (
            proyectoConsulta == "RIVIAN" ||
            proyectoConsulta == "RIV 2" ||
            proyectoConsulta == "RIV2"
        )
        {
            proyectoConsulta = "RIV";
        }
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

                COALESCE(
                    inventario_linea_actual
                        .cantidad_disponible,
                    0
                ) AS en_linea,

                f.nombre AS familia,

                

                p.nombre AS proyecto,

                EXISTS (
                    SELECT 1
                    FROM plan_diario_incidencias AS pdi
                    WHERE pdi.id_bom_detalle =
                            bd.id_detalle

                    AND pdi.fecha_surtido =
                            @fechaSurtido
                        
                    AND pdi.tipo_incidencia IN (
                    'SIN_KIT_PICS',
                    'SERIAL_ALTERNATIVO'
                )

                    
                ) AS sin_kit_pics

                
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
                    @fechaSurtido

                GROUP BY
                    id_bom_detalle
            ) AS consumos
                ON consumos.id_bom_detalle =
                   bd.id_detalle

            LEFT JOIN inventario_linea
                AS inventario_linea_actual

                ON inventario_linea_actual.id_proyecto =
                p.id_proyecto

            AND inventario_linea_actual.id_familia =
                f.id_familia

            AND inventario_linea_actual.id_material =
                bd.id_material

            WHERE UPPER(
                      TRIM(p.nombre)
                  ) =
                  UPPER(
                      TRIM(@proyecto)
                  )

              AND (
                    UPPER(
                        TRIM(f.nombre)
                    ) =
                    UPPER(
                        TRIM(@familia)
                    )

                    OR UPPER(
                        TRIM(f.nombre)
                    ) LIKE CONCAT(
                        UPPER(
                            TRIM(@familia)
                        ),
                        ' %'
                    )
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
                UPPER(
                    TRIM(
                        m.numero_parte_material
                    )
                ),
                bd.id_detalle;

            
            """;

        command.Parameters.AddWithValue(
    "@proyecto",
    proyectoConsulta
);


        command.Parameters.AddWithValue(
            "@familia",
            familia.Trim()
        );

        command.Parameters.AddWithValue(
            "@fechaSurtido",
            fechaSurtido.Date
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
                        ),

                    EnLinea =
                        reader.GetDecimal(
                            "en_linea"
                        ),

                    SinKitPics =
                        reader.GetBoolean(
                            "sin_kit_pics"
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
        var serialAlternativo =
            serialLimpio.StartsWith(
                "SKITS",
                StringComparison.Ordinal
            )
                ? serialLimpio[1..]
                : serialLimpio;

        var proyectoLimpio =
            request.Proyecto
                .Trim()
                .ToUpperInvariant();
        if (
            proyectoLimpio == "RIVIAN" ||
            proyectoLimpio == "RIV 2" ||
            proyectoLimpio == "RIV2"
        )
        {
            proyectoLimpio = "RIV";
        }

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
                     "Debe escanear un serial de PICS."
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

        if (
            kit is null &&
            serialAlternativo != serialLimpio
        )
        {
            kit =
                await _materialKitRepository
                    .ObtenerPorSerialAsync(
                        serialAlternativo
                    );
        }

        if (kit is null)
        {
            return new ResultadoEscaneoDto
            {
                Exitoso = false,

                Mensaje = "El serial no existe en PICS. Puede utilizar Selección manual para registrar la excepción."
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
                    ) = @proyecto

                    AND (
                        UPPER(
                            TRIM(f.nombre)
                        ) = @familia

                        OR UPPER(
                            TRIM(f.nombre)
                        ) LIKE CONCAT(
                            @familia,
                            ' %'
                        )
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
                    "El serial de PICS no tiene cantidad disponible.",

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

    // Registra el consumo del kit contra
    // el plan diario y el MRP más antiguo.
    public async Task<ResultadoEscaneoDto>
        RegistrarConsumoAsync(
            EscaneoPlanDiarioDto request)
    {
        var serialLimpio =
    request.SerialKit
        .Trim()
        .ToUpperInvariant();

        // Algunos escáneres agregan una S al inicio.
        // Primero se busca el serial exacto y después
        // la alternativa sin esa S.
        var serialAlternativo =
            serialLimpio.StartsWith(
                "SKITS",
                StringComparison.Ordinal
            )
                ? serialLimpio[1..]
                : serialLimpio;

        var proyectoLimpio =
                    request.Proyecto
                        .Trim()
                        .ToUpperInvariant();

        if (
        proyectoLimpio == "RIVIAN" ||
        proyectoLimpio == "RIV 2" ||
        proyectoLimpio == "RIV2"
        )
        {
            proyectoLimpio = "RIV";
        }

        var familiaLimpia =
            request.Familia
                .Trim()
                .ToUpperInvariant();

        if (string.IsNullOrWhiteSpace(
            serialLimpio))
        {
            return CrearError(
                "Debe escanear un serial de PICS."
            );
        }

        if (request.IdBomDetalle <= 0)
        {
            return CrearError(
                "Debe seleccionar un material del plan diario."
            );
        }

        if (string.IsNullOrWhiteSpace(
            proyectoLimpio))
        {
            return CrearError(
                "Debe seleccionar un proyecto."
            );
        }

        if (string.IsNullOrWhiteSpace(
            familiaLimpia))
        {
            return CrearError(
                "Debe seleccionar una familia."
            );
        }

        if (request.FechaSurtido == default)
        {
            return CrearError(
                "Debe seleccionar la fecha de surtido."
            );
        }

        if (request.IdUsuario <= 0)
        {
            return CrearError(
                "No se pudo identificar al usuario."
            );
        }

        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var transaction =
            await connection.BeginTransactionAsync();

        try
        {
            // Valida que el detalle solicitado sea
            // el primer material pendiente del orden.
            await using (
                var ordenCommand =
                    connection.CreateCommand()
            )
            {
                ordenCommand.Transaction =
                    transaction;

                ordenCommand.CommandText = """
                SELECT
                    bd.id_detalle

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
                        @fechaSurtido

                    GROUP BY
                        id_bom_detalle
                ) AS consumos
                    ON consumos.id_bom_detalle =
                    bd.id_detalle

                LEFT JOIN plan_diario_incidencias
                    AS incidencia
                    ON incidencia.id_bom_detalle =
                    bd.id_detalle

                AND incidencia.fecha_surtido =
                    @fechaSurtido

                AND incidencia.tipo_incidencia IN (
                    'SIN_KIT_PICS',
                    'SERIAL_ALTERNATIVO'
                )
                WHERE UPPER(
                        TRIM(p.nombre)
                    ) = @proyecto

                AND (
                    UPPER(
                        TRIM(f.nombre)
                    ) = @familia

                    OR UPPER(
                        TRIM(f.nombre)
                    ) LIKE CONCAT(
                        @familia,
                        ' %'
                    )
                )

                AND bd.plan_diario > 0

                AND GREATEST(
                        bd.plan_diario
                        -
                        COALESCE(
                            consumos.consumido,
                            0
                        ),
                        0
                    ) > 0

                AND incidencia.id_incidencia
                    IS NULL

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
                    UPPER(
                        TRIM(
                            m.numero_parte_material
                        )
                    ),
                    bd.id_detalle

                LIMIT 1

                FOR UPDATE;
                """;


                ordenCommand.Parameters.AddWithValue(
                    "@fechaSurtido",
                    request.FechaSurtido.Date
                );

                ordenCommand.Parameters.AddWithValue(
                    "@proyecto",
                    proyectoLimpio
                );

                ordenCommand.Parameters.AddWithValue(
                    "@familia",
                    familiaLimpia
                );
                var idBomDetalleActual =
                    await ordenCommand
                        .ExecuteScalarAsync();

                if (
                    idBomDetalleActual is null ||
                    idBomDetalleActual is DBNull
                )
                {
                    await transaction.RollbackAsync();

                    return CrearError(
                        "No existen materiales pendientes en el orden de surtido."
                    );
                }

                if (
                    Convert.ToInt64(
                        idBomDetalleActual
                    ) != request.IdBomDetalle
                )
                {
                    await transaction.RollbackAsync();

                    return CrearError(
                        "No puede omitir este material. Primero debe atender el número de parte actual."
                    );
                }
            }

            long idMaterialKit;
            int idMaterialKitSeleccionado;
            string numeroParte;
            string serialKitRegistrado;
            decimal cantidadDisponible;

            // Bloquea el serial PICS mientras se registra
            // el consumo para evitar dobles escaneos.
            await using (
                var kitCommand =
                    connection.CreateCommand()
            )
            {
                kitCommand.Transaction =
                    transaction;

                kitCommand.CommandText = @"
                    SELECT
                        mk.id_material_kit,
                        mk.id_material,

                        UPPER(
                            TRIM(
                                m.numero_parte_material
                            )
                        ) AS numero_parte,

                        UPPER(
                            TRIM(
                                mk.serial_caja
                            )
                        ) AS serial_caja,

                        mk.cantidad_disponible

                    FROM material_kit AS mk

                    INNER JOIN materiales AS m
                        ON m.id_material =
                        mk.id_material

                    WHERE UPPER(
                        TRIM(
                            mk.serial_caja
                        )
                    ) IN (
                        @serialKit,
                        @serialAlternativo
                    )

                    AND mk.activo = TRUE
                    AND m.activo = TRUE

                    AND mk.cantidad_disponible > 0

                    AND mk.estado_kit IN (
                        'DISPONIBLE',
                        'PARCIAL'
                    )

                    ORDER BY
                        CASE
                            WHEN UPPER(
                                TRIM(
                                    mk.serial_caja
                                )
                            ) = @serialKit
                            THEN 0
                            ELSE 1
                        END

                    LIMIT 1

                    FOR UPDATE;
                    ";

                kitCommand.Parameters.AddWithValue(
                    "@serialKit",
                    serialLimpio
                );

                kitCommand.Parameters.AddWithValue(
                    "@serialAlternativo",
                    serialAlternativo
                );

                await using var reader =
                    await kitCommand
                        .ExecuteReaderAsync();

                if (!await reader.ReadAsync())
                {
                    await reader.DisposeAsync();

                    await transaction.RollbackAsync();

                    return CrearError(
                        "Serial no encontrado en PICS o pendiente de recepción."
                    );
                }

                idMaterialKit =
                    reader.GetInt64(
                        "id_material_kit"
                    );

                idMaterialKitSeleccionado =
                    reader.GetInt32(
                        "id_material"
                    );

                numeroParte =
                    reader.GetString(
                        "numero_parte"
                    );

                serialKitRegistrado =
                    reader.GetString(
                        "serial_caja"
                    );

                cantidadDisponible =
                    reader.GetDecimal(
                        "cantidad_disponible"
                    );
            }


            if (cantidadDisponible <= 0)
            {
                await transaction.RollbackAsync();

                return CrearError(
                    "El serial de PICS no tiene cantidad disponible."
                );
            }
            int idMaterialPlan;
            int idProyecto;
            int idFamilia;
            decimal planDiario;

            // Busca y bloquea el renglón seleccionado
            // del plan diario.
            await using (
                var planCommand =
                    connection.CreateCommand()
            )
            {
                planCommand.Transaction =
                    transaction;

                planCommand.CommandText = """
                SELECT
                    bd.id_material,
                    bd.plan_diario,
                    p.id_proyecto,
                    f.id_familia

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
                  ) = @proyecto

                  AND (
                    UPPER(
                        TRIM(f.nombre)
                    ) = @familia

                    OR UPPER(
                        TRIM(f.nombre)
                    ) LIKE CONCAT(
                        @familia,
                        ' %'
                    )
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

                LIMIT 1

                FOR UPDATE;
                """;

                planCommand.Parameters.AddWithValue(
                    "@idBomDetalle",
                    request.IdBomDetalle
                );

                planCommand.Parameters.AddWithValue(
                    "@proyecto",
                    proyectoLimpio
                );

                planCommand.Parameters.AddWithValue(
                    "@familia",
                    familiaLimpia
                );

                await using var reader =
                    await planCommand
                        .ExecuteReaderAsync();

                if (!await reader.ReadAsync())
                {
                    await reader.DisposeAsync();

                    await transaction.RollbackAsync();

                    return CrearError(
                        "El plan seleccionado no corresponde al proyecto y familia."
                    );
                }


                idMaterialPlan =
                    reader.GetInt32(
                        "id_material"
                    );

                planDiario =
                    reader.GetDecimal(
                        "plan_diario"
                    );

                idProyecto =
                    reader.GetInt32(
                        "id_proyecto"
                    );

                idFamilia =
                    reader.GetInt32(
                        "id_familia"
                    );
            }

            if (
                idMaterialKitSeleccionado !=
                idMaterialPlan
            )
            {
                await transaction.RollbackAsync();

                return CrearError(
                    "El serial pertenece a otro material."
                );
            }

            decimal consumidoPlan;

            // Calcula cuánto se consumió hoy
            // contra el detalle seleccionado.
            await using (
                var consumidoCommand =
                    connection.CreateCommand()
            )
            {
                consumidoCommand.Transaction =
                    transaction;

                consumidoCommand.CommandText = """
                SELECT
                    COALESCE(
                        SUM(
                            cantidad_consumida
                        ),
                        0
                    )

                FROM plan_diario_consumos

                WHERE id_bom_detalle =
                      @idBomDetalle

                  AND fecha_surtido =
                      @fechaSurtido;
                """;

                consumidoCommand.Parameters.AddWithValue(
                    "@idBomDetalle",
                    request.IdBomDetalle
                );

                consumidoCommand.Parameters.AddWithValue(
                    "@fechaSurtido",
                    request.FechaSurtido.Date
                );

                var resultado =
                    await consumidoCommand
                        .ExecuteScalarAsync();

                consumidoPlan =
                    Convert.ToDecimal(
                        resultado
                    );
            }

            var pendientePlan =
                Math.Max(
                    planDiario -
                    consumidoPlan,
                    0
                );

            if (pendientePlan <= 0)
            {
                await transaction.RollbackAsync();

                return CrearError(
                    "El plan diario de este material ya está completo."
                );
            }

            long idRequerimiento;
            string? numeroRequisicion;
            DateTime fechaDue;
            decimal pendienteMrp;

            // Selecciona primero el requerimiento
            // MRP vigente con el Due Date más antiguo.
            await using (
                var mrpCommand =
                    connection.CreateCommand()
            )
            {
                mrpCommand.Transaction =
                    transaction;

                mrpCommand.CommandText = """
                SELECT
                    requerimiento.id_requerimiento,
                    requerimiento.numero_requisicion,
                    requerimiento.fecha_due,
                    requerimiento.pendiente_mrp

                FROM (
                    SELECT
                        r.id_requerimiento,
                        r.numero_requisicion,

                        DATE(
                            r.fecha_eta
                        ) AS fecha_due,

                        GREATEST(
                            r.cantidad_requerida
                            -
                            COALESCE(
                                (
                                    SELECT
                                        SUM(
                                            pdc.cantidad_consumida
                                        )

                                    FROM plan_diario_consumos
                                        AS pdc

                                    WHERE pdc.id_requerimiento =
                                          r.id_requerimiento
                                ),
                                0
                            ),
                            0
                        ) AS pendiente_mrp

                    FROM requerimientos_mrp AS r

                    INNER JOIN importaciones_mrp AS i
                        ON i.id_importacion =
                           r.id_importacion

                    WHERE i.vigente = TRUE

                      AND r.id_material =
                          @idMaterial

                      AND r.id_proyecto =
                          @idProyecto

                      AND r.id_familia =
                          @idFamilia
                ) AS requerimiento

                WHERE requerimiento.pendiente_mrp > 0

                ORDER BY
                    requerimiento.fecha_due,
                    requerimiento.id_requerimiento
                LIMIT 1;
                """;

                mrpCommand.Parameters.AddWithValue(
                    "@idMaterial",
                    idMaterialPlan
                );

                mrpCommand.Parameters.AddWithValue(
                    "@idProyecto",
                    idProyecto
                );

                mrpCommand.Parameters.AddWithValue(
                    "@idFamilia",
                    idFamilia
                );

                await using var reader =
                    await mrpCommand
                        .ExecuteReaderAsync();

                if (!await reader.ReadAsync())
                {
                    await reader.DisposeAsync();

                    await transaction.RollbackAsync();

                    return CrearError(
                        "No existe un requerimiento MRP pendiente para este material."
                    );
                }

                idRequerimiento =
                    reader.GetInt64(
                        "id_requerimiento"
                    );

                numeroRequisicion =
                    reader.IsDBNull(
                        reader.GetOrdinal(
                            "numero_requisicion"
                        )
                    )
                        ? null
                        : reader.GetString(
                            "numero_requisicion"
                        );

                fechaDue =
                    reader.GetDateTime(
                        "fecha_due"
                    );

                pendienteMrp =
                    reader.GetDecimal(
                        "pendiente_mrp"
                    );
            }

            // La caja completa sale físicamente
            // del almacén hacia la línea.
            var cantidadEntregada =
                cantidadDisponible;

            // Aplica al plan la cantidad entregada,
            // limitada por el pendiente real del plan.
            var cantidadConsumir =
                Math.Min(
                    cantidadEntregada,
                    pendientePlan
                );
            if (cantidadConsumir <= 0)
            {
                await transaction.RollbackAsync();

                return CrearError(
                    "No existe cantidad pendiente para consumir."
                );
            }

            // El resto de la caja queda físicamente
            // disponible en la línea.
            var cantidadExcedenteLinea =
                Math.Max(
                    cantidadEntregada -
                    cantidadConsumir,
                    0
                );

            // La caja completa ya salió del almacén.
            var cantidadRestanteKit =
                0m;
            // Actualiza el saldo del serial PICS.
            await using (
                var actualizarKitCommand =
                    connection.CreateCommand()
            )
            {
                actualizarKitCommand.Transaction =
                    transaction;

                actualizarKitCommand.CommandText = """
                UPDATE material_kit

                SET
                    cantidad_disponible =
                        0,

                    estado_kit =
                        'CONSUMIDO',

                    fecha_actualizacion =
                        CURRENT_TIMESTAMP

                WHERE id_material_kit =
                      @idMaterialKit

                  AND cantidad_disponible =
                      @cantidadAnterior;
                """;

                actualizarKitCommand.Parameters
                    .AddWithValue(
                        "@idMaterialKit",
                        idMaterialKit
                    );

                actualizarKitCommand.Parameters
                    .AddWithValue(
                        "@cantidadAnterior",
                        cantidadDisponible
                    );

                var filasActualizadas =
                    await actualizarKitCommand
                        .ExecuteNonQueryAsync();

                if (filasActualizadas != 1)
                {
                    throw new InvalidOperationException(
                        "La cantidad del kit cambió durante el escaneo."
                    );
                }
            }
            long idConsumo;

            // Guarda el historial completo
            // del consumo realizado.
            await using (
                var insertarCommand =
                    connection.CreateCommand()
            )
            {
                insertarCommand.Transaction =
                    transaction;

                insertarCommand.CommandText = """
               INSERT INTO plan_diario_consumos (
                fecha_surtido,
                id_proyecto,
                id_familia,
                id_material,
                id_bom_detalle,
                id_material_kit,
                id_requerimiento,
                serial_kit,
                cantidad_consumida,
                cantidad_entregada,
                cantidad_excedente_linea,
                cantidad_aplicada_linea,
                numero_req,
                fecha_orden,
                id_usuario
            )
            VALUES (
                @fechaSurtido,
                @idProyecto,
                @idFamilia,
                @idMaterial,
                @idBomDetalle,
                @idMaterialKit,
                @idRequerimiento,
                @serialKit,
                @cantidadConsumida,
                @cantidadEntregada,
                @cantidadExcedenteLinea,
                0,
                @numeroReq,
                @fechaOrden,
                @idUsuario
             );
            """;

                insertarCommand.Parameters.AddWithValue(
                    "@fechaSurtido",
                    request.FechaSurtido.Date
                );

                insertarCommand.Parameters.AddWithValue(
                    "@idProyecto",
                    idProyecto
                );

                insertarCommand.Parameters.AddWithValue(
                    "@idFamilia",
                    idFamilia
                );

                insertarCommand.Parameters.AddWithValue(
                    "@idMaterial",
                    idMaterialPlan
                );

                insertarCommand.Parameters.AddWithValue(
                    "@idBomDetalle",
                    request.IdBomDetalle
                );

                insertarCommand.Parameters.AddWithValue(
                    "@idMaterialKit",
                    idMaterialKit
                );

                insertarCommand.Parameters.AddWithValue(
                    "@idRequerimiento",
                    idRequerimiento
                );

                insertarCommand.Parameters.AddWithValue(
                    "@serialKit",
                    serialKitRegistrado
                );

                insertarCommand.Parameters.AddWithValue(
                    "@cantidadConsumida",
                    cantidadConsumir
                );
                insertarCommand.Parameters.AddWithValue(
                    "@cantidadEntregada",
                    cantidadEntregada
                );

                insertarCommand.Parameters.AddWithValue(
                    "@cantidadExcedenteLinea",
                    cantidadExcedenteLinea
                );

                insertarCommand.Parameters.AddWithValue(
                    "@numeroReq",
                    string.IsNullOrWhiteSpace(
                        numeroRequisicion
                    )
                        ? DBNull.Value
                        : numeroRequisicion
                );

                insertarCommand.Parameters.AddWithValue(
                    "@fechaOrden",
                    fechaDue.Date
                );
                insertarCommand.Parameters.AddWithValue(
                    "@idUsuario",
                    request.IdUsuario
                );

                await insertarCommand
                    .ExecuteNonQueryAsync();

                idConsumo =
                    insertarCommand.LastInsertedId;
            }
            // Acumula el excedente físico que quedó
            // disponible bajo responsabilidad de línea.
            decimal saldoFinalLinea;
            await using (
    var saldoLineaCommand =
        connection.CreateCommand()
)
            {
                saldoLineaCommand.Transaction =
                    transaction;

                saldoLineaCommand.CommandText = """
        SELECT
            COALESCE(
                cantidad_disponible,
                0
            )

        FROM inventario_linea

        WHERE id_proyecto =
              @idProyecto

          AND id_familia =
              @idFamilia

          AND id_material =
              @idMaterial

        LIMIT 1;
        """;

                saldoLineaCommand.Parameters.AddWithValue(
                    "@idProyecto",
                    idProyecto
                );

                saldoLineaCommand.Parameters.AddWithValue(
                    "@idFamilia",
                    idFamilia
                );

                saldoLineaCommand.Parameters.AddWithValue(
                    "@idMaterial",
                    idMaterialPlan
                );

                var resultadoSaldo =
                    await saldoLineaCommand
                        .ExecuteScalarAsync();

                saldoFinalLinea =
                    resultadoSaldo is null ||
                    resultadoSaldo is DBNull
                        ? 0m
                        : Convert.ToDecimal(
                            resultadoSaldo
                        );
            }


            if (cantidadExcedenteLinea > 0)
            {
                long idInventarioLinea;
                decimal saldoAnteriorLinea;

                // Crea el registro de inventario en línea
                // si todavía no existe.
                await using (
                    var crearInventarioCommand =
                        connection.CreateCommand()
                )
                {
                    crearInventarioCommand.Transaction =
                        transaction;

                    crearInventarioCommand.CommandText = """
            INSERT INTO inventario_linea (
                id_proyecto,
                id_familia,
                id_material,
                cantidad_disponible
            )
            VALUES (
                @idProyecto,
                @idFamilia,
                @idMaterial,
                0
            )
            ON DUPLICATE KEY UPDATE
                fecha_actualizacion =
                    fecha_actualizacion;
            """;

                    crearInventarioCommand.Parameters
                        .AddWithValue(
                            "@idProyecto",
                            idProyecto
                        );

                    crearInventarioCommand.Parameters
                        .AddWithValue(
                            "@idFamilia",
                            idFamilia
                        );

                    crearInventarioCommand.Parameters
                        .AddWithValue(
                            "@idMaterial",
                            idMaterialPlan
                        );

                    await crearInventarioCommand
                        .ExecuteNonQueryAsync();
                }

                // Bloquea y consulta el saldo actual
                // antes de acumular el excedente.
                await using (
                    var consultarInventarioCommand =
                        connection.CreateCommand()
                )
                {
                    consultarInventarioCommand.Transaction =
                        transaction;

                    consultarInventarioCommand.CommandText = """
            SELECT
                id_inventario_linea,
                cantidad_disponible

            FROM inventario_linea

            WHERE id_proyecto =
                  @idProyecto

              AND id_familia =
                  @idFamilia

              AND id_material =
                  @idMaterial

            LIMIT 1

            FOR UPDATE;
            """;

                    consultarInventarioCommand.Parameters
                        .AddWithValue(
                            "@idProyecto",
                            idProyecto
                        );

                    consultarInventarioCommand.Parameters
                        .AddWithValue(
                            "@idFamilia",
                            idFamilia
                        );

                    consultarInventarioCommand.Parameters
                        .AddWithValue(
                            "@idMaterial",
                            idMaterialPlan
                        );

                    await using var reader =
                        await consultarInventarioCommand
                            .ExecuteReaderAsync();

                    if (!await reader.ReadAsync())
                    {
                        throw new InvalidOperationException(
                            "No se pudo obtener el inventario en línea."
                        );
                    }

                    idInventarioLinea = reader.GetInt64("id_inventario_linea");

                    saldoAnteriorLinea = reader.GetDecimal("cantidad_disponible");
                }

                var saldoNuevoLinea = saldoAnteriorLinea + cantidadExcedenteLinea;

                saldoFinalLinea = saldoNuevoLinea;

                // Actualiza el saldo acumulado
                // disponible físicamente en línea.
                await using (
                    var actualizarInventarioCommand = connection.CreateCommand()
                )
                {
                    actualizarInventarioCommand.Transaction = transaction;

                    actualizarInventarioCommand.CommandText = """
            UPDATE inventario_linea

            SET
                cantidad_disponible =
                    @saldoNuevo,

                fecha_actualizacion =
                    CURRENT_TIMESTAMP

            WHERE id_inventario_linea =
                  @idInventarioLinea

              AND cantidad_disponible =
                  @saldoAnterior;
            """;

                    actualizarInventarioCommand.Parameters
                        .AddWithValue(
                            "@saldoNuevo",
                            saldoNuevoLinea
                        );

                    actualizarInventarioCommand.Parameters
                        .AddWithValue(
                            "@idInventarioLinea",
                            idInventarioLinea
                        );

                    actualizarInventarioCommand.Parameters
                        .AddWithValue(
                            "@saldoAnterior",
                            saldoAnteriorLinea
                        );

                    var filasInventario = await actualizarInventarioCommand.ExecuteNonQueryAsync();

                    if (filasInventario != 1)
                    {
                        throw new InvalidOperationException(
                            "El saldo en línea cambió durante el surtido."
                        );
                    }
                }

                // Guarda el movimiento que relaciona
                // el excedente con la caja entregada.
                await using (
                    var movimientoLineaCommand =
                        connection.CreateCommand()
                )
                {
                    movimientoLineaCommand.Transaction = transaction;

                    movimientoLineaCommand.CommandText = """

            INSERT INTO inventario_linea_movimientos (
                id_inventario_linea,
                fecha_operacion,
                id_bom_detalle,
                id_material_kit,
                tipo_movimiento,
                cantidad,
                saldo_anterior,
                saldo_nuevo,
                observaciones,
                id_usuario
            )
            VALUES (
                @idInventarioLinea,
                @fechaOperacion,
                @idBomDetalle,
                @idMaterialKit,
                'EXCEDENTE_ENTREGA',
                @cantidad,
                @saldoAnterior,
                @saldoNuevo,
                @observaciones,
                @idUsuario
            );
            """;

                    movimientoLineaCommand.Parameters
                        .AddWithValue(
                            "@idInventarioLinea",
                            idInventarioLinea
                        );

                    movimientoLineaCommand.Parameters
                        .AddWithValue(
                            "@fechaOperacion",
                            request.FechaSurtido.Date
                        );

                    movimientoLineaCommand.Parameters
                        .AddWithValue(
                            "@idBomDetalle",
                            request.IdBomDetalle
                        );

                    movimientoLineaCommand.Parameters
                        .AddWithValue(
                            "@idMaterialKit",
                            idMaterialKit
                        );

                    movimientoLineaCommand.Parameters
                        .AddWithValue(
                            "@cantidad",
                            cantidadExcedenteLinea
                        );

                    movimientoLineaCommand.Parameters
                        .AddWithValue(
                            "@saldoAnterior",
                            saldoAnteriorLinea
                        );

                    movimientoLineaCommand.Parameters
                        .AddWithValue(
                            "@saldoNuevo",
                            saldoNuevoLinea
                        );

                    movimientoLineaCommand.Parameters
                        .AddWithValue(
                            "@observaciones",
                             $"Excedente generado por la entrega completa del serial PICS {serialKitRegistrado}. Consumo {idConsumo}."
                        );

                    movimientoLineaCommand.Parameters
                        .AddWithValue(
                            "@idUsuario",
                            request.IdUsuario
                        );

                    await movimientoLineaCommand.ExecuteNonQueryAsync();
                }
            }

            await transaction.CommitAsync();

            var nuevoConsumido =
                consumidoPlan +
                cantidadConsumir;

            var nuevoPendiente =
                Math.Max(
                    planDiario -
                    nuevoConsumido,
                    0
                );

            return new ResultadoEscaneoDto
            {
                Exitoso = true,

                Mensaje = cantidadExcedenteLinea > 0
                ? $"Plan: {pendientePlan:N0} | Cantidad Surtida: {cantidadEntregada:N0} | En línea: {cantidadExcedenteLinea:N0}."
                : $"Plan: {pendientePlan:N0} | Cantidad Surtida: {cantidadEntregada:N0}",

                IdMaterialKit = idMaterialKit,

                IdRequerimiento = idRequerimiento,

                IdMaterial = idMaterialPlan,

                NumeroParte = numeroParte,

                SerialKit = serialKitRegistrado,

                NumeroRequisicion = numeroRequisicion,

                FechaOrden = fechaDue,

                CantidadDisponible = cantidadDisponible,

                CantidadConsumida = cantidadConsumir,

                CantidadRestanteKit = cantidadRestanteKit,

                PlanDiario = planDiario,

                Consumido = nuevoConsumido,

                Pendiente = nuevoPendiente,

                EnLinea = saldoFinalLinea
            };
        }

        catch
        {
            if (
                transaction.Connection
                is not null
            )
            {
                await transaction.RollbackAsync();
            }

            throw;
        }

    }

    // Obtiene los días hábiles del MRP vigente
    // y los cruza con la existencia actual de PICS.
    public async Task<
        List<FechaDisponiblePlanDiarioDto>
    > ObtenerFechasDisponiblesAsync()
    {
        var fechas =
            new List<
                FechaDisponiblePlanDiarioDto
            >();

        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();


        await using var command =
            connection.CreateCommand();

        command.CommandText = """
        SELECT
            calendario.fecha,

            COUNT(
                DISTINCT calendario.id_material
            ) AS materiales_programados,

            COUNT(
                DISTINCT CASE
                    WHEN EXISTS (
                        SELECT 1

                        FROM material_kit AS mk

                        WHERE mk.id_material =
                              calendario.id_material

                          AND mk.activo = TRUE

                          AND mk.cantidad_disponible > 0

                          AND mk.estado_kit IN (
                              'DISPONIBLE',
                              'PARCIAL'
                          )
                    )
                    THEN calendario.id_material
                END
            ) AS materiales_disponibles

        FROM (
            SELECT DISTINCT
                DATE(
                    r.fecha_eta
                ) AS fecha,

                r.id_material

            FROM requerimientos_mrp AS r

            INNER JOIN importaciones_mrp AS i
                ON i.id_importacion =
                   r.id_importacion

            WHERE i.vigente = TRUE

              AND r.fecha_eta IS NOT NULL

              -- Solo lunes a viernes.
              AND WEEKDAY(
                  DATE(r.fecha_eta)
              ) BETWEEN 0 AND 4

              -- Solo requerimientos que todavía
              -- tienen cantidad pendiente.
              AND GREATEST(
                  r.cantidad_requerida
                  -
                  COALESCE(
                      (
                          SELECT
                              SUM(
                                  pdc.cantidad_consumida
                              )

                          FROM plan_diario_consumos
                              AS pdc

                          WHERE pdc.id_requerimiento =
                                r.id_requerimiento
                      ),
                      0
                  ),
                  0
              ) > 0
        ) AS calendario

        GROUP BY
            calendario.fecha

        ORDER BY
            calendario.fecha;
        """;

        await using var reader =
            await command.ExecuteReaderAsync();

        while (await reader.ReadAsync())
        {
            var materialesProgramados =
                reader.GetInt32(
                    "materiales_programados"
                );

            var materialesDisponibles =
                reader.GetInt32(
                    "materiales_disponibles"
                );

            var materialesSinPics =
                Math.Max(
                    materialesProgramados -
                    materialesDisponibles,
                    0
                );

            string estado;

            if (
                materialesProgramados > 0 &&
                materialesDisponibles ==
                    materialesProgramados
            )
            {
                estado =
                    "DISPONIBLE";
            }
            else if (
                materialesDisponibles > 0
            )
            {
                estado =
                    "PARCIAL";
            }
            else
            {
                estado =
                    "SIN_PICS";
            }

            fechas.Add(
                new FechaDisponiblePlanDiarioDto
                {
                    Fecha =
                        reader.GetDateTime(
                            "fecha"
                        ),

                    MaterialesProgramados =
                        materialesProgramados,

                    MaterialesDisponibles =
                        materialesDisponibles,

                    MaterialesSinPics =
                        materialesSinPics,

                    Estado =
                        estado
                }
            );
        }

        return fechas;
    }
    // Consulta el estado real del material
    // dentro de la existencia PICS.
    public async Task<DisponibilidadPicsDto>
        ObtenerDisponibilidadPicsAsync(
            long idBomDetalle)
    {
        if (idBomDetalle <= 0)
        {
            return new DisponibilidadPicsDto
            {
                Disponible = false,

                Estado =
                    "AGOTADO",

                Mensaje =
                    "No se recibió un material válido."
            };
        }

        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText = """
    SELECT
        COUNT(
            DISTINCT CASE
                WHEN mk.activo = TRUE
                 AND mk.cantidad_disponible > 0
                 AND UPPER(
                     TRIM(
                         mk.estado_kit
                     )
                 ) IN (
                     'DISPONIBLE',
                     'PARCIAL'
                 )
                THEN mk.id_material_kit
            END
        ) AS cantidad_kits_disponibles,

        COALESCE(
            SUM(
                CASE
                    WHEN mk.activo = TRUE
                     AND mk.cantidad_disponible > 0
                     AND UPPER(
                         TRIM(
                             mk.estado_kit
                         )
                     ) IN (
                         'DISPONIBLE',
                         'PARCIAL'
                     )
                    THEN mk.cantidad_disponible
                    ELSE 0
                END
            ),
            0
        ) AS cantidad_disponible,

        COUNT(
            DISTINCT CASE
                WHEN mk.activo = TRUE
                 AND UPPER(
                     TRIM(
                         mk.estado_kit
                     )
                 ) = 'POR_RECIBIR'
                THEN mk.id_material_kit
            END
        ) AS cantidad_por_recibir

    FROM bom_detalle AS bd

    LEFT JOIN material_kit AS mk
        ON mk.id_material =
           bd.id_material

    WHERE bd.id_detalle =
          @idBomDetalle;
    """;

        command.Parameters.AddWithValue(
            "@idBomDetalle",
            idBomDetalle
        );

        await using var reader =
            await command.ExecuteReaderAsync();

        if (!await reader.ReadAsync())
        {
            return new DisponibilidadPicsDto
            {
                Disponible = false,

                Estado =
                    "AGOTADO",

                Mensaje =
                    "No se encontró el material seleccionado."
            };
        }

        var cantidadKits =
            reader.GetInt32(
                "cantidad_kits_disponibles"
            );

        var cantidadDisponible =
            reader.GetDecimal(
                "cantidad_disponible"
            );

        var cantidadPorRecibir =
            reader.GetInt32(
                "cantidad_por_recibir"
            );

        if (
            cantidadKits > 0 &&
            cantidadDisponible > 0
        )
        {
            return new DisponibilidadPicsDto
            {
                Disponible = true,

                CantidadKits =
                    cantidadKits,

                CantidadDisponible =
                    cantidadDisponible,

                Estado =
                    "DISPONIBLE",

                Mensaje =
                    "Material disponible en PICS. Escanea el serial de caja."
            };
        }

        if (cantidadPorRecibir > 0)
        {
            return new DisponibilidadPicsDto
            {
                Disponible = false,

                CantidadKits = 0,

                CantidadDisponible = 0,

                Estado =
                    "POR_RECIBIR",

                Mensaje =
                    "El material está registrado en PICS, pero todavía se encuentra por recibir."
            };
        }

        return new DisponibilidadPicsDto
        {
            Disponible = false,

            CantidadKits = 0,

            CantidadDisponible = 0,

            Estado =
                "AGOTADO",

            Mensaje =
                "Material agotado. El Plan Diario requiere este número de parte, pero no existe cantidad disponible en PICS."
        };
    }
    private static ResultadoEscaneoDto
    CrearError(
        string mensaje)
    {
        return new ResultadoEscaneoDto
        {
            Exitoso = false,
            Mensaje = mensaje
        };
    }

    // Registra que el material actual no tiene
    // ningún kit disponible en PICS.
    public async Task<ResultadoEscaneoDto>
        RegistrarSinKitPicsAsync(
            RegistrarIncidenciaPlanDiarioDto request)
    {
        if (request.IdBomDetalle <= 0)
        {
            return CrearError(
                "Debe seleccionar un material."
            );
        }

        if (request.FechaSurtido == default)
        {
            return CrearError(
                "Debe seleccionar la fecha de surtido."
            );
        }

        if (request.IdUsuario <= 0)
        {
            return CrearError(
                "No se pudo identificar al usuario."
            );
        }

        var proyectoConsulta =
            request.Proyecto
                .Trim()
                .ToUpperInvariant();

        if (
            proyectoConsulta == "RIVIAN" ||
            proyectoConsulta == "RIV 2" ||
            proyectoConsulta == "RIV2"
        )
        {
            proyectoConsulta = "RIV";
        }

        var familiaConsulta =
            request.Familia
                .Trim()
                .ToUpperInvariant();

        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var transaction =
            await connection.BeginTransactionAsync();

        try
        {
            int idProyecto;
            int idFamilia;
            int idMaterial;
            string numeroParte;

            // Obtiene el material seleccionado
            // y valida proyecto y familia.
            await using (
                var planCommand =
                    connection.CreateCommand()
            )
            {
                planCommand.Transaction =
                    transaction;

                planCommand.CommandText = """
                SELECT
                    p.id_proyecto,
                    f.id_familia,
                    bd.id_material,

                    UPPER(
                        TRIM(
                            m.numero_parte_material
                        )
                    ) AS numero_parte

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

                WHERE bd.id_detalle =
                      @idBomDetalle

                  AND UPPER(
                      TRIM(p.nombre)
                  ) = @proyecto

                  AND (
                      UPPER(
                          TRIM(f.nombre)
                      ) = @familia

                      OR UPPER(
                          TRIM(f.nombre)
                      ) LIKE CONCAT(
                          @familia,
                          ' %'
                      )
                  )

                  AND bd.plan_diario > 0

                LIMIT 1;
                """;

                planCommand.Parameters.AddWithValue(
                    "@idBomDetalle",
                    request.IdBomDetalle
                );

                planCommand.Parameters.AddWithValue(
                    "@proyecto",
                    proyectoConsulta
                );

                planCommand.Parameters.AddWithValue(
                    "@familia",
                    familiaConsulta
                );

                await using var reader =
                    await planCommand
                        .ExecuteReaderAsync();

                if (!await reader.ReadAsync())
                {
                    await reader.DisposeAsync();

                    await transaction.RollbackAsync();

                    return CrearError(
                        "El material no corresponde al proyecto y familia seleccionados."
                    );
                }



                idProyecto =
                    reader.GetInt32(
                        "id_proyecto"
                    );

                idFamilia =
                    reader.GetInt32(
                        "id_familia"
                    );

                idMaterial =
                    reader.GetInt32(
                        "id_material"
                    );

                numeroParte =
                    reader.GetString(
                        "numero_parte"
                    );
            }

            // Comprueba que realmente no exista
            // un kit utilizable para el material.
            await using (
                var kitCommand =
                    connection.CreateCommand()
            )
            {
                kitCommand.Transaction =
                    transaction;

                kitCommand.CommandText = """
                SELECT
                    id_material_kit

                FROM material_kit

                WHERE id_material =
                      @idMaterial

                  AND activo = TRUE

                  AND cantidad_disponible > 0

                  AND estado_kit IN (
                      'DISPONIBLE',
                      'PARCIAL'
                  )

                LIMIT 1

                FOR UPDATE;
                """;

                kitCommand.Parameters.AddWithValue(
                    "@idMaterial",
                    idMaterial
                );

                var kitDisponible =
                    await kitCommand
                        .ExecuteScalarAsync();

                if (
                    kitDisponible is not null &&
                    kitDisponible is not DBNull
                )
                {
                    await transaction.RollbackAsync();

                    return CrearError(
                        "El material sí tiene un kit disponible en PICS. Escanea el serial correspondiente."
                    );
                }
            }

            // Guarda una sola incidencia por
            // material, fecha y tipo.
            await using (
                var incidenciaCommand =
                    connection.CreateCommand()
            )
            {
                incidenciaCommand.Transaction =
                    transaction;

                incidenciaCommand.CommandText = """
                INSERT INTO plan_diario_incidencias (
                    fecha_surtido,
                    id_proyecto,
                    id_familia,
                    id_material,
                    id_bom_detalle,
                    tipo_incidencia,
                    observaciones,
                    id_usuario
                )
                VALUES (
                    @fechaSurtido,
                    @idProyecto,
                    @idFamilia,
                    @idMaterial,
                    @idBomDetalle,
                    'SIN_KIT_PICS',
                    @observaciones,
                    @idUsuario
                )
                ON DUPLICATE KEY UPDATE
                    observaciones =
                        @observaciones,

                    id_usuario =
                        @idUsuario;
                """;

                incidenciaCommand.Parameters.AddWithValue(
                    "@fechaSurtido",
                    request.FechaSurtido.Date
                );

                incidenciaCommand.Parameters.AddWithValue(
                    "@idProyecto",
                    idProyecto
                );

                incidenciaCommand.Parameters.AddWithValue(
                    "@idFamilia",
                    idFamilia
                );

                incidenciaCommand.Parameters.AddWithValue(
                    "@idMaterial",
                    idMaterial
                );

                incidenciaCommand.Parameters.AddWithValue(
                    "@idBomDetalle",
                    request.IdBomDetalle
                );

                incidenciaCommand.Parameters.AddWithValue(
                    "@observaciones",
                    string.IsNullOrWhiteSpace(
                        request.Observaciones
                    )
                        ? "El Plan Diario requiere el material, pero no existe cantidad disponible en PICS."
                        : request.Observaciones.Trim()
                );

                incidenciaCommand.Parameters.AddWithValue(
                    "@idUsuario",
                    request.IdUsuario
                );

                await incidenciaCommand
                    .ExecuteNonQueryAsync();
            }

            await transaction.CommitAsync();

            return new ResultadoEscaneoDto
            {
                Exitoso = true,

                Mensaje =
                    "El material surtido correctamente",

                IdMaterial =
                    idMaterial,

                NumeroParte =
                    numeroParte
            };
        }
        catch
        {
            if (
                transaction.Connection
                is not null
            )
            {
                await transaction.RollbackAsync();
            }

            throw;
        }
    }

    // Registra un serial alternativo como incidencia.
    // No descuenta PICS ni modifica cantidades.
    public async Task<ResultadoEscaneoDto>
        RegistrarSerialAlternativoAsync(
            RegistrarSerialAlternativoDto request)
    {
        if (request.IdBomDetalle <= 0)
        {
            return CrearError(
                "Debe seleccionar un material."
            );
        }

        if (request.FechaSurtido == default)
        {
            return CrearError(
                "Debe seleccionar la fecha de surtido."
            );
        }

        if (request.IdUsuario <= 0)
        {
            return CrearError(
                "No se pudo identificar al usuario."
            );
        }

        var serialReferencia =
    request.SerialReferencia
        .Trim()
        .ToUpperInvariant();

        if (string.IsNullOrWhiteSpace(
            serialReferencia
        ))
        {
            return CrearError(
                "Debe capturar o escanear el serial alternativo."
            );
        }
        if (request.Cantidad <= 0)
        {
            return CrearError(
                "Debe capturar una cantidad mayor que cero."
            );
        }

        if (
            request.Cantidad !=
            decimal.Truncate(
                request.Cantidad
            )
        )
        {
            return CrearError(
                "La cantidad manual debe ser un número entero."
            );
        }

        // El escáner puede convertir KITS... en SKITS...
        // Solo se elimina la S para ese patrón conocido.
        var serialReferenciaSinPrefijo =
            serialReferencia.StartsWith(
                "SKITS",
                StringComparison.Ordinal
            )
                ? serialReferencia[1..]
                : serialReferencia;



        var proyectoConsulta =
            request.Proyecto
                .Trim()
                .ToUpperInvariant();

        if (
            proyectoConsulta == "RIVIAN" ||
            proyectoConsulta == "RIV 2" ||
            proyectoConsulta == "RIV2"
        )
        {
            proyectoConsulta = "RIV";
        }

        var familiaConsulta =
            request.Familia
                .Trim()
                .ToUpperInvariant();

        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var transaction =
            await connection.BeginTransactionAsync();

        try
        {
            int idProyecto;
            int idFamilia;
            int idMaterial;
            string numeroParte;

            // Valida material, proyecto y familia.
            await using (
                var materialCommand =
                    connection.CreateCommand()
            )
            {
                materialCommand.Transaction =
                    transaction;

                materialCommand.CommandText = """
                SELECT
                    p.id_proyecto,
                    f.id_familia,
                    bd.id_material,

                    UPPER(
                        TRIM(
                            m.numero_parte_material
                        )
                    ) AS numero_parte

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

                WHERE bd.id_detalle =
                      @idBomDetalle

                  AND UPPER(
                      TRIM(p.nombre)
                  ) = @proyecto

                  AND (
                      UPPER(
                          TRIM(f.nombre)
                      ) = @familia

                      OR UPPER(
                          TRIM(f.nombre)
                      ) LIKE CONCAT(
                          @familia,
                          ' %'
                      )
                  )

                  AND bd.plan_diario > 0

                LIMIT 1

                FOR UPDATE;
                """;

                materialCommand.Parameters.AddWithValue(
                    "@idBomDetalle",
                    request.IdBomDetalle
                );

                materialCommand.Parameters.AddWithValue(
                    "@proyecto",
                    proyectoConsulta
                );

                materialCommand.Parameters.AddWithValue(
                    "@familia",
                    familiaConsulta
                );

                await using var reader =
                    await materialCommand
                        .ExecuteReaderAsync();

                if (!await reader.ReadAsync())
                {
                    await reader.DisposeAsync();

                    await transaction.RollbackAsync();

                    return CrearError(
                        "El material no pertenece al proyecto y familia seleccionados."
                    );
                }

                idProyecto =
                    reader.GetInt32(
                        "id_proyecto"
                    );

                idFamilia =
                    reader.GetInt32(
                        "id_familia"
                    );

                idMaterial =
                    reader.GetInt32(
                        "id_material"
                    );

                numeroParte =
                    reader.GetString(
                        "numero_parte"
                    );
            }

            // Evita registrar como alternativo
            // un Serial Kit que sí existe.
            await using (
                var serialCommand =
                    connection.CreateCommand()
            )
            {
                serialCommand.Transaction =
                    transaction;

                serialCommand.CommandText = """
                    SELECT
                        id_material_kit

                    FROM material_kit

                    WHERE UPPER(
                        TRIM(serial_caja)
                    ) IN (
                        @serialReferencia,
                        @serialReferenciaSinPrefijo
                    )

                    LIMIT 1;
                """;

                serialCommand.Parameters.AddWithValue(
                    "@serialReferencia",
                    serialReferencia
                );
                serialCommand.Parameters.AddWithValue(
                    "@serialReferenciaSinPrefijo",
                    serialReferenciaSinPrefijo
                );

                var kitExistente =
                    await serialCommand
                        .ExecuteScalarAsync();

                if (
                    kitExistente is not null &&
                    kitExistente is not DBNull
                )
                {
                    await transaction.RollbackAsync();

                    return CrearError(
                        "El código corresponde a un Serial Kit registrado. Utilice el escaneo normal."
                    );
                }
            }

            // Registra o actualiza la incidencia
            // manual del material.
            await using (
                var incidenciaCommand =
                    connection.CreateCommand()
            )
            {
                incidenciaCommand.Transaction =
                    transaction;

                incidenciaCommand.CommandText = """
                INSERT INTO plan_diario_incidencias (
                    fecha_surtido,
                    id_proyecto,
                    id_familia,
                    id_material,
                    id_bom_detalle,
                    tipo_incidencia,
                    serial_referencia,
                    captura_manual,
                    cantidad_reportada,
                    observaciones,
                    id_usuario
                )
                VALUES (
                    @fechaSurtido,
                    @idProyecto,
                    @idFamilia,
                    @idMaterial,
                    @idBomDetalle,
                    'SERIAL_ALTERNATIVO',
                    @serialReferencia,
                    TRUE,
                    @cantidadReportada,
                    @observaciones,
                    @idUsuario
                )
                ON DUPLICATE KEY UPDATE
                    serial_referencia =
                        @serialReferencia,

                    captura_manual =
                        TRUE,

                    cantidad_reportada =
                        @cantidadReportada,

                    observaciones =
                        @observaciones,

                    id_usuario =
                        @idUsuario,

                    fecha_registro =
                        CURRENT_TIMESTAMP;
                """;

                incidenciaCommand.Parameters.AddWithValue(
                    "@fechaSurtido",
                    request.FechaSurtido.Date
                );

                incidenciaCommand.Parameters.AddWithValue(
                    "@idProyecto",
                    idProyecto
                );

                incidenciaCommand.Parameters.AddWithValue(
                    "@idFamilia",
                    idFamilia
                );

                incidenciaCommand.Parameters.AddWithValue(
                    "@idMaterial",
                    idMaterial
                );

                incidenciaCommand.Parameters.AddWithValue(
                    "@idBomDetalle",
                    request.IdBomDetalle
                );

                incidenciaCommand.Parameters.AddWithValue(
                    "@serialReferencia",
                    serialReferencia
                );

                incidenciaCommand.Parameters.AddWithValue(
                    "@cantidadReportada",
                    request.Cantidad
                );

                incidenciaCommand.Parameters.AddWithValue(
                    "@observaciones",
                    string.IsNullOrWhiteSpace(
                        request.Observaciones
                    )
                        ? "Caja identificada únicamente mediante serial alternativo. No se descontó inventario PICS."
                        : request.Observaciones.Trim()
                );

                incidenciaCommand.Parameters.AddWithValue(
                    "@idUsuario",
                    request.IdUsuario
                );

                await incidenciaCommand
                    .ExecuteNonQueryAsync();
            }

            await transaction.CommitAsync();
            return new ResultadoEscaneoDto
            {
                Exitoso = true,

                Mensaje =
        $"Selección manual registrada. Serial: {serialReferencia}. Cantidad reportada: {request.Cantidad:N0}. No se modificó el inventario PICS.",

                IdMaterial = idMaterial,
                NumeroParte = numeroParte,
                SerialKit = serialReferencia,
                CantidadReportada = request.Cantidad,
                CantidadConsumida = 0
            };

        }
        catch
        {
            if (
                transaction.Connection
                is not null
            )
            {
                await transaction.RollbackAsync();
            }

            throw;
        }
    }









}