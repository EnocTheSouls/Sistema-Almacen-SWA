using MySqlConnector;
using SistemaAlmacen.Api.Dtos;
using SistemaAlmacen.Api.Models;

namespace SistemaAlmacen.Api.Data;

// Gestiona las solicitudes de materiales en MySQL.
// Gestiona solicitudes de material y el registro de surtido
// (cantidades, bolsas y trazabilidad en solicitud_surtido_registro).
public sealed class SolicitudRepository
{
    private readonly MySqlConnectionFactory _connectionFactory;

    public SolicitudRepository(
        MySqlConnectionFactory connectionFactory)
    {
        _connectionFactory = connectionFactory;
    }

    // Obtiene todas las solicitudes, comenzando por la mas reciente.
    public async Task<List<Solicitud>> ObtenerTodasAsync()
    {
        var solicitudes = new List<Solicitud>();

        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText =
            CrearConsultaEncabezado() +
            Environment.NewLine +
            """
            ORDER BY s.fecha_solicitud DESC;
            """;

        await using var reader =
            await command.ExecuteReaderAsync();

        while (await reader.ReadAsync())
        {
            solicitudes.Add(
                MapearSolicitud(reader)
            );
        }

        await reader.CloseAsync();

        // Obtiene los materiales de cada solicitud.
        foreach (var solicitud in solicitudes)
        {
            solicitud.Materiales =
                await ObtenerDetallesAsync(
                    solicitud.IdSolicitud
                );
        }

        return solicitudes;
    }

    // Obtiene unicamente las solicitudes pendientes.
    public async Task<List<Solicitud>>
        ObtenerPendientesAsync()
    {
        var solicitudes = new List<Solicitud>();

        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText =
            CrearConsultaEncabezado() +
            Environment.NewLine +
            """
            WHERE es.nombre = 'Pendiente'
              AND es.activo = TRUE
            ORDER BY s.fecha_solicitud ASC;
            """;

        await using var reader =
            await command.ExecuteReaderAsync();

        while (await reader.ReadAsync())
        {
            solicitudes.Add(
                MapearSolicitud(reader)
            );
        }

        await reader.CloseAsync();

        // Obtiene los materiales de cada solicitud.
        foreach (var solicitud in solicitudes)
        {
            solicitud.Materiales =
                await ObtenerDetallesAsync(
                    solicitud.IdSolicitud
                );
        }

        return solicitudes;
    }


    // Obtiene las solicitudes que tienen un estado especi­fico.
    public async Task<List<Solicitud>> ObtenerPorEstadoAsync(
        int idEstado)
    {
        var solicitudes = new List<Solicitud>();

        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText =
            CrearConsultaEncabezado() +
            Environment.NewLine +
            """
        WHERE s.id_estado = @idEstado
        ORDER BY s.fecha_solicitud DESC;
        """;

        command.Parameters.AddWithValue(
            "@idEstado",
            idEstado
        );

        await using var reader =
            await command.ExecuteReaderAsync();

        while (await reader.ReadAsync())
        {
            solicitudes.Add(
                MapearSolicitud(reader)
            );
        }

        await reader.CloseAsync();

        // Agrega los materiales de cada solicitud.
        foreach (var solicitud in solicitudes)
        {
            solicitud.Materiales =
                await ObtenerDetallesAsync(
                    solicitud.IdSolicitud
                );
        }

        return solicitudes;
    }

    // Obtiene las solicitudes creadas por un usuario especi­fico.
    public async Task<List<Solicitud>> ObtenerPorUsuarioAsync(
        int idUsuario)
    {
        var solicitudes =
            new List<Solicitud>();

        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText =
            CrearConsultaEncabezado() +
            Environment.NewLine +
            """
        WHERE s.usuario_solicitud = @idUsuario
        ORDER BY
            s.fecha_solicitud DESC,
            s.id_solicitud DESC;
        """;

        command.Parameters.AddWithValue(
            "@idUsuario",
            idUsuario
        );

        await using var reader =
            await command.ExecuteReaderAsync();

        while (await reader.ReadAsync())
        {
            solicitudes.Add(
                MapearSolicitud(reader)
            );
        }

        // Cierra el lector antes de consultar los detalles.
        await reader.CloseAsync();

        // Agrega los materiales de cada solicitud.
        foreach (var solicitud in solicitudes)
        {
            solicitud.Materiales =
                await ObtenerDetallesAsync(
                    solicitud.IdSolicitud
                );
        }

        return solicitudes;
    }
    // Obtiene solicitudes utilizando filtros opcionales combinables.
    public async Task<List<Solicitud>>
        ObtenerFiltradasAsync(
            int? idEstado,
            int? idProyecto,
            int? idFamilia,
            int? idEstacion,
            DateTime? fechaDesde,
            DateTime? fechaHasta)
    {
        var solicitudes = new List<Solicitud>();

        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        // Construye las condiciones segun los filtros recibidos.
        var condiciones = new List<string>();

        if (idEstado.HasValue)
        {
            condiciones.Add(
                "s.id_estado = @idEstado"
            );

            command.Parameters.AddWithValue(
                "@idEstado",
                idEstado.Value
            );
        }

        if (idProyecto.HasValue)
        {
            condiciones.Add(
                "s.id_proyecto = @idProyecto"
            );

            command.Parameters.AddWithValue(
                "@idProyecto",
                idProyecto.Value
            );
        }

        if (idFamilia.HasValue)
        {
            condiciones.Add(
                "s.id_familia = @idFamilia"
            );

            command.Parameters.AddWithValue(
                "@idFamilia",
                idFamilia.Value
            );
        }

        if (idEstacion.HasValue)
        {
            condiciones.Add(
                """
        EXISTS (
            SELECT 1
            FROM solicitud_detalle AS sdFiltro
            WHERE sdFiltro.id_solicitud =
                  s.id_solicitud
              AND sdFiltro.id_estacion =
                  @idEstacion
        )
        """
            );

            command.Parameters.AddWithValue(
                "@idEstacion",
                idEstacion.Value
            );
        }

        if (fechaDesde.HasValue)
        {
            condiciones.Add(
                "s.fecha_solicitud >= @fechaDesde"
            );

            command.Parameters.AddWithValue(
                "@fechaDesde",
                fechaDesde.Value.Date
            );
        }

        if (fechaHasta.HasValue)
        {
            // Utiliza el di­a siguiente para incluir todo el di­a final.
            condiciones.Add(
                "s.fecha_solicitud < @fechaHastaExclusiva"
            );

            command.Parameters.AddWithValue(
                "@fechaHastaExclusiva",
                fechaHasta.Value.Date.AddDays(1)
            );
        }

        var consulta =
            CrearConsultaEncabezado();

        if (condiciones.Count > 0)
        {
            consulta +=
                Environment.NewLine +
                "WHERE " +
                string.Join(
                    Environment.NewLine + "  AND ",
                    condiciones
                );
        }

        consulta +=
            Environment.NewLine +
            "ORDER BY s.fecha_solicitud DESC;";

        command.CommandText = consulta;

        await using var reader =
            await command.ExecuteReaderAsync();

        while (await reader.ReadAsync())
        {
            solicitudes.Add(
                MapearSolicitud(reader)
            );
        }

        await reader.CloseAsync();

        // Agrega la lista de materiales de cada solicitud.
        foreach (var solicitud in solicitudes)
        {
            solicitud.Materiales =
                await ObtenerDetallesAsync(
                    solicitud.IdSolicitud
                );
        }

        return solicitudes;
    }



