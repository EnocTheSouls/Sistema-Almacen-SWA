using MySqlConnector;
using SistemaAlmacen.Api.Data;

namespace SistemaAlmacen.Api.Features.PlanDiario;

// Plan diario de surtido: calcula materiales/kit del dia, aplica
// escaneos (consumos), reporta incidencias y arma la secuencia.
// La posposicion/desbloqueo vive en PlanDiarioPosposicionRepository.
public sealed partial class PlanDiarioRepository
{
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

        var dummyList = string.Join(
            ",",
            MaterialesDummyD.Select(
                x => $"'{x}'"
            )
        );

        command.CommandText = $"""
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

            INNER JOIN materiales AS m
                ON m.id_material = r.id_material

            WHERE i.vigente = TRUE

              AND UPPER(
                    TRIM(m.numero_parte_material)
                  ) NOT IN ({dummyList})

              AND r.fecha_eta IS NOT NULL

              -- Solo lunes a viernes.
              AND WEEKDAY(
                  DATE(r.fecha_eta)
              ) BETWEEN 0 AND 4

              -- Solo requerimientos que todavÃ­a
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
                    "No se recibio un material valido."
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
                    "No se encontrÃ³ el material seleccionado."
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
                    "El material estÃ¡ registrado en PICS, pero todavÃ­a se encuentra por recibir."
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
                "Material agotado. El Plan Diario requiere este nÃºmero de parte, pero no existe cantidad disponible en PICS."
        };
    }

    // Surte todo el pendiente de un material Tape
    // confirmando Ãºnicamente su nÃºmero de parte.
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
                + "el nÃºmero de parte Tape."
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
            // Confirma que el usuario exista, estÃ© activo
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
            //                 + "Primero debe atender el nÃºmero "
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
                            ORDER BY
                                psa.id_importacion_5mf DESC,
                                psa.id_plan_semanal DESC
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

                    -- Excluir materiales DMY (aplica a todas las familias)
                    AND UPPER(TRIM(COALESCE(m.descripcion, ''))) NOT LIKE '%DMY%'
                    AND UPPER(TRIM(COALESCE(m.numero_parte_material, ''))) NOT LIKE '%DMY%'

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
                        "El arnÃ©s estÃ¡ inactivo, obsoleto o el material no estÃ¡ configurado como Tape."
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
                    "El nÃºmero de parte capturado "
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
                    + "ya estÃ¡ completamente surtido."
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
    // ningÃºn kit disponible en PICS.
}


// Registra 