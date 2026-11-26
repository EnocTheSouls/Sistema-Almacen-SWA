using SistemaAlmacen.Api.Data;

namespace SistemaAlmacen.Api.Features.PlanDiario;

// Gestiona el "pospuesto" del plan diario: un material se bloquea
// para ese dia y un supervisor lo autoriza/rechaza/reactiva.
// El desbloqueo es por fecha_surtido.
public sealed class PlanDiarioPosposicionRepository
{
    private readonly MySqlConnectionFactory
        _connectionFactory;

    private static readonly HashSet<string>
        CausasPermitidas =
        new(StringComparer.OrdinalIgnoreCase)
        {
            "SIN_MATERIAL_PICS",
            "MATERIAL_POR_RECIBIR",
            "SERIAL_NO_LOCALIZADO",
            "DIFERENCIA_INVENTARIO",
            "MATERIAL_DANADO",
            "PENDIENTE_VALIDACION",
            "AUTORIZACION_PENDIENTE",
            "OTRO"
        };

    private static readonly HashSet<string>
        PrioridadesPermitidas =
        new(StringComparer.OrdinalIgnoreCase)
        {
            "NORMAL",
            "URGENTE",
            "CRITICA"
        };

    public PlanDiarioPosposicionRepository(
        MySqlConnectionFactory connectionFactory)
    {
        _connectionFactory = connectionFactory;
    }