    // Obtiene una solicitud y todos sus materiales.
    public async Task<Solicitud?> ObtenerPorIdAsync(
        long idSolicitud)
    {
        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText =
            CrearConsultaEncabezado() +
            Environment.NewLine +
            """
            WHERE s.id_solicitud = @idSolicitud
            LIMIT 1;
            """;

        command.Parameters.AddWithValue(
            "@idSolicitud",
            idSolicitud
        );

        await using var reader =
            await command.ExecuteReaderAsync();

        if (!await reader.ReadAsync())
        {
            return null;
        }

        var solicitud =
            MapearSolicitud(reader);

        await reader.CloseAsync();

        solicitud.Materiales =
            await ObtenerDetallesAsync(
                idSolicitud
            );

        return solicitud;
    }

    // Crea el encabezado y los detalles en una transaccion.
    public async Task<Solicitud?> CrearAsync(
        int idProyecto,
        int idFamilia,
        int idEstacion,
        int idUsuarioSolicitud,
        string origenSolicitud,
        IReadOnlyCollection<CrearSolicitudDetalleDto>
            materiales)
    {
        var origenLimpio =
            origenSolicitud.Trim().ToUpperInvariant();

        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        // El encabezado y los detalles se guardan juntos.
        await using var transaction =
            await connection.BeginTransactionAsync();

        try
        {
            int idEstadoPendiente;

            // Busca el estado inicial por nombre.
            await using (var estadoCommand =
                connection.CreateCommand())
            {
                estadoCommand.Transaction = transaction;

                estadoCommand.CommandText = """
                    SELECT id_estado
                    FROM estado_solicitud
                    WHERE nombre = 'Pendiente'
                      AND activo = TRUE
                    LIMIT 1;
                    """;

                var resultado =
                    await estadoCommand.ExecuteScalarAsync();

                if (resultado is null ||
                    resultado is DBNull)
                {
                    throw new InvalidOperationException(
                        "No existe un estado Pendiente activo."
                    );
                }

                idEstadoPendiente =
                    Convert.ToInt32(resultado);
            }
            string nombreProyectoHistorico;
            string nombreFamiliaHistorico;
            string nombreEstacionHistorico;

            // Obtiene los nombres historicos y valida la jerarqui­a completa.
            await using (var estructuraCommand =
                connection.CreateCommand())
            {
                estructuraCommand.Transaction =
                    transaction;

                estructuraCommand.CommandText = """
        SELECT
            p.nombre AS nombre_proyecto,
            f.nombre AS nombre_familia,
            e.nombre AS nombre_estacion
        FROM estaciones AS e
        INNER JOIN familias AS f
            ON f.id_familia = e.id_familia
        INNER JOIN proyectos AS p
            ON p.id_proyecto = f.id_proyecto
        WHERE p.id_proyecto = @idProyecto
          AND f.id_familia = @idFamilia
          AND e.id_estacion = @idEstacion
        LIMIT 1;
        """;

                estructuraCommand.Parameters.AddWithValue(
                    "@idProyecto",
                    idProyecto
                );

                estructuraCommand.Parameters.AddWithValue(
                    "@idFamilia",
                    idFamilia
                );

                estructuraCommand.Parameters.AddWithValue(
                    "@idEstacion",
                    idEstacion
                );

                await using var estructuraReader =
                    await estructuraCommand.ExecuteReaderAsync();

                if (!await estructuraReader.ReadAsync())
                {
                    throw new InvalidOperationException(
                        "El proyecto, la familia y la estacion seleccionados no forman una estructura valida."
                    );
                }

                nombreProyectoHistorico =
                    estructuraReader.GetString(
                        "nombre_proyecto"
                    );

                nombreFamiliaHistorico =
                    estructuraReader.GetString(
                        "nombre_familia"
                    );

                nombreEstacionHistorico =
                    estructuraReader.GetString(
                        "nombre_estacion"
                    );
            }
            // Valida el contexto individual de cada
            // material capturado mediante QR.
            foreach (var detalle in materiales)
            {
                // Normaliza contexto: valores <= 0 equivalen a sin contexto.
                if (detalle.IdBomDetalle is <= 0) detalle.IdBomDetalle = null;
                if (detalle.IdArnes is <= 0) detalle.IdArnes = null;
                if (detalle.IdEstacion is <= 0) detalle.IdEstacion = null;

                if (detalle.IdMaterial <= 0)
                {
                    throw new InvalidOperationException(
                        "La solicitud contiene un material invalido."
                    );
                }

                if (detalle.RequiereCantidad)
{
    if (
        !detalle.CantidadBolsas.HasValue ||
        detalle.CantidadBolsas.Value <= 0
    )
    {
        throw new InvalidOperationException(
            "La cantidad de bolsas debe ser un numero entero mayor que cero."
        );
    }

    if (
        !detalle.StdPackHistorico.HasValue ||
        detalle.StdPackHistorico.Value <= 0
    )
    {
        throw new InvalidOperationException(
            "El material no tiene un Standard Pack valido."
        );
    }

    var cantidadCalculada =
        detalle.CantidadBolsas.Value *
        detalle.StdPackHistorico.Value;

    if (
        detalle.CantidadSolicitada !=
        cantidadCalculada
    )
    {
        throw new InvalidOperationException(
            $"La cantidad del material {detalle.IdMaterial} no coincide con las bolsas y el Standard Pack."
        );
    }

    if (
        detalle.CantidadSolicitada <= 0 ||
        detalle.CantidadSolicitada !=
            decimal.Truncate(
                detalle.CantidadSolicitada
            )
    )
    {
        throw new InvalidOperationException(
            "La cantidad calculada en piezas debe ser un numero entero mayor que cero."
        );
    }
}
else
{
    if (detalle.CantidadSolicitada != 0)
    {
        throw new InvalidOperationException(
            "Los materiales sin Standard Pack deben enviarse sin cantidad."
        );
    }

    if (detalle.CantidadBolsas.HasValue)
    {
        throw new InvalidOperationException(
            "Los materiales sin Standard Pack no deben incluir bolsas."
        );
    }

    if (detalle.StdPackHistorico.HasValue)
    {
        throw new InvalidOperationException(
            "Los materiales sin Standard Pack no deben incluir un Standard Pack."
        );
    }
}


                

                // Requisicion extraordinaria: el contexto BOM es opcional.
                // Se valida coherencia solo cuando viene un detalle BOM;
                // NO se exige BOM vigente ni destino del plan.
                if (true)
                {

                    if (detalle.IdBomDetalle.HasValue)
                    {
                    await using var validarDetalleCommand =
                        connection.CreateCommand();

                    validarDetalleCommand.Transaction =
                        transaction;

                    validarDetalleCommand.CommandText = """
            SELECT COUNT(*)
            FROM bom_detalle AS bd

            INNER JOIN bom AS b
                ON b.id_bom = bd.id_bom

            INNER JOIN arneses AS a
                ON a.id_arnes = b.id_arnes

            INNER JOIN familias AS f
                ON f.id_familia = a.id_familia

            INNER JOIN proyectos AS p
                ON p.id_proyecto = f.id_proyecto

            INNER JOIN estaciones AS e
                ON e.id_estacion = bd.id_estacion

            INNER JOIN materiales AS m
                ON m.id_material = bd.id_material

            WHERE bd.id_detalle = @idBomDetalle
              AND bd.id_material = @idMaterial
              AND (@idArnes IS NULL OR a.id_arnes = @idArnes)
              AND m.activo = TRUE;
            """;

                    validarDetalleCommand.Parameters.AddWithValue(
                        "@idBomDetalle",
                        detalle.IdBomDetalle!.Value
                    );

                    validarDetalleCommand.Parameters.AddWithValue(
                        "@idMaterial",
                        detalle.IdMaterial
                    );

                    validarDetalleCommand.Parameters.AddWithValue(
                        "@idArnes",
                        (object?)detalle.IdArnes ?? DBNull.Value
                    );

                    validarDetalleCommand.Parameters.AddWithValue(
                        "@idEstacion",
                        detalle.IdEstacion ?? (object)DBNull.Value
                    );

                    validarDetalleCommand.Parameters.AddWithValue(
                        "@idFamilia",
                        idFamilia
                    );

                    validarDetalleCommand.Parameters.AddWithValue(
                        "@idProyecto",
                        idProyecto
                    );

                    var relacionesValidas =
                        Convert.ToInt32(
                            await validarDetalleCommand
                                .ExecuteScalarAsync()
                        );


                        
                    if (relacionesValidas != 1)
                    {
                        throw new InvalidOperationException(
                            $"El material {detalle.IdMaterial} no coincide con el detalle BOM de la etiqueta."
                        );
                    }
                    }
                }
                else
                {
                    // Una captura manual puede no contener
                    // contexto BOM, pero si lo contiene
                    // debe estar completo.
                    // Validación deshabilitada: contexto incompleto en captura manual.
                    // var tieneAlgunContexto = detalle.IdArnes.HasValue || detalle.IdEstacion.HasValue;
                    // var tieneContextoCompleto = detalle.IdBomDetalle.HasValue && tieneAlgunContexto;
                    // if (tieneAlgunContexto && !tieneContextoCompleto) { ... }
                }
            }


            long idSolicitud;

            // Inserta el encabezado de la solicitud.
            await using (var solicitudCommand =
                connection.CreateCommand())
            {
                solicitudCommand.Transaction = transaction;

                solicitudCommand.CommandText = """
                        INSERT INTO solicitudes (
                            id_estado,
                            fecha_solicitud,
                            id_proyecto,
                            nombre_proyecto_historico,
                            id_familia,
                            nombre_familia_historico,
                            id_estacion,
                            nombre_estacion_historico,
                            usuario_solicitud,
                            origen_solicitud
                        )
                        VALUES (
                            @idEstado,
                            CURRENT_TIMESTAMP,
                            @idProyecto,
                            @nombreProyectoHistorico,
                            @idFamilia,
                            @nombreFamiliaHistorico,
                            @idEstacion,
                            @nombreEstacionHistorico,
                            @idUsuarioSolicitud,
                            @origenSolicitud
                        );
                        """;
                solicitudCommand.Parameters.AddWithValue(
                    "@idEstado",
                    idEstadoPendiente
                );

                solicitudCommand.Parameters.AddWithValue(
                    "@idFamilia",
                    idFamilia
                );
                solicitudCommand.Parameters.AddWithValue(
                    "@nombreFamiliaHistorico",
                     nombreFamiliaHistorico
                );

                solicitudCommand.Parameters.AddWithValue(
                    "@idProyecto",
                    idProyecto
                );
                solicitudCommand.Parameters.AddWithValue(
                    "@nombreProyectoHistorico",
                    nombreProyectoHistorico
                );


                solicitudCommand.Parameters.AddWithValue(
                    "@idEstacion",
                    idEstacion
                );

                solicitudCommand.Parameters.AddWithValue(
                    "@nombreEstacionHistorico",
                     nombreEstacionHistorico
                );

                solicitudCommand.Parameters.AddWithValue(
                    "@idUsuarioSolicitud",
                    idUsuarioSolicitud
                );

                solicitudCommand.Parameters.AddWithValue(
                    "@origenSolicitud",
                    origenLimpio
                );

                await solicitudCommand.ExecuteNonQueryAsync();

                idSolicitud =
                    Convert.ToInt64(
                        solicitudCommand.LastInsertedId
                    );
            }

            // Inserta cada material de la lista.
            foreach (var detalle in materiales)
            {
                await using var detalleCommand =
                    connection.CreateCommand();

                detalleCommand.Transaction = transaction;

                detalleCommand.CommandText = """
                        INSERT INTO solicitud_detalle (
                            id_solicitud,
                            id_material,
                            id_bom_detalle,
                            id_arnes,
                            id_estacion,
                            requiere_cantidad,
                            cantidad_bolsas,
                            std_pack_historico,
                            cantidad_solicitada,
                            cantidad_surtida
                        )
                        VALUES (
                            @idSolicitud,
                            @idMaterial,
                            @idBomDetalle,
                            @idArnes,
                            @idEstacion,
                            @requiereCantidad,
                            @cantidadBolsas,
                            @stdPackHistorico,
                            @cantidadSolicitada,
                            0
                        );
                        """;

                detalleCommand.Parameters.AddWithValue(
                    "@idSolicitud",
                    idSolicitud
                );

                detalleCommand.Parameters.AddWithValue(
                    "@idMaterial",
                    detalle.IdMaterial
                );

                detalleCommand.Parameters.AddWithValue(
                    "@idBomDetalle",
                    (object?)detalle.IdBomDetalle ??
                    DBNull.Value
                );

                detalleCommand.Parameters.AddWithValue(
                    "@idArnes",
                    (object?)detalle.IdArnes ??
                    DBNull.Value
                );

                detalleCommand.Parameters.AddWithValue(
                    "@idEstacion",
                    (object?)detalle.IdEstacion ??
                    DBNull.Value
                );

                detalleCommand.Parameters.AddWithValue(
                    "@requiereCantidad",
                    detalle.RequiereCantidad
                );

                detalleCommand.Parameters.AddWithValue(
                    "@cantidadBolsas",
                    (object?)detalle.CantidadBolsas ??
                    DBNull.Value
                );

                detalleCommand.Parameters.AddWithValue(
                    "@stdPackHistorico",
                    (object?)detalle.StdPackHistorico ??
                    DBNull.Value
                );

                detalleCommand.Parameters.AddWithValue(
                    "@cantidadSolicitada",
                    detalle.CantidadSolicitada
                );
                await detalleCommand.ExecuteNonQueryAsync();
            }

            // Confirma el encabezado y todos los detalles.
            await transaction.CommitAsync();

            return await ObtenerPorIdAsync(
                idSolicitud
            );
        }
        catch
        {
            // Revierte toda la solicitud si algo falla.
            await transaction.RollbackAsync();
            throw;
        }
    }

