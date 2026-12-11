using MySqlConnector;
using SistemaAlmacen.Api.Data;

namespace SistemaAlmacen.Api.Features.PlanDiario;

// Plan diario de surtido: calcula materiales/kit del dia, aplica
// escaneos (consumos), reporta incidencias y arma la secuencia.
// La posposicion/desbloqueo vive en PlanDiarioPosposicionRepository.
public sealed partial class PlanDiarioRepository
{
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
                    "SIN RECIBIR. El serial no existe en PICS, aún no ha sido recibido o ya fue consumido."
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

                p.id_proyecto,

                f.id_familia,

                b.id_bom,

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

                -- Excluir materiales DMY (aplica a todas las familias)
                AND UPPER(TRIM(COALESCE(m.descripcion, ''))) NOT LIKE '%DMY%'
                AND UPPER(TRIM(COALESCE(m.numero_parte_material, ''))) NOT LIKE '%DMY%'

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
                    "El arnes estÃ¡ inactivo u obsoleto y no puede surtirse."
            };
        }

        var idMaterialPlan =
            reader.GetInt32(
                "id_material"
            );

        var idProyecto =
            reader.GetInt32(
                "id_proyecto"
            );

        var idFamilia =
            reader.GetInt32(
                "id_familia"
            );

        var idBom =
            reader.GetInt32(
                "id_bom"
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
            "@idBom",
            idBom
        );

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
                    "El plan diario de este material ya estÃ¡ completo.",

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
                    "El plan diario de este material ya estÃ¡ completo.",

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

        // Solo valida. TodavÃ­a no descuenta
        // ni registra informaciÃ³n.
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

            if (rol != "ADMINISTRADOR" && rol != "SUPERVISOR")
            {
                return CrearError(
                    "El modo de prueba estÃ¡ disponible "
                    + "Ãºnicamente para Administrador o Supervisor."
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

                    -- Excluir materiales DMY (aplica a todas las familias)
                    AND UPPER(TRIM(COALESCE(m.descripcion, ''))) NOT LIKE '%DMY%'
                    AND UPPER(TRIM(COALESCE(m.numero_parte_material, ''))) NOT LIKE '%DMY%'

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
                        "El serial no existe en PICS o está pendiente de recepción (SIN RECIBIR)."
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


            // Busca y bloquea el renglÃ³n seleccionado
            // del plan diario.
            await using (
                var planCommand =
                    connection.CreateCommand()
            )
            {
                planCommand.Transaction =
                    transaction;

                planCommand.CommandText = """
                WITH arnes_actual AS (
                    SELECT
                        a.id_arnes,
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
                    WHERE a.id_arnes = (
                        SELECT b.id_arnes
                        FROM bom b
                        WHERE b.id_bom = (
                            SELECT bd.id_bom
                            FROM bom_detalle bd
                            WHERE bd.id_detalle = @idBomDetalle
                        )
                        LIMIT 1
                    )
                ),
                mrp_ranked AS (
                    SELECT
                        r.numero_material,
                        r.cantidad_requerida AS reqd_qty,
                        ROW_NUMBER() OVER (
                            PARTITION BY r.numero_material
                            ORDER BY
                                CASE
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
                      AND NULLIF(TRIM(r.familia), '') IS NOT NULL
                      AND (
                            UPPER(TRIM(r.familia)) =
                                UPPER(TRIM(act.numero_parte_arnes))
                            OR UPPER(TRIM(act.familia)) =
                                UPPER(TRIM(CONCAT(
                                    r.familia,
                                    ' ',
                                    act.arnes_4d
                                )))
                            OR UPPER(TRIM(act.familia)) LIKE
                                CONCAT(
                                    UPPER(TRIM(r.familia)),
                                    '%'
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
                )
                SELECT
                psa.id_plan_semanal,
                a.id_arnes,
                b.id_bom,
                bd.id_material,

                COALESCE(
                    reqd.reqd_qty,
                    bqr.reqd_qty,
                    0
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

                LEFT JOIN mrp_ranked AS reqd
                    ON reqd.rn = 1
                    AND UPPER(TRIM(reqd.numero_material)) =
                        UPPER(TRIM(m.numero_parte_material))

                LEFT JOIN bom_qty_reqd AS bqr
                    ON bqr.bom_qty = bd.cantidad_requerida

                INNER JOIN plan_semanal_arnes psa
                    ON psa.id_arnes =
                    a.id_arnes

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

                  -- Excluir materiales DMY (aplica a todas las familias)
                  AND UPPER(TRIM(COALESCE(m.descripcion, ''))) NOT LIKE '%DMY%'
                  AND UPPER(TRIM(COALESCE(m.numero_parte_material, ''))) NOT LIKE '%DMY%'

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

                planCommand.Parameters.AddWithValue(
                    "@fechaProduccion",
                    fechaProduccion
                );

                await using var reader =
                    await planCommand
                        .ExecuteReaderAsync();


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

            // Calcula cuÃ¡nto se consumiohoy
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

            if (pendienteAntesDeLinea <= 0)
            {
                await transaction.RollbackAsync();

                return CrearError(
                    "El plan diario de este material ya estÃ¡ completo."
                );
            }

            // Por ahora se inicializan en cero.
            // El inventario de lÃ­nea se aplicarÃ¡ fÃ­sicamente
            // despues de obtener el requerimiento MRP.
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
            // MRP vigente con el Due Date mÃ¡s antiguo.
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
            // fÃ­sicamente en lÃ­nea contra el pendiente.
            if (
                inventarioLinea > 0 &&
                pendientePlan > 0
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

                    await using var reader =
                        await consultarLineaCommand
                            .ExecuteReaderAsync();

                    if (!await reader.ReadAsync())
                    {
                        throw new InvalidOperationException(
                            "No se pudo obtener el inventario en lÃ­nea."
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
                // del saldo fÃ­sico de lÃ­nea.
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
                            "El saldo en lÃ­nea cambiodurante la aplicaciÃ³n."
                        );
                    }
                }

                // Registra la cantidad de lÃ­nea aplicada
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
                // del inventario de lÃ­nea.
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
                            "Excedente en lÃ­nea aplicado al pendiente del plan diario."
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

                                await transaction.CommitAsync();

                return new ResultadoEscaneoDto
                {
                    Exitoso = true,

                    Mensaje =
                        $"Plan cubierto con material en lÃ­nea. " +
                        $"Aplicado: {cantidadAplicadaLinea:N0} | " +
                        $"Restante en lÃ­nea: {saldoLineaDespuesAplicacion:N0}.",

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

            // La caja completa sale fÃ­sicamente
            // del almacen hacia la lÃ­nea.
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

            // El resto de la caja queda fÃ­sicamente
            // disponible en la lÃ­nea.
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
                        "La cantidad del kit cambiodurante el escaneo."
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

                await insertarCommand
                    .ExecuteNonQueryAsync();

                idConsumo =
                    insertarCommand.LastInsertedId;
            }
            // Acumula el excedente fÃ­sico que quedÃ³
            // disponible bajo responsabilidad de lÃ­nea.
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

                // Crea el registro de inventario en lÃ­nea
                // si todavÃ­a no existe.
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

                    await using var reader =
                    await consultarInventarioCommand
                        .ExecuteReaderAsync();

                    if (!await reader.ReadAsync())
                    {
                        throw new InvalidOperationException(
                            "No se pudo obtener el inventario en lÃ­nea."
                        );
                    }

                    idInventarioLinea = reader.GetInt64("id_inventario_linea");

                    saldoAnteriorLinea = reader.GetDecimal("cantidad_disponible");
                }

                var saldoNuevoLinea = saldoAnteriorLinea + cantidadExcedenteLinea;

                saldoFinalLinea = saldoNuevoLinea;

                // Actualiza el saldo acumulado
                // disponible fÃ­sicamente en lÃ­nea.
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
                            "El saldo en lÃ­nea cambiodurante el surtido."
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

                Mensaje = $"Plan: {planDiario:N0} | " + $"Aplicado desde lÃ­nea: {cantidadAplicadaLinea:N0} | " + $"Surtido desde PICS: {cantidadConsumir:N0} | " +
                $"Plan restante: {nuevoPendiente:N0} | " + $"Restante en lÃ­nea: {saldoFinalLinea:N0}.",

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

        catch (Exception)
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

    // Obtiene los dÃ­as hÃ¡biles del MRP vigente
    // y los cruza con la existencia actual de PICS.
}

public sealed partial class PlanDiarioRepository
{
    // Revierte el ltimo escaneo registrado para un material
    // del plan diario: restaura inventario_lnea y material_kit,
    // y elimina los registros de consumo y movimiento.
    public async Task<ResultadoDeshacerEscaneoDto>
        DeshacerUltimoConsumoAsync(
            DeshacerEscaneoDto request)
    {
        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var transaction =
            await connection.BeginTransactionAsync();

        try
        {
            // Busca el ltimo consumo no revertido para este material y fecha.
            await using var buscarCmd =
                connection.CreateCommand();

            buscarCmd.Transaction = transaction;
            buscarCmd.CommandTimeout = 30;
            buscarCmd.CommandText = """
                SELECT
                    pc.id_consumo,
                    pc.serial_kit,
                    pc.cantidad_consumida,
                    pc.cantidad_aplicada_linea,
                    pc.id_material,
                    pc.id_material_kit,
                    pc.id_proyecto,
                    pc.id_familia,
                    bd.id_bom
                FROM plan_diario_consumos pc
                INNER JOIN bom_detalle bd
                    ON bd.id_detalle = pc.id_bom_detalle
                WHERE pc.id_bom_detalle = @idBomDetalle
                  AND pc.fecha_produccion = @fechaProduccion
                ORDER BY pc.fecha_consumo DESC
                LIMIT 1;
                """;

            buscarCmd.Parameters.AddWithValue(
                "@idBomDetalle",
                request.IdBomDetalle
            );

            buscarCmd.Parameters.AddWithValue(
                "@fechaProduccion",
                request.FechaSurtido.Date
            );

            await using var reader =
                await buscarCmd.ExecuteReaderAsync();

            if (!await reader.ReadAsync())
            {
                await transaction.RollbackAsync();

                return new ResultadoDeshacerEscaneoDto
                {
                    Exitoso = false,
                    Mensaje = "No hay consumo registrado para revertir en este material y fecha.",
                    IdBomDetalle = request.IdBomDetalle
                };
            }

            long idConsumo =
                Convert.ToInt64(reader["id_consumo"]);

            string serialKit =
                Convert.ToString(reader["serial_kit"]) ?? string.Empty;

            decimal cantidadConsumida =
                Convert.ToDecimal(reader["cantidad_consumida"]);

            decimal cantidadAplicadaLinea =
                Convert.ToDecimal(reader["cantidad_aplicada_linea"]);

            int idMaterial =
                Convert.ToInt32(reader["id_material"]);

            int idProyecto =
                Convert.ToInt32(reader["id_proyecto"]);

            int idFamilia =
                Convert.ToInt32(reader["id_familia"]);

            long? idMaterialKit =
                reader.IsDBNull(reader.GetOrdinal("id_material_kit"))
                    ? null
                    : (long?)Convert.ToInt64(reader["id_material_kit"]);

            long? idBom =
                reader.IsDBNull(reader.GetOrdinal("id_bom"))
                    ? null
                    : (long?)Convert.ToInt64(reader["id_bom"]);

            await reader.CloseAsync();

            // Encuentra el inventario de línea asociado.
            long idInventarioLinea;
            decimal saldoAnteriorLinea;

            await using var lineaCmd =
                connection.CreateCommand();

            lineaCmd.Transaction = transaction;
            lineaCmd.CommandTimeout = 30;

            if (idBom.HasValue)
            {
                lineaCmd.CommandText = """
                    SELECT
                        il.id_inventario_linea,
                        il.cantidad_disponible
                    FROM inventario_linea il
                    WHERE il.id_proyecto = @idProyecto
                      AND il.id_familia = @idFamilia
                      AND il.id_bom = @idBom
                      AND il.id_material = @idMaterial
                    LIMIT 1;
                    """;

                lineaCmd.Parameters.AddWithValue(
                    "@idBom",
                    idBom.Value
                );
            }
            else
            {
                lineaCmd.CommandText = """
                    SELECT
                        il.id_inventario_linea,
                        il.cantidad_disponible
                    FROM inventario_linea il
                    WHERE il.id_proyecto = @idProyecto
                      AND il.id_familia = @idFamilia
                      AND il.id_material = @idMaterial
                    LIMIT 1;
                    """;
            }

            lineaCmd.Parameters.AddWithValue(
                "@idProyecto",
                idProyecto
            );

            lineaCmd.Parameters.AddWithValue(
                "@idFamilia",
                idFamilia
            );

            lineaCmd.Parameters.AddWithValue(
                "@idMaterial",
                idMaterial
            );

            await using var lineaReader =
                await lineaCmd.ExecuteReaderAsync();

            if (!await lineaReader.ReadAsync())
            {
                await lineaReader.CloseAsync();
                await transaction.RollbackAsync();

                return new ResultadoDeshacerEscaneoDto
                {
                    Exitoso = false,
                    Mensaje = "No se encontró el inventario de línea asociado al material.",
                    IdBomDetalle = request.IdBomDetalle
                };
            }

            idInventarioLinea =
                Convert.ToInt64(lineaReader["id_inventario_linea"]);

            saldoAnteriorLinea =
                Convert.ToDecimal(lineaReader["cantidad_disponible"]);

            await lineaReader.CloseAsync();

            decimal saldoNuevoLinea =
                saldoAnteriorLinea + cantidadAplicadaLinea;

            // Restaura el saldo de lnea.
            await using var restaurarLineaCmd =
                connection.CreateCommand();

            restaurarLineaCmd.Transaction = transaction;
            restaurarLineaCmd.CommandTimeout = 30;
            restaurarLineaCmd.CommandText = """
                UPDATE inventario_linea
                SET
                    cantidad_disponible = @saldoNuevo,
                    fecha_actualizacion = CURRENT_TIMESTAMP
                WHERE id_inventario_linea = @idInventarioLinea
                  AND cantidad_disponible = @saldoAnterior;
                """;

            restaurarLineaCmd.Parameters.AddWithValue(
                "@saldoNuevo",
                saldoNuevoLinea
            );

            restaurarLineaCmd.Parameters.AddWithValue(
                "@idInventarioLinea",
                idInventarioLinea
            );

            restaurarLineaCmd.Parameters.AddWithValue(
                "@saldoAnterior",
                saldoAnteriorLinea
            );

            var filasLinea =
                await restaurarLineaCmd.ExecuteNonQueryAsync();

            if (filasLinea != 1)
            {
                await transaction.RollbackAsync();

                return new ResultadoDeshacerEscaneoDto
                {
                    Exitoso = false,
                    Mensaje = "El saldo de lnea cambi durante la reversin.",
                    IdBomDetalle = request.IdBomDetalle
                };
            }

            // Registra el movimiento de reversin en lnea.
            await using var movimientoReversionCmd =
                connection.CreateCommand();

            movimientoReversionCmd.Transaction = transaction;
            movimientoReversionCmd.CommandTimeout = 30;
            movimientoReversionCmd.CommandText = """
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
                    'REVERSION_ESCANEO',
                    @cantidad,
                    @saldoAnterior,
                    @saldoNuevo,
                    @observaciones,
                    @idUsuario
                );
                """;

            movimientoReversionCmd.Parameters.AddWithValue(
                "@idInventarioLinea",
                idInventarioLinea
            );

            movimientoReversionCmd.Parameters.AddWithValue(
                "@fechaOperacion",
                request.FechaSurtido.Date
            );

            movimientoReversionCmd.Parameters.AddWithValue(
                "@idBomDetalle",
                request.IdBomDetalle
            );

            movimientoReversionCmd.Parameters.AddWithValue(
                "@idMaterialKit",
                (object?)idMaterialKit ?? DBNull.Value
            );

            movimientoReversionCmd.Parameters.AddWithValue(
                "@cantidad",
                cantidadAplicadaLinea
            );

            movimientoReversionCmd.Parameters.AddWithValue(
                "@saldoAnterior",
                saldoAnteriorLinea
            );

            movimientoReversionCmd.Parameters.AddWithValue(
                "@saldoNuevo",
                saldoNuevoLinea
            );

            movimientoReversionCmd.Parameters.AddWithValue(
                "@observaciones",
                $"Reversi\u00f3n de escaneo serial {serialKit}."
            );

            movimientoReversionCmd.Parameters.AddWithValue(
                "@idUsuario",
                request.IdUsuario
            );

            await movimientoReversionCmd.ExecuteNonQueryAsync();

            // Elimina el movimiento de aplicacin original de lnea.
            await using var eliminarMovimientoCmd =
                connection.CreateCommand();

            eliminarMovimientoCmd.Transaction = transaction;
            eliminarMovimientoCmd.CommandTimeout = 30;
            eliminarMovimientoCmd.CommandText = """
                DELETE FROM inventario_linea_movimientos
                WHERE id_inventario_linea = @idInventarioLinea
                  AND fecha_operacion = @fechaOperacion
                  AND id_bom_detalle = @idBomDetalle
                  AND tipo_movimiento = 'APLICACION_PLAN'
                  AND cantidad = @cantidad
                  AND id_usuario = @idUsuario
                LIMIT 1;
                """;

            eliminarMovimientoCmd.Parameters.AddWithValue(
                "@idInventarioLinea",
                idInventarioLinea
            );

            eliminarMovimientoCmd.Parameters.AddWithValue(
                "@fechaOperacion",
                request.FechaSurtido.Date
            );

            eliminarMovimientoCmd.Parameters.AddWithValue(
                "@idBomDetalle",
                request.IdBomDetalle
            );

            eliminarMovimientoCmd.Parameters.AddWithValue(
                "@cantidad",
                cantidadAplicadaLinea
            );

            eliminarMovimientoCmd.Parameters.AddWithValue(
                "@idUsuario",
                request.IdUsuario
            );

            await eliminarMovimientoCmd.ExecuteNonQueryAsync();

            // Restaura el stock del kit si aplica.
            if (idMaterialKit.HasValue)
            {
                await using var restaurarKitCmd =
                    connection.CreateCommand();

                restaurarKitCmd.Transaction = transaction;
                restaurarKitCmd.CommandTimeout = 30;
                restaurarKitCmd.CommandText = """
                    UPDATE material_kit
                    SET
                        cantidad_disponible = cantidad_disponible + @cantidad,
                        estado_kit = 'DISPONIBLE',
                        fecha_actualizacion = CURRENT_TIMESTAMP
                    WHERE id_material_kit = @idMaterialKit;
                    """;

                restaurarKitCmd.Parameters.AddWithValue(
                    "@cantidad",
                    cantidadConsumida
                );

                restaurarKitCmd.Parameters.AddWithValue(
                    "@idMaterialKit",
                    idMaterialKit.Value
                );

                await restaurarKitCmd.ExecuteNonQueryAsync();
            }

            // Elimina el registro de consumo original.
            await using var eliminarConsumoCmd =
                connection.CreateCommand();

            eliminarConsumoCmd.Transaction = transaction;
            eliminarConsumoCmd.CommandTimeout = 30;
            eliminarConsumoCmd.CommandText = """
                DELETE FROM plan_diario_consumos
                WHERE id_consumo = @idConsumo;
                """;

            eliminarConsumoCmd.Parameters.AddWithValue(
                "@idConsumo",
                idConsumo
            );

            await eliminarConsumoCmd.ExecuteNonQueryAsync();

            // Calcula el nuevo pendiente sumando consumos restantes.
            decimal nuevoPendiente = 0;

            await using var pendienteCmd =
                connection.CreateCommand();

            pendienteCmd.Transaction = transaction;
            pendienteCmd.CommandTimeout = 30;
            pendienteCmd.CommandText = """
                SELECT
                    COALESCE(
                        bd.plan_diario,
                        0
                    ) - COALESCE((
                        SELECT SUM(pc.cantidad_aplicada_linea)
                        FROM plan_diario_consumos pc
                        WHERE pc.id_bom_detalle = @idBomDetalle
                          AND pc.fecha_produccion = @fechaProduccion
                    ), 0) AS pendiente
                FROM bom_detalle bd
                WHERE bd.id_detalle = @idBomDetalle;
                """;

            pendienteCmd.Parameters.AddWithValue(
                "@idBomDetalle",
                request.IdBomDetalle
            );

            pendienteCmd.Parameters.AddWithValue(
                "@fechaProduccion",
                request.FechaSurtido.Date
            );

            var resultadoPendiente =
                await pendienteCmd.ExecuteScalarAsync();

            if (resultadoPendiente is not null &&
                resultadoPendiente is not DBNull)
            {
                nuevoPendiente = Convert.ToDecimal(resultadoPendiente);
                if (nuevoPendiente < 0) nuevoPendiente = 0;
            }

            await transaction.CommitAsync();

            return new ResultadoDeshacerEscaneoDto
            {
                Exitoso = true,
                Mensaje = $"Escaneo revertido. Serial {serialKit} deshacido.",
                IdBomDetalle = request.IdBomDetalle,
                SerialKitRevertido = serialKit,
                CantidadRevertida = cantidadAplicadaLinea,
                NuevoPendiente = nuevoPendiente,
                NuevoSaldoLinea = saldoNuevoLinea
            };
        }
        catch (Exception)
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