    // Registra la solicitud de posposicion (queda PENDIENTE_AUTORIZACION)
    // y guarda el historial. El desbloqueo solo aplica a fecha_surtido.
    public async Task<ResultadoPosposicionDto>
        SolicitarAsync(
            SolicitarPosposicionDto request)
    {
        if (request.IdBomDetalle <= 0)
        {
            return Error(
                "Debe seleccionar un material."
            );
        }

        if (request.FechaSurtido == default)
        {
            return Error(
                "Debe seleccionar la fecha de surtido."
            );
        }

        if (request.IdUsuario <= 0)
        {
            return Error(
                "No se pudo identificar al usuario."
            );
        }

        var causa = request.Causa
            .Trim()
            .ToUpperInvariant();

        var prioridad = request.Prioridad
            .Trim()
            .ToUpperInvariant();

        if (!CausasPermitidas.Contains(causa))
        {
            return Error(
                "La causa de posposición no es válida."
            );
        }

        if (!PrioridadesPermitidas.Contains(
                prioridad
            ))
        {
            return Error(
                "La prioridad no es válida."
            );
        }

        if (
            causa == "OTRO" &&
            string.IsNullOrWhiteSpace(
                request.Observaciones
            )
        )
        {
            return Error(
                "Debe escribir la causa de la posposición."
            );
        }

        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var transaction =
            await connection.BeginTransactionAsync();

        try
        {
            var rol = await ObtenerRolAsync(
                connection,
                transaction,
                request.IdUsuario
            );

            if (
                rol is not "MATERIALISTA" and
                not "SURTIDOR" and
                not "SUPERVISOR" and
                not "ADMINISTRADOR"
            )
            {
                await transaction.RollbackAsync();

                return Error(
                    "El usuario no tiene permiso para "
                    + "solicitar una posposición."
                );
            }

            int idProyecto;
            int idFamilia;
            int idMaterial;
            string numeroParte;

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
                      ) = UPPER(
                          TRIM(@proyecto)
                      )
                      AND (
                          UPPER(
                              TRIM(f.nombre)
                          ) = UPPER(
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
                    LIMIT 1
                    FOR UPDATE;
                    """;

                materialCommand.Parameters.AddWithValue(
                    "@idBomDetalle",
                    request.IdBomDetalle
                );

                materialCommand.Parameters.AddWithValue(
                    "@proyecto",
                    NormalizarProyecto(
                        request.Proyecto
                    )
                );

                materialCommand.Parameters.AddWithValue(
                    "@familia",
                    request.Familia.Trim()
                );


                


                await using var reader =
                    await materialCommand
                        .ExecuteReaderAsync();

                if (!await reader.ReadAsync())
                {
                  
                    await reader.DisposeAsync();
                    await transaction.RollbackAsync();

                    return Error(
                        "El material no corresponde al "
                        + "proyecto y familia seleccionados."
                    );
                }

                idProyecto =
                    reader.GetInt32("id_proyecto");

                idFamilia =
                    reader.GetInt32("id_familia");

                idMaterial =
                    reader.GetInt32("id_material");

                numeroParte =
                    reader.GetString("numero_parte");
            }

            await using (
                var duplicadoCommand =
                    connection.CreateCommand()
            )
            {
                duplicadoCommand.Transaction =
                    transaction;

                duplicadoCommand.CommandText = """
                    SELECT id_posposicion
                    FROM plan_diario_posposiciones
                    WHERE fecha_surtido =
                          @fechaSurtido
                      AND id_bom_detalle =
                          @idBomDetalle
                      AND estado IN (
                          'PENDIENTE_AUTORIZACION',
                          'AUTORIZADA'
                      )
                    LIMIT 1
                    FOR UPDATE;
                    """;

                duplicadoCommand.Parameters.AddWithValue(
                    "@fechaSurtido",
                    request.FechaSurtido.Date
                );

                duplicadoCommand.Parameters.AddWithValue(
                    "@idBomDetalle",
                    request.IdBomDetalle
                );

                var existente =
                    await duplicadoCommand
                        .ExecuteScalarAsync();

                if (
                    existente is not null &&
                    existente is not DBNull
                )
                {
                    await transaction.RollbackAsync();

                    return Error(
                        "Este material ya tiene una "
                        + "posposición pendiente o autorizada."
                    );
                }
            }

            long idPosposicion;

            await using (
                var insertarCommand =
                    connection.CreateCommand()
            )
            {
                insertarCommand.Transaction =
                    transaction;

                insertarCommand.CommandText = """
                    INSERT INTO
                    plan_diario_posposiciones (
                        fecha_surtido,
                        fecha_produccion,
                        id_proyecto,
                        id_familia,
                        id_material,
                        id_bom_detalle,
                        causa,
                        observaciones,
                        prioridad,
                        estado,
                        id_usuario_solicita
                    )
                    VALUES (
                        @fechaSurtido,
                        @fechaSurtido,
                        @idProyecto,
                        @idFamilia,
                        @idMaterial,
                        @idBomDetalle,
                        @causa,
                        @observaciones,
                        @prioridad,
                        'PENDIENTE_AUTORIZACION',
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
                    idMaterial
                );

                insertarCommand.Parameters.AddWithValue(
                    "@idBomDetalle",
                    request.IdBomDetalle
                );

                insertarCommand.Parameters.AddWithValue(
                    "@causa",
                    causa
                );

                insertarCommand.Parameters.AddWithValue(
                    "@observaciones",
                    string.IsNullOrWhiteSpace(
                        request.Observaciones
                    )
                        ? DBNull.Value
                        : request.Observaciones.Trim()
                );

                insertarCommand.Parameters.AddWithValue(
                    "@prioridad",
                    prioridad
                );

                insertarCommand.Parameters.AddWithValue(
                    "@idUsuario",
                    request.IdUsuario
                );

                await insertarCommand
                    .ExecuteNonQueryAsync();

                idPosposicion =
                    insertarCommand.LastInsertedId;
            }

            await InsertarHistorialAsync(
                connection,
                transaction,
                idPosposicion,
                "SOLICITAR",
                null,
                "PENDIENTE_AUTORIZACION",
                request.Observaciones,
                request.IdUsuario
            );

            await transaction.CommitAsync();

            return new ResultadoPosposicionDto
            {
                Exitoso = true,
                Mensaje =
                    "Solicitud de posposición enviada "
                    + "para autorización.",
                IdPosposicion = idPosposicion,
                IdBomDetalle = request.IdBomDetalle,
                IdMaterial = idMaterial,
                NumeroParte = numeroParte,
                Causa = causa,
                Prioridad = prioridad,
                Estado = "PENDIENTE_AUTORIZACION"
            };
        }
        catch
        {
            if (transaction.Connection is not null)
            {
                await transaction.RollbackAsync();
            }

            throw;
        }
    }