    // Cambia el estado de una solicitud.
    public async Task<Solicitud?> CambiarEstadoAsync(
        long idSolicitud,
        int idEstado)
    {
        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var transaction =
            await connection.BeginTransactionAsync();

        try
        {
            // Si se solicita cancelar, comprueba
            // nuevamente que no exista surtido.
            if (idEstado == 8)
            {
                await using var validarCommand =
                    connection.CreateCommand();

                validarCommand.Transaction =
                    transaction;

                validarCommand.CommandText = """
                SELECT COUNT(*)
                FROM solicitud_detalle
                WHERE id_solicitud = @idSolicitud
                  AND cantidad_surtida > 0;
                """;

                validarCommand.Parameters.AddWithValue(
                    "@idSolicitud",
                    idSolicitud
                );

                var detallesConSurtido =
                    Convert.ToInt32(
                        await validarCommand
                            .ExecuteScalarAsync()
                    );

                if (detallesConSurtido > 0)
                {
                    throw new InvalidOperationException(
                        "No se puede cancelar la solicitud porque uno o mas materiales ya tienen cantidad surtida."
                    );
                }
            }

            await using var command =
                connection.CreateCommand();

            command.Transaction =
                transaction;

            command.CommandText = """
            UPDATE solicitudes
            SET id_estado = @idEstado
            WHERE id_solicitud = @idSolicitud;
            """;

            command.Parameters.AddWithValue(
                "@idSolicitud",
                idSolicitud
            );

            command.Parameters.AddWithValue(
                "@idEstado",
                idEstado
            );

            var filasAfectadas =
                await command.ExecuteNonQueryAsync();

            if (filasAfectadas == 0)
            {
                await transaction.RollbackAsync();
                return null;
            }

            await transaction.CommitAsync();

            return await ObtenerPorIdAsync(
                idSolicitud
            );
        }
        catch
        {
            await transaction.RollbackAsync();
            throw;
        }

    }



    // Obtiene los contadores de solicitudes para el dashboard.
    public async Task<DashboardSolicitudes>
        ObtenerDashboardAsync()
    {
        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        // Usa los identificadores de los estados para evitar
        // diferencias causadas por cambios en sus nombres.
        command.CommandText = """
        SELECT
            COUNT(
                CASE
                    WHEN s.id_estado = 1
                    THEN 1
                END
            ) AS pendientes,

            COUNT(
                CASE
                    WHEN s.id_estado = 2
                    THEN 1
                END
            ) AS asignadas,

            COUNT(
                CASE
                    WHEN s.id_estado = 3
                    THEN 1
                END
            ) AS en_surtido,

            COUNT(
                CASE
                    WHEN s.id_estado = 4
                    THEN 1
                END
            ) AS parciales,

            COUNT(
                CASE
                    WHEN s.id_estado = 5
                    THEN 1
                END
            ) AS faltantes,

            COUNT(
                CASE
                    WHEN s.id_estado = 6
                    THEN 1
                END
            ) AS completadas,

            COUNT(
                CASE
                    WHEN s.id_estado = 7
                    THEN 1
                END
            ) AS entregadas,

            COUNT(
                CASE
                    WHEN s.id_estado = 8
                    THEN 1
                END
            ) AS canceladas

        FROM solicitudes AS s;
        """;

        await using var reader =
            await command.ExecuteReaderAsync();

        if (!await reader.ReadAsync())
        {
            return new DashboardSolicitudes();
        }

        return new DashboardSolicitudes
        {
            Pendientes =
                Convert.ToInt32(
                    reader.GetInt64(
                        "pendientes"
                    )
                ),

            Asignadas =
                Convert.ToInt32(
                    reader.GetInt64(
                        "asignadas"
                    )
                ),

            EnSurtido =
                Convert.ToInt32(
                    reader.GetInt64(
                        "en_surtido"
                    )
                ),

            Parciales =
                Convert.ToInt32(
                    reader.GetInt64(
                        "parciales"
                    )
                ),

            Faltantes =
                Convert.ToInt32(
                    reader.GetInt64(
                        "faltantes"
                    )
                ),

            // El estado ID 6 ahora se llama Surtida.
            // Conservamos la propiedad Completadas
            // para no romper el frontend actual.
            Completadas =
                Convert.ToInt32(
                    reader.GetInt64(
                        "completadas"
                    )
                ),

            Entregadas =
                Convert.ToInt32(
                    reader.GetInt64(
                        "entregadas"
                    )
                ),

            Canceladas =
                Convert.ToInt32(
                    reader.GetInt64(
                        "canceladas"
                    )
                )
        };
    }
    // Registra la cantidad surtida sin controlar inventario.
    public async Task<ResultadoSurtidoSolicitud>
        SurtirDetalleAsync(
            long idSolicitud,
            long idDetalle,
            decimal cantidad,
            int idUsuario = 0)
    {
        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var transaction =
            await connection.BeginTransactionAsync();

        try
        {
            int idEstadoActual;

            await using (
                var solicitudCommand =
                    connection.CreateCommand()
            )
            {
                solicitudCommand.Transaction =
                    transaction;

                solicitudCommand.CommandText = """
                SELECT id_estado
                FROM solicitudes
                WHERE id_solicitud = @idSolicitud
                FOR UPDATE;
                """;

                solicitudCommand.Parameters
                    .AddWithValue(
                        "@idSolicitud",
                        idSolicitud
                    );

                var resultado =
                    await solicitudCommand
                        .ExecuteScalarAsync();

                if (
                    resultado is null ||
                    resultado is DBNull
                )
                {
                    await transaction.RollbackAsync();

                    return new ResultadoSurtidoSolicitud
                    {
                        Exitoso = false,
                        Codigo =
                            "SOLICITUD_NO_EXISTE",
                        Mensaje =
                            "No existe la solicitud indicada."
                    };
                }

                idEstadoActual =
                    Convert.ToInt32(resultado);
            }

            if (
                idEstadoActual != 1 &&
                idEstadoActual != 3 &&
                idEstadoActual != 4 &&
                idEstadoActual != 5
            )
            {
                await transaction.RollbackAsync();

                return new ResultadoSurtidoSolicitud
                {
                    Exitoso = false,
                    Codigo =
                        "ESTADO_NO_PERMITIDO",
                    Mensaje =
                        "La solicitud no permite registrar surtido en su estado actual."
                };
            }

            decimal cantidadSolicitada;
            decimal cantidadSurtida;

            await using (
                var detalleCommand =
                    connection.CreateCommand()
            )
            {
                detalleCommand.Transaction =
                    transaction;

                detalleCommand.CommandText = """
                SELECT
                    cantidad_solicitada,
                    cantidad_surtida
                FROM solicitud_detalle
                WHERE id_detalle = @idDetalle
                  AND id_solicitud = @idSolicitud
                FOR UPDATE;
                """;

                detalleCommand.Parameters
                    .AddWithValue(
                        "@idDetalle",
                        idDetalle
                    );

                detalleCommand.Parameters
                    .AddWithValue(
                        "@idSolicitud",
                        idSolicitud
                    );

                await using var reader =
                    await detalleCommand
                        .ExecuteReaderAsync();

                if (!await reader.ReadAsync())
                {
                    await reader.CloseAsync();
                    await transaction.RollbackAsync();

                    return new ResultadoSurtidoSolicitud
                    {
                        Exitoso = false,
                        Codigo =
                            "DETALLE_NO_EXISTE",
                        Mensaje =
                            "El material no pertenece a la solicitud indicada."
                    };
                }

                cantidadSolicitada =
                    reader.GetDecimal(
                        "cantidad_solicitada"
                    );

                cantidadSurtida =
                    reader.GetDecimal(
                        "cantidad_surtida"
                    );
            }

            if (
                cantidad <= 0 ||
                cantidad != decimal.Truncate(cantidad)
            )
            {
                await transaction.RollbackAsync();

                return new ResultadoSurtidoSolicitud
                {
                    Exitoso = false,
                    Codigo =
                        "CANTIDAD_INVALIDA",
                    Mensaje =
                        "La cantidad surtida debe ser un numero entero mayor que cero."
                };
            }

            var cantidadPendiente =
                cantidadSolicitada -
                cantidadSurtida;

            if (cantidadPendiente <= 0)
            {
                await transaction.RollbackAsync();

                return new ResultadoSurtidoSolicitud
                {
                    Exitoso = false,
                    Codigo =
                        "DETALLE_COMPLETADO",
                    Mensaje =
                        "El material ya fue surtido completamente."
                };
            }

            if (cantidad > cantidadPendiente)
            {
                await transaction.RollbackAsync();

                return new ResultadoSurtidoSolicitud
                {
                    Exitoso = false,
                    Codigo =
                        "CANTIDAD_EXCEDE_PENDIENTE",
                    Mensaje =
                        $"La cantidad pendiente es {cantidadPendiente}."
                };
            }

            await using (
                var actualizarDetalleCommand =
                    connection.CreateCommand()
            )
            {
                actualizarDetalleCommand.Transaction =
                    transaction;

                actualizarDetalleCommand.CommandText = """
                UPDATE solicitud_detalle
                SET cantidad_surtida =
                    cantidad_surtida + @cantidad
                WHERE id_detalle = @idDetalle
                  AND id_solicitud = @idSolicitud;
                """;

                actualizarDetalleCommand.Parameters
                    .AddWithValue(
                        "@cantidad",
                        cantidad
                    );

                actualizarDetalleCommand.Parameters
                    .AddWithValue(
                        "@idDetalle",
                        idDetalle
                    );

                actualizarDetalleCommand.Parameters
                    .AddWithValue(
                        "@idSolicitud",
                        idSolicitud
                    );

                await actualizarDetalleCommand
                    .ExecuteNonQueryAsync();
            }

            // Registra el surtido para saber que linea pidio
            // material faltante y cuanto se surtio.
            await using (
                var registroCommand =
                    connection.CreateCommand()
            )
            {
                registroCommand.Transaction =
                    transaction;

                registroCommand.CommandText = """
                INSERT INTO solicitud_surtido_registro
                (
                    id_solicitud,
                    id_detalle,
                    id_proyecto,
                    id_familia,
                    id_estacion,
                    id_material,
                    numero_parte_material,
                    descripcion_material,
                    nombre_proyecto,
                    nombre_familia,
                    nombre_estacion,
                    cantidad_solicitada,
                    cantidad_surtida,
                    cantidad_bolsas,
                    id_usuario,
                    fecha_surtido
                )
                SELECT
                    s.id_solicitud,
                    sd.id_detalle,
                    s.id_proyecto,
                    s.id_familia,
                    COALESCE(
                        sd.id_estacion,
                        s.id_estacion
                    ),
                    sd.id_material,
                    m.numero_parte_material,
                    m.descripcion,
                    s.nombre_proyecto_historico,
                    s.nombre_familia_historico,
                    s.nombre_estacion_historico,
                    sd.cantidad_solicitada,
                    @cantidad,
                    sd.cantidad_bolsas,
                    @idUsuario,
                    @fechaSurtido
                FROM solicitudes s
                INNER JOIN solicitud_detalle sd
                    ON sd.id_solicitud = s.id_solicitud
                    AND sd.id_detalle = @idDetalle
                LEFT JOIN materiales m
                    ON m.id_material = sd.id_material
                WHERE s.id_solicitud = @idSolicitud;
                """;

                registroCommand.Parameters
                    .AddWithValue(
                        "@cantidad",
                        cantidad
                    );

                registroCommand.Parameters
                    .AddWithValue(
                        "@idUsuario",
                        idUsuario
                    );

                registroCommand.Parameters
                    .AddWithValue(
                        "@fechaSurtido",
                        DateTime.Now
                    );

                registroCommand.Parameters
                    .AddWithValue(
                        "@idDetalle",
                        idDetalle
                    );

                registroCommand.Parameters
                    .AddWithValue(
                        "@idSolicitud",
                        idSolicitud
                    );

                try
                {
                    await registroCommand
                        .ExecuteNonQueryAsync();
                }
                catch (MySqlException ex) when (
                    ex.Number == 1146)
                {
                    // La tabla solicitud_surtido_registro aun
                    // no existe. Se omite el registro de
                    // trazabilidad sin afectar el surtido.
                }
            }

            decimal totalSolicitado;
            decimal totalSurtido;

            await using (
                var totalesCommand =
                    connection.CreateCommand()
            )
            {
                totalesCommand.Transaction =
                    transaction;

                totalesCommand.CommandText = """
                SELECT
                    COALESCE(
                        SUM(cantidad_solicitada),
                        0
                    ) AS total_solicitado,
                    COALESCE(
                        SUM(cantidad_surtida),
                        0
                    ) AS total_surtido
                FROM solicitud_detalle
                WHERE id_solicitud = @idSolicitud;
                """;

                totalesCommand.Parameters
                    .AddWithValue(
                        "@idSolicitud",
                        idSolicitud
                    );

                await using var reader =
                    await totalesCommand
                        .ExecuteReaderAsync();

                await reader.ReadAsync();

                totalSolicitado =
                    reader.GetDecimal(
                        "total_solicitado"
                    );

                totalSurtido =
                    reader.GetDecimal(
                        "total_surtido"
                    );
            }

            var nombreNuevoEstado =
                totalSurtido >= totalSolicitado
                    ? "Surtida"
                    : "Parcial";

            int idNuevoEstado;

            await using (
                var estadoCommand =
                    connection.CreateCommand()
            )
            {
                estadoCommand.Transaction =
                    transaction;

                estadoCommand.CommandText = """
                SELECT id_estado
                FROM estado_solicitud
                WHERE nombre = @nombreEstado
                  AND activo = TRUE
                LIMIT 1;
                """;

                estadoCommand.Parameters
                    .AddWithValue(
                        "@nombreEstado",
                        nombreNuevoEstado
                    );

                var resultado =
                    await estadoCommand
                        .ExecuteScalarAsync();

                if (
                    resultado is null ||
                    resultado is DBNull
                )
                {
                    throw new InvalidOperationException(
                        $"No existe el estado activo {nombreNuevoEstado}."
                    );
                }

                idNuevoEstado =
                    Convert.ToInt32(resultado);
            }

            await using (
                var actualizarSolicitudCommand =
                    connection.CreateCommand()
            )
            {
                actualizarSolicitudCommand.Transaction =
                    transaction;

                actualizarSolicitudCommand.CommandText = """
                UPDATE solicitudes
                SET id_estado = @idEstado
                WHERE id_solicitud = @idSolicitud;
                """;

                actualizarSolicitudCommand.Parameters
                    .AddWithValue(
                        "@idEstado",
                        idNuevoEstado
                    );

                actualizarSolicitudCommand.Parameters
                    .AddWithValue(
                        "@idSolicitud",
                        idSolicitud
                    );

                await actualizarSolicitudCommand
                    .ExecuteNonQueryAsync();
            }

            await transaction.CommitAsync();

            var solicitudActualizada =
                await ObtenerPorIdAsync(
                    idSolicitud
                );

            return new ResultadoSurtidoSolicitud
            {
                Exitoso = true,
                Codigo =
                    "SURTIDO_CORRECTO",
                Mensaje =
                    "La cantidad surtida se registrocorrectamente.",
                Solicitud =
                    solicitudActualizada
            };
        }
        catch
        {
            await transaction.RollbackAsync();
            throw;
        }
    }
    // Elimina un material no surtido de una solicitud.
    public async Task<(bool Exitoso, string Codigo, string Mensaje, Solicitud? Solicitud)>
        EliminarDetalleAsync(
            long idSolicitud,
            long idDetalle)
    {
        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var transaction =
            await connection.BeginTransactionAsync();

        try
        {
            await using var detalleCommand =
                connection.CreateCommand();

            detalleCommand.Transaction =
                transaction;

            detalleCommand.CommandText = """
            SELECT cantidad_surtida
            FROM solicitud_detalle
            WHERE id_solicitud = @idSolicitud
              AND id_detalle = @idDetalle
            FOR UPDATE;
            """;

            detalleCommand.Parameters.AddWithValue(
                "@idSolicitud",
                idSolicitud
            );

            detalleCommand.Parameters.AddWithValue(
                "@idDetalle",
                idDetalle
            );

            var cantidadSurtidaResultado =
                await detalleCommand.ExecuteScalarAsync();

            if (
                cantidadSurtidaResultado is null ||
                cantidadSurtidaResultado is DBNull
            )
            {
                await transaction.RollbackAsync();

                return (
                    false,
                    "DETALLE_NO_EXISTE",
                    "El material no pertenece a la solicitud.",
                    null
                );
            }

            var cantidadSurtida =
                Convert.ToDecimal(
                    cantidadSurtidaResultado
                );

            if (cantidadSurtida > 0)
            {
                await transaction.RollbackAsync();

                return (
                    false,
                    "MATERIAL_SURTIDO",
                    "No se puede eliminar un material que ya tiene cantidad surtida.",
                    null
                );
            }

            await using var contarCommand =
                connection.CreateCommand();

            contarCommand.Transaction =
                transaction;

            contarCommand.CommandText = """
            SELECT COUNT(*)
            FROM solicitud_detalle
            WHERE id_solicitud = @idSolicitud;
            """;

            contarCommand.Parameters.AddWithValue(
                "@idSolicitud",
                idSolicitud
            );

            var totalMateriales =
                Convert.ToInt32(
                    await contarCommand.ExecuteScalarAsync()
                );

            if (totalMateriales <= 1)
            {
                await transaction.RollbackAsync();

                return (
                    false,
                    "ULTIMO_MATERIAL",
                    "No puedes eliminar el ultimo material. Cancela la solicitud completa.",
                    null
                );
            }

            await using var eliminarCommand =
                connection.CreateCommand();

            eliminarCommand.Transaction =
                transaction;

            eliminarCommand.CommandText = """
            DELETE FROM solicitud_detalle
            WHERE id_solicitud = @idSolicitud
              AND id_detalle = @idDetalle;
            """;

            eliminarCommand.Parameters.AddWithValue(
                "@idSolicitud",
                idSolicitud
            );

            eliminarCommand.Parameters.AddWithValue(
                "@idDetalle",
                idDetalle
            );

            await eliminarCommand.ExecuteNonQueryAsync();

            await transaction.CommitAsync();

            var solicitudActualizada =
                await ObtenerPorIdAsync(
                    idSolicitud
                );

            return (
                true,
                "MATERIAL_ELIMINADO",
                "El material fue eliminado de la solicitud.",
                solicitudActualizada
            );
        }
        catch
        {
            await transaction.RollbackAsync();
            throw;
        }
    }

    // Obtiene los materiales incluidos en una solicitud.
    private async Task<List<SolicitudDetalle>>
        ObtenerDetallesAsync(
            long idSolicitud)
    {
        var detalles =
            new List<SolicitudDetalle>();

        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();
        command.CommandText = """
    SELECT
        sd.id_detalle,
        sd.id_solicitud,
        sd.id_material,

        sd.id_bom_detalle,
        sd.id_arnes,
        a.numero_parte_arnes
            AS numero_arnes,

        sd.id_estacion,
        e.nombre
            AS nombre_estacion,

            sd.requiere_cantidad,
            sd.cantidad_bolsas,
            sd.std_pack_historico,

        m.numero_parte_material,

        m.descripcion
            AS descripcion_material,

        m.unidad_medida,
        m.tipo_empaque,
        m.std_pack,

        sd.cantidad_solicitada,
        sd.cantidad_surtida

    FROM solicitud_detalle AS sd

    INNER JOIN materiales AS m
        ON m.id_material =
           sd.id_material

    LEFT JOIN arneses AS a
        ON a.id_arnes =
           sd.id_arnes

    LEFT JOIN estaciones AS e
        ON e.id_estacion =
           sd.id_estacion

    WHERE sd.id_solicitud =
          @idSolicitud

    ORDER BY
        m.numero_parte_material,
        sd.id_detalle;
    """;

        command.Parameters.AddWithValue(
            "@idSolicitud",
            idSolicitud
        );

        await using var reader =
            await command.ExecuteReaderAsync();

        while (await reader.ReadAsync())
        {
            detalles.Add(
                MapearDetalle(reader)
            );
        }

        return detalles;
    }

