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

    // Clasificacion D: materiales dummy que no afectan el
    // plan diario. Se excluyen de la lista de surtido.
    private static readonly HashSet<string>
        MaterialesDummyD = new(
            StringComparer.OrdinalIgnoreCase)
        {
            "13107474",
            "13107683",
            "13108682",
            "13107476",
            "13200589",
            "13107279",
            "13107838",
            "13202081",
            "13107280",
            "13102853",
            "66100391",
            "13200112",
            "13106509",
            "66105443",
            "13107828",
            "13107684",
            "13105471",
            "13202286",
            "13201297",
            "13202519",
            "13106407",
            "13106146",
            "13106416",
            "13202460",
            "13106535",
            "13108725",
            "19005131",
            "61891134",
            "13108732",
            "61897860",
            "13104371",
            "13103579",
            "13202874",
            "61880696",
            "69140187",
            "13106590"
        };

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

        


        await using var command =
            connection.CreateCommand();


        command.CommandText = """
            WITH arnes_actual AS (
                SELECT
                    a.id_arnes,
                    a.id_familia,
                    a.numero_parte_arnes,
                    f.nombre AS familia,
                    RIGHT(
                        REGEXP_REPLACE(
                            UPPER(TRIM(a.numero_parte_arnes)),
                            '[^0-9]',
                            ''
                        ),
                        4
                    ) AS arnes_4d
                FROM arneses AS a
                INNER JOIN familias AS f
                    ON f.id_familia = a.id_familia
                WHERE a.id_arnes = @idArnes
            ),
            reqd_por_dia AS (
                SELECT
                    r2.numero_material,
                    r2.fecha_eta,
                    MAX(r2.cantidad_requerida) AS reqd
                FROM requerimientos_mrp AS r2
                CROSS JOIN arnes_actual AS act
                WHERE r2.fecha_eta < @fechaProduccion
                  AND (
                        r2.id_familia = act.id_familia
                        OR (
                            r2.id_familia IS NULL
                            AND NULLIF(TRIM(r2.familia), '') IS NOT NULL
                            AND (
                                  UPPER(TRIM(r2.familia)) = UPPER(TRIM(act.numero_parte_arnes))
                                  OR UPPER(TRIM(act.familia)) = UPPER(TRIM(CONCAT(r2.familia, ' ', act.arnes_4d)))
                                  OR UPPER(TRIM(act.familia)) LIKE CONCAT(UPPER(TRIM(r2.familia)), '%')
                                  OR UPPER(REPLACE(TRIM(act.familia),'CNR','CORNER')) = UPPER(REPLACE(TRIM(r2.familia),'CNR','CORNER'))
                                  OR UPPER(REPLACE(TRIM(act.familia),'CNR','CORNER')) LIKE CONCAT(UPPER(REPLACE(TRIM(r2.familia),'CNR','CORNER')), '%')
                                  OR TRIM(REPLACE(REPLACE(UPPER(REPLACE(TRIM(act.familia),'CNR','CORNER')),' RR ',' '),' FR ',' '))
                                     = TRIM(REPLACE(REPLACE(UPPER(REPLACE(TRIM(r2.familia),'CNR','CORNER')),' RR ',' '),' FR ',' '))
                            )
                        )
                  )
                GROUP BY
                    r2.numero_material,
                    r2.fecha_eta
            ),
            mrp_ranked AS (
                SELECT
                    r.numero_material,
                    r.cantidad_requerida AS reqd_qty,
                    ROW_NUMBER() OVER (
                        PARTITION BY r.numero_material
                        ORDER BY
                            CASE
                                WHEN r.id_familia = act.id_familia
                                    THEN 0
                                WHEN UPPER(TRIM(r.familia)) =
                                     UPPER(TRIM(act.numero_parte_arnes))
                                    THEN 1
                                WHEN UPPER(TRIM(act.familia)) =
                                     UPPER(TRIM(CONCAT(
                                         r.familia,
                                         ' ',
                                         act.arnes_4d
                                     )))
                                    THEN 2
                                WHEN UPPER(TRIM(act.familia)) LIKE
                                     CONCAT(
                                         UPPER(TRIM(r.familia)),
                                         '%'
                                     )
                                    THEN 3
                                ELSE 4
                            END,
                            r.id_importacion DESC
                    ) AS rn
                FROM requerimientos_mrp AS r
                CROSS JOIN arnes_actual AS act
                WHERE r.fecha_eta = @fechaProduccion
                  AND (
                        r.id_familia = act.id_familia
                        OR (
                            r.id_familia IS NULL
                            AND NULLIF(TRIM(r.familia), '') IS NOT NULL
                            AND (
                                  UPPER(TRIM(r.familia)) = UPPER(TRIM(act.numero_parte_arnes))
                                  OR UPPER(TRIM(act.familia)) = UPPER(TRIM(CONCAT(r.familia, ' ', act.arnes_4d)))
                                  OR UPPER(TRIM(act.familia)) LIKE CONCAT(UPPER(TRIM(r.familia)), '%')
                                  OR UPPER(REPLACE(TRIM(act.familia),'CNR','CORNER')) = UPPER(REPLACE(TRIM(r.familia),'CNR','CORNER'))
                                  OR UPPER(REPLACE(TRIM(act.familia),'CNR','CORNER')) LIKE CONCAT(UPPER(REPLACE(TRIM(r.familia),'CNR','CORNER')), '%')
                                  OR TRIM(REPLACE(REPLACE(UPPER(REPLACE(TRIM(act.familia),'CNR','CORNER')),' RR ',' '),' FR ',' '))
                                     = TRIM(REPLACE(REPLACE(UPPER(REPLACE(TRIM(r.familia),'CNR','CORNER')),' RR ',' '),' FR ',' '))
                            )
                        )
                  )
            ),
            bom_qty_reqd AS (
                SELECT
                    bd.cantidad_requerida AS bom_qty,
                    MAX(r.reqd_qty) AS reqd_qty
                FROM mrp_ranked AS r
                INNER JOIN materiales AS m2
                    ON UPPER(TRIM(m2.numero_parte_material)) =
                       UPPER(TRIM(r.numero_material))
                INNER JOIN bom_detalle AS bd
                    ON bd.id_material = m2.id_material
                INNER JOIN bom AS b
                    ON b.id_bom = bd.id_bom
                INNER JOIN arnes_actual AS act
                    ON act.id_arnes = b.id_arnes
                WHERE b.id_bom = (
                    SELECT b3.id_bom
                    FROM bom AS b3
                    WHERE b3.id_arnes = act.id_arnes
                    ORDER BY
                        b3.vigente DESC,
                        b3.id_bom DESC
                    LIMIT 1
                )
                GROUP BY bd.cantidad_requerida
            ),
            historico_saldo AS (
                SELECT
                    bd.id_detalle AS id_bom_detalle,
                    SUM(
                        COALESCE(c.cantidad_consumida, 0) - r.cantidad_requerida
                    ) AS saldo_anterior
                FROM requerimientos_mrp AS r
                CROSS JOIN arnes_actual AS act
                INNER JOIN materiales AS m2
                    ON UPPER(TRIM(m2.numero_parte_material)) =
                       UPPER(TRIM(r.numero_material))
                INNER JOIN bom_detalle AS bd
                    ON bd.id_material = m2.id_material
                INNER JOIN bom AS b
                    ON b.id_bom = bd.id_bom
                LEFT JOIN plan_diario_consumos AS c
                    ON c.id_bom_detalle = bd.id_detalle
                   AND c.fecha_produccion = r.fecha_eta
                WHERE b.id_bom = (
                    SELECT b3.id_bom
                    FROM bom AS b3
                    WHERE b3.id_arnes = act.id_arnes
                    ORDER BY
                        b3.vigente DESC,
                        b3.id_bom DESC
                    LIMIT 1
                )
                  AND r.fecha_eta < @fechaProduccion
                  AND (
                        r.id_familia = act.id_familia
                        OR (
                            r.id_familia IS NULL
                            AND NULLIF(TRIM(r.familia), '') IS NOT NULL
                            AND (
                                  UPPER(TRIM(r.familia)) = UPPER(TRIM(act.numero_parte_arnes))
                                  OR UPPER(TRIM(act.familia)) = UPPER(TRIM(CONCAT(r.familia, ' ', act.arnes_4d)))
                                  OR UPPER(TRIM(act.familia)) LIKE CONCAT(UPPER(TRIM(r.familia)), '%')
                                  OR UPPER(REPLACE(TRIM(act.familia),'CNR','CORNER')) = UPPER(REPLACE(TRIM(r.familia),'CNR','CORNER'))
                                  OR UPPER(REPLACE(TRIM(act.familia),'CNR','CORNER')) LIKE CONCAT(UPPER(REPLACE(TRIM(r.familia),'CNR','CORNER')), '%')
                                  OR TRIM(REPLACE(REPLACE(UPPER(REPLACE(TRIM(act.familia),'CNR','CORNER')),' RR ',' '),' FR ',' '))
                                     = TRIM(REPLACE(REPLACE(UPPER(REPLACE(TRIM(r.familia),'CNR','CORNER')),' RR ',' '),' FR ',' '))
                            )
                        )
                  )
                GROUP BY bd.id_detalle
            ),
            origin_date AS (
                SELECT
                    c.id_bom_detalle,
                    MAX(c.fecha_produccion) AS fecha_origen
                FROM plan_diario_consumos AS c
                WHERE COALESCE(c.cantidad_excedente_linea, 0) > 0
                GROUP BY c.id_bom_detalle
            ),
            prior_plans AS (
                SELECT
                    bd.id_detalle AS id_bom_detalle,
                    COALESCE(SUM(r.cantidad_requerida), 0) AS consumo_previo
                FROM requerimientos_mrp AS r
                CROSS JOIN arnes_actual AS act
                INNER JOIN materiales AS m2
                    ON UPPER(TRIM(m2.numero_parte_material)) =
                       UPPER(TRIM(r.numero_material))
                INNER JOIN bom_detalle AS bd
                    ON bd.id_material = m2.id_material
                INNER JOIN bom AS b
                    ON b.id_bom = bd.id_bom
                INNER JOIN origin_date AS od
                    ON od.id_bom_detalle = bd.id_detalle
                WHERE b.id_bom = (
                    SELECT b3.id_bom
                    FROM bom AS b3
                    WHERE b3.id_arnes = act.id_arnes
                    ORDER BY b3.vigente DESC, b3.id_bom DESC
                    LIMIT 1
                )
                  AND r.fecha_eta > od.fecha_origen
                  AND r.fecha_eta < @fechaProduccion
                  AND (
                        r.id_familia = act.id_familia
                        OR (
                            r.id_familia IS NULL
                            AND NULLIF(TRIM(r.familia), '') IS NOT NULL
                            AND (
                                  UPPER(TRIM(r.familia)) = UPPER(TRIM(act.numero_parte_arnes))
                                  OR UPPER(TRIM(act.familia)) = UPPER(TRIM(CONCAT(r.familia, ' ', act.arnes_4d)))
                                  OR UPPER(TRIM(act.familia)) LIKE CONCAT(UPPER(TRIM(r.familia)), '%')
                                  OR UPPER(REPLACE(TRIM(act.familia),'CNR','CORNER')) = UPPER(REPLACE(TRIM(r.familia),'CNR','CORNER'))
                                  OR UPPER(REPLACE(TRIM(act.familia),'CNR','CORNER')) LIKE CONCAT(UPPER(REPLACE(TRIM(r.familia),'CNR','CORNER')), '%')
                                  OR TRIM(REPLACE(REPLACE(UPPER(REPLACE(TRIM(act.familia),'CNR','CORNER')),' RR ',' '),' FR ',' '))
                                     = TRIM(REPLACE(REPLACE(UPPER(REPLACE(TRIM(r.familia),'CNR','CORNER')),' RR ',' '),' FR ',' '))
                            )
                        )
                  )
                GROUP BY bd.id_detalle
            )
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

                COALESCE(
                    NULLIF(reqd.reqd_qty, 0),
                    NULLIF(bqr.reqd_qty, 0),
                    NULLIF(
                        ROUND(
                            (
                                CASE
                                    WHEN COALESCE(psa.sets_planeados, 0) < 100
                                        THEN COALESCE(psa.sets_planeados, 0)
                                    ELSE COALESCE(psa.sets_planeados, 0) / 5
                                END
                            )
                            * COALESCE(bd.cantidad_requerida, 0),
                            2
                        ),
                        0
                    ),
                    0
                ) AS plan_diario,

                COALESCE(
                    (
                        SELECT SUM(c.cantidad_consumida)
                        FROM plan_diario_consumos AS c
                        WHERE c.id_bom_detalle = bd.id_detalle
                          AND c.fecha_produccion = @fechaProduccion
                    ),
                    0
                ) AS consumido,
                GREATEST(
                    COALESCE(
                        NULLIF(reqd.reqd_qty, 0),
                        NULLIF(bqr.reqd_qty, 0),
                        NULLIF(
                            ROUND(
                                (
                                    CASE
                                        WHEN COALESCE(psa.sets_planeados, 0) < 100
                                            THEN COALESCE(psa.sets_planeados, 0)
                                        ELSE COALESCE(psa.sets_planeados, 0) / 5
                                    END
                                )
                                * COALESCE(bd.cantidad_requerida, 0),
                                2
                            ),
                            0
                        ),
                        0
                    )
                      - COALESCE(
                          (
                              SELECT SUM(c.cantidad_consumida)
                              FROM plan_diario_consumos AS c
                              WHERE c.id_bom_detalle = bd.id_detalle
                                AND c.fecha_produccion = @fechaProduccion
                          ),
                          0
                      )
                      - COALESCE(
                          COALESCE((SELECT m.saldo_nuevo FROM inventario_linea_movimientos AS m WHERE m.id_inventario_linea = inventario_linea_actual.id_inventario_linea AND m.fecha_operacion <= @fechaProduccion ORDER BY m.fecha_operacion DESC, m.id_movimiento DESC LIMIT 1), 0),
                          COALESCE((SELECT m.saldo_nuevo FROM inventario_linea_movimientos AS m WHERE m.id_inventario_linea = inventario_linea_fallback.id_inventario_linea AND m.fecha_operacion <= @fechaProduccion ORDER BY m.fecha_operacion DESC, m.id_movimiento DESC LIMIT 1), 0),
                          0
                      )
                      + COALESCE(pp.consumo_previo, 0),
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
                    GREATEST(
                    COALESCE(
                        COALESCE((SELECT m.saldo_nuevo FROM inventario_linea_movimientos AS m WHERE m.id_inventario_linea = inventario_linea_actual.id_inventario_linea AND m.fecha_operacion <= @fechaProduccion ORDER BY m.fecha_operacion DESC, m.id_movimiento DESC LIMIT 1), 0),
                        COALESCE((SELECT m.saldo_nuevo FROM inventario_linea_movimientos AS m WHERE m.id_inventario_linea = inventario_linea_fallback.id_inventario_linea AND m.fecha_operacion <= @fechaProduccion ORDER BY m.fecha_operacion DESC, m.id_movimiento DESC LIMIT 1), 0),
                        0
                    )
                    + COALESCE(hs.saldo_anterior, 0),
                    0
                )
                *
                mc.metros_por_rollo
            ELSE NULL
            END AS metros_equivalentes_en_linea,

            CASE
                WHEN mc.id_material IS NOT NULL
                THEN
                    GREATEST(
                        COALESCE(
                            COALESCE((SELECT m.saldo_nuevo FROM inventario_linea_movimientos AS m WHERE m.id_inventario_linea = inventario_linea_actual.id_inventario_linea AND m.fecha_operacion <= @fechaProduccion ORDER BY m.fecha_operacion DESC, m.id_movimiento DESC LIMIT 1), 0),
                            COALESCE((SELECT m.saldo_nuevo FROM inventario_linea_movimientos AS m WHERE m.id_inventario_linea = inventario_linea_fallback.id_inventario_linea AND m.fecha_operacion <= @fechaProduccion ORDER BY m.fecha_operacion DESC, m.id_movimiento DESC LIMIT 1), 0),
                            0
                        )
                        + COALESCE(hs.saldo_anterior, 0),
                        0
                    )
                ELSE NULL
            END AS rollos_en_linea,

              CASE
                  WHEN COALESCE(
                      (
                          SELECT SUM(c.cantidad_excedente_linea)
                          FROM plan_diario_consumos AS c
                          WHERE c.id_bom_detalle = bd.id_detalle
                            AND c.fecha_produccion = @fechaProduccion
                      ),
                      0
                  ) > 0
                  THEN COALESCE(
                      (
                          SELECT SUM(c.cantidad_excedente_linea)
                          FROM plan_diario_consumos AS c
                          WHERE c.id_bom_detalle = bd.id_detalle
                            AND c.fecha_produccion = @fechaProduccion
                      ),
                      0
                  )
                  ELSE GREATEST(
                      COALESCE(
                          COALESCE((SELECT m.saldo_nuevo FROM inventario_linea_movimientos AS m WHERE m.id_inventario_linea = inventario_linea_actual.id_inventario_linea AND m.fecha_operacion <= @fechaProduccion ORDER BY m.fecha_operacion DESC, m.id_movimiento DESC LIMIT 1), 0),
                          COALESCE((SELECT m.saldo_nuevo FROM inventario_linea_movimientos AS m WHERE m.id_inventario_linea = inventario_linea_fallback.id_inventario_linea AND m.fecha_operacion <= @fechaProduccion ORDER BY m.fecha_operacion DESC, m.id_movimiento DESC LIMIT 1), 0),
                          0
                      )
                      - COALESCE(
                          NULLIF(reqd.reqd_qty, 0),
                          NULLIF(bqr.reqd_qty, 0),
                          NULLIF(
                              ROUND(
                                  (
                                      CASE
                                          WHEN COALESCE(psa.sets_planeados, 0) < 100
                                              THEN COALESCE(psa.sets_planeados, 0)
                                          ELSE COALESCE(psa.sets_planeados, 0) / 5
                                      END
                                  )
                                  * COALESCE(bd.cantidad_requerida, 0),
                                  2
                              ),
                              0
                          ),
                          0
                      )
                      - COALESCE(pp.consumo_previo, 0),
                      0
                  )
              END AS en_linea,

                GREATEST(
                    COALESCE(
                        COALESCE((SELECT m.saldo_nuevo FROM inventario_linea_movimientos AS m WHERE m.id_inventario_linea = inventario_linea_actual.id_inventario_linea AND m.fecha_operacion <= @fechaProduccion ORDER BY m.fecha_operacion DESC, m.id_movimiento DESC LIMIT 1), 0),
                        COALESCE((SELECT m.saldo_nuevo FROM inventario_linea_movimientos AS m WHERE m.id_inventario_linea = inventario_linea_fallback.id_inventario_linea AND m.fecha_operacion <= @fechaProduccion ORDER BY m.fecha_operacion DESC, m.id_movimiento DESC LIMIT 1), 0),
                        0
                    )
                    + COALESCE(hs.saldo_anterior, 0),
                    0
                ) AS material_en_linea,

                (
                SELECT mk.serial_caja
                FROM inventario_linea_movimientos ilm
                INNER JOIN material_kit mk
                    ON mk.id_material_kit =
                       ilm.id_material_kit
                WHERE ilm.id_inventario_linea =
                    COALESCE(
                        inventario_linea_actual.id_inventario_linea,
                        inventario_linea_fallback.id_inventario_linea
                    )
                ORDER BY ilm.id_movimiento DESC
                LIMIT 1
            ) AS kit_en_linea,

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
                    ) AS cantidad_escaneada,

                    COALESCE(
                        consumos.excedente_hoy,
                        0
                    ) AS excedente_hoy

                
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


            LEFT JOIN plan_semanal_arnes psa
                ON psa.id_arnes = a.id_arnes

                AND psa.id_plan_semanal = (
                    SELECT psa2.id_plan_semanal
                    FROM plan_semanal_arnes psa2
                    WHERE psa2.id_arnes = a.id_arnes
                    AND @fechaSurtido BETWEEN
                        psa2.fecha_inicio
                        AND psa2.fecha_final
                    ORDER BY
                        psa2.id_importacion_5mf DESC,
                        psa2.id_plan_semanal DESC
                    LIMIT 1
                )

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
                        ) AS rollos_consumidos,

                        SUM(
                            COALESCE(
                                cantidad_excedente_linea,
                                0
                            )
                        ) AS excedente_hoy

                    FROM plan_diario_consumos

                    WHERE fecha_produccion =
                        @fechaProduccion

                    GROUP BY
                        id_bom_detalle
                ) AS consumos
                ON consumos.id_bom_detalle =
                   bd.id_detalle

            LEFT JOIN mrp_ranked reqd
                ON reqd.rn = 1
                AND UPPER(TRIM(reqd.numero_material)) =
                    UPPER(TRIM(m.numero_parte_material))

            LEFT JOIN bom_qty_reqd bqr
                ON bqr.bom_qty = bd.cantidad_requerida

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

            -- Fallback: una sola línea de inventario por proyecto + material
            -- (y solo cuando no existe la línea exacta del BOM), para
            -- no duplicar los materiales del plan.
            LEFT JOIN (
                SELECT
                    id_proyecto,
                    id_material,
                    MIN(id_inventario_linea) AS id_inventario_linea
                FROM inventario_linea
                GROUP BY
                    id_proyecto,
                    id_material
            ) AS inventario_linea_fallback
                ON inventario_linea_fallback.id_proyecto =
                    p.id_proyecto
                AND inventario_linea_fallback.id_material =
                    bd.id_material
                AND inventario_linea_actual.id_inventario_linea IS NULL

            LEFT JOIN historico_saldo AS hs
                  ON hs.id_bom_detalle = bd.id_detalle

            LEFT JOIN prior_plans AS pp
                  ON pp.id_bom_detalle = bd.id_detalle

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
                AND UPPER(TRIM(COALESCE(m.generic_code, ''))) = 'C'
                AND UPPER(TRIM(COALESCE(m.descripcion, ''))) NOT LIKE '%SQUIB%'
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
                var numeroParteMaterial =
                    reader.GetString(
                        "numero_parte_material"
                    );

                if (
                    MaterialesDummyD.Contains(
                        numeroParteMaterial
                    )
                )
                {
                    continue;
                }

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

                        KitEnLinea =
                                       reader.IsDBNull(
                                           reader.GetOrdinal(
                                               "kit_en_linea"
                                           )
                                       )
                                       ? null
                                       : reader["kit_en_linea"]
                                           .ToString(),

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

            


            await reader.DisposeAsync();

            // Sobrante disponible de días anteriores: SUM(cantidad_excedente_linea)
            // de plan_diario_consumos para fechas anteriores a la consultada.
            // Este es el saldo acumulado real de sobrantes de cajas escaneadas.
            var saldosIniciales = new Dictionary<long, decimal>();

            if (materiales.Count > 0)
            {
                await using var saldoCommand = connection.CreateCommand();

                var idParams = new List<string>();
                for (var i = 0; i < materiales.Count; i++)
                {
                    var nombre = $"@id{i}";
                    idParams.Add(nombre);
                    saldoCommand.Parameters.AddWithValue(nombre, materiales[i].IdBomDetalle);
                }

                saldoCommand.CommandText = $$"""
                    SELECT
                        id_bom_detalle,
                        SUM(COALESCE(cantidad_excedente_linea, 0)) AS saldo_disponible_inicio
                    FROM plan_diario_consumos
                    WHERE id_bom_detalle IN ({{string.Join(",", idParams)}})
                      AND fecha_produccion < @fechaProduccion
                    GROUP BY id_bom_detalle
                    """;

                saldoCommand.Parameters.AddWithValue(
                    "@fechaProduccion",
                    fechaProduccion.Date
                );

                await using var saldoReader = await saldoCommand.ExecuteReaderAsync();
                while (await saldoReader.ReadAsync())
                {
                    var idBomDetalle = saldoReader.GetInt64("id_bom_detalle");
                    var saldo = Convert.ToDecimal(saldoReader["saldo_disponible_inicio"]);
                    saldosIniciales[idBomDetalle] = saldo;
                }
            }

            // Recalcular campos del DTO usando las fórmulas del negocio
            // Sobrante heredado se aplica INTERNAMENTE, NO se muestra como entregado nuevo.
            for (var i = 0; i < materiales.Count; i++)
            {
                var material = materiales[i];
                var saldoDisponibleInicio = saldosIniciales.TryGetValue(
                    material.IdBomDetalle,
                    out var s
                )
                    ? s
                    : 0m;

                var cubiertoConSaldoAnterior = Math.Min(material.PlanDiario, saldoDisponibleInicio);
                var totalCubierto = cubiertoConSaldoAnterior + material.Consumido;
                var pendiente = Math.Max(material.PlanDiario - totalCubierto, 0);
                var sobranteEnLinea = Math.Max(
                    saldoDisponibleInicio + material.Consumido - material.PlanDiario,
                    0
                );
                var estado = pendiente == 0 ? "COMPLETADO" : material.Consumido > 0 ? "PARCIAL" : "PENDIENTE";

                material.SaldoDisponibleInicio = saldoDisponibleInicio;
                material.CubiertoConSaldoAnterior = cubiertoConSaldoAnterior;
                material.AplicadoConKitsNuevos = material.Consumido;
                material.TotalCubierto = totalCubierto;
                material.Pendiente = pendiente;
                material.SobranteEnLinea = sobranteEnLinea;
                material.SobranteAnterior = saldoDisponibleInicio;
                material.ExcedenteKitHoy = 0m;
                material.Estado = estado;
                material.EnLinea = sobranteEnLinea;
            }

            return materiales;
        }
        catch
        {
            throw;
        }
    }

    public async Task<List<KitAnteriorDto>>
        ObtenerKitsAnterioresConExcedenteAsync(
            long idBomDetalle,
            DateTime fechaProduccion
        )
    {
        var kits = new List<KitAnteriorDto>();

        await using var connection = _connectionFactory.CreateConnection();
        await connection.OpenAsync();

        await using var command = connection.CreateCommand();

        command.CommandText = """
            SELECT
                serial_kit,
                fecha_produccion,
                cantidad_excedente_linea
            FROM plan_diario_consumos
            WHERE id_bom_detalle = @idBomDetalle
              AND fecha_produccion < @fechaProduccion
              AND COALESCE(cantidad_excedente_linea, 0) > 0
            ORDER BY fecha_produccion ASC, serial_kit ASC
            """;

        command.Parameters.AddWithValue("@idBomDetalle", idBomDetalle);
        command.Parameters.AddWithValue("@fechaProduccion", fechaProduccion.Date);

        await using var reader = await command.ExecuteReaderAsync();

        while (await reader.ReadAsync())
        {
            kits.Add(
                new KitAnteriorDto
                {
                    SerialKit = reader.IsDBNull(
                        reader.GetOrdinal("serial_kit")
                    )
                        ? null
                        : Convert.ToString(reader["serial_kit"]),
                    FechaSurtido = reader.IsDBNull(
                        reader.GetOrdinal("fecha_produccion")
                    )
                        ? null
                        : Convert.ToDateTime(reader["fecha_produccion"]),
                    CantidadExcedente = reader.IsDBNull(
                        reader.GetOrdinal("cantidad_excedente_linea")
                    )
                        ? 0m
                        : Convert.ToDecimal(reader["cantidad_excedente_linea"])
                }
            );
        }

        return kits;
    }
}