    // El supervisor autoriza o rechaza la posposicion
    // (AUTORIZADA / RECHAZADA) y se guarda el historial.
    public async Task<ResultadoPosposicionDto>
        ResolverAsync(
            ResolverPosposicionDto request)
    {
        if (request.IdPosposicion <= 0)
        {
            return Error(
                "Debe seleccionar una posposición."
            );
        }

        if (request.IdUsuario <= 0)
        {
            return Error(
                "No se pudo identificar al usuario."
            );
        }

        var accion = request.Accion
            .Trim()
            .ToUpperInvariant();

        if (
            accion is not "AUTORIZAR" and
            not "RECHAZAR"
        )
        {
            return Error(
                "La acción debe ser AUTORIZAR "
                + "o RECHAZAR."
            );
        }

        if (
            accion == "RECHAZAR" &&
            string.IsNullOrWhiteSpace(
                request.Comentario
            )
        )
        {
            return Error(
                "Debe indicar el motivo del rechazo."
            );
        }

        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var transaction =
            await connection.BeginTransactionAsync();

        try
        {
            var rol = await ObtenerRolAsync(
                connection,
                transaction,
                request.IdUsuario
            );

            if (
                rol is not "SUPERVISOR" and
                not "ADMINISTRADOR"
            )
            {
                await transaction.RollbackAsync();

                return Error(
                    "Solo un Supervisor o Administrador "
                    + "puede resolver la posposición."
                );
            }

            int idUsuarioSolicita;
            string estadoActual;
            long idBomDetalle;
            int idMaterial;

            await using (
                var consultarCommand =
                    connection.CreateCommand()
            )
            {
                consultarCommand.Transaction =
                    transaction;

                consultarCommand.CommandText = """
                    SELECT
                        id_usuario_solicita,
                        estado,
                        id_bom_detalle,
                        id_material
                    FROM plan_diario_posposiciones
                    WHERE id_posposicion =
                          @idPosposicion
                    LIMIT 1
                    FOR UPDATE;
                    """;

                consultarCommand.Parameters.AddWithValue(
                    "@idPosposicion",
                    request.IdPosposicion
                );

                await using var reader =
                    await consultarCommand
                        .ExecuteReaderAsync();

                if (!await reader.ReadAsync())
                {
                    await reader.DisposeAsync();
                    await transaction.RollbackAsync();

                    return Error(
                        "No se encontró la posposición."
                    );
                }

                idUsuarioSolicita =
                    reader.GetInt32(
                        "id_usuario_solicita"
                    );

                estadoActual =
                    reader.GetString("estado");

                idBomDetalle =
                    reader.GetInt64(
                        "id_bom_detalle"
                    );

                idMaterial =
                    reader.GetInt32(
                        "id_material"
                    );
            }

            if (
                idUsuarioSolicita ==
                request.IdUsuario
            )
            {
                await transaction.RollbackAsync();

                return Error(
                    "El usuario que solicitó la "
                    + "posposición no puede resolverla."
                );
            }

            if (
                estadoActual !=
                "PENDIENTE_AUTORIZACION"
            )
            {
                await transaction.RollbackAsync();

                return Error(
                    "La posposición ya fue resuelta."
                );
            }

            var estadoNuevo =
                accion == "AUTORIZAR"
                    ? "AUTORIZADA"
                    : "RECHAZADA";

            await using (
                var actualizarCommand =
                    connection.CreateCommand()
            )
            {
                actualizarCommand.Transaction =
                    transaction;

                actualizarCommand.CommandText = """
                    UPDATE plan_diario_posposiciones
                    SET
                        estado = @estadoNuevo,
                        id_usuario_resuelve =
                            @idUsuario,
                        fecha_resolucion =
                            CURRENT_TIMESTAMP,
                        comentario_resolucion =
                            @comentario
                    WHERE id_posposicion =
                          @idPosposicion
                      AND estado =
                          'PENDIENTE_AUTORIZACION';
                    """;

                actualizarCommand.Parameters.AddWithValue(
                    "@estadoNuevo",
                    estadoNuevo
                );

                actualizarCommand.Parameters.AddWithValue(
                    "@idUsuario",
                    request.IdUsuario
                );

                actualizarCommand.Parameters.AddWithValue(
                    "@comentario",
                    string.IsNullOrWhiteSpace(
                        request.Comentario
                    )
                        ? DBNull.Value
                        : request.Comentario.Trim()
                );

                actualizarCommand.Parameters.AddWithValue(
                    "@idPosposicion",
                    request.IdPosposicion
                );

                var actualizadas =
                    await actualizarCommand
                        .ExecuteNonQueryAsync();

                if (actualizadas != 1)
                {
                    throw new InvalidOperationException(
                        "La posposición cambió durante "
                        + "la autorización."
                    );
                }
            }

            await InsertarHistorialAsync(
                connection,
                transaction,
                request.IdPosposicion,
                accion,
                estadoActual,
                estadoNuevo,
                request.Comentario,
                request.IdUsuario
            );

            await transaction.CommitAsync();

            return new ResultadoPosposicionDto
            {
                Exitoso = true,
                Mensaje =
                    estadoNuevo == "AUTORIZADA"
                        ? "Posposición autorizada. "
                          + "El siguiente material puede atenderse."
                        : "Posposición rechazada.",
                IdPosposicion =
                    request.IdPosposicion,
                IdBomDetalle = idBomDetalle,
                IdMaterial = idMaterial,
                Estado = estadoNuevo
            };
        }
        catch
        {
            if (transaction.Connection is not null)
            {
                await transaction.RollbackAsync();
            }

            throw;
        }
    }