    // Define la consulta del encabezado de solicitudes.
    private static string CrearConsultaEncabezado()
    {
        return """
        SELECT
            s.id_solicitud,
            s.id_estado,
            es.nombre AS nombre_estado,
            es.color AS color_estado,
            s.fecha_solicitud,

            s.id_proyecto,
            COALESCE(
                p.nombre,
                s.nombre_proyecto_historico,
                'Proyecto eliminado'
            ) AS nombre_proyecto,

            s.id_familia,
            COALESCE(
                f.nombre,
                s.nombre_familia_historico,
                'Familia eliminada'
            ) AS nombre_familia,

            s.id_estacion,
            COALESCE(
                e.nombre,
                s.nombre_estacion_historico,
                'Estacion eliminada'
            ) AS nombre_estacion,

            s.usuario_solicitud,
            u.nombre AS nombre_usuario_solicitud,
            s.origen_solicitud

        FROM solicitudes AS s

        INNER JOIN estado_solicitud AS es
            ON es.id_estado = s.id_estado

        LEFT JOIN proyectos AS p
            ON p.id_proyecto = s.id_proyecto

        LEFT JOIN familias AS f
            ON f.id_familia = s.id_familia

        LEFT JOIN estaciones AS e
            ON e.id_estacion = s.id_estacion

        INNER JOIN usuarios AS u
            ON u.id_usuario = s.usuario_solicitud
        """;
    }

