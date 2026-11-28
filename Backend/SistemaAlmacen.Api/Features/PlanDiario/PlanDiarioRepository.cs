using MySqlConnector;
using SistemaAlmacen.Api.Data;

namespace SistemaAlmacen.Api.Features.PlanDiario;

// Plan diario de surtido: calcula materiales/kit del dia, aplica
// escaneos (consumos), reporta incidencias y arma la secuencia.
// La posposicion/desbloqueo vive en PlanDiarioPosposicionRepository.
public sealed partial class PlanDiarioRepository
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

            
            while (await reader.ReadAsync())
            {
                contador++;

                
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

            


            return materiales;
        }
        catch
        {
            throw;
        }



    }

   
}