    // Reabre una posposicion rechazada: vuelve a PENDIENTE_AUTORIZACION.
    public async Task<ResultadoPosposicionDto>
        ReactivarAsync(
            ReactivarPosposicionDto request)
    {
        if (request.IdPosposicion <= 0)
        {
            return Error(
                "Debe seleccionar una posposición."
            );
        }

        if (request.IdUsuario <= 0)
        {
            return Error(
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
            var rol = await ObtenerRolAsync(
                connection,
                transaction,
                request.IdUsuario
            );

            if (
                rol is not "SUPERVISOR" and
                not "ADMINISTRADOR"
            )
            {
                await transaction.RollbackAsync();

                return Error(
                    "Solo un Supervisor o Administrador "
                    + "puede reactivar el material."
                );
            }

            int idUsuarioSolicita;
            string estadoActual;
            long idBomDetalle;
            int idMaterial;

            await using (
                var consultarCommand =
                    connection.CreateCommand()
            )
            {
                consultarCommand.Transaction =
                    transaction;

                consultarCommand.CommandText = """
                    SELECT
                        id_usuario_solicita,
                        estado,
                        id_bom_detalle,
                        id_material
                    FROM plan_diario_posposiciones
                    WHERE id_posposicion =
                          @idPosposicion
                    LIMIT 1
                    FOR UPDATE;
                    """;

                consultarCommand.Parameters.AddWithValue(
                    "@idPosposicion",
                    request.IdPosposicion
                );

                await using var reader =
                    await consultarCommand
                        .ExecuteReaderAsync();

                if (!await reader.ReadAsync())
                {
                    await reader.DisposeAsync();
                    await transaction.RollbackAsync();

                    return Error(
                        "No se encontró la posposición."
                    );
                }

                idUsuarioSolicita =
                    reader.GetInt32(
                        "id_usuario_solicita"
                    );

                estadoActual =
                    reader.GetString("estado");

                idBomDetalle =
                    reader.GetInt64(
                        "id_bom_detalle"
                    );

                idMaterial =
                    reader.GetInt32(
                        "id_material"
                    );
            }

            if (
                estadoActual != "AUTORIZADA"
            )
            {
                await transaction.RollbackAsync();

                return Error(
                    "Solo una posposición autorizada "
                    + "puede reactivarse."
                );
            }

            await using (
                var actualizarCommand =
                    connection.CreateCommand()
            )
            {
                actualizarCommand.Transaction =
                    transaction;

                actualizarCommand.CommandText = """
                    UPDATE plan_diario_posposiciones
                    SET
                        estado = 'REACTIVADA',
                        id_usuario_reactiva =
                            @idUsuario,
                        fecha_reactivacion =
                            CURRENT_TIMESTAMP,
                        comentario_reactivacion =
                            @comentario
                    WHERE id_posposicion =
                          @idPosposicion
                      AND estado = 'AUTORIZADA';
                    """;

                actualizarCommand.Parameters.AddWithValue(
                    "@idUsuario",
                    request.IdUsuario
                );

                actualizarCommand.Parameters.AddWithValue(
                    "@comentario",
                    string.IsNullOrWhiteSpace(
                        request.Comentario
                    )
                        ? DBNull.Value
                        : request.Comentario.Trim()
                );

                actualizarCommand.Parameters.AddWithValue(
                    "@idPosposicion",
                    request.IdPosposicion
                );

                var actualizadas =
                    await actualizarCommand
                        .ExecuteNonQueryAsync();

                if (actualizadas != 1)
                {
                    throw new InvalidOperationException(
                        "La posposición cambió durante "
                        + "la reactivación."
                    );
                }
            }

            await InsertarHistorialAsync(
                connection,
                transaction,
                request.IdPosposicion,
                "REACTIVAR",
                estadoActual,
                "REACTIVADA",
                request.Comentario,
                request.IdUsuario
            );

            await transaction.CommitAsync();

            return new ResultadoPosposicionDto
            {
                Exitoso = true,
                Mensaje =
                    "Material reactivado. Volverá a "
                    + "bloquear el orden si continúa pendiente.",
                IdPosposicion =
                    request.IdPosposicion,
                IdBomDetalle = idBomDetalle,
                IdMaterial = idMaterial,
                Estado = "REACTIVADA"
            };
        }
        catch
        {
            if (transaction.Connection is not null)
            {
                await transaction.RollbackAsync();
            }

            throw;
        }
    }

    // Lista las posposiciones PENDIENTE_AUTORIZACION o AUTORIZADA
    // para que el supervisor las revise (sin filtrar por fecha).
    public async Task<List<PosposicionPendienteDto>>
        ObtenerPendientesAsync()
    {
        var resultados =
            new List<PosposicionPendienteDto>();

        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText = """
            SELECT
                pdp.id_posposicion,
                pdp.fecha_surtido,
                pdp.id_bom_detalle,
                pdp.id_material,
                UPPER(
                    TRIM(
                        m.numero_parte_material
                    )
                ) AS numero_parte,
                m.descripcion,
                p.nombre AS proyecto,
                f.nombre AS familia,
                pdp.causa,
                pdp.prioridad,
                pdp.estado,
                pdp.observaciones,
                pdp.id_usuario_solicita,
                u.nombre AS solicitante,
                pdp.fecha_solicitud
            FROM plan_diario_posposiciones AS pdp
            INNER JOIN materiales AS m
                ON m.id_material =
                   pdp.id_material
            INNER JOIN proyectos AS p
                ON p.id_proyecto =
                   pdp.id_proyecto
            INNER JOIN familias AS f
                ON f.id_familia =
                   pdp.id_familia
            INNER JOIN usuarios AS u
                ON u.id_usuario =
                   pdp.id_usuario_solicita
            WHERE pdp.estado IN (
                'PENDIENTE_AUTORIZACION',
                'AUTORIZADA'
            )
            ORDER BY
                CASE pdp.prioridad
                    WHEN 'CRITICA' THEN 1
                    WHEN 'URGENTE' THEN 2
                    ELSE 3
                END,
                pdp.fecha_solicitud;
            """;

        await using var reader =
            await command.ExecuteReaderAsync();

        while (await reader.ReadAsync())
        {
            resultados.Add(
                new PosposicionPendienteDto
                {
                    IdPosposicion =
                        reader.GetInt64(
                            "id_posposicion"
                        ),

                    FechaSurtido =
                        reader.GetDateTime(
                            "fecha_surtido"
                        ),

                    IdBomDetalle =
                        reader.GetInt64(
                            "id_bom_detalle"
                        ),

                    IdMaterial =
                        reader.GetInt32(
                            "id_material"
                        ),

                    NumeroParte =
                        reader.GetString(
                            "numero_parte"
                        ),

                    Descripcion =
                        reader.GetString(
                            "descripcion"
                        ),

                    Proyecto =
                        reader.GetString(
                            "proyecto"
                        ),

                    Familia =
                        reader.GetString(
                            "familia"
                        ),

                    Causa =
                        reader.GetString(
                            "causa"
                        ),

                    Prioridad =
                        reader.GetString(
                            "prioridad"
                        ),

                    Estado =
                        reader.GetString(
                            "estado"
                        ),

                    Observaciones =
                        reader.IsDBNull(
                            reader.GetOrdinal(
                                "observaciones"
                            )
                        )
                            ? null
                            : reader.GetString(
                                "observaciones"
                            ),

                    IdUsuarioSolicita =
                        reader.GetInt32(
                            "id_usuario_solicita"
                        ),

                    Solicitante =
                        reader.GetString(
                            "solicitante"
                        ),

                    FechaSolicitud =
                        reader.GetDateTime(
                            "fecha_solicitud"
                        )
                }
            );
        }

        return resultados;
    }

    private static async Task<string?>
        ObtenerRolAsync(
            MySqlConnector.MySqlConnection connection,
            MySqlConnector.MySqlTransaction transaction,
            int idUsuario)
    {
        await using var command =
            connection.CreateCommand();

        command.Transaction = transaction;

        command.CommandText = """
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

        command.Parameters.AddWithValue(
            "@idUsuario",
            idUsuario
        );

        var result =
            await command.ExecuteScalarAsync();

        return result is null ||
               result is DBNull
            ? null
            : Convert.ToString(result);
    }

    private static async Task
        InsertarHistorialAsync(
            MySqlConnector.MySqlConnection connection,
            MySqlConnector.MySqlTransaction transaction,
            long idPosposicion,
            string accion,
            string? estadoAnterior,
            string estadoNuevo,
            string? comentario,
            int idUsuario)
    {
        await using var command =
            connection.CreateCommand();

        command.Transaction = transaction;

        command.CommandText = """
            INSERT INTO
            plan_diario_posposicion_historial (
                id_posposicion,
                accion,
                estado_anterior,
                estado_nuevo,
                comentario,
                id_usuario
            )
            VALUES (
                @idPosposicion,
                @accion,
                @estadoAnterior,
                @estadoNuevo,
                @comentario,
                @idUsuario
            );
            """;

        command.Parameters.AddWithValue(
            "@idPosposicion",
            idPosposicion
        );

        command.Parameters.AddWithValue(
            "@accion",
            accion
        );

        command.Parameters.AddWithValue(
            "@estadoAnterior",
            estadoAnterior is null
                ? DBNull.Value
                : estadoAnterior
        );

        command.Parameters.AddWithValue(
            "@estadoNuevo",
            estadoNuevo
        );

        command.Parameters.AddWithValue(
            "@comentario",
            string.IsNullOrWhiteSpace(comentario)
                ? DBNull.Value
                : comentario.Trim()
        );

        command.Parameters.AddWithValue(
            "@idUsuario",
            idUsuario
        );

        await command.ExecuteNonQueryAsync();
    }

    private static ResultadoPosposicionDto
        Error(string mensaje)
    {
        return new ResultadoPosposicionDto
        {
            Exitoso = false,
            Mensaje = mensaje
        };
    }

    private static string
        NormalizarProyecto(string proyecto)
    {
        var resultado = proyecto
            .Trim()
            .ToUpperInvariant();

        return resultado is
            "RIVIAN" or "RIV 2" or "RIV2"
                ? "RIV"
                : resultado;
    }
}