    // Convierte una fila de MySQL en una solicitud.
    private static Solicitud MapearSolicitud(
        MySqlDataReader reader)
    {
        return new Solicitud
        {
            IdSolicitud =
                reader.GetInt64("id_solicitud"),

            IdEstado =
                Convert.ToInt32(reader["id_estado"]),

            NombreEstado =
                reader.GetString("nombre_estado"),

            ColorEstado = reader.IsDBNull(
                reader.GetOrdinal("color_estado")
            )
                ? null
                : reader.GetString("color_estado"),

            FechaSolicitud =
                reader.GetDateTime("fecha_solicitud"),

            IdProyecto = reader.IsDBNull(
                reader.GetOrdinal("id_proyecto")
            )
            ? null
                : Convert.ToInt32(reader["id_proyecto"]),

            NombreProyecto =
                 reader.GetString("nombre_proyecto"),

            IdFamilia = reader.IsDBNull(
                 reader.GetOrdinal("id_familia")
            )
            ? null
                : Convert.ToInt32(reader["id_familia"]),

            NombreFamilia =
             reader.GetString("nombre_familia"),

            IdEstacion = reader.IsDBNull(
             reader.GetOrdinal("id_estacion")
            )
            ? null
            : Convert.ToInt32(reader["id_estacion"]),

            NombreEstacion =
    reader.GetString("nombre_estacion"),


            IdUsuarioSolicitud =
                Convert.ToInt32(reader["usuario_solicitud"]),

            NombreUsuarioSolicitud =
                reader.GetString(
                    "nombre_usuario_solicitud"
                ),

            OrigenSolicitud =
                reader.GetString("origen_solicitud")
        };
    }
    // Convierte una fila de MySQL en un detalle.
    private static SolicitudDetalle MapearDetalle(
        MySqlDataReader reader)
    {
        return new SolicitudDetalle
        {
            IdDetalle =
                reader.GetInt64(
                    "id_detalle"
                ),

            IdSolicitud =
                reader.GetInt64(
                    "id_solicitud"
                ),

            IdMaterial =
                reader.GetInt32(
                    "id_material"
                ),

            IdBomDetalle =
                reader.IsDBNull(
                    reader.GetOrdinal(
                        "id_bom_detalle"
                    )
                )
                    ? null
                    : reader.GetInt64(
                        "id_bom_detalle"
                    ),

            IdArnes =
                reader.IsDBNull(
                    reader.GetOrdinal(
                        "id_arnes"
                    )
                )
                    ? null
                    : reader.GetInt32(
                        "id_arnes"
                    ),

            NumeroArnes =
                reader.IsDBNull(
                    reader.GetOrdinal(
                        "numero_arnes"
                    )
                )
                    ? null
                    : reader.GetString(
                        "numero_arnes"
                    ),

            IdEstacion =
                reader.IsDBNull(
                    reader.GetOrdinal(
                        "id_estacion"
                    )
                )
                    ? null
                    : reader.GetInt32(
                        "id_estacion"
                    ),

            NombreEstacion =
                reader.IsDBNull(
                    reader.GetOrdinal(
                        "nombre_estacion"
                    )
                )
                    ? null
                    : reader.GetString(
                        "nombre_estacion"
                    ),
    RequiereCantidad =
        reader.GetBoolean(
            "requiere_cantidad"
    ),

    CantidadBolsas =
        reader.IsDBNull(
            reader.GetOrdinal(
                "cantidad_bolsas"
        )
    )
        ? null
        : reader.GetInt32(
            "cantidad_bolsas"
        ),

            StdPackHistorico =
    reader.IsDBNull(
        reader.GetOrdinal(
            "std_pack_historico"
        )
    )
        ? null
        : reader.GetDecimal(
            "std_pack_historico"
        ),

            NumeroParteMaterial =
                reader.GetString(
                    "numero_parte_material"
                ),

            DescripcionMaterial =
                reader.GetString(
                    "descripcion_material"
                ),

            UnidadMedida =
                reader.IsDBNull(
                    reader.GetOrdinal(
                        "unidad_medida"
                    )
                )
                    ? null
                    : reader.GetString(
                        "unidad_medida"
                    ),

            TipoEmpaque =
                reader.IsDBNull(
                    reader.GetOrdinal(
                        "tipo_empaque"
                    )
                )
                    ? null
                    : reader.GetString(
                        "tipo_empaque"
                    ),

            StdPack =
                reader.IsDBNull(
                    reader.GetOrdinal(
                        "std_pack"
                    )
                )
                    ? null
                    : reader.GetDecimal(
                        "std_pack"
                    ),

            CantidadSolicitada =
                reader.GetDecimal(
                    "cantidad_solicitada"
                ),

            CantidadSurtida =
                reader.GetDecimal(
                    "cantidad_surtida"
                )
        };
    }

