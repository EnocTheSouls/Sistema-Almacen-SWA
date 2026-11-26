using MySqlConnector;
using SistemaAlmacen.Api.Data;

namespace SistemaAlmacen.Api.Features.PlanDiario;

// Plan diario de surtido: calcula materiales/kit del dia, aplica
// escaneos (consumos), reporta incidencias y arma la secuencia.
// La posposicion/desbloqueo vive en PlanDiarioPosposicionRepository.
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


    public async Task<List<MaterialPlanDiarioDto>>
    ObtenerMaterialesAsync(
        DateTime fechaSurtido,
        string proyecto,
        string familia,
        int? idArnes)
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

        var materiales = new
        List<MaterialPlanDiarioDto>();

        var fechaProduccion =
            fechaSurtido.Date;


        /*  if (!idArnes.HasValue)
         {
             return materiales;
         } */
        await using var connection =
            _connectionFactory.CreateConnection();


        await connection.OpenAsync();

        var idArnesConPlan = idArnes ?? 0;

        Console.WriteLine(
            $"PLAN DIARIO => Arnes:{idArnesConPlan} Fecha:{fechaSurtido:yyyy-MM-dd} Proyecto:{proyectoConsulta} Familia:{familia}"
        );



        await using var validar5MfCommand =
            connection.CreateCommand();




        validar5MfCommand.CommandText = """
            SELECT COUNT(*)
            FROM plan_semanal_arnes psa
            INNER JOIN arneses a
                ON a.id_arnes = psa.id_arnes
            INNER JOIN familias f
                ON f.id_familia = a.id_familia
            INNER JOIN proyectos p
                ON p.id_proyecto = f.id_proyecto
            
            WHERE a.estado = 'ACTIVO'
            AND a.mostrar_mrp = 1

            AND @fechaSurtido BETWEEN
                psa.fecha_inicio
                AND psa.fecha_final

            AND a.mostrar_plan_diario = 1
            AND UPPER(TRIM(p.nombre)) =
                UPPER(TRIM(@proyecto))
            AND (
                UPPER(TRIM(f.nombre)) =
                    UPPER(TRIM(@familia))
                OR
                UPPER(TRIM(f.nombre)) LIKE CONCAT(
                    UPPER(TRIM(@familia)),
                    ' %'
                )
            );
            """;


        validar5MfCommand.Parameters.AddWithValue(
        "@proyecto",
        proyectoConsulta
        );

        validar5MfCommand.Parameters.AddWithValue(
            "@familia",
            familia.Trim()
        );


        validar5MfCommand.Parameters.AddWithValue(
            "@fechaSurtido",
            fechaSurtido.Date
        );




        var existe5Mf =
            Convert.ToInt32(
                await validar5MfCommand
                    .ExecuteScalarAsync()
            );

        Console.WriteLine(
            $"EXISTE 5MF: {existe5Mf}"
        );



        if (existe5Mf == 0)
        {
            return materiales;
        }
        await using var command =
            connection.CreateCommand();


        command.CommandText = """
            SELECT
                bd.id_detalle AS id_bom_detalle,
                b.id_bom,
                a.id_arnes,
                psa.id_plan_semanal,
                psa.sets_planeados,
                psa.fecha_corrida,
                CASE
                    WHEN COALESCE(psa.sets_planeados,0) < 100
                        THEN COALESCE(psa.sets_planeados,0)
                    ELSE
                        COALESCE(psa.sets_planeados,0) / 5
                END AS sets_calculados,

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
                a.estado AS estado_arnes,

                m.id_material,
                UPPER(
                    TRIM(
                        COALESCE(
                            m.generic_code,
                            ''
                        )
                    )
                ) AS generic_code,
                CASE
                    WHEN mc.id_material IS NOT NULL
                        THEN TRUE
                    ELSE FALSE
                END AS es_tape,

                COALESCE(
                    mc.tipo_control,
                    'UNIDAD'
                ) AS tipo_control,

                COALESCE(
                    mc.unidad_plan,
                    COALESCE(
                        m.unidad_medida,
                        'UNIDAD'
                    )
                ) AS unidad_plan,

                COALESCE(
                    mc.unidad_surtido,
                    COALESCE(
                        m.unidad_medida,
                        'UNIDAD'
                    )
                ) AS unidad_surtido,

                mc.metros_por_rollo,

                mc.rollos_por_caja_referencia,

                COALESCE(
                    mc.permite_entrega_completa,
                    FALSE
                ) AS permite_entrega_completa,

                COALESCE(
                    mc.permite_entrega_parcial,
                    FALSE
                ) AS permite_entrega_parcial,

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

                ROUND(
                    (
                        CASE
                            WHEN COALESCE(psa.sets_planeados,0) < 100
                                THEN COALESCE(psa.sets_planeados,0)
                            ELSE
                                COALESCE(psa.sets_planeados,0) / 5
                        END
                    )
                    *
                    COALESCE(
                        bd.cantidad_requerida,
                        0
                    ),
                    2
                ) AS plan_diario,

                COALESCE(
                    consumos.consumido,
                    0
                ) AS consumido,
                COALESCE(
                    GREATEST(
                        (
                            (
                            CASE
                                WHEN COALESCE(psa.sets_planeados,0) < 100
                                    THEN COALESCE(psa.sets_planeados,0)
                                ELSE
                                    COALESCE(psa.sets_planeados,0) / 5
                            END
                        )
                        *
                        COALESCE(
                            bd.cantidad_requerida,
                            0
                        )
                    )
                        -
                        COALESCE(
                            consumos.consumido,
                            0
                        ),
                        0
                    ),
                    0
                ) AS pendiente,


               NULL AS rollos_requeridos,

                CASE
                    WHEN mc.id_material IS NOT NULL
                    THEN COALESCE(
                        consumos.rollos_consumidos,
                        0
                    )
                    ELSE NULL
                END AS rollos_consumidos,

                NULL AS rollos_pendientes,
                

                CASE
                WHEN mc.id_material IS NOT NULL
                THEN
                    COALESCE(
                        inventario_linea_actual.cantidad_disponible,
                        0
                    )
                    *
                    mc.metros_por_rollo
                ELSE NULL
            END AS metros_equivalentes_en_linea,

            CASE
                WHEN mc.id_material IS NOT NULL
                THEN COALESCE(
                    inventario_linea_actual.cantidad_disponible,
                    0
                )
                ELSE NULL
            END AS rollos_en_linea,

            COALESCE(
                inventario_linea_actual.cantidad_disponible,
                0
            ) AS en_linea,

                COALESCE(
                    inventario_linea_actual.cantidad_disponible,
                    0
                ) AS material_en_linea,

                f.nombre AS familia,

                p.nombre AS proyecto,

                EXISTS (
                    SELECT 1
                    FROM plan_diario_incidencias AS pdi
                    WHERE pdi.id_bom_detalle =
                            bd.id_detalle

                    AND pdi.fecha_produccion =
                        @fechaProduccion
                        
                    AND pdi.tipo_incidencia IN (
                    'SIN_KIT_PICS',
                    'SERIAL_ALTERNATIVO'
                )

                    
                ) AS sin_kit_pics,

                    posposicion_actual.id_posposicion,

                    posposicion_actual.estado
                        AS estado_posposicion,

                    posposicion_actual.causa
                        AS causa_posposicion,

                    posposicion_actual.prioridad
                        AS prioridad_posposicion,

                    posposicion_actual.fecha_resolucion
                        AS fecha_autorizacion,

                    CASE
                        WHEN posposicion_actual.estado =
                            'AUTORIZADA'
                            THEN TRUE
                        ELSE FALSE
                    END AS pospuesto,

                    CASE
                        WHEN posposicion_actual.estado =
                            'PENDIENTE_AUTORIZACION'
                            THEN TRUE
                        ELSE FALSE
                    END AS posposicion_pendiente,

                    CASE
                        WHEN COALESCE(
                            consumos.consumido,
                            0
                        ) > 0
                        THEN TRUE
                        ELSE FALSE
                    END AS ya_escaneado,

                    COALESCE(
                        consumos.consumido,
                        0
                    ) AS cantidad_escaneada

                
            FROM bom_detalle AS bd

            INNER JOIN materiales AS m
                ON m.id_material =
                   bd.id_material
            LEFT JOIN material_conversion AS mc
                ON mc.id_material =
                    m.id_material
                AND mc.activo = TRUE

            INNER JOIN bom AS b
                    ON b.id_bom =
                    bd.id_bom
                 

            INNER JOIN arneses AS a
                ON a.id_arnes = b.id_arnes


            INNER JOIN plan_semanal_arnes psa
                ON psa.id_arnes = a.id_arnes

                AND @fechaSurtido BETWEEN
                psa.fecha_inicio
                AND psa.fecha_final

            LEFT JOIN plan_semanal_surtido pss
                ON pss.id_plan_semanal =
                psa.id_plan_semanal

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
                        ) AS consumido,

                        SUM(
                            COALESCE(
                                rollos_aplicados,
                                0
                            )
                        ) AS rollos_consumidos

                    FROM plan_diario_consumos

                    WHERE fecha_produccion =
                        @fechaProduccion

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

                AND inventario_linea_actual.id_bom =
                    b.id_bom

                AND inventario_linea_actual.id_material =
                    bd.id_material

            LEFT JOIN plan_diario_posposiciones
            AS posposicion_actual

            ON posposicion_actual.id_bom_detalle =
            bd.id_detalle

            AND (
                posposicion_actual.fecha_surtido =
                @fechaSurtido
            )

            AND posposicion_actual.estado IN (
                'PENDIENTE_AUTORIZACION',
                'AUTORIZADA'
            )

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

                -- AND bd.plan_diario > 0

                AND a.id_arnes = @idArnes
                AND b.id_bom = (
                    SELECT b2.id_bom
                    FROM bom b2
                    WHERE b2.id_arnes = a.id_arnes
                    ORDER BY
                        b2.vigente DESC,
                        b2.id_bom DESC
                    LIMIT 1
                )
                AND a.estado = 'ACTIVO'
                AND a.mostrar_plan_diario = 1
                -- AND pss.id_plan_semanal IS NULL

                AND UPPER(
                    TRIM(
                        m.numero_parte_material
                    )
                ) <> '44237868'


                /*
            AND UPPER(
                COALESCE(
                    m.generic_code,
                    ''
                )
            ) IN ('C','P')
            */

            /*
            AND ROUND(
                (
                    CASE
                        WHEN COALESCE(psa.sets_planeados,0) < 100
                            THEN COALESCE(psa.sets_planeados,0)
                        ELSE
                            COALESCE(psa.sets_planeados,0) / 5
                    END
                )
                *
                COALESCE(
                    bd.cantidad_requerida,
                    0
                ),
                2
            ) > 0
            */

                        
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

        command.Parameters.AddWithValue(
            "@fechaProduccion",
            fechaProduccion
        );


        command.Parameters.AddWithValue(
            "@idArnes",
            idArnesConPlan
        );

        try
        {
            await using var reader =
                await command.ExecuteReaderAsync();

            var contador = 0;

            Console.WriteLine(
                "CONSULTA PLAN DIARIO EJECUTADA"
            );

            while (await reader.ReadAsync())
            {
                contador++;

                Console.WriteLine(
                    $"ARNES:{reader.GetInt32("id_arnes")} | " +
                    $"NP:{reader.GetString("numero_arnes")} | " +
                    $"DISEÑO:{reader.GetString("nivel_diseno")}"
                );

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

                        GenericCode =
                                       reader.GetString(
                                           "generic_code"
                                       ),

                        PlanDiario =
                                       reader.IsDBNull(
                                           reader.GetOrdinal(
                                               "plan_diario"
                                           )
                                       )
                                           ? 0m
                                           : Convert.ToDecimal(
                                               reader["plan_diario"]
                                           ),

                        ProgramadoHoy =
                                       !reader.IsDBNull(
                                           reader.GetOrdinal(
                                               "plan_diario"
                                           )
                                       )
                                       &&
                                       Convert.ToDecimal(
                                           reader["plan_diario"]
                                       ) > 0,
                        Consumido =
                                       reader.IsDBNull(
                                           reader.GetOrdinal(
                                               "consumido"
                                           )
                                       )
                                           ? 0m
                                           : Convert.ToDecimal(
                                               reader["consumido"]
                                           ),

                        Pendiente =
                                       reader.IsDBNull(
                                           reader.GetOrdinal(
                                               "pendiente"
                                           )
                                       )
                                           ? 0m
                                           : Convert.ToDecimal(
                                               reader["pendiente"]
                                           ),

                        EsTape =
                                       reader.GetBoolean(
                                           "es_tape"
                                       ),

                        TipoControl =
                                       reader.GetString(
                                           "tipo_control"
                                       ),

                        UnidadPlan =
                                       reader.GetString(
                                           "unidad_plan"
                                       ),

                        UnidadSurtido =
                                       reader.GetString(
                                           "unidad_surtido"
                                       ),

                        EnLinea =
                                       reader.IsDBNull(
                                           reader.GetOrdinal(
                                               "en_linea"
                                           )
                                       )
                                           ? 0m
                                           : Convert.ToDecimal(
                                               reader["en_linea"]
                                           ),

                        MaterialEnLinea =
                                       reader.IsDBNull(
                                           reader.GetOrdinal(
                                               "material_en_linea"
                                           )
                                       )
                                           ? 0m
                                           : Convert.ToDecimal(
                                               reader["material_en_linea"]
                                           ),

                        SinKitPics =
                                       reader.GetBoolean(
                                           "sin_kit_pics"
                                       ),

                        YaEscaneado =
                                       reader.GetBoolean(
                                           "ya_escaneado"
                                       ),

                        CantidadEscaneada =
                                       reader.IsDBNull(
                                           reader.GetOrdinal(
                                               "cantidad_escaneada"
                                           )
                                       )
                                           ? 0m
                                           : Convert.ToDecimal(
                                               reader["cantidad_escaneada"]
                                           ),

                        Pospuesto =
                                       reader.GetBoolean(
                                           "pospuesto"
                                       ),

                        PosposicionPendiente =
                                       reader.GetBoolean(
                                           "posposicion_pendiente"
                                       ),

                        IdPosposicion =
                                       reader.IsDBNull(
                                       reader.GetOrdinal(
                                           "id_posposicion"
                                       )
                                   )
                                       ? null
                                       : reader.GetInt64(
                                           "id_posposicion"
                                       ),

                        EstadoPosposicion =
                                       reader.IsDBNull(
                                           reader.GetOrdinal(
                                               "estado_posposicion"
                                           )
                                       )
                                           ? null
                                           : reader.GetString(
                                               "estado_posposicion"
                                           ),

                        CausaPosposicion =
                                       reader.IsDBNull(
                                           reader.GetOrdinal(
                                               "causa_posposicion"
                                           )
                                       )
                                           ? null
                                           : reader.GetString(
                                               "causa_posposicion"
                                           ),

                        PrioridadPosposicion =
                                       reader.IsDBNull(
                                           reader.GetOrdinal(
                                               "prioridad_posposicion"
                                           )
                                       )
                                           ? null
                                           : reader.GetString(
                                               "prioridad_posposicion"
                                           ),

                        FechaAutorizacion =
                                           reader.IsDBNull(
                                               reader.GetOrdinal(
                                                   "fecha_autorizacion"
                                               )
                                           )
                                               ? null
                                               : reader.GetDateTime(
                                                   "fecha_autorizacion"
                                               ),
                    }
                                                   );
            }

            Console.WriteLine(
    $"TOTAL MATERIALES ENCONTRADOS: {contador}"
);



            return materiales;
        }
        catch
        {
            throw;
        }



    }

    // Valida el serial antes de registrar el consumo.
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

        if (request.FechaProduccion == DateTime.MinValue)
        {
            request.FechaProduccion =
                request.FechaSurtido.Date;
        }

        var fechaProduccion =
            request.FechaProduccion.Date;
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

                Mensaje =
                    "SIN RECIBIR. El serial no existe o aún no ha sido recibido en PICS."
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
                        FROM plan_diario_consumos AS pdc
                        WHERE pdc.id_bom_detalle =
                            bd.id_detalle
                        AND pdc.fecha_produccion =
                        @fechaProduccion
                    ),
                    0
                ) AS consumido,

                CASE
                    WHEN mc.id_material IS NOT NULL
                        THEN TRUE
                    ELSE FALSE
                END AS es_tape,

                COALESCE(
                    mc.tipo_control,
                    'UNIDAD'
                ) AS tipo_control,

                COALESCE(
                    mc.unidad_plan,
                    COALESCE(
                        m.unidad_medida,
                        'UNIDAD'
                    )
                ) AS unidad_plan,

                COALESCE(
                    mc.unidad_surtido,
                    COALESCE(
                        m.unidad_medida,
                        'UNIDAD'
                    )
                ) AS unidad_surtido,

                mc.metros_por_rollo,

                mc.rollos_por_caja_referencia,

                COALESCE(
                    mc.permite_entrega_completa,
                    FALSE
                ) AS permite_entrega_completa,

                COALESCE(
                    mc.permite_entrega_parcial,
                    FALSE
                ) AS permite_entrega_parcial,

                mk.unidad_cantidad,

                CASE
                    WHEN mc.id_material IS NULL
                        THEN NULL

                    WHEN mk.cantidad_rollos IS NOT NULL
                        THEN mk.cantidad_rollos

                    WHEN mk.unidad_cantidad = 'METRO'
                    AND mc.metros_por_rollo > 0
                        THEN CEILING(
                            mk.cantidad_disponible /
                            mc.metros_por_rollo
                        )

                    ELSE mk.cantidad_disponible
                END AS rollos_disponibles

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

            LEFT JOIN material_conversion AS mc
                ON mc.id_material =
                bd.id_material
            AND mc.activo = TRUE

            LEFT JOIN material_kit AS mk
                ON mk.id_material_kit =
                @idMaterialKit

            WHERE bd.id_detalle =
                @idBomDetalle

            AND a.estado = 'ACTIVO'
            AND a.mostrar_plan_diario = 1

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

            /* AND bd.plan_diario > 0 */
            AND UPPER(
                TRIM(
                    m.numero_parte_material
                )
            ) <> '44237868'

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
            "@idMaterialKit",
            kit.IdMaterialKit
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

        command.Parameters.AddWithValue(
            "@fechaProduccion",
            fechaProduccion
        );

        await using var reader =
            await command.ExecuteReaderAsync();

        if (!await reader.ReadAsync())
        {
            return new ResultadoEscaneoDto
            {
                Exitoso = false,

                Mensaje =
                    "El arnés está inactivo u obsoleto y no puede surtirse."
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

        decimal inventarioLinea = 0m;

        await using var lineaCommand =
            connection.CreateCommand();

        lineaCommand.CommandText = """
            SELECT
                COALESCE(
                    cantidad_disponible,
                    0
                )
            FROM inventario_linea
            WHERE id_material =
                @idMaterial;
            """;

        lineaCommand.Parameters.AddWithValue(
            "@idMaterial",
            idMaterialPlan
        );

        var resultadoLinea =
            await lineaCommand
                .ExecuteScalarAsync();

        inventarioLinea =
            resultadoLinea is null ||
            resultadoLinea is DBNull
                ? 0m
                : Convert.ToDecimal(
                    resultadoLinea
                );
        var esTape =
    reader.GetBoolean(
        "es_tape"
    );

        var tipoControl =
            reader.GetString(
                "tipo_control"
            );

        var unidadPlan =
            reader.GetString(
                "unidad_plan"
            );

        var unidadSurtido =
            reader.GetString(
                "unidad_surtido"
            );

        decimal? metrosPorRollo =
            reader.IsDBNull(
                reader.GetOrdinal(
                    "metros_por_rollo"
                )
            )
                ? null
                : reader.GetDecimal(
                    "metros_por_rollo"
                );

        decimal? rollosPorCajaReferencia =
            reader.IsDBNull(
                reader.GetOrdinal(
                    "rollos_por_caja_referencia"
                )
            )
                ? null
                : reader.GetDecimal(
                    "rollos_por_caja_referencia"
                );

        decimal? rollosDisponibles =
            reader.IsDBNull(
                reader.GetOrdinal(
                    "rollos_disponibles"
                )
            )
                ? null
                : reader.GetDecimal(
                    "rollos_disponibles"
                );

        var permiteEntregaCompleta =
            reader.GetBoolean(
                "permite_entrega_completa"
            );

        var permiteEntregaParcial =
            reader.GetBoolean(
                "permite_entrega_parcial"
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
                planDiario
                -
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
                    0
            };
        }

        decimal? rollosRequeridos = null;
        decimal? rollosPendientes = null;

        if (esTape)
        {
            if (
                metrosPorRollo is null ||
                metrosPorRollo <= 0
            )
            {
                return new ResultadoEscaneoDto
                {
                    Exitoso = false,

                    Mensaje =
                        "El material Tape no tiene configurados los metros por rollo.",

                    EsTape = true,

                    IdMaterial =
                        idMaterialPlan,

                    NumeroParte =
                        kit.NumeroParteMaterial,

                    SerialKit =
                        kit.SerialCaja
                };
            }

            rollosRequeridos =
                Math.Ceiling(
                    planDiario /
                    metrosPorRollo.Value
                );

            rollosPendientes =
                pendiente > 0
                    ? Math.Ceiling(
                        pendiente /
                        metrosPorRollo.Value
                    )
                    : 0;
        }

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

        // Solo valida. Todavía no descuenta
        // ni registra información.
        return new ResultadoEscaneoDto
        {
            Exitoso = true,

            Mensaje = esTape
                    ? "Tape validado. Seleccione entrega completa o parcial."
                    : "Serial validado correctamente.",

            IdMaterialKit = kit.IdMaterialKit,

            IdMaterial = kit.IdMaterial,

            NumeroParte = kit.NumeroParteMaterial,

            SerialKit = kit.SerialCaja,

            CantidadDisponible = kit.CantidadDisponible,

            CantidadConsumida = null,

            PlanDiario = planDiario,

            Consumido = consumido,

            Pendiente = pendiente,

            EsTape = esTape,

            TipoControl = tipoControl,

            UnidadPlan = unidadPlan,

            UnidadSurtido = unidadSurtido,

            MetrosPorRollo = metrosPorRollo,

            RollosPorCajaReferencia = rollosPorCajaReferencia,

            RollosDisponibles = rollosDisponibles,

            RollosRequeridos = rollosRequeridos,

            RollosPendientes = rollosPendientes,

            PermiteEntregaCompleta = permiteEntregaCompleta,

            PermiteEntregaParcial = permiteEntregaParcial,

            RequiereSeleccionTipoEntrega = esTape
        };
    }

    public async Task<ResultadoEscaneoDto>
        RegistrarConsumoAsync(
            EscaneoPlanDiarioDto request)
    {
        var serialLimpio = request.SerialKit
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

        Console.WriteLine(
            $"REGISTRARCONSUMO - FECHA PRODUCCION = [{request.FechaProduccion}]"
        );

        Console.WriteLine(
            $"REGISTRARCONSUMO - FECHA SURTIDO = [{request.FechaSurtido}]"
        );

        if (request.FechaProduccion == DateTime.MinValue)
        {
            request.FechaProduccion =
                request.FechaSurtido.Date;
        }

        var fechaProduccion =
            request.FechaProduccion.Date;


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

        var puedeOmitirOrden = false;

        if (request.ModoPrueba)
        {
            await using var rolConnection =
                _connectionFactory.CreateConnection();

            await rolConnection.OpenAsync();


            Console.WriteLine(
                $"SERIAL LIMPIO: [{serialLimpio}]"
            );

            Console.WriteLine(
                $"SERIAL ALT: [{serialAlternativo}]"
            );

            Console.WriteLine(
                $"LONG SERIAL LIMPIO: {serialLimpio.Length}"
            );

            Console.WriteLine(
                $"LONG SERIAL ALT: {serialAlternativo.Length}"
            );

            await using var rolCommand =
                rolConnection.CreateCommand();

            rolCommand.CommandText = """
                SELECT
                    UPPER(
                        TRIM(r.nombre)
                    )
                FROM usuarios AS u
                INNER JOIN roles AS r
                    ON r.id_rol =
                    u.id_rol
                WHERE u.id_usuario =
                    @idUsuario
                AND u.activo = TRUE
                LIMIT 1;
                """;

            rolCommand.Parameters.AddWithValue(
                "@idUsuario",
                request.IdUsuario
            );

            var rolResultado =
                await rolCommand.ExecuteScalarAsync();

            var rol =
                rolResultado is null ||
                rolResultado is DBNull
                    ? string.Empty
                    : Convert.ToString(
                        rolResultado
                    ) ?? string.Empty;

            if (rol != "ADMINISTRADOR")
            {
                return CrearError(
                    "El modo de prueba está disponible "
                    + "únicamente para Administrador."
                );
            }

            puedeOmitirOrden = true;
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

                        WHERE fecha_produccion =
                            @fechaProduccion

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

                        AND inventario_linea_actual.id_bom =
                            b.id_bom

                        AND inventario_linea_actual.id_material =
                            bd.id_material
                                    

                    LEFT JOIN plan_diario_incidencias
                        AS incidencia
                        ON incidencia.id_bom_detalle =
                        bd.id_detalle

                    AND incidencia.fecha_produccion =
                        @fechaProduccion


                    AND incidencia.tipo_incidencia IN (
                        'SIN_KIT_PICS',
                        'SERIAL_ALTERNATIVO'
                    )
                    WHERE UPPER(
                            TRIM(p.nombre)
                        ) = @proyecto

                    AND a.estado = 'ACTIVO'
                    AND a.mostrar_plan_diario = 1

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

                    AND (
                        COALESCE(
                            bd.plan_diario,
                            0
                        ) > 0

                        OR bd.id_detalle = @idBomDetalle
                    )

                    AND UPPER(
                        TRIM(
                            m.numero_parte_material
                        )
                    ) <> '44237868'

                         AND GREATEST(
                            COALESCE(
                                bd.plan_diario,
                                0
                            )
                            -
                            COALESCE(
                                consumos.consumido,
                                0
                            ),
                            0
                        ) > 0

                        AND incidencia.id_incidencia
                            IS NULL

                        AND NOT EXISTS (
                            SELECT 1

                            FROM plan_diario_posposiciones
                                AS posposicion

                            WHERE posposicion.fecha_surtido =
                                @fechaSurtido

                            AND posposicion.id_bom_detalle =
                                bd.id_detalle

                            AND UPPER(
                                TRIM(
                                    posposicion.estado
                                )
                            ) = 'AUTORIZADA'
                        )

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
                    "@fechaProduccion",
                    fechaProduccion
                );

                ordenCommand.Parameters.AddWithValue(
                    "@proyecto",
                    proyectoLimpio
                );

                ordenCommand.Parameters.AddWithValue(
                    "@familia",
                    familiaLimpia
                );

                ordenCommand.Parameters.AddWithValue(
                    "@idBomDetalle",
                    request.IdBomDetalle
                );

                var idBomDetalleActual =
                await ordenCommand.ExecuteScalarAsync();

                if (
                    idBomDetalleActual is null ||
                    idBomDetalleActual is DBNull
                )
                {
                    Console.WriteLine(
                        "MODO DEMO - VALIDACION DE ORDEN OMITIDA"
                    );
                }
                else if (
                    Convert.ToInt64(
                        idBomDetalleActual
                    ) != request.IdBomDetalle &&
                    !puedeOmitirOrden
                )
                {
                    // Se permite escanear cualquier material con
                    // pendiente > 0, no solo el primero del orden.
                    // La estacion se asigna luego via la relacion
                    // de materiales (importar relacion).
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

                    var validarConsumidoCommand =
                        connection.CreateCommand();

                    validarConsumidoCommand.Transaction =
                        transaction;

                    validarConsumidoCommand.CommandText = """
                        SELECT estado_kit
                        FROM material_kit
                        WHERE UPPER(TRIM(serial_caja)) IN (
                            @serialKit,
                            @serialAlternativo
                        )
                        LIMIT 1;
                        """;

                    validarConsumidoCommand.Parameters.AddWithValue(
                        "@serialKit",
                        serialLimpio
                    );

                    validarConsumidoCommand.Parameters.AddWithValue(
                        "@serialAlternativo",
                        serialAlternativo
                    );

                    var estadoKitConsumido =
                        await validarConsumidoCommand
                            .ExecuteScalarAsync();

                    await transaction.RollbackAsync();

                    if (
                        estadoKitConsumido is not null &&
                        estadoKitConsumido is not DBNull &&
                        string.Equals(
                            estadoKitConsumido.ToString(),
                            "CONSUMIDO",
                            StringComparison.OrdinalIgnoreCase
                        )
                    )
                    {
                        return CrearError(
                            $"El material {serialLimpio} ya se encuentra surtido."
                        );
                    }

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
            long idPlanSemanal;

            int idArnes;
            int idMaterialPlan;
            int idProyecto;
            int idFamilia;
            int idBom;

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
                psa.id_plan_semanal,
                a.id_arnes,
                b.id_bom,
                bd.id_material,

                ROUND(
                    (
                        CASE
                            WHEN COALESCE(
                                psa.sets_planeados,
                                0
                            ) < 100
                            THEN COALESCE(
                                psa.sets_planeados,
                                0
                            )
                            ELSE
                                COALESCE(
                                    psa.sets_planeados,
                                    0
                                ) / 5
                        END
                    )
                    *
                    COALESCE(
                        bd.cantidad_requerida,
                        0
                    ),
                    2
                ) AS plan_diario,

                p.id_proyecto,
                f.id_familia

                            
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

                INNER JOIN plan_semanal_arnes psa
                    ON psa.id_arnes =
                    a.id_arnes

                AND @fechaSurtido BETWEEN
                    psa.fecha_inicio
                    AND psa.fecha_final

                INNER JOIN familias AS f
                    ON f.id_familia =
                       a.id_familia

                INNER JOIN proyectos AS p
                    ON p.id_proyecto =
                       f.id_proyecto

                WHERE bd.id_detalle =
                      @idBomDetalle

                  AND a.estado = 'ACTIVO'
                  AND a.mostrar_plan_diario = 1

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

                  /* AND bd.plan_diario > 0 */
                  AND UPPER(
                        TRIM(
                            m.numero_parte_material
                        )
                    ) <> '44237868'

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

                planCommand.Parameters.AddWithValue(
                    "@fechaSurtido",
                    request.FechaSurtido.Date
                );

                Console.WriteLine(
                    "============== PLANCOMMAND SQL =============="
                );

                Console.WriteLine(
                    planCommand.CommandText
                );

                Console.WriteLine(
                    "============================================"
                );


                await using var reader =
                    await planCommand
                        .ExecuteReaderAsync();


                Console.WriteLine(
                    $"PLANCOMMAND -> " +
                    $"BomDetalle:{request.IdBomDetalle} " +
                    $"Proyecto:{proyectoLimpio} " +
                    $"Familia:{familiaLimpia}"
                );

                if (!await reader.ReadAsync())
                {
                    await reader.DisposeAsync();

                    await transaction.RollbackAsync();

                    return CrearError(
                        $"NO ENCONTRADO. BomDetalle={request.IdBomDetalle}"
                    );
                }

                idPlanSemanal =
                    reader.GetInt64(
                        "id_plan_semanal"
                    );

                idArnes =
                    reader.GetInt32(
                        "id_arnes"
                    );

                idBom =
                    reader.GetInt32(
                        "id_bom"
                    );

                idMaterialPlan =
                    reader.GetInt32(
                        "id_material"
                    );

                planDiario =
                    reader.IsDBNull(
                        reader.GetOrdinal(
                            "plan_diario"
                        )
                    )
                        ? 0m
                        : reader.GetDecimal(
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

                 AND fecha_produccion =
                    @fechaProduccion
                """;

                consumidoCommand.Parameters.AddWithValue(
                    "@idBomDetalle",
                    request.IdBomDetalle
                );

                consumidoCommand.Parameters.AddWithValue(
                    "@fechaSurtido",
                    request.FechaSurtido.Date
                );

                consumidoCommand.Parameters.AddWithValue(
                    "@fechaProduccion",
                    fechaProduccion
                );

                var resultado =
                    await consumidoCommand
                        .ExecuteScalarAsync();

                consumidoPlan =
                    Convert.ToDecimal(
                        resultado
                    );
            }
            decimal inventarioLinea = 0m;

            await using (
                var lineaCommand =
                    connection.CreateCommand()
            )
            {
                lineaCommand.Transaction =
                    transaction;

                lineaCommand.CommandText = """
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

                        AND id_bom =
                            @idBom

                        AND id_material =
                            @idMaterial
                    """;

                lineaCommand.Parameters.AddWithValue(
                    "@idProyecto",
                    idProyecto
                );

                lineaCommand.Parameters.AddWithValue(
                    "@idFamilia",
                    idFamilia
                );

                lineaCommand.Parameters.AddWithValue(
                    "@idMaterial",
                    idMaterialPlan
                );

                lineaCommand.Parameters.AddWithValue(
                    "@idBom",
                    idBom
                );

                var resultadoLinea =
                    await lineaCommand
                        .ExecuteScalarAsync();

                inventarioLinea =
                    resultadoLinea is null ||
                    resultadoLinea is DBNull
                        ? 0m
                        : Convert.ToDecimal(
                            resultadoLinea
                        );
            }

            var pendienteAntesDeLinea =
                Math.Max(
                    planDiario -
                    consumidoPlan,
                    0
                );

            Console.WriteLine(
                $"PLAN={planDiario}"
            );

            Console.WriteLine(
                $"CONSUMIDO={consumidoPlan}"
            );

            Console.WriteLine(
                $"PENDIENTE={pendienteAntesDeLinea}"
            );

            Console.WriteLine(
                $"BOM={request.IdBomDetalle}"
            );

            Console.WriteLine("======== PENDIENTE PLAN ========");

            Console.WriteLine(
                $"BOM: {request.IdBomDetalle}"
            );

            Console.WriteLine(
                $"PLAN: {planDiario}"
            );

            Console.WriteLine(
                $"CONSUMIDO: {consumidoPlan}"
            );

            Console.WriteLine(
                $"INVENTARIO LINEA: {inventarioLinea}"
            );

            Console.WriteLine(
                $"PENDIENTE: {pendienteAntesDeLinea}"
            );

            Console.WriteLine("===============================");

            if (pendienteAntesDeLinea <= 0)
            {
                await transaction.RollbackAsync();

                return CrearError(
                    "El plan diario de este material ya está completo."
                );
            }

            // Por ahora se inicializan en cero.
            // El inventario de línea se aplicará físicamente
            // después de obtener el requerimiento MRP.
            var cantidadAplicadaLinea =
                0m;

            var saldoLineaDespuesAplicacion =
                inventarioLinea;

            var pendientePlan =
                pendienteAntesDeLinea;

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

            // Aplica primero el material que ya existe
            // físicamente en línea contra el pendiente.
            if (
                inventarioLinea > 0 &&
                pendientePlan > 0 &&
                false
            )
            {
                long idInventarioLinea;
                decimal saldoAnteriorLinea;

                await using (
                    var consultarLineaCommand =
                        connection.CreateCommand()
                )
                {
                    consultarLineaCommand.Transaction =
                        transaction;

                    consultarLineaCommand.CommandText = """
                        SELECT
                            id_inventario_linea,
                            cantidad_disponible

                        FROM inventario_linea

                        WHERE id_proyecto =
                            @idProyecto

                        AND id_familia =
                            @idFamilia

                        AND id_bom =
                            @idBom

                        AND id_material =
                            @idMaterial

                        LIMIT 1

                        FOR UPDATE;
                        """;

                    consultarLineaCommand.Parameters
                        .AddWithValue(
                            "@idProyecto",
                            idProyecto
                        );

                    consultarLineaCommand.Parameters
                        .AddWithValue(
                            "@idFamilia",
                            idFamilia
                        );

                    consultarLineaCommand.Parameters
                        .AddWithValue(
                            "@idMaterial",
                            idMaterialPlan
                        );

                    consultarLineaCommand.Parameters
                        .AddWithValue(
                            "@idBom",
                            idBom
                        );

                    Console.WriteLine(
                        $"PROY:{idProyecto}"
                    );

                    Console.WriteLine(
                        $"FAM:{idFamilia}"
                    );

                    Console.WriteLine(
                        $"BOM:{idBom}"
                    );

                    Console.WriteLine(
                        $"MAT:{idMaterialPlan}"
                    );
                    await using var reader =
                        await consultarLineaCommand
                            .ExecuteReaderAsync();

                    if (!await reader.ReadAsync())
                    {
                        throw new InvalidOperationException(
                            "No se pudo obtener el inventario en línea."
                        );
                    }


                    idInventarioLinea =
                        reader.GetInt64(
                            "id_inventario_linea"
                        );

                    saldoAnteriorLinea =
                        reader.GetDecimal(
                            "cantidad_disponible"
                        );
                }

                cantidadAplicadaLinea =
                    Math.Min(
                        saldoAnteriorLinea,
                        pendientePlan
                    );

                saldoLineaDespuesAplicacion =
                    Math.Max(
                        saldoAnteriorLinea -
                        cantidadAplicadaLinea,
                        0
                    );

                pendientePlan =
                    Math.Max(
                        pendientePlan -
                        cantidadAplicadaLinea,
                        0
                    );

                // Descuenta el material aplicado
                // del saldo físico de línea.
                await using (
                    var actualizarLineaCommand =
                        connection.CreateCommand()
                )
                {
                    actualizarLineaCommand.Transaction =
                        transaction;

                    actualizarLineaCommand.CommandText = """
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

                    actualizarLineaCommand.Parameters
                        .AddWithValue(
                            "@saldoNuevo",
                            saldoLineaDespuesAplicacion
                        );

                    actualizarLineaCommand.Parameters
                        .AddWithValue(
                            "@idInventarioLinea",
                            idInventarioLinea
                        );

                    actualizarLineaCommand.Parameters
                        .AddWithValue(
                            "@saldoAnterior",
                            saldoAnteriorLinea
                        );

                    var filasActualizadas =
                        await actualizarLineaCommand
                            .ExecuteNonQueryAsync();

                    if (filasActualizadas != 1)
                    {
                        throw new InvalidOperationException(
                            "El saldo en línea cambió durante la aplicación."
                        );
                    }
                }

                // Registra la cantidad de línea aplicada
                // como consumo real del plan diario.
                await using (
                    var consumoLineaCommand =
                        connection.CreateCommand()
                )
                {
                    consumoLineaCommand.Transaction =
                        transaction;

                    consumoLineaCommand.CommandText = """
        INSERT INTO plan_diario_consumos (
            fecha_surtido,
            fecha_produccion,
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
            @fechaProduccion,
            @idProyecto,
            @idFamilia,
            @idMaterial,
            @idBomDetalle,
            NULL,
            @idRequerimiento,
            @serialReferencia,
            @cantidadConsumida,
            0,
            0,
            @cantidadAplicadaLinea,
            @numeroReq,
            @fechaOrden,
            @idUsuario
        );
        """;

                    consumoLineaCommand.Parameters
                        .AddWithValue(
                            "@fechaSurtido",
                            request.FechaSurtido.Date
                        );


                    consumoLineaCommand.Parameters
                        .AddWithValue(
                            "@fechaProduccion",
                            fechaProduccion
                        );


                    consumoLineaCommand.Parameters
                        .AddWithValue(
                            "@idProyecto",
                            idProyecto
                        );

                    consumoLineaCommand.Parameters
                        .AddWithValue(
                            "@idFamilia",
                            idFamilia
                        );

                    consumoLineaCommand.Parameters
                        .AddWithValue(
                            "@idMaterial",
                            idMaterialPlan
                        );

                    consumoLineaCommand.Parameters
                        .AddWithValue(
                            "@idBomDetalle",
                            request.IdBomDetalle
                        );

                    consumoLineaCommand.Parameters
                        .AddWithValue(
                            "@idRequerimiento",
                            idRequerimiento
                        );

                    consumoLineaCommand.Parameters
                        .AddWithValue(
                            "@serialReferencia",
                            $"LINEA-{request.IdBomDetalle}-{DateTime.UtcNow:yyyyMMddHHmmssfff}"
                        );

                    consumoLineaCommand.Parameters
                        .AddWithValue(
                            "@cantidadConsumida",
                            cantidadAplicadaLinea
                        );

                    consumoLineaCommand.Parameters
                        .AddWithValue(
                            "@cantidadAplicadaLinea",
                            cantidadAplicadaLinea
                        );

                    consumoLineaCommand.Parameters
                        .AddWithValue(
                            "@numeroReq",
                            string.IsNullOrWhiteSpace(
                                numeroRequisicion
                            )
                                ? DBNull.Value
                                : numeroRequisicion
                        );

                    consumoLineaCommand.Parameters
                        .AddWithValue(
                            "@fechaOrden",
                            fechaDue.Date
                        );

                    consumoLineaCommand.Parameters
                        .AddWithValue(
                            "@idUsuario",
                            request.IdUsuario
                        );

                    await consumoLineaCommand
                        .ExecuteNonQueryAsync();
                }

                // Guarda la trazabilidad de la salida
                // del inventario de línea.
                await using (
                    var movimientoLineaCommand =
                        connection.CreateCommand()
                )
                {
                    movimientoLineaCommand.Transaction =
                        transaction;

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
            NULL,
            'APLICACION_PLAN',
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
                            "@cantidad",
                            cantidadAplicadaLinea
                        );

                    movimientoLineaCommand.Parameters
                        .AddWithValue(
                            "@saldoAnterior",
                            saldoAnteriorLinea
                        );

                    movimientoLineaCommand.Parameters
                        .AddWithValue(
                            "@saldoNuevo",
                            saldoLineaDespuesAplicacion
                        );

                    movimientoLineaCommand.Parameters
                        .AddWithValue(
                            "@observaciones",
                            "Excedente en línea aplicado al pendiente del plan diario."
                        );

                    movimientoLineaCommand.Parameters
                        .AddWithValue(
                            "@idUsuario",
                            request.IdUsuario
                        );

                    await movimientoLineaCommand
                        .ExecuteNonQueryAsync();
                }
            }

            if (pendientePlan <= 0)
            {

                Console.WriteLine(
                    "***** COMMIT *****"
                );
                await transaction.CommitAsync();

                return new ResultadoEscaneoDto
                {
                    Exitoso = true,

                    Mensaje =
                        $"Plan cubierto con material en línea. " +
                        $"Aplicado: {cantidadAplicadaLinea:N0} | " +
                        $"Restante en línea: {saldoLineaDespuesAplicacion:N0}.",

                    IdMaterial =
                        idMaterialPlan,

                    NumeroParte =
                        numeroParte,

                    SerialKit =
                        serialKitRegistrado,

                    CantidadDisponible =
                        cantidadDisponible,

                    CantidadConsumida =
                        cantidadAplicadaLinea,

                    PlanDiario =
                        planDiario,

                    Consumido =
                        consumidoPlan +
                        cantidadAplicadaLinea,

                    Pendiente =
                        0,

                    EnLinea =
                        saldoLineaDespuesAplicacion
                };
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


            Console.WriteLine(
                $"ENTREGADA={cantidadEntregada}"
            );

            Console.WriteLine(
                $"CONSUMIR={cantidadConsumir}"
            );

            Console.WriteLine(
                $"EXCEDENTE={cantidadExcedenteLinea}"
            );

            Console.WriteLine(
                $"PENDIENTE PLAN={pendientePlan}"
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
                fecha_produccion,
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
                @fechaProduccion,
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
                    "@fechaProduccion",
                    fechaProduccion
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

                Console.WriteLine(
                    "***** INSERTANDO CONSUMO *****"
                );

                await insertarCommand
                    .ExecuteNonQueryAsync();


                Console.WriteLine(
                    "***** CONSUMO INSERTADO *****"
                );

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
            WHERE id_proyecto = @idProyecto
            AND id_familia = @idFamilia
            AND id_bom = @idBom
            AND id_material = @idMaterial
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

                saldoLineaCommand.Parameters.AddWithValue(
                    "@idBom",
                    idBom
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
                            id_bom,
                            id_material,
                            cantidad_disponible
                        )
                        VALUES (
                            @idProyecto,
                            @idFamilia,
                            @idBom,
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

                    crearInventarioCommand.Parameters.AddWithValue(
                        "@idBom",
                        idBom
                    );

                    var filas =
                    await crearInventarioCommand
                        .ExecuteNonQueryAsync();

                    Console.WriteLine(
                        $"INSERT INVENTARIO_LINEA: {filas}"
                    );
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
                        WHERE id_proyecto = @idProyecto
                                AND id_familia = @idFamilia
                                AND id_bom = @idBom
                                AND id_material = @idMaterial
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
                    consultarInventarioCommand.Parameters.AddWithValue(
                        "@idBom",
                        idBom
                    );

                    Console.WriteLine(
                        $"EXCEDENTE -> PROY:{idProyecto} " +
                        $"FAM:{idFamilia} " +
                        $"BOM:{idBom} " +
                        $"MAT:{idMaterialPlan}"
                    );

                    Console.WriteLine(
                        consultarInventarioCommand.CommandText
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



            var nuevoConsumido =
                consumidoPlan +
                cantidadAplicadaLinea +
                cantidadConsumir;

            var nuevoPendiente =
                Math.Max(
                    planDiario
                    -
                    nuevoConsumido,
                    0
                );
            if (nuevoPendiente <= 0)
            {
                await using var surtidoSemanalCommand =
                    connection.CreateCommand();

                surtidoSemanalCommand.Transaction =
                    transaction;

                surtidoSemanalCommand.CommandText = """
                    INSERT IGNORE INTO
                    plan_semanal_surtido
                    (
                        id_plan_semanal,
                        fecha_surtido,
                        id_usuario
                    )
                    VALUES
                    (
                        @idPlanSemanal,
                        @fechaSurtido,
                        @idUsuario
                    );
                    """;

                surtidoSemanalCommand.Parameters.AddWithValue(
                    "@idPlanSemanal",
                    idPlanSemanal
                );

                surtidoSemanalCommand.Parameters.AddWithValue(
                    "@fechaSurtido",
                    request.FechaSurtido.Date
                );

                surtidoSemanalCommand.Parameters.AddWithValue(
                    "@idUsuario",
                    request.IdUsuario
                );

                await surtidoSemanalCommand
                    .ExecuteNonQueryAsync();
            }

            await transaction.CommitAsync();



            return new ResultadoEscaneoDto
            {
                Exitoso = true,

                Mensaje = $"Plan: {planDiario:N0} | " + $"Aplicado desde línea: {cantidadAplicadaLinea:N0} | " + $"Surtido desde PICS: {cantidadConsumir:N0} | " +
                $"Plan restante: {nuevoPendiente:N0} | " + $"Restante en línea: {saldoFinalLinea:N0}.",

                IdMaterialKit = idMaterialKit,

                IdRequerimiento = idRequerimiento,

                IdMaterial = idMaterialPlan,

                NumeroParte = numeroParte,

                SerialKit = serialKitRegistrado,

                NumeroRequisicion = numeroRequisicion,

                FechaOrden = fechaDue,

                CantidadDisponible = cantidadDisponible,

                CantidadConsumida = cantidadAplicadaLinea + cantidadConsumir,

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

    // Surte todo el pendiente de un material Tape
    // confirmando únicamente su número de parte.
    // No modifica kits ni inventario PICS.
    public async Task<ResultadoEscaneoDto>
        SurtirTapeAsync(
            SurtirTapeDto request)
    {
        var numeroParte =
            request.NumeroParte
                .Trim()
                .ToUpper();

        var fechaProduccion =
            request.FechaSurtido.Date;

        if (
            numeroParte.StartsWith("P") &&
            numeroParte.Length > 1 &&
            numeroParte[1..].All(char.IsDigit)
        )
        {
            numeroParte =
                numeroParte[1..];
        }
        if (request.IdBomDetalle <= 0)
        {
            return CrearError(
                "Debe seleccionar un material Tape."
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

        var numeroParteCapturado =
            numeroParte;

        if (
            string.IsNullOrWhiteSpace(
                numeroParteCapturado
            )
        )
        {
            return CrearError(
                "Debe capturar o escanear "
                + "el número de parte Tape."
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

        if (
            string.IsNullOrWhiteSpace(
                proyectoConsulta
            )
        )
        {
            return CrearError(
                "Debe seleccionar un proyecto."
            );
        }

        if (
            string.IsNullOrWhiteSpace(
                familiaConsulta
            )
        )
        {
            return CrearError(
                "Debe seleccionar una familia."
            );
        }

        var esAdministrador = false;

        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var transaction =
            await connection.BeginTransactionAsync();

        try
        {
            // Confirma que el usuario exista, esté activo
            // y obtiene su rol real desde la base de datos.
            await using (
                var usuarioCommand =
                    connection.CreateCommand()
            )
            {
                usuarioCommand.Transaction =
                    transaction;

                usuarioCommand.CommandText = """
                    SELECT
                        UPPER(
                            TRIM(r.nombre)
                        ) AS rol
                    FROM usuarios AS u

                    INNER JOIN roles AS r
                        ON r.id_rol =
                        u.id_rol

                    WHERE u.id_usuario =
                        @idUsuario

                    AND u.activo = TRUE

                    LIMIT 1;
                    """;

                usuarioCommand.Parameters.AddWithValue(
                    "@idUsuario",
                    request.IdUsuario
                );

                var resultadoRol =
                    await usuarioCommand
                        .ExecuteScalarAsync();

                if (
                    resultadoRol is null ||
                    resultadoRol is DBNull
                )
                {
                    await transaction.RollbackAsync();

                    return CrearError(
                        "El usuario no existe "
                        + "o se encuentra inactivo."
                    );
                }

                var rolUsuario =
                    Convert.ToString(
                        resultadoRol
                    )
                    ?.Trim()
                    .ToUpperInvariant() ?? "";

                esAdministrador =
                    rolUsuario == "ADMINISTRADOR" ||
                    rolUsuario == "ADMIN";
            }
            var puedeOmitirOrden =
                request.ModoPrueba &&
                esAdministrador;

            // if (!puedeOmitirOrden)
            // {


            //     // Valida que sea el primer material
            //     // pendiente dentro del orden.
            //     await using (
            //         var ordenCommand =
            //             connection.CreateCommand()
            //     )
            //     {
            //         ordenCommand.Transaction =
            //             transaction;

            //         ordenCommand.CommandText = """
            //     SELECT
            //         bd.id_detalle
            //     FROM bom_detalle AS bd

            //     INNER JOIN materiales AS m
            //         ON m.id_material =
            //            bd.id_material

            //     INNER JOIN bom AS b
            //         ON b.id_bom =
            //            bd.id_bom

            //     INNER JOIN arneses AS a
            //         ON a.id_arnes =
            //            b.id_arnes

            //     INNER JOIN familias AS f
            //         ON f.id_familia =
            //            a.id_familia

            //     INNER JOIN proyectos AS p
            //         ON p.id_proyecto =
            //            f.id_proyecto

            //     LEFT JOIN (
            //         SELECT
            //             id_bom_detalle,

            //             SUM(
            //                 cantidad_consumida
            //             ) AS consumido

            //         FROM plan_diario_consumos

            //         WHERE fecha_produccion =
            //             @fechaProduccion

            //         GROUP BY
            //             id_bom_detalle
            //     ) AS consumos
            //         ON consumos.id_bom_detalle =
            //            bd.id_detalle

            //         LEFT JOIN inventario_linea
            //             AS inventario_linea_actual

            //             ON inventario_linea_actual.id_proyecto =
            //             p.id_proyecto

            //         AND inventario_linea_actual.id_familia =
            //             f.id_familia

            //         AND inventario_linea_actual.id_bom =
            //             b.id_bom

            //         AND inventario_linea_actual.id_material =
            //             bd.id_material

            //         LEFT JOIN plan_diario_incidencias
            //             AS incidencia

            //             ON incidencia.id_bom_detalle =
            //             bd.id_detalle

            //        AND incidencia.fecha_produccion =
            //             @fechaProduccion

            //         AND incidencia.tipo_incidencia IN (
            //             'SIN_KIT_PICS',
            //             'SERIAL_ALTERNATIVO'
            //         )
            //     WHERE UPPER(
            //               TRIM(p.nombre)
            //           ) = @proyecto

            //         AND a.estado = 'ACTIVO'
            //         AND a.mostrar_plan_diario = 1

            //       AND (
            //           UPPER(
            //               TRIM(f.nombre)
            //           ) = @familia

            //           OR UPPER(
            //               TRIM(f.nombre)
            //           ) LIKE CONCAT(
            //               @familia,
            //               ' %'
            //           )
            //       )

            //       AND (
            //             COALESCE(
            //                 bd.plan_diario,
            //                 0
            //             ) > 0

            //             OR bd.id_detalle = @idBomDetalle
            //         )

            //       AND UPPER(
            //             TRIM(
            //                 m.numero_parte_material
            //             )
            //         ) <> '44237868'

            //      AND GREATEST(
            //         COALESCE(
            //             bd.plan_diario,
            //             0
            //         )
            //         -
            //         COALESCE(
            //             consumos.consumido,
            //             0
            //         ),
            //         0
            //     ) > 0

            //       AND incidencia.id_incidencia
            //           IS NULL

            //       AND NOT EXISTS (
            //           SELECT 1
            //           FROM plan_diario_posposiciones
            //               AS posposicion

            //           WHERE posposicion.fecha_produccion =
            //                 @fechaProduccion

            //             AND posposicion.id_bom_detalle =
            //                 bd.id_detalle

            //             AND posposicion.estado =
            //                 'AUTORIZADA'
            //       )

            //       AND NOT (
            //           bd.numero_fila >= 9000

            //           AND UPPER(
            //               TRIM(
            //                   COALESCE(
            //                       bd.localizacion_bom,
            //                       ''
            //                   )
            //               )
            //           ) = 'CONVEYER'
            //       )

            //     ORDER BY
            //         UPPER(
            //             TRIM(
            //                 m.numero_parte_material
            //             )
            //         ),
            //         bd.id_detalle

            //     LIMIT 1
            //     FOR UPDATE;
            //     """;

            //         ordenCommand.Parameters.AddWithValue(
            //             "@fechaSurtido",
            //             request.FechaSurtido.Date
            //         );

            //         ordenCommand.Parameters.AddWithValue(
            //             "@fechaProduccion",
            //             fechaProduccion
            //         );

            //         ordenCommand.Parameters.AddWithValue(
            //             "@proyecto",
            //             proyectoConsulta
            //         );

            //         ordenCommand.Parameters.AddWithValue(
            //             "@familia",
            //             familiaConsulta
            //         );

            //         ordenCommand.Parameters.AddWithValue(
            //             "@idBomDetalle",
            //             request.IdBomDetalle
            //         );

            //         Console.WriteLine(
            //             "ID BOM DETALLE => " +
            //             request.IdBomDetalle
            //         );

            //         var resultadoOrden =
            //             await ordenCommand
            //                 .ExecuteScalarAsync();

            //         Console.WriteLine(
            //         "ENTRE A ORDENCOMMAND"
            //         );

            //         Console.WriteLine(
            //             $"RESULTADO ORDEN => {resultadoOrden}"
            //         );


            //         if (
            //             resultadoOrden is null ||
            //             resultadoOrden is DBNull
            //         )
            //         {
            //             await transaction.RollbackAsync();

            //             return CrearError(
            //                 "No existen materiales pendientes "
            //                 + "en el orden de surtido."
            //             );
            //         }

            //         var idActual =
            //             Convert.ToInt64(
            //                 resultadoOrden
            //             );

            //         if (
            //                 idActual !=
            //                 request.IdBomDetalle
            //             )
            //         {
            //             await transaction.RollbackAsync();

            //             return CrearError(
            //                 "No puede omitir el material actual. "
            //                 + "Primero debe atender el número "
            //                 + "de parte habilitado."
            //             );
            //         }
            //     }
            // }

            int idProyecto;
            int idFamilia;
            int idMaterial;
            int idBom;

            string numeroParteReal;

            decimal planDiario;
            decimal consumido;
            decimal pendiente;

            decimal cantidadRequerida;
            decimal setsPlaneados;

            string tipoControl;
            string unidadPlan;
            string unidadSurtido;

            decimal? metrosPorRollo;

            // Consulta y bloquea el Tape seleccionado.
            await using (
                var tapeCommand =
                    connection.CreateCommand()
            )
            {
                tapeCommand.Transaction =
                    transaction;

                tapeCommand.CommandText = """
                SELECT
                    p.id_proyecto,
                    f.id_familia,
                    b.id_bom,
                    bd.id_material,

                    bd.cantidad_requerida,

                    COALESCE(
                        (
                            SELECT psa.sets_planeados
                            FROM plan_semanal_arnes psa
                            WHERE psa.id_arnes = a.id_arnes
                            AND @fechaProduccion BETWEEN
                                psa.fecha_inicio
                                AND psa.fecha_final
                            LIMIT 1
                        ),
                        0
                    ) AS sets_planeados,

                    UPPER(
                        TRIM(
                            m.numero_parte_material
                        )
                    ) AS numero_parte,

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

                              AND pdc.fecha_produccion =
                                @fechaProduccion
                        ),
                        0
                    ) AS consumido,

                    mc.tipo_control,
                    mc.unidad_plan,
                    mc.unidad_surtido,
                    mc.metros_por_rollo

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

                INNER JOIN material_conversion AS mc
                    ON mc.id_material =
                       bd.id_material

                   AND mc.activo = TRUE

                WHERE bd.id_detalle =
                      @idBomDetalle

                  AND a.estado = 'ACTIVO'
                  AND a.mostrar_plan_diario = 1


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

                  /* AND bd.plan_diario > 0 */
                    AND UPPER(
                        TRIM(
                            m.numero_parte_material
                        )
                    ) <> '44237868'

                    AND UPPER(
                        TRIM(
                            mc.tipo_control
                        )
                    ) = 'ROLLO'

                LIMIT 1
                FOR UPDATE;
                """;

                tapeCommand.Parameters.AddWithValue(
                    "@idBomDetalle",
                    request.IdBomDetalle
                );

                tapeCommand.Parameters.AddWithValue(
                    "@fechaSurtido",
                    request.FechaSurtido.Date
                );

                tapeCommand.Parameters.AddWithValue(
                    "@fechaProduccion",
                    fechaProduccion
                );

                tapeCommand.Parameters.AddWithValue(
                    "@proyecto",
                    proyectoConsulta
                );

                tapeCommand.Parameters.AddWithValue(
                    "@familia",
                    familiaConsulta
                );

                await using var reader =
                    await tapeCommand
                        .ExecuteReaderAsync();

                if (!await reader.ReadAsync())
                {
                    await reader.DisposeAsync();

                    await transaction.RollbackAsync();

                    return CrearError(
                        "El arnés está inactivo, obsoleto o el material no está configurado como Tape."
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

                idBom =
                    reader.GetInt32(
                        "id_bom"
                    );

                numeroParteReal =
                    reader.GetString(
                        "numero_parte"
                    );

                cantidadRequerida =
                    reader.GetDecimal(
                        "cantidad_requerida"
                    );

                setsPlaneados =
                    reader.GetDecimal(
                        "sets_planeados"
                    );

                planDiario =
                    cantidadRequerida *
                    setsPlaneados;


                consumido =
                    reader.GetDecimal(
                        "consumido"
                    );

                tipoControl =
                    reader.GetString(
                        "tipo_control"
                    );

                unidadPlan =
                    reader.GetString(
                        "unidad_plan"
                    );

                unidadSurtido =
                    reader.GetString(
                        "unidad_surtido"
                    );

                metrosPorRollo =
                    reader.IsDBNull(
                        reader.GetOrdinal(
                            "metros_por_rollo"
                        )
                    )
                        ? null
                        : reader.GetDecimal(
                            "metros_por_rollo"
                        );
            }

            if (
                !string.Equals(
                    numeroParteCapturado,
                    numeroParteReal,
                    StringComparison.OrdinalIgnoreCase
                )
            )
            {
                await transaction.RollbackAsync();

                return CrearError(
                    "El número de parte capturado "
                    + "no corresponde al Tape actual."
                );
            }



            decimal inventarioLinea = 0m;

            await using (
                var lineaCommand =
                    connection.CreateCommand()
            )
            {
                lineaCommand.Transaction =
                    transaction;

                lineaCommand.CommandText = """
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
                            
                        AND id_bom =
                            @idBom

                        AND id_material =
                            @idMaterial;
                    """;

                lineaCommand.Parameters.AddWithValue(
                    "@idProyecto",
                    idProyecto
                );

                lineaCommand.Parameters.AddWithValue(
                    "@idFamilia",
                    idFamilia
                );

                lineaCommand.Parameters.AddWithValue(
                    "@idMaterial",
                    idMaterial
                );

                lineaCommand.Parameters.AddWithValue(
                    "@idBom",
                    idBom
                );

                var resultadoLinea =
                    await lineaCommand
                        .ExecuteScalarAsync();

                inventarioLinea =
                    resultadoLinea is null ||
                    resultadoLinea is DBNull
                        ? 0m
                        : Convert.ToDecimal(
                            resultadoLinea
                        );
            }
            pendiente =
                 Math.Max(
                    planDiario
                    -
                    consumido,
                     0
                 );

            if (pendiente <= 0)
            {
                await transaction.RollbackAsync();

                return CrearError(
                    "El Tape seleccionado "
                    + "ya está completamente surtido."
                   );
            }

            var referencia =
                $"TAPE-NP-{numeroParteReal}";

            // Registra todo el pendiente del Tape.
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
                    fecha_produccion,
                    id_proyecto,
                    id_familia,
                    id_material,
                    id_bom_detalle,
                    id_material_kit,
                    id_requerimiento,
                    serial_kit,
                    tipo_control,
                    unidad_plan,
                    unidad_surtido,
                    tipo_entrega,
                    metros_por_rollo,
                    metros_aplicados_plan,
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
                    @fechaProduccion,
                    @idProyecto,
                    @idFamilia,
                    @idMaterial,
                    @idBomDetalle,
                    NULL,
                    NULL,
                    @referencia,
                    @tipoControl,
                    @unidadPlan,
                    @unidadSurtido,
                    NULL,
                    @metrosPorRollo,
                    @cantidadConsumida,
                    @cantidadConsumida,
                    @cantidadConsumida,
                    0,
                    0,
                    NULL,
                    NULL,
                    @idUsuario
                );
                """;

                insertarCommand.Parameters.AddWithValue(
                    "@fechaSurtido",
                    request.FechaSurtido.Date
                );

                insertarCommand.Parameters.AddWithValue(
                    "@fechaProduccion",
                    fechaProduccion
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
                    idMaterial
                );

                insertarCommand.Parameters.AddWithValue(
                    "@idBomDetalle",
                    request.IdBomDetalle
                );

                insertarCommand.Parameters.AddWithValue(
                    "@referencia",
                    referencia
                );

                insertarCommand.Parameters.AddWithValue(
                    "@tipoControl",
                    tipoControl
                );

                insertarCommand.Parameters.AddWithValue(
                    "@unidadPlan",
                    unidadPlan
                );

                insertarCommand.Parameters.AddWithValue(
                    "@unidadSurtido",
                    unidadSurtido
                );

                insertarCommand.Parameters.AddWithValue(
                    "@metrosPorRollo",
                    metrosPorRollo.HasValue
                        ? metrosPorRollo.Value
                        : DBNull.Value
                );

                insertarCommand.Parameters.AddWithValue(
                    "@cantidadConsumida",
                    pendiente
                );

                insertarCommand.Parameters.AddWithValue(
                    "@idUsuario",
                    request.IdUsuario
                );

                await insertarCommand
                    .ExecuteNonQueryAsync();
            }

            await transaction.CommitAsync();

            return new ResultadoEscaneoDto
            {
                Exitoso = true,

                Mensaje =
                    $"Tape {numeroParteReal} surtido correctamente. "
                    + $"Cantidad aplicada: {pendiente:N0} m.",

                IdBomDetalle =
                    request.IdBomDetalle,

                IdMaterial =
                    idMaterial,

                NumeroParte =
                    numeroParteReal,

                SerialKit =
                    referencia,

                CantidadDisponible =
                    pendiente,

                CantidadConsumida =
                    pendiente,

                PlanDiario =
                    planDiario,

                Consumido =
                    consumido + pendiente,

                Pendiente =
                    0,

                EnLinea =
                    0,

                EsTape =
                    true,

                TipoControl =
                    tipoControl,

                UnidadPlan =
                    unidadPlan,

                UnidadSurtido =
                    unidadSurtido,

                MetrosPorRollo =
                    metrosPorRollo,

                MetrosAplicadosPlan =
                    pendiente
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

    private async Task ValidarPlanCompletadoAsync(
     MySqlConnection connection,
     MySqlTransaction transaction,
     long idPlanSemanal,
     int idArnes,
     int idBom,
     string proyecto,
     string familia,
     DateTime fechaProduccion,
     int idUsuario
 )
    {
        int materialesTotales;
        int materialesCompletados;

        await using (
            var totalCommand =
                connection.CreateCommand()
        )
        {
            totalCommand.Transaction =
                transaction;

            totalCommand.CommandText = """
                SELECT COUNT(*)

                FROM bom_detalle

                WHERE id_bom =
                @idBom

                AND plan_diario > 0;
            """;

            totalCommand.Parameters.AddWithValue(
                "@idBom",
                idBom
            );

            materialesTotales =
                Convert.ToInt32(
                    await totalCommand
                        .ExecuteScalarAsync()
                );
        }

        await using (
            var completosCommand =
                connection.CreateCommand()
        )
        {
            completosCommand.Transaction =
                transaction;

            completosCommand.CommandText = """
            SELECT COUNT(*)

            FROM (
                SELECT
                    bd.id_detalle

                FROM bom_detalle bd

                LEFT JOIN (
                    SELECT
                        id_bom_detalle,

                        SUM(
                            cantidad_consumida
                        ) consumido

                    FROM plan_diario_consumos

                    WHERE fecha_produccion =
                        @fechaProduccion

                    GROUP BY
                        id_bom_detalle

                ) consumos

                ON consumos.id_bom_detalle =
                   bd.id_detalle

                WHERE bd.id_bom =
                    @idBom

                AND bd.plan_diario > 0

                AND GREATEST(
                    bd.plan_diario
                    -
                    COALESCE(
                        consumos.consumido,
                        0
                    ),
                    0
                ) <= 0

            ) x;
            """;

            completosCommand.Parameters.AddWithValue(
                "@fechaProduccion",
                fechaProduccion
            );


            completosCommand.Parameters.AddWithValue(
                "@idBom",
                idBom
            );

            materialesCompletados =
                Convert.ToInt32(
                    await completosCommand
                        .ExecuteScalarAsync()
                );
        }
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

        var fechaProduccion =
            request.FechaProduccion.Date;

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
                        bd.id_material,
                        bd.plan_diario,
                        p.id_proyecto,
                        f.id_familia,
                        m.numero_parte_material AS numero_parte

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

                    AND a.estado = 'ACTIVO'
                    AND a.mostrar_plan_diario = 1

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

                    /* AND bd.plan_diario > 0 */

                    AND UPPER(
                        TRIM(
                            m.numero_parte_material
                        )
                    ) <> '44237868'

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
                    fecha_produccion,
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
                    @fechaProduccion,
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
                    "@fechaProduccion",
                    fechaProduccion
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

                Mensaje = "Material marcado como agotado. La incidencia quedó registrada.",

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

        var fechaProduccion =
            request.FechaProduccion.Date;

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

                  AND a.estado = 'ACTIVO'
                  AND a.mostrar_plan_diario = 1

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

                  /* AND bd.plan_diario > 0 */

                  AND UPPER(
                    TRIM(
                        m.numero_parte_material
                    )
                ) <> '44237868'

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
                    fecha_produccion,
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
                    @fechaProduccion,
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
                    "@fechaProduccion",
                    fechaProduccion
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
    public async Task<List<SerialSurtidoDto>>
    ObtenerSerialesSurtidosAsync(
        long idBomDetalle,
        DateTime fechaSurtido)
    {
        var seriales =
            new List<SerialSurtidoDto>();

        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText = """
            SELECT
                serial_kit,

                cantidad_consumida,

                COALESCE(
                    cantidad_entregada,
                    0
                ) AS cantidad_entregada,

                COALESCE(
                    cantidad_excedente_linea,
                    0
                ) AS cantidad_excedente_linea,

                COALESCE(
                    cantidad_aplicada_linea,
                    0
                ) AS cantidad_aplicada_linea,

                fecha_surtido

            FROM plan_diario_consumos

            WHERE id_bom_detalle =
                @idBomDetalle

            AND fecha_surtido >=
                @fechaInicio

            AND fecha_surtido <
                @fechaFin

            ORDER BY
                id_consumo DESC;
            """;
        command.Parameters.AddWithValue(
            "@idBomDetalle",
            idBomDetalle
        );

        command.Parameters.AddWithValue(
            "@fechaInicio",
            fechaSurtido.Date
        );

        command.Parameters.AddWithValue(
            "@fechaFin",
            fechaSurtido.Date.AddDays(1)
        );

        await using var reader =
            await command.ExecuteReaderAsync();

        while (await reader.ReadAsync())
        {
            seriales.Add(
                new SerialSurtidoDto
                {
                    SerialKit =
                        reader.GetString(
                            "serial_kit"
                        ),

                    CantidadConsumida =
                        reader.GetDecimal(
                            "cantidad_consumida"
                        ),

                    CantidadEntregada =
                        reader.GetDecimal(
                            "cantidad_entregada"
                        ),

                    CantidadExcedenteLinea =
                        reader.GetDecimal(
                            "cantidad_excedente_linea"
                        ),

                    CantidadAplicadaLinea =
                        reader.GetDecimal(
                            "cantidad_aplicada_linea"
                        ),

                    FechaSurtido =
                        reader.GetDateTime(
                            "fecha_surtido"
                        )
                }
            );
        }

        return seriales;
    }
    public async Task<
    List<ArnesPlanDiarioDto>
> ObtenerArnesesAsync(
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
        var resultado =
            new List<ArnesPlanDiarioDto>();

        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText = """

        SELECT DISTINCT
            a.id_arnes,
            a.mostrar_mrp,
            a.numero_parte_arnes,
            COALESCE(a.nivel_diseno,'') AS nivel_diseno
        FROM plan_semanal_arnes psa

        INNER JOIN arneses a
            ON a.id_arnes = psa.id_arnes

        INNER JOIN familias f
            ON f.id_familia = a.id_familia

        INNER JOIN proyectos p
            ON p.id_proyecto = f.id_proyecto

        WHERE a.estado = 'ACTIVO'

        AND a.mostrar_mrp = 1

        AND @fechaSurtido BETWEEN
            psa.fecha_inicio
            AND psa.fecha_final

        AND UPPER(TRIM(p.nombre)) =
        UPPER(TRIM(@proyecto))

        AND UPPER(TRIM(f.nombre)) =
            UPPER(TRIM(@familia))

        

        UNION

        SELECT DISTINCT
            a.id_arnes,
            a.mostrar_mrp,
            a.numero_parte_arnes,
            COALESCE(a.nivel_diseno,'') AS nivel_diseno
        FROM arneses a

        INNER JOIN familias f
            ON f.id_familia = a.id_familia

        INNER JOIN proyectos p
            ON p.id_proyecto = f.id_proyecto

        WHERE a.estado = 'ACTIVO'
        AND a.mostrar_mrp = 1

        AND UPPER(TRIM(p.nombre)) =
            UPPER(TRIM(@proyecto))

        AND UPPER(TRIM(f.nombre)) =
            UPPER(TRIM(@familia))

        AND NOT EXISTS (
            SELECT 1
            FROM plan_semanal_arnes psa2
            WHERE psa2.id_arnes = a.id_arnes
            AND @fechaSurtido BETWEEN
                psa2.fecha_inicio
                AND psa2.fecha_final
        )

        ORDER BY
            numero_parte_arnes,
            nivel_diseno;

        """;

        command.Parameters.AddWithValue(
            "@proyecto",
            proyectoConsulta
        );

        command.Parameters.AddWithValue(
            "@familia",
            familia
                .Trim()
                .ToUpperInvariant()
        );

        command.Parameters.AddWithValue(
            "@fechaSurtido",
            fechaSurtido.Date
        );

        await using var reader =
            await command.ExecuteReaderAsync();




        while (await reader.ReadAsync())
        {


            resultado.Add(
                new ArnesPlanDiarioDto
                {
                    IdPlanSemanal = 0,

                    IdArnes =
                        reader.GetInt32(
                            "id_arnes"
                        ),

                    NumeroArnes =
                        reader.GetString(
                            "numero_parte_arnes"
                        ),

                    NivelDiseno =
                        reader.GetString(
                            "nivel_diseno"
                        ),

                    MostrarMrp =
                    Convert.ToBoolean(
                        reader["mostrar_mrp"]
                    ),



                    Sets = 0,

                    FechaCorrida = null
                }
            );
        }

        return resultado;
    }

    public async Task ActualizarFechaCorridaAsync(
        long idPlanSemanal,
        DateTime? fechaCorrida)
    {
        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText = """
        UPDATE plan_semanal_arnes
        SET fecha_corrida =
            @fechaCorrida
        WHERE id_plan_semanal =
            @idPlanSemanal;
        """;

        command.Parameters.AddWithValue(
            "@idPlanSemanal",
            idPlanSemanal
        );

        command.Parameters.AddWithValue(
            "@fechaCorrida",
            fechaCorrida.HasValue
                ? fechaCorrida.Value.Date
                : DBNull.Value
        );

        await command.ExecuteNonQueryAsync();
    }

    // Guarda un registro (snapshot) del surtido actual
    // en la tabla plan_diario_completado.
    public async Task<ResultadoCierrePlanDiarioDto>
        RegistrarCierreAsync(
            CierrePlanDiarioDto request)
    {
        var materiales =
            await ObtenerMaterialesAsync(
                request.FechaSurtido,
                request.Proyecto,
                request.Familia,
                request.IdArnes
            );

        // Solo cuentan los materiales con plan
        // diario mayor a cero.
        var conPlan =
            materiales
                .Where(m => m.PlanDiario > 0)
                .ToList();

        var totales =
            conPlan.Count;

        var completados =
            conPlan
                .Count(m => m.Pendiente <= 0);

        var porcentaje =
            totales > 0
                ? Math.Round(
                    (decimal)completados /
                    totales *
                    100m,
                    2
                )
                : 0m;

        var idPlanSemanal =
            materiales
                .FirstOrDefault()?
                .IdPlanSemanal ?? 0;

        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText = """
            INSERT INTO plan_diario_completado
            (
                id_plan_semanal,
                id_arnes,
                fecha_surtido,
                fecha_produccion,
                proyecto,
                familia,
                materiales_totales,
                materiales_completados,
                porcentaje_completado,
                fecha_completado,
                id_usuario
            )
            VALUES
            (
                @idPlanSemanal,
                @idArnes,
                @fechaSurtido,
                @fechaProduccion,
                @proyecto,
                @familia,
                @materialesTotales,
                @materialesCompletados,
                @porcentajeCompletado,
                @fechaCompletado,
                @idUsuario
            );
        """;

        command.Parameters.AddWithValue(
            "@idPlanSemanal",
            idPlanSemanal
        );

        command.Parameters.AddWithValue(
            "@idArnes",
            request.IdArnes
        );

        command.Parameters.AddWithValue(
            "@fechaSurtido",
            request.FechaSurtido.Date
        );

        command.Parameters.AddWithValue(
            "@fechaProduccion",
            request.FechaSurtido.Date
        );

        command.Parameters.AddWithValue(
            "@proyecto",
            request.Proyecto.Trim()
        );

        command.Parameters.AddWithValue(
            "@familia",
            request.Familia.Trim()
        );

        command.Parameters.AddWithValue(
            "@materialesTotales",
            totales
        );

        command.Parameters.AddWithValue(
            "@materialesCompletados",
            completados
        );

        command.Parameters.AddWithValue(
            "@porcentajeCompletado",
            porcentaje
        );

        command.Parameters.AddWithValue(
            "@fechaCompletado",
            DateTime.Now
        );

        command.Parameters.AddWithValue(
            "@idUsuario",
            request.IdUsuario
        );

        await command.ExecuteNonQueryAsync();

        var idCompletado =
            command.LastInsertedId;

        return new ResultadoCierrePlanDiarioDto
        {
            Exitoso = true,
            Mensaje =
                "Registro de surtido guardado.",

            IdCompletado = idCompletado,

            MaterialesTotales = totales,

            MaterialesCompletados = completados,

            PorcentajeCompletado = porcentaje
        };
    }

   
}
