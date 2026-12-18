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
            request.FechaProduccion == default
                ? request.FechaSurtido.Date
                : request.FechaProduccion.Date;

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
                        "El material si­ tiene un kit disponible en PICS. Escanea el serial correspondiente."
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

                Mensaje = "Material marcado como agotado. La incidencia quedoregistrada.",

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
            request.FechaProduccion == default
                ? request.FechaSurtido.Date
                : request.FechaProduccion.Date;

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
                "La cantidad manual debe ser un numero entero."
            );
        }

        // El escaner puede convertir KITS... en SKITS...
        // Solo se elimina la S para ese patron conocido.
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
            // un Serial Kit que si­ existe.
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
                        "El codigo corresponde a un Serial Kit registrado. Utilice el escaneo normal."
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
                        ? "Caja identificada unicamente mediante serial alternativo. No se descontoinventario PICS."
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
        $"Seleccion manual registrada. Serial: {serialReferencia}. Cantidad reportada: {request.Cantidad:N0}. No se modificoel inventario PICS.",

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

        // El avance (totales/completados/porcentaje) cuenta
        // solo materiales tipo C, igual que la tabla del plan
        // (generic_code = 'C', sin cintas TP).
        var conPlanTipoC =
            conPlan
                .Where(m =>
                    string.Equals(
                        (m.GenericCode ?? string.Empty).Trim(),
                        "C",
                        StringComparison.OrdinalIgnoreCase
                    ) &&
                    !(m.Descripcion ?? string.Empty)
                        .Trim()
                        .ToUpperInvariant()
                        .StartsWith("TP")
                )
                .ToList();

        var totales =
            conPlanTipoC
                .Count(m => !m.SinKitPics);

        var completados =
            conPlanTipoC
                .Count(m =>
                    !m.SinKitPics &&
                    m.Pendiente <= 0
                );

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

        var faltantes =
            conPlan
                .Where(m => m.Pendiente > 0 && !m.SinKitPics)
                .ToList();

        var tipo =
            porcentaje >= 100
                ? "COMPLETO"
                : string.Equals(
                    request.Tipo,
                    "PARCIAL",
                    StringComparison.OrdinalIgnoreCase
                )
                    ? "PARCIAL"
                    : "COMPLETO";

        if (conPlan.Count == 0)
        {
            return new ResultadoCierrePlanDiarioDto
            {
                Exitoso = false,

                Mensaje =
                    "No hay materiales con plan diario para registrar.",

                MaterialesTotales = 0,

                MaterialesCompletados = 0,

                PorcentajeCompletado = 0m,

                Tipo = tipo,

                MaterialesFaltantes = 0
            };
        }

        if (
            tipo == "PARCIAL" &&
            completados == 0 &&
            conPlanTipoC.All(m => m.Consumido <= 0)
        )
        {
            return new ResultadoCierrePlanDiarioDto
            {
                Exitoso = false,

                Mensaje =
                    "No hay avance registrado para confirmar una entrega parcial.",

                MaterialesTotales = totales,

                MaterialesCompletados = completados,

                PorcentajeCompletado = porcentaje,

                Tipo = tipo,

                MaterialesFaltantes = faltantes.Count
            };
        }

        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var transaction =
            await connection.BeginTransactionAsync();

        // Registro previo del mismo plan/fecha: una entrega
        // parcial nunca sobreescribe un registro completo y,
        // si ya habia un parcial, solo se actualiza lo surtido
        // (avance tipo C, fecha y usuario).
        long? idExistente = null;
        var totalesExistentes = 0;
        var completadosExistentes = 0;
        var porcentajeExistente = 0m;

        await using (var buscarCommand =
            connection.CreateCommand())
        {
            buscarCommand.Transaction = transaction;

            buscarCommand.CommandText = """
                SELECT
                    id_completado,
                    materiales_totales,
                    materiales_completados,
                    porcentaje_completado
                FROM plan_diario_completado
                WHERE id_plan_semanal = @idPlanSemanal
                AND fecha_surtido = @fechaSurtido
                FOR UPDATE;
                """;

            buscarCommand.Parameters.AddWithValue(
                "@idPlanSemanal",
                idPlanSemanal
            );

            buscarCommand.Parameters.AddWithValue(
                "@fechaSurtido",
                request.FechaSurtido.Date
            );

            await using var lector =
                await buscarCommand.ExecuteReaderAsync();

            if (await lector.ReadAsync())
            {
                idExistente =
                    lector.GetInt64("id_completado");

                totalesExistentes =
                    lector.GetInt32("materiales_totales");

                completadosExistentes =
                    lector.GetInt32("materiales_completados");

                porcentajeExistente =
                    lector.GetDecimal("porcentaje_completado");
            }
        }

        if (
            idExistente.HasValue &&
            porcentajeExistente >= 100
        )
        {
            await transaction.RollbackAsync();

            return new ResultadoCierrePlanDiarioDto
            {
                Exitoso = false,

                Mensaje =
                    "Ya existe un registro completo para este plan y fecha. No se sobreescribió.",

                IdCompletado = idExistente.Value,

                MaterialesTotales = totalesExistentes,

                MaterialesCompletados = completadosExistentes,

                PorcentajeCompletado = porcentajeExistente,

                Tipo = "COMPLETO",

                MaterialesFaltantes = 0
            };
        }

        var existeRegistro =
            idExistente.HasValue;

        // Totales siempre tipo C: al reconfirmar un parcial
        // previo se corrige el avance global guardado antes
        // de este filtro.
        var totalesRegistro =
            totales;

        var completadosRegistro =
            completados;

        var porcentajeRegistro =
            porcentaje;

        await using var command =
            connection.CreateCommand();

        command.Transaction = transaction;

        command.CommandText = existeRegistro
            ? """
                UPDATE plan_diario_completado
                SET materiales_totales = @materialesTotales,
                    materiales_completados = @materialesCompletados,
                    porcentaje_completado = @porcentajeCompletado,
                    fecha_completado = @fechaCompletado,
                    id_usuario = @idUsuario
                WHERE id_completado = @idCompletado;
                """
            : """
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
            totalesRegistro
        );

        command.Parameters.AddWithValue(
            "@materialesCompletados",
            completadosRegistro
        );

        command.Parameters.AddWithValue(
            "@porcentajeCompletado",
            porcentajeRegistro
        );

        command.Parameters.AddWithValue(
            "@fechaCompletado",
            DateTime.Now
        );

        command.Parameters.AddWithValue(
            "@idUsuario",
            request.IdUsuario
        );

        if (existeRegistro)
        {
            command.Parameters.AddWithValue(
                "@idCompletado",
                idExistente!.Value
            );
        }

        await command.ExecuteNonQueryAsync();

        var idCompletado =
            existeRegistro
                ? idExistente!.Value
                : command.LastInsertedId;

        // Solo se retiran los faltantes que ya se surtieron;
        // el resto se actualiza abajo sin borrar el detalle.
        await using (var limpiarFaltantes =
            connection.CreateCommand())
        {
            limpiarFaltantes.Transaction = transaction;

            if (faltantes.Count == 0)
            {
                limpiarFaltantes.CommandText = """
                    DELETE FROM plan_diario_entrega_faltantes
                    WHERE id_completado = @idCompletado;
                    """;
            }
            else
            {
                var nombresParametros =
                    new List<string>();

                for (var i = 0; i < faltantes.Count; i++)
                {
                    var nombre =
                        $"@faltante{i}";

                    nombresParametros.Add(nombre);

                    limpiarFaltantes.Parameters.AddWithValue(
                        nombre,
                        faltantes[i].IdBomDetalle
                    );
                }

                limpiarFaltantes.CommandText =
                    "DELETE FROM plan_diario_entrega_faltantes " +
                    "WHERE id_completado = @idCompletado " +
                    "AND id_bom_detalle NOT IN (" +
                    string.Join(
                        ",",
                        nombresParametros
                    ) +
                    ");";
            }

            limpiarFaltantes.Parameters.AddWithValue(
                "@idCompletado",
                idCompletado
            );

            await limpiarFaltantes.ExecuteNonQueryAsync();
        }

        foreach (var faltante in faltantes)
        {
            // Si el faltante ya existia, solo se actualizan
            // sus cantidades (lo surtido/entregado).
            await using var actualizarCommand =
                connection.CreateCommand();

            actualizarCommand.Transaction = transaction;

            actualizarCommand.CommandText = """
                UPDATE plan_diario_entrega_faltantes
                SET id_material = @idMaterial,
                    numero_parte = @numeroParte,
                    descripcion = @descripcion,
                    plan_diario = @planDiario,
                    entregado = @entregado,
                    pendiente = @pendiente,
                    sobrante_en_linea = @sobranteEnLinea
                WHERE id_completado = @idCompletado
                AND id_bom_detalle = @idBomDetalle;
                """;

            actualizarCommand.Parameters.AddWithValue(
                "@idCompletado",
                idCompletado
            );

            actualizarCommand.Parameters.AddWithValue(
                "@idBomDetalle",
                faltante.IdBomDetalle
            );

            actualizarCommand.Parameters.AddWithValue(
                "@idMaterial",
                faltante.IdMaterial
            );

            actualizarCommand.Parameters.AddWithValue(
                "@numeroParte",
                faltante.NumeroParte
            );

            actualizarCommand.Parameters.AddWithValue(
                "@descripcion",
                faltante.Descripcion
            );

            actualizarCommand.Parameters.AddWithValue(
                "@planDiario",
                faltante.PlanDiario
            );

            actualizarCommand.Parameters.AddWithValue(
                "@entregado",
                faltante.Consumido
            );

            actualizarCommand.Parameters.AddWithValue(
                "@pendiente",
                faltante.Pendiente
            );

            actualizarCommand.Parameters.AddWithValue(
                "@sobranteEnLinea",
                faltante.EnLinea
            );

            var actualizados =
                await actualizarCommand.ExecuteNonQueryAsync();

            if (actualizados > 0)
            {
                continue;
            }

            await using var faltanteCommand =
                connection.CreateCommand();

            faltanteCommand.Transaction = transaction;

            faltanteCommand.CommandText = """
                INSERT INTO plan_diario_entrega_faltantes
                (
                    id_completado,
                    id_bom_detalle,
                    id_material,
                    numero_parte,
                    descripcion,
                    plan_diario,
                    entregado,
                    pendiente,
                    sobrante_en_linea
                )
                VALUES
                (
                    @idCompletado,
                    @idBomDetalle,
                    @idMaterial,
                    @numeroParte,
                    @descripcion,
                    @planDiario,
                    @entregado,
                    @pendiente,
                    @sobranteEnLinea
                );
                """;

            faltanteCommand.Parameters.AddWithValue(
                "@idCompletado",
                idCompletado
            );

            faltanteCommand.Parameters.AddWithValue(
                "@idBomDetalle",
                faltante.IdBomDetalle
            );

            faltanteCommand.Parameters.AddWithValue(
                "@idMaterial",
                faltante.IdMaterial
            );

            faltanteCommand.Parameters.AddWithValue(
                "@numeroParte",
                faltante.NumeroParte
            );

            faltanteCommand.Parameters.AddWithValue(
                "@descripcion",
                faltante.Descripcion
            );

            faltanteCommand.Parameters.AddWithValue(
                "@planDiario",
                faltante.PlanDiario
            );

            faltanteCommand.Parameters.AddWithValue(
                "@entregado",
                faltante.Consumido
            );

            faltanteCommand.Parameters.AddWithValue(
                "@pendiente",
                faltante.Pendiente
            );

            faltanteCommand.Parameters.AddWithValue(
                "@sobranteEnLinea",
                faltante.EnLinea
            );

            await faltanteCommand.ExecuteNonQueryAsync();
        }

        await transaction.CommitAsync();

        return new ResultadoCierrePlanDiarioDto
        {
            Exitoso = true,

            Mensaje =
                tipo == "PARCIAL" &&
                porcentajeRegistro < 100
                    ? "Entrega parcial registrada. Puedes seguir escaneando los materiales faltantes; al llegar al 100% se guardará como completo automáticamente."
                    : "Registro de surtido guardado.",

            IdCompletado = idCompletado,

            MaterialesTotales = totalesRegistro,

            MaterialesCompletados = completadosRegistro,

            PorcentajeCompletado = porcentajeRegistro,

            Tipo = porcentajeRegistro >= 100
                ? "COMPLETO"
                : tipo,

            MaterialesFaltantes = faltantes.Count
        };
    }

    public async Task<List<RegistroEntregaDto>>
        ObtenerCierresAsync(
            DateTime? fecha,
            string? proyecto,
            string? familia,
            int? idArnes,
            string? tipo)
    {
        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        var registros =
            new List<RegistroEntregaDto>();

        await using (
            var command =
                connection.CreateCommand()
        )
        {
            command.CommandText = """
                SELECT
                    c.id_completado,
                    c.id_arnes,
                    a.numero_parte_arnes AS numero_arnes,
                    c.fecha_surtido,
                    c.proyecto,
                    c.familia,
                    c.materiales_totales,
                    c.materiales_completados,
                    c.porcentaje_completado,
                    CASE
                        WHEN c.porcentaje_completado >= 100
                            THEN 'COMPLETO'
                        ELSE 'PARCIAL'
                    END AS tipo,
                    c.fecha_completado,
                    c.id_usuario,
                    u.nombre AS nombre_usuario
                FROM plan_diario_completado AS c
                LEFT JOIN arneses AS a
                    ON a.id_arnes = c.id_arnes
                LEFT JOIN usuarios AS u
                    ON u.id_usuario = c.id_usuario
                WHERE (
                    @fecha IS NULL
                    OR c.fecha_surtido = @fecha
                )
                AND (
                    @proyecto = ''
                    OR UPPER(TRIM(c.proyecto)) = UPPER(TRIM(@proyecto))
                )
                AND (
                    @familia = ''
                    OR UPPER(TRIM(c.familia)) = UPPER(TRIM(@familia))
                )
                AND (
                    @idArnes IS NULL
                    OR c.id_arnes = @idArnes
                )
                AND (
                    @tipo = ''
                    OR (
                        CASE
                            WHEN c.porcentaje_completado >= 100
                                THEN 'COMPLETO'
                            ELSE 'PARCIAL'
                        END
                    ) = UPPER(TRIM(@tipo))
                )
                ORDER BY
                    c.fecha_completado DESC,
                    c.id_completado DESC
                LIMIT 200;
                """;

            command.Parameters.AddWithValue(
                "@fecha",
                fecha.HasValue
                    ? fecha.Value.Date
                    : DBNull.Value
            );

            command.Parameters.AddWithValue(
                "@proyecto",
                proyecto?.Trim() ?? string.Empty
            );

            command.Parameters.AddWithValue(
                "@familia",
                familia?.Trim() ?? string.Empty
            );

            command.Parameters.AddWithValue(
                "@idArnes",
                idArnes.HasValue
                    ? idArnes.Value
                    : DBNull.Value
            );

            command.Parameters.AddWithValue(
                "@tipo",
                tipo?.Trim() ?? string.Empty
            );

            await using var reader =
                await command.ExecuteReaderAsync();

            while (await reader.ReadAsync())
            {
                registros.Add(
                    new RegistroEntregaDto
                    {
                        IdCompletado =
                            reader.GetInt64("id_completado"),

                        IdArnes =
                            reader.GetInt32("id_arnes"),

                        NumeroArnes =
                            reader.IsDBNull(
                                reader.GetOrdinal("numero_arnes"))
                                ? string.Empty
                                : reader.GetString("numero_arnes"),

                        FechaSurtido =
                            reader.GetDateTime("fecha_surtido"),

                        Proyecto =
                            reader.GetString("proyecto"),

                        Familia =
                            reader.GetString("familia"),

                        MaterialesTotales =
                            reader.GetInt32("materiales_totales"),

                        MaterialesCompletados =
                            reader.GetInt32("materiales_completados"),

                        PorcentajeCompletado =
                            reader.GetDecimal("porcentaje_completado"),

                        Tipo =
                            reader.IsDBNull(
                                reader.GetOrdinal("tipo"))
                                ? "COMPLETO"
                                : reader.GetString("tipo"),

                        FechaCompletado =
                            reader.GetDateTime("fecha_completado"),

                        IdUsuario =
                            reader.GetInt32("id_usuario"),

                        NombreUsuario =
                            reader.IsDBNull(
                                reader.GetOrdinal("nombre_usuario"))
                                ? string.Empty
                                : reader.GetString("nombre_usuario")
                    }
                );
            }
        }

        if (registros.Count == 0)
        {
            return registros;
        }

        var porId =
            registros.ToDictionary(r => r.IdCompletado);

        await using (
            var faltantesCommand =
                connection.CreateCommand()
        )
        {
            var parametros =
                new List<string>();

            for (var i = 0; i < registros.Count; i++)
            {
                var nombre = $"@id{i}";

                parametros.Add(nombre);

                faltantesCommand.Parameters.AddWithValue(
                    nombre,
                    registros[i].IdCompletado
                );
            }

            // Solo la fila mas reciente por material del
            // registro: descarta duplicados historicos.
            // Uso interno: solo faltantes tipo C (generic_code
            // = 'C'), excluyendo cintas TP, igual que en el plan.
            faltantesCommand.CommandText = $@"
                SELECT
                    f.id_completado,
                    f.numero_parte,
                    f.descripcion,
                    f.plan_diario,
                    f.entregado,
                    f.pendiente,
                    f.sobrante_en_linea,
                    COALESCE(
                        kits.cantidad_disponible_total,
                        0
                    ) AS cantidad_disponible
                FROM plan_diario_entrega_faltantes AS f
                INNER JOIN (
                    SELECT
                        id_completado,
                        id_bom_detalle,
                        MAX(id_faltante) AS id_faltante_max
                    FROM plan_diario_entrega_faltantes
                    WHERE id_completado IN ({string.Join(",", parametros)})
                    GROUP BY id_completado, id_bom_detalle
                ) AS ultimo
                    ON ultimo.id_faltante_max = f.id_faltante
                INNER JOIN bom_detalle AS bd
                    ON bd.id_detalle = f.id_bom_detalle
                INNER JOIN materiales AS m
                    ON m.id_material = bd.id_material
                LEFT JOIN (
                    SELECT
                        id_material,
                        SUM(cantidad_disponible)
                            AS cantidad_disponible_total
                    FROM material_kit
                    WHERE estado_kit IN (
                        'DISPONIBLE',
                        'PARCIAL'
                    )
                    AND activo = 1
                    GROUP BY id_material
                ) AS kits
                    ON kits.id_material = bd.id_material
                WHERE UPPER(TRIM(COALESCE(m.generic_code, ''))) = 'C'
                AND UPPER(TRIM(COALESCE(f.descripcion, ''))) NOT LIKE 'TP%'
                AND UPPER(TRIM(COALESCE(m.descripcion, ''))) NOT LIKE '%SQUIB%'
                ORDER BY f.id_completado, f.numero_parte;
                ";

            await using var reader =
                await faltantesCommand.ExecuteReaderAsync();

            while (await reader.ReadAsync())
            {
                var idCompletado =
                    reader.GetInt64("id_completado");

                if (!porId.TryGetValue(idCompletado, out var registro))
                {
                    continue;
                }

                registro.Faltantes.Add(
                    new FaltanteEntregaDto
                    {
                        NumeroParte =
                            reader.IsDBNull(
                                reader.GetOrdinal("numero_parte"))
                                ? string.Empty
                                : reader.GetString("numero_parte"),

                        Descripcion =
                            reader.IsDBNull(
                                reader.GetOrdinal("descripcion"))
                                ? string.Empty
                                : reader.GetString("descripcion"),

                        PlanDiario =
                            reader.GetDecimal("plan_diario"),

                        Entregado =
                            reader.GetDecimal("entregado"),

                        Pendiente =
                            reader.GetDecimal("pendiente"),

                        SobranteEnLinea =
                            reader.GetDecimal("sobrante_en_linea"),

                        CantidadDisponible =
                            reader.GetDecimal(
                                "cantidad_disponible"
                            ),

                        // Agotado: sin kits disponibles para
                        // surtir y aun no escaneado/entregado.
                        Agotado =
                            reader.GetDecimal(
                                "cantidad_disponible"
                            ) <= 0 &&
                            reader.GetDecimal(
                                "entregado"
                            ) <= 0
                    }
                );
            }
        }

        // Avance tipo C en vivo para los registros de hoy:
        // corrige snapshots guardados antes del filtro tipo C
        // (totales/completados globales) sin reconfirmar.
        var hoy = DateTime.Today;

        var avancesPorClave =
            new Dictionary<
                string,
                (int Totales, int Completados)
            >();

        foreach (var registro in registros)
        {
            if (registro.FechaSurtido.Date != hoy)
            {
                continue;
            }

            var clave =
                $"{registro.FechaSurtido:yyyy-MM-dd}|" +
                $"{registro.Proyecto}|" +
                $"{registro.Familia}|" +
                $"{registro.IdArnes}";

            if (
                !avancesPorClave.TryGetValue(
                    clave,
                    out var avance
                )
            )
            {
                var materialesHoy =
                    await ObtenerMaterialesAsync(
                        registro.FechaSurtido,
                        registro.Proyecto,
                        registro.Familia,
                        registro.IdArnes
                    );

                var tipoC =
                    materialesHoy
                        .Where(m =>
                            m.PlanDiario > 0 &&
                            string.Equals(
                                (m.GenericCode ??
                                    string.Empty).Trim(),
                                "C",
                                StringComparison
                                    .OrdinalIgnoreCase
                            ) &&
                            !(m.Descripcion ??
                                    string.Empty)
                                .Trim()
                                .ToUpperInvariant()
                                .StartsWith("TP")
                        )
                        .ToList();

                avance =
                    (
                        tipoC.Count,
                        tipoC.Count(
                            m => m.Pendiente <= 0
                        )
                    );

                avancesPorClave[clave] = avance;
            }

            if (avance.Totales > 0)
            {
                registro.MaterialesTotales =
                    avance.Totales;

                registro.MaterialesCompletados =
                    avance.Completados;

                registro.PorcentajeCompletado =
                    Math.Round(
                        (decimal)avance.Completados /
                        avance.Totales *
                        100m,
                        2
                    );

                registro.Tipo =
                    registro.PorcentajeCompletado >= 100
                        ? "COMPLETO"
                        : "PARCIAL";
            }
        }

        return registros;
    }

}