    // Lista los registros de surtido (material faltante)
    // con filtros opcionales por estacion y rango de fechas.
    public async Task<List<RegistroSurtidoSolicitudDto>>
        ObtenerRegistrosSurtidoAsync(
            int? idEstacion,
            DateTime? desde,
            DateTime? hasta)
    {
        var registros =
            new List<RegistroSurtidoSolicitudDto>();

        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText = """
            SELECT
                id_registro,
                id_solicitud,
                id_detalle,
                id_proyecto,
                id_familia,
                id_estacion,
                id_material,
                numero_parte_material,
                descripcion_material,
                nombre_proyecto,
                nombre_familia,
                nombre_estacion,
                cantidad_solicitada,
                cantidad_surtida,
                cantidad_bolsas,
                id_usuario,
                fecha_surtido
            FROM solicitud_surtido_registro
            WHERE (@idEstacion IS NULL
                OR id_estacion = @idEstacion)
              AND (@desde IS NULL
                OR fecha_surtido >= @desde)
              AND (@hasta IS NULL
                OR fecha_surtido <= @hasta)
            ORDER BY fecha_surtido DESC;
        """;

        command.Parameters.AddWithValue(
            "@idEstacion",
            idEstacion.HasValue
                ? idEstacion.Value
                : DBNull.Value
        );

        command.Parameters.AddWithValue(
            "@desde",
            desde.HasValue
                ? desde.Value
                : DBNull.Value
        );

        command.Parameters.AddWithValue(
            "@hasta",
            hasta.HasValue
                ? hasta.Value
                : DBNull.Value
        );

        await using var reader =
            await command.ExecuteReaderAsync();

        while (await reader.ReadAsync())
        {
            registros.Add(
                new RegistroSurtidoSolicitudDto
                {
                    IdRegistro =
                        reader.GetInt64("id_registro"),

                    IdSolicitud =
                        reader.GetInt64("id_solicitud"),

                    IdDetalle =
                        reader.GetInt64("id_detalle"),

                    IdProyecto =
                        Convert.IsDBNull(reader["id_proyecto"])
                            ? null
                            : Convert.ToInt32(reader["id_proyecto"]),

                    IdFamilia =
                        Convert.IsDBNull(reader["id_familia"])
                            ? null
                            : Convert.ToInt32(reader["id_familia"]),

                    IdEstacion =
                        Convert.IsDBNull(reader["id_estacion"])
                            ? null
                            : Convert.ToInt32(reader["id_estacion"]),

                    IdMaterial =
                        Convert.IsDBNull(reader["id_material"])
                            ? null
                            : Convert.ToInt32(reader["id_material"]),

                    NumeroParteMaterial =
                        Convert.IsDBNull(reader["numero_parte_material"])
                            ? null
                            : reader.GetString("numero_parte_material"),

                    DescripcionMaterial =
                        Convert.IsDBNull(reader["descripcion_material"])
                            ? null
                            : reader.GetString("descripcion_material"),

                    NombreProyecto =
                        Convert.IsDBNull(reader["nombre_proyecto"])
                            ? null
                            : reader.GetString("nombre_proyecto"),

                    NombreFamilia =
                        Convert.IsDBNull(reader["nombre_familia"])
                            ? null
                            : reader.GetString("nombre_familia"),

                    NombreEstacion =
                        Convert.IsDBNull(reader["nombre_estacion"])
                            ? null
                            : reader.GetString("nombre_estacion"),

                    CantidadSolicitada =
                        reader.GetDecimal("cantidad_solicitada"),

                    CantidadSurtida =
                        reader.GetDecimal("cantidad_surtida"),

                    CantidadBolsas =
                        Convert.IsDBNull(reader["cantidad_bolsas"])
                            ? null
                            : Convert.ToInt32(reader["cantidad_bolsas"]),

                    IdUsuario =
                        Convert.IsDBNull(reader["id_usuario"])
                            ? null
                            : Convert.ToInt32(reader["id_usuario"]),

                    FechaSurtido =
                        reader.GetDateTime("fecha_surtido")
                }
            );
        }

        return registros;
    }

}