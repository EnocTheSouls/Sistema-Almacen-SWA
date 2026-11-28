using MySqlConnector;
using SistemaAlmacen.Api.Data;

namespace SistemaAlmacen.Api.Features.PlanDiario;

// Plan diario de surtido: calcula materiales/kit del dia, aplica
// escaneos (consumos), reporta incidencias y arma la secuencia.
// La posposicion/desbloqueo vive en PlanDiarioPosposicionRepository.
public sealed partial class PlanDiarioRepository
{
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
                        "El material sÃ­ tiene un kit disponible en PICS. Escanea el serial correspondiente."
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

                Mensaje = "Material marcado como agotado. La incidencia quedÃ³ registrada.",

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
                "La cantidad manual debe ser un nÃºmero entero."
            );
        }

        // El escÃ¡ner puede convertir KITS... en SKITS...
        // Solo se elimina la S para ese patrÃ³n conocido.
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

                -- Excluir materiales DMY (aplica a todas las familias)
                AND UPPER(TRIM(COALESCE(m.descripcion, ''))) NOT LIKE '%DMY%'
                AND UPPER(TRIM(COALESCE(m.numero_parte_material, ''))) NOT LIKE '%DMY%'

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
            // un Serial Kit que sÃ­ existe.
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
                        "El cÃ³digo corresponde a un Serial Kit registrado. Utilice el escaneo normal."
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
                        ? "Caja identificada Ãºnicamente mediante serial alternativo. No se descontÃ³ inventario PICS."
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
        $"SelecciÃ³n manual registrada. Serial: {serialReferencia}. Cantidad reportada: {request.Cantidad:N0}. No se modificÃ³ el inventario PICS.",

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
