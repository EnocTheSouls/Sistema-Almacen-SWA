using System.Security.Claims;
using MySqlConnector;
using SistemaAlmacen.Api.Data;

namespace SistemaAlmacen.Api.Endpoints;

// Consulta proyectos, familias y materiales
// del MRP enlazados con los kits de PICS.
public static class SurtidoMrpEndpoints
{
    public static void MapSurtidoMrpEndpoints(
        this WebApplication app)
    {
        var grupo =
            app.MapGroup(
                "/api/surtido-mrp"
            )
            .WithTags(
                "Surtido MRP"
            )
            .RequireAuthorization();
            
        grupo.MapGet(
            "/fechas",
            ObtenerFechasAsync
        );

        // Devuelve los proyectos
        // del MRP vigente.
        grupo.MapGet(
            "/proyectos",
            ObtenerProyectosAsync
        );

        // Devuelve las familias
        // del proyecto seleccionado.
        grupo.MapGet(
            "/familias",
            ObtenerFamiliasAsync
        );

        // Devuelve los materiales,
        // necesidad MRP y disponibilidad PICS.
        grupo.MapGet(
            "/materiales",
            ObtenerMaterialesAsync
        );

        // Devuelve la secuencia operativa de materiales.
        // Solo el primer material pendiente queda desbloqueado.
        grupo.MapGet(
      "/secuencia",
      ObtenerSecuenciaAsync
        )
        .RequireAuthorization(
            policy =>
                policy.RequireRole(
                    "Administrador",
                    "Supervisor",
                    "Materialista",
                    "Surtidor"
                )
        );
        // Crea o recupera una sesion persistente
        // para la fecha, proyecto y familia.
        grupo.MapPost(
            "/iniciar-secuencia",
            IniciarSecuenciaAsync
        )
        .RequireAuthorization(
            policy =>
                policy.RequireRole(
                    "Administrador",
                    "Supervisor",
                    "Materialista",
                    "Surtidor"
                )
        );
        // Devuelve los kits pendientes
        // de recepcion.
        grupo.MapGet(
            "/kits-no-recibidos",
            ObtenerKitsNoRecibidosAsync
        );

        // Devuelve cada kit PICS
        // separado por numero de serie.
        grupo.MapGet(
            "/kits-individuales",
            ObtenerKitsIndividualesAsync
        );
        // Devuelve el proximo kit
        // segun el orden FIFO.
        grupo.MapGet(
            "/requerimientos/{idRequerimiento:long}/siguiente-kit",
            ObtenerSiguienteKitFifoAsync
        );
        // Procesa el escaneo y descuenta
        // la existencia del kit.
        grupo.MapPost(
            "/escanear-kit",
            EscanearKitAsync
        );
    }


    // Devuelve los di­as cubiertos
    private static async Task<IResult>
    ObtenerFechasAsync(
        MySqlConnectionFactory connectionFactory)
    {
        await using var connection =
            connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText = """
        SELECT DISTINCT
            DATE(fecha_eta) AS fecha_eta
        FROM vista_surtido_mrp_diario
        WHERE fecha_eta IS NOT NULL
        ORDER BY
            fecha_eta;
        """;

        var fechas =
            new List<string>();

        await using var reader =
            await command.ExecuteReaderAsync();

        while (await reader.ReadAsync())
        {
            fechas.Add(
                reader
                    .GetDateTime(
                        "fecha_eta"
                    )
                    .ToString(
                        "yyyy-MM-dd"
                    )
            );
        }

        return Results.Ok(fechas);
    }

    private static async Task<IResult>
        ObtenerProyectosAsync(
            DateTime? fecha,
            MySqlConnectionFactory connectionFactory)
    {
        if (!fecha.HasValue)
        {
            return Results.BadRequest(
                new
                {
                    mensaje =
                        "Selecciona una fecha de surtido."
                }
            );
        }
        await using var connection =
            connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();
        command.CommandText = """
            SELECT DISTINCT
                CASE
                    WHEN UPPER(TRIM(proyecto)) IN (
                        'RIV',
                        'RIV2',
                        'RIVIAN'
                    )
                    THEN 'RIVIAN'

                    ELSE TRIM(proyecto)
                END AS proyecto

            FROM vista_surtido_mrp_diario

            WHERE DATE(fecha_eta) =
                @fecha

            ORDER BY
                proyecto;
            """;

        command.Parameters.Add(
            "@fecha",
            MySqlDbType.Date
        ).Value =
            fecha.Value.Date;

        var proyectos =
            new List<string>();

        await using var reader =
            await command.ExecuteReaderAsync();

        while (await reader.ReadAsync())
        {
            proyectos.Add(
                reader.GetString(
                    "proyecto"
                )
            );
        }

        return Results.Ok(proyectos);
    }
    private static async Task<IResult>
   ObtenerFamiliasAsync(
    DateTime? fecha,
    string? proyecto,
    MySqlConnectionFactory connectionFactory)
    {
        if (!fecha.HasValue)
        {
            return Results.BadRequest(
                new
                {
                    mensaje =
                        "Selecciona una fecha de surtido."
                }
            );
        }

        var proyectoNormalizado =
            proyecto?.Trim() ?? "";

        await using var connection =
            connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText = """
            SELECT DISTINCT familia
                FROM
                (
                    SELECT
                        f.nombre AS familia
                    FROM vista_surtido_mrp_diario v
                    INNER JOIN familias f
                        ON f.id_familia = v.id_familia
                    WHERE DATE(v.fecha_eta) = @fecha
                    AND (
                        @proyecto = ''
                        OR CASE
                            WHEN UPPER(TRIM(v.proyecto)) IN (
                                'RIV',
                                'RIV2',
                                'RIVIAN'
                            )
                            THEN 'RIVIAN'
                            ELSE UPPER(TRIM(v.proyecto))
                        END = UPPER(TRIM(@proyecto))
                    )

                    UNION

                    SELECT
                        f.nombre AS familia
                    FROM plan_semanal_arnes psa
                    INNER JOIN arneses a
                        ON a.id_arnes = psa.id_arnes
                    INNER JOIN familias f
                        ON f.id_familia = a.id_familia
                    INNER JOIN proyectos p
                        ON p.id_proyecto = f.id_proyecto
                    WHERE psa.activo = 1
                    AND a.mostrar_mrp = 1
                    AND a.mostrar_plan_diario = 1
                    AND @fecha BETWEEN
                            psa.fecha_inicio
                            AND psa.fecha_final
                    AND (
                        @proyecto = ''
                        OR CASE
                            WHEN UPPER(TRIM(p.nombre)) IN (
                                'RIV',
                                'RIV2',
                                'RIVIAN'
                            )
                            THEN 'RIVIAN'
                            ELSE UPPER(TRIM(p.nombre))
                        END = UPPER(TRIM(@proyecto))
                    )
                ) familias
                ORDER BY familia;
            """;

        command.Parameters.Add(
            "@fecha",
            MySqlDbType.Date
        ).Value =
        fecha.Value.Date;

        command.Parameters.Add(
            "@proyecto",
            MySqlDbType.VarChar
        ).Value =
            proyectoNormalizado;

        var familias =
            new List<string>();

        await using var reader =
            await command.ExecuteReaderAsync();

        while (await reader.ReadAsync())
        {


            var nombreFamilia =
                reader.GetString(
                    "familia"
                );

            
            familias.Add(
                nombreFamilia
            );

        }

        
        return Results.Ok(familias);
    }
    private static async Task<IResult>
    ObtenerMaterialesAsync(
        DateTime? fecha,
        string proyecto,
        string familia,
        MySqlConnectionFactory connectionFactory)
    {
        if (!fecha.HasValue)
        {
            return Results.BadRequest(
                new
                {
                    mensaje =
                        "Selecciona una fecha de surtido."
                }
            );
        }

        var proyectoNormalizado =
            proyecto?.Trim() ?? "";

        var familiaNormalizada =
            familia?.Trim() ?? "";


        

        await using var connection =
            connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText = """
            SELECT
                id_requerimiento,
                id_importacion_mrp,
                numero_requisicion,
                fecha_eta,

                id_proyecto,
                proyecto,

                id_familia,
                familia,

                id_material,
                numero_material,
                nombre_material,
                tipo_material,

                cantidad_requerida_dia,
                cantidad_surtida_dia,
                cantidad_pendiente_dia,

                kits_disponibles,
                cantidad_disponible,

                kits_no_recibidos,
                cantidad_no_recibida,

                cantidad_surtible,
                estado_surtido

            FROM vista_surtido_mrp_diario

            WHERE DATE(fecha_eta) =
                @fecha


            AND CASE
                WHEN UPPER(TRIM(proyecto)) IN (
                    'RIV',
                    'RIV2',
                    'RIVIAN'
                )
                THEN 'RIVIAN'

                ELSE UPPER(TRIM(proyecto))
            END = UPPER(TRIM(@proyecto))

            AND UPPER(
                TRIM(familia)
            ) = UPPER(
                @familia
            )

            AND tipo_material <> 'T'

            AND UPPER(TRIM(nombre_material)) NOT LIKE '%SQUIB%'

            AND UPPER(TRIM(nombre_material)) NOT LIKE '%TAPE%'

            AND UPPER(TRIM(nombre_material)) NOT LIKE '%TPEE%'

            ORDER BY
                numero_material,
                id_requerimiento;
            """;


        command.Parameters.Add(
            "@fecha",
            MySqlDbType.Date
        ).Value =
            fecha.Value.Date;

        command.Parameters.Add(
            "@proyecto",
            MySqlDbType.VarChar
        ).Value =
            proyectoNormalizado;

        command.Parameters.Add(
            "@familia",
            MySqlDbType.VarChar
        ).Value =
            familiaNormalizada;

        var materiales =
            new List<object>();

        
        await using var reader =
            await command.ExecuteReaderAsync();

        while (await reader.ReadAsync())
        {

                        materiales.Add(
                new
                {
                    idRequerimiento =
                        reader.GetInt64(
                            "id_requerimiento"
                        ),

                    idImportacionMrp =
                        reader.GetInt64(
                            "id_importacion_mrp"
                        ),

                    numeroRequisicion =
                        ObtenerTextoOpcional(
                            reader,
                            "numero_requisicion"
                        ),

                    fecha =
                        reader
                            .GetDateTime(
                                "fecha_eta"
                            )
                            .ToString(
                                "yyyy-MM-dd"
                            ),

                    idProyecto =
                        ObtenerEnteroOpcional(
                            reader,
                            "id_proyecto"
                        ),

                    proyecto =
                        reader.GetString(
                            "proyecto"
                        ),

                    idFamilia =
                        ObtenerEnteroOpcional(
                            reader,
                            "id_familia"
                        ),

                    familia =
                        reader.GetString(
                            "familia"
                        ),

                    idMaterial =
                        ObtenerEnteroOpcional(
                            reader,
                            "id_material"
                        ),

                    numeroMaterial =
                        reader.GetString(
                            "numero_material"
                        ),

                    nombreMaterial =
                        ObtenerTextoOpcional(
                            reader,
                            "nombre_material"
                        ),

                    tipoMaterial =
                        ObtenerTextoOpcional(
                            reader,
                            "tipo_material"
                        ),
                    cantidadRequeridaDia =
                        reader.GetDecimal(
                            "cantidad_requerida_dia"
                        ),

                    cantidadSurtidaDia =
                        reader.GetDecimal(
                            "cantidad_surtida_dia"
                        ),
                    kitsDisponibles =
                        reader.GetInt64(
                            "kits_disponibles"
                        ),

                    cantidadDisponible =
                        reader.GetDecimal(
                            "cantidad_disponible"
                        ),

                    kitsNoRecibidos =
                        reader.GetInt64(
                            "kits_no_recibidos"
                        ),

                    cantidadNoRecibida =
                        reader.GetDecimal(
                            "cantidad_no_recibida"
                        ),

                    cantidadPendienteDia =
                        reader.GetDecimal(
                            "cantidad_pendiente_dia"
                        ),

                    cantidadSurtible =
                        reader.GetDecimal(
                            "cantidad_surtible"
                        ),
                    estadoSurtido =
                        reader.GetString(
                            "estado_surtido"
                        )

                }
            );
        }

        
        return Results.Ok(materiales);
    }

    // Devuelve la secuencia de surtido para la fecha,
    // proyecto y familia seleccionados.
    private static async Task<IResult>
        ObtenerSecuenciaAsync(
            DateTime? fecha,
            string? proyecto,
            string? familia,
            MySqlConnectionFactory connectionFactory)
    {
        if (!fecha.HasValue)
        {
            return Results.BadRequest(
                new
                {
                    mensaje =
                        "Selecciona una fecha de surtido."
                }
            );
        }

        var proyectoNormalizado =
            proyecto?.Trim() ?? "";

        var familiaNormalizada =
            familia?.Trim() ?? "";

        if (
            string.IsNullOrWhiteSpace(
                proyectoNormalizado
            )
        )
        {
            return Results.BadRequest(
                new
                {
                    mensaje =
                        "Selecciona un proyecto."
                }
            );
        }

        if (
            string.IsNullOrWhiteSpace(
                familiaNormalizada
            )
        )
        {
            return Results.BadRequest(
                new
                {
                    mensaje =
                        "Selecciona una familia."
                }
            );
        }

        await using var connection =
            connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText = """
        SELECT
            id_requerimiento,
            numero_requisicion,
            fecha_eta,

            proyecto,
            familia,

            id_material,
            numero_material,
            nombre_material,
            tipo_material,

            cantidad_requerida_dia,
            cantidad_surtida_dia,
            cantidad_pendiente_dia,

            kits_disponibles,
            cantidad_disponible,

            cantidad_surtible,
            estado_surtido

        FROM vista_surtido_mrp_diario

        WHERE DATE(fecha_eta) =
            @fecha

        AND CASE
            WHEN UPPER(TRIM(proyecto)) IN (
                'RIV',
                'RIV2',
                'RIVIAN'
            )
            THEN 'RIVIAN'

            ELSE UPPER(TRIM(proyecto))
        END = UPPER(TRIM(@proyecto))

        AND UPPER(
            TRIM(familia)
        ) = UPPER(
            TRIM(@familia)
        )

        AND tipo_material <> 'T'

        AND UPPER(TRIM(nombre_material)) NOT LIKE '%SQUIB%'

        AND UPPER(TRIM(nombre_material)) NOT LIKE '%TAPE%'

        AND UPPER(TRIM(nombre_material)) NOT LIKE '%TPEE%'

        ORDER BY
            id_requerimiento;
        """;

        command.Parameters.Add(
            "@fecha",
            MySqlDbType.Date
        ).Value =
            fecha.Value.Date;

        command.Parameters.Add(
            "@proyecto",
            MySqlDbType.VarChar
        ).Value =
            proyectoNormalizado;

        command.Parameters.Add(
            "@familia",
            MySqlDbType.VarChar
        ).Value =
            familiaNormalizada;

        var materiales =
            new List<MaterialSecuenciaTemporal>();

        await using var reader =
            await command.ExecuteReaderAsync();

        while (await reader.ReadAsync())
        {
            materiales.Add(
                new MaterialSecuenciaTemporal
                {
                    IdRequerimiento =
                        reader.GetInt64(
                            "id_requerimiento"
                        ),

                    NumeroRequisicion =
                        ObtenerTextoOpcional(
                            reader,
                            "numero_requisicion"
                        ),

                    Fecha =
                        reader.GetDateTime(
                            "fecha_eta"
                        ),

                    Proyecto =
                        reader.GetString(
                            "proyecto"
                        ),

                    Familia =
                        reader.GetString(
                            "familia"
                        ),

                    IdMaterial =
                        ObtenerEnteroOpcional(
                            reader,
                            "id_material"
                        ),

                    NumeroMaterial =
                        reader.GetString(
                            "numero_material"
                        ),

                    NombreMaterial =
                        ObtenerTextoOpcional(
                            reader,
                            "nombre_material"
                        ),

                    TipoMaterial =
                        ObtenerTextoOpcional(
                            reader,
                            "tipo_material"
                        ),

                    CantidadRequerida =
                        reader.GetDecimal(
                            "cantidad_requerida_dia"
                        ),

                    CantidadSurtida =
                        reader.GetDecimal(
                            "cantidad_surtida_dia"
                        ),

                    CantidadPendiente =
                        reader.GetDecimal(
                            "cantidad_pendiente_dia"
                        ),

                    KitsDisponibles =
                        reader.GetInt64(
                            "kits_disponibles"
                        ),

                    CantidadDisponible =
                        reader.GetDecimal(
                            "cantidad_disponible"
                        ),

                    CantidadSurtible =
                        reader.GetDecimal(
                            "cantidad_surtible"
                        ),

                    EstadoSurtido =
                        reader.GetString(
                            "estado_surtido"
                        )
                }
            );
        }

        if (materiales.Count == 0)
        {
            return Results.Ok(
                new
                {
                    fecha =
                        fecha.Value.ToString(
                            "yyyy-MM-dd"
                        ),

                    proyecto =
                        proyectoNormalizado,

                    familia =
                        familiaNormalizada,

                    totalMateriales = 0,
                    materialesCompletados = 0,

                    listaCompletada = false,

                    materialActual =
                        (object?)null,

                    items =
                        Array.Empty<object>()
                }
            );
        }

        // Primer material cuya cantidad pendiente
        // todavi­a sea mayor que cero.
        var indiceMaterialActual =
            materiales.FindIndex(
                material =>
                    material.CantidadPendiente > 0
            );

        var listaCompletada =
            indiceMaterialActual < 0;

        var materialesCompletados =
            materiales.Count(
                material =>
                    material.CantidadPendiente <= 0
            );

        var items =
            materiales
                .Select(
                    (
                        material,
                        indice
                    ) =>
                    {
                        var completado =
                            material
                                .CantidadPendiente <= 0;

                        var esMaterialActual =
                            !listaCompletada &&
                            indice ==
                                indiceMaterialActual;

                        var bloqueado =
                            !completado &&
                            !esMaterialActual;

                        string estado;

                        if (completado)
                        {
                            estado =
                                "COMPLETADO";
                        }
                        else if (esMaterialActual)
                        {
                            estado =
                                material
                                    .CantidadSurtida > 0
                                    ? "EN_PROCESO"
                                    : "ACTUAL";
                        }
                        else
                        {
                            estado =
                                "BLOQUEADO";
                        }

                        var porcentaje =
                            material
                                .CantidadRequerida > 0
                                ? Math.Min(
                                    100,
                                    Math.Round(
                                        material
                                            .CantidadSurtida /
                                        material
                                            .CantidadRequerida *
                                        100,
                                        2
                                    )
                                )
                                : 0;

                        return new
                        {
                            idRequerimiento =
                                material
                                    .IdRequerimiento,

                            orden =
                                indice + 1,

                            numeroRequisicion =
                                material
                                    .NumeroRequisicion,

                            numeroMaterial =
                                material
                                    .NumeroMaterial,

                            nombreMaterial =
                                material
                                    .NombreMaterial,

                            tipoMaterial =
                                material
                                    .TipoMaterial,

                            cantidadRequerida =
                                material
                                    .CantidadRequerida,

                            cantidadSurtida =
                                material
                                    .CantidadSurtida,

                            cantidadPendiente =
                                material
                                    .CantidadPendiente,

                            kitsDisponibles =
                                material
                                    .KitsDisponibles,

                            cantidadDisponible =
                                material
                                    .CantidadDisponible,

                            cantidadSurtible =
                                material
                                    .CantidadSurtible,

                            porcentaje,

                            estado,

                            esMaterialActual,

                            bloqueado
                        };
                    }
                )
                .ToList();

        var materialActual =
            items.FirstOrDefault(
                item =>
                    item.esMaterialActual
            );

        return Results.Ok(
            new
            {
                fecha =
                    fecha.Value.ToString(
                        "yyyy-MM-dd"
                    ),

                proyecto =
                    proyectoNormalizado,

                familia =
                    familiaNormalizada,

                totalMateriales =
                    items.Count,

                materialesCompletados,

                listaCompletada,

                materialActual,

                items
            }
        );
    }




    // Obtiene un entero que puede ser NULL.
    private static int? ObtenerEnteroOpcional(
        MySqlDataReader reader,
        string nombreColumna)
    {
        var indice =
            reader.GetOrdinal(
                nombreColumna
            );

        return reader.IsDBNull(
            indice
        )
            ? null
            : reader.GetInt32(
                indice
            );
    }

    // Obtiene un texto que puede ser NULL.
    private static string? ObtenerTextoOpcional(
        MySqlDataReader reader,
        string nombreColumna)
    {
        var indice =
            reader.GetOrdinal(
                nombreColumna
            );

        return reader.IsDBNull(
            indice
        )
            ? null
            : reader.GetString(
                indice
            );
    }
    private static async Task<IResult>
    ObtenerKitsNoRecibidosAsync(
        DateTime? fecha,
        string? proyecto,
        string? familia,
        MySqlConnectionFactory connectionFactory)
    {
        if (!fecha.HasValue)
        {
            return Results.BadRequest(
                new
                {
                    mensaje =
                        "Selecciona una fecha de surtido."
                }
            );
        }

        // Vaci­o significa todos los proyectos.
        var proyectoNormalizado =
            proyecto?.Trim() ?? "";

        // Vaci­o significa todas las familias.
        var familiaNormalizada =
            familia?.Trim() ?? "";

        await using var connection =
            connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText = """
    SELECT
        mk.id_material_kit,

        TRIM(
            mk.numero_material_origen
        ) AS numero_material,

        mk.serial_caja,
        mk.numero_asn,
        mk.numero_camion,
        mk.numero_pallet,
        mk.cantidad_inicial,
        mk.estado_origen,
        mk.localidad,
        mk.rack,
        mk.ship_from

    FROM material_kit AS mk

    INNER JOIN importacion_pics AS ip
        ON ip.id_importacion_pics =
           mk.id_importacion_pics

    WHERE mk.activo = TRUE
      AND ip.activo = TRUE
      AND mk.estado_kit =
          'POR_RECIBIR'

      AND EXISTS (
          SELECT 1

          FROM vista_surtido_mrp_acumulado AS mrp

          WHERE DATE(mrp.fecha_eta) =
                @fecha


           AND (
                @proyecto = ''

                OR CASE
                    WHEN UPPER(TRIM(mrp.proyecto)) IN (
                        'RIV',
                        'RIV2',
                        'RIVIAN'
                    )
                    THEN 'RIVIAN'

                    ELSE UPPER(TRIM(mrp.proyecto))
                END = UPPER(TRIM(@proyecto))
            )

            AND (
                @familia = ''
                OR UPPER(
                    TRIM(mrp.familia)
                ) = UPPER(
                    @familia
                )
            )

            AND UPPER(
                TRIM(mrp.numero_material)
            ) = UPPER(
                TRIM(
                    mk.numero_material_origen
                )
            )
      )

    ORDER BY
        numero_material,
        mk.serial_caja;
    """;

        command.Parameters.Add(
            "@fecha",
            MySqlDbType.Date
        ).Value =
            fecha.Value.Date;

        command.Parameters.Add(
            "@proyecto",
            MySqlDbType.VarChar
        ).Value =
            proyectoNormalizado;

        command.Parameters.Add(
            "@familia",
            MySqlDbType.VarChar
        ).Value =
            familiaNormalizada;

        var kits =
            new List<object>();

        await using var reader =
            await command.ExecuteReaderAsync();

        while (await reader.ReadAsync())
        {
            kits.Add(
                new
                {
                    idMaterialKit =
                        reader.GetInt64(
                            "id_material_kit"
                        ),

                    numeroMaterial =
                        reader.GetString(
                            "numero_material"
                        ),

                    serialCaja =
                        reader.GetString(
                            "serial_caja"
                        ),

                    numeroAsn =
                        ObtenerTextoOpcional(
                            reader,
                            "numero_asn"
                        ),

                    numeroCamion =
                        ObtenerTextoOpcional(
                            reader,
                            "numero_camion"
                        ),

                    numeroPallet =
                        ObtenerTextoOpcional(
                            reader,
                            "numero_pallet"
                        ),

                    cantidad =
                        reader.GetDecimal(
                            "cantidad_inicial"
                        ),

                    estado =
                        ObtenerTextoOpcional(
                            reader,
                            "estado_origen"
                        ),

                    localidad =
                        ObtenerTextoOpcional(
                            reader,
                            "localidad"
                        ),

                    rack =
                        ObtenerTextoOpcional(
                            reader,
                            "rack"
                        ),

                    shipFrom =
                        ObtenerTextoOpcional(
                            reader,
                            "ship_from"
                        )
                }
            );
        }

        return Results.Ok(kits);
    }




    // Devuelve todos los kits relacionados
    // con el MRP seleccionado, uno por serial.
    private static async Task<IResult>
        ObtenerKitsIndividualesAsync(
            DateTime? fecha,
            string? proyecto,
            string? familia,
            MySqlConnectionFactory connectionFactory)
    {
        if (!fecha.HasValue)
        {
            return Results.BadRequest(
                new
                {
                    mensaje =
                        "Selecciona una fecha de surtido."
                }
            );
        }

        var proyectoNormalizado =
            proyecto?.Trim() ?? "";

        var familiaNormalizada =
            familia?.Trim() ?? "";

        await using var connection =
            connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText = """
            SELECT
                mk.id_material_kit,

                TRIM(
                    mk.numero_material_origen
                ) AS numero_material,

                mrp.nombre_material,
                mrp.tipo_material,

                mk.serial_caja,
                mk.numero_asn,
                mk.numero_camion,
                mk.numero_pallet,

                mk.cantidad_inicial,
                mk.cantidad_disponible,

                mk.estado_origen,
                mk.estado_kit,

                mk.localidad,
                mk.rack,
                mk.ship_from,

                mk.fecha_importacion,
                mk.fecha_actualizacion

            FROM material_kit AS mk

            INNER JOIN importacion_pics AS ip
                ON ip.id_importacion_pics =
                mk.id_importacion_pics

            INNER JOIN (
                SELECT DISTINCT
                    numero_material,
                    nombre_material,
                    tipo_material

                FROM vista_surtido_mrp_acumulado

                WHERE DATE(fecha_eta) =
                    @fecha

                AND (
                    @proyecto = ''

                    OR CASE
                        WHEN UPPER(TRIM(proyecto)) IN (
                            'RIV',
                            'RIV2',
                            'RIVIAN'
                        )
                        THEN 'RIVIAN'

                        ELSE UPPER(TRIM(proyecto))
                    END = UPPER(TRIM(@proyecto))
                )

                AND (
                    @familia = ''

                    OR UPPER(TRIM(familia)) =
                        UPPER(TRIM(@familia))
                )

                AND tipo_material <> 'T'

                AND UPPER(TRIM(nombre_material)) NOT LIKE '%SQUIB%'

                AND UPPER(TRIM(nombre_material)) NOT LIKE '%TAPE%'

                AND UPPER(TRIM(nombre_material)) NOT LIKE '%TPEE%'
            ) AS mrp
                ON UPPER(
                    TRIM(mrp.numero_material)
                ) = UPPER(
                    TRIM(mk.numero_material_origen)
                )

            WHERE mk.activo = TRUE
            AND ip.activo = TRUE

            ORDER BY
                numero_material,
                mk.serial_caja;
            """;


        command.Parameters.Add(
            "@fecha",
            MySqlDbType.Date
        ).Value =
            fecha.Value.Date;

        command.Parameters.Add(
            "@proyecto",
            MySqlDbType.VarChar
        ).Value =
            proyectoNormalizado;

        command.Parameters.Add(
            "@familia",
            MySqlDbType.VarChar
        ).Value =
            familiaNormalizada;

        var kits =
            new List<object>();

        await using var reader =
            await command.ExecuteReaderAsync();

        while (await reader.ReadAsync())
        {
            kits.Add(
                new
                {
                    idMaterialKit =
                        reader.GetInt64(
                            "id_material_kit"
                        ),

                    numeroMaterial =
                        reader.GetString(
                            "numero_material"
                        ),

                    nombreMaterial =
                        ObtenerTextoOpcional(
                            reader,
                            "nombre_material"
                        ),

                    tipoMaterial =
                        ObtenerTextoOpcional(
                            reader,
                            "tipo_material"
                        ),

                    serialCaja =
                        reader.GetString(
                            "serial_caja"
                        ),

                    numeroAsn =
                        ObtenerTextoOpcional(
                            reader,
                            "numero_asn"
                        ),

                    numeroCamion =
                        ObtenerTextoOpcional(
                            reader,
                            "numero_camion"
                        ),

                    numeroPallet =
                        ObtenerTextoOpcional(
                            reader,
                            "numero_pallet"
                        ),

                    cantidadInicial =
                        reader.GetDecimal(
                            "cantidad_inicial"
                        ),

                    cantidadDisponible =
                        reader.GetDecimal(
                            "cantidad_disponible"
                        ),

                    estadoOrigen =
                        ObtenerTextoOpcional(
                            reader,
                            "estado_origen"
                        ),

                    estadoKit =
                        reader.GetString(
                            "estado_kit"
                        ),

                    localidad =
                        ObtenerTextoOpcional(
                            reader,
                            "localidad"
                        ),

                    rack =
                        ObtenerTextoOpcional(
                            reader,
                            "rack"
                        ),

                    shipFrom =
                        ObtenerTextoOpcional(
                            reader,
                            "ship_from"
                        ),

                    fechaImportacion =
                        reader
                            .GetDateTime(
                                "fecha_importacion"
                            )
                            .ToString(
                                "yyyy-MM-dd HH:mm:ss"
                            ),

                    fechaActualizacion =
                        ObtenerFechaOpcional(
                            reader,
                            "fecha_actualizacion"
                        )
                }
            );
        }

        return Results.Ok(kits);
    }


    // Obtiene una fecha que puede ser NULL.
    private static string? ObtenerFechaOpcional(
        MySqlDataReader reader,
        string nombreColumna)
    {
        var indice =
            reader.GetOrdinal(
                nombreColumna
            );

        return reader.IsDBNull(
            indice
        )
            ? null
            : reader
                .GetDateTime(
                    indice
                )
                .ToString(
                    "yyyy-MM-dd HH:mm:ss"
                );
    }



    // Crea o recupera una sesion de surtido
    // para el contexto seleccionado.
    private static async Task<IResult>
        IniciarSecuenciaAsync(
            IniciarSecuenciaMrpRequest request,
            HttpContext httpContext,
            MySqlConnectionFactory connectionFactory)
    {
        var proyectoNormalizado =
            request.Proyecto?.Trim() ?? "";

        var familiaNormalizada =
            request.Familia?.Trim() ?? "";

        var turno =
            request.Turno <= 0
                ? 1
                : request.Turno;

        if (request.Fecha == default)
        {
            return Results.BadRequest(
                new
                {
                    mensaje =
                        "Selecciona una fecha de surtido."
                }
            );
        }

        if (
            string.IsNullOrWhiteSpace(
                proyectoNormalizado
            )
        )
        {
            return Results.BadRequest(
                new
                {
                    mensaje =
                        "Selecciona un proyecto."
                }
            );
        }

        if (
            string.IsNullOrWhiteSpace(
                familiaNormalizada
            )
        )
        {
            return Results.BadRequest(
                new
                {
                    mensaje =
                        "Selecciona una familia."
                }
            );
        }

        var idUsuarioTexto =
            httpContext.User.FindFirstValue(
                ClaimTypes.NameIdentifier
            );

        if (
            !int.TryParse(
                idUsuarioTexto,
                out var idUsuario
            )
        )
        {
            return Results.Unauthorized();
        }

        await using var connection =
            connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var transaction =
            await connection.BeginTransactionAsync();

        try
        {
            long? idSesionExistente = null;
            string? estadoSesionExistente = null;

            // Bloquea la sesion del contexto si existe.
            await using (
                var commandSesion =
                    connection.CreateCommand()
            )
            {
                commandSesion.Transaction =
                    transaction;

                commandSesion.CommandText = """
                SELECT
                    IdSesion,
                    Estado

                FROM surtidomrpsesion

                WHERE Fecha = @fecha
                    AND UPPER(TRIM(Proyecto)) =
                        UPPER(TRIM(@proyecto))
                    AND UPPER(TRIM(Familia)) =
                        UPPER(TRIM(@familia))
                    AND Turno = @turno


                LIMIT 1
                FOR UPDATE;
                """;

                commandSesion.Parameters.Add(
                    "@fecha",
                    MySqlDbType.Date
                ).Value =
                    request.Fecha.Date;

                commandSesion.Parameters.Add(
                    "@proyecto",
                    MySqlDbType.VarChar
                ).Value =
                    proyectoNormalizado;

                commandSesion.Parameters.Add(
                    "@familia",
                    MySqlDbType.VarChar
                ).Value =
                    familiaNormalizada;

                commandSesion.Parameters.Add(
                    "@turno",
                    MySqlDbType.Int32
                ).Value =
                    turno;

                await using var reader =
                    await commandSesion
                        .ExecuteReaderAsync();

                if (await reader.ReadAsync())
                {
                    idSesionExistente =
                        reader.GetInt64(
                            "IdSesion"
                        );

                    estadoSesionExistente =
                        reader.GetString(
                            "Estado"
                        );
                }
            }

            // Si la sesion ya existe, se recupera.
            if (idSesionExistente.HasValue)
            {
                var totalItems =
                    await ObtenerTotalSecuenciaAsync(
                        connection,
                        transaction,
                        idSesionExistente.Value
                    );

                // Proteccion por si se creouna sesion
                // sin generar sus renglones.
                if (totalItems == 0)
                {
                    await GenerarSecuenciaSesionAsync(
                        connection,
                        transaction,
                        idSesionExistente.Value,
                        request.Fecha.Date,
                        proyectoNormalizado,
                        familiaNormalizada
                    );

                    totalItems =
                        await ObtenerTotalSecuenciaAsync(
                            connection,
                            transaction,
                            idSesionExistente.Value
                        );
                }

                await transaction.CommitAsync();

                return Results.Ok(
                    new
                    {
                        mensaje =
                            estadoSesionExistente ==
                                "COMPLETADA"
                                ? "La secuencia ya fue completada."
                                : "La secuencia existente fue recuperada.",

                        idSesion =
                            idSesionExistente.Value,

                        fecha =
                            request.Fecha
                                .ToString(
                                    "yyyy-MM-dd"
                                ),

                        proyecto =
                            proyectoNormalizado,

                        familia =
                            familiaNormalizada,

                        estado =
                            estadoSesionExistente,

                        turno,

                        totalMateriales =
                            totalItems,

                        nuevaSesion =
                            false
                    }
                );
            }

            long idSesion;

            // Crea la sesion operativa.
            await using (
                var commandInsertarSesion =
                    connection.CreateCommand()
            )
            {
                commandInsertarSesion.Transaction =
                    transaction;

                commandInsertarSesion.CommandText = """
                    INSERT INTO surtidomrpsesion
                    (
                        Fecha,
                        Proyecto,
                        Familia,
                        Turno,
                        IdUsuarioInicio,
                        Estado,
                        FechaInicio,
                        FechaFin
                    )
                    VALUES
                    (
                        @fecha,
                        @proyecto,
                        @familia,
                        @turno,
                        @idUsuario,
                        'EN_PROCESO',
                        NOW(),
                        NULL
                    );
                    """;


                commandInsertarSesion.Parameters.Add(
                    "@fecha",
                    MySqlDbType.Date
                ).Value =
                    request.Fecha.Date;

                commandInsertarSesion.Parameters.Add(
                    "@proyecto",
                    MySqlDbType.VarChar
                ).Value =
                    proyectoNormalizado;

                commandInsertarSesion.Parameters.Add(
                    "@familia",
                    MySqlDbType.VarChar
                ).Value =
                    familiaNormalizada;

                commandInsertarSesion.Parameters.Add(
                    "@idUsuario",
                    MySqlDbType.Int32
                ).Value =
                    idUsuario;

                commandInsertarSesion.Parameters.Add(
                    "@turno",
                    MySqlDbType.Int32
                ).Value =
                    turno;

                await commandInsertarSesion
                    .ExecuteNonQueryAsync();

                idSesion =
                    commandInsertarSesion
                        .LastInsertedId;
            }

            var totalMateriales =
                await GenerarSecuenciaSesionAsync(
                    connection,
                    transaction,
                    idSesion,
                    request.Fecha.Date,
                    proyectoNormalizado,
                    familiaNormalizada
                );

            if (totalMateriales == 0)
            {
                await transaction.RollbackAsync();

                return Results.NotFound(
                    new
                    {
                        mensaje =
                            "No existen materiales MRP para la fecha, proyecto y familia seleccionados."
                    }
                );
            }

            await transaction.CommitAsync();

            return Results.Ok(
                new
                {
                    mensaje =
                        "La secuencia de surtido se iniciocorrectamente.",

                    idSesion,

                    fecha =
                        request.Fecha
                            .ToString(
                                "yyyy-MM-dd"
                            ),

                    proyecto =
                        proyectoNormalizado,

                    familia =
                        familiaNormalizada,

                    estado =
                    "EN_PROCESO",

                    turno,

                    totalMateriales,

                    nuevaSesion =
                    true
                }
            );
        }
        catch (MySqlException ex)
            when (ex.Number == 1062)
        {
            await transaction.RollbackAsync();

            return Results.Conflict(
                new
                {
                    mensaje =
                        $"Ya existe una sesion para la fecha, proyecto, familia y turno {turno}."
                }
            );
        }
        catch (Exception)
        {
            await transaction.RollbackAsync();

            return Results.Problem(
                title:
                    "No se pudo iniciar la secuencia de surtido",

                detail:
                    "No fue posible completar la operacion.",

                statusCode:
                    StatusCodes
                        .Status500InternalServerError
            );
        }
    }



    // Genera los renglones persistentes de la sesion.
    private static async Task<int>
        GenerarSecuenciaSesionAsync(
            MySqlConnection connection,
            MySqlTransaction transaction,
            long idSesion,
            DateTime fecha,
            string proyecto,
            string familia)
    {
        await using var command =
            connection.CreateCommand();

        command.Transaction =
            transaction;

        command.CommandText = """
        INSERT INTO surtidomrpsecuencia
        (
            IdSesion,
            IdPlanDetalle,
            Orden,
            NumeroMaterial,
            CantidadRequerida,
            CantidadSurtida,
            Estado
        )
        SELECT
            @idSesion,

            secuencia.id_requerimiento,

            secuencia.orden,

            secuencia.numero_material,

            secuencia.cantidad_requerida_dia,

            secuencia.cantidad_surtida_dia,

            CASE
                WHEN secuencia.cantidad_pendiente_dia <= 0
                    THEN 'COMPLETADO'

                WHEN secuencia.orden = (
                    SELECT MIN(pendiente.orden)
                    FROM (
                        SELECT
                            ROW_NUMBER() OVER (
                                ORDER BY
                                    vista2.id_requerimiento
                            ) AS orden,

                            vista2.cantidad_pendiente_dia

                        FROM vista_surtido_mrp_diario AS vista2

                        WHERE DATE(vista2.fecha_eta) =
                            @fecha

                          AND CASE
                              WHEN UPPER(
                                  TRIM(vista2.proyecto)
                              ) IN (
                                  'RIV',
                                  'RIV2',
                                  'RIVIAN'
                              )
                              THEN 'RIVIAN'

                              ELSE UPPER(
                                  TRIM(vista2.proyecto)
                              )
                          END = UPPER(
                              TRIM(@proyecto)
                          )

                          AND UPPER(
                              TRIM(vista2.familia)
                          ) = UPPER(
                              TRIM(@familia)
                          )
                    ) AS pendiente

                    WHERE pendiente
                        .cantidad_pendiente_dia > 0
                )
                    THEN CASE
                        WHEN secuencia
                            .cantidad_surtida_dia > 0
                            THEN 'EN_PROCESO'

                        ELSE 'ACTUAL'
                    END

                ELSE 'BLOQUEADO'
            END

        FROM (
            SELECT
                vista.id_requerimiento,
                vista.numero_material,
                vista.cantidad_requerida_dia,
                vista.cantidad_surtida_dia,
                vista.cantidad_pendiente_dia,

                ROW_NUMBER() OVER (
                    ORDER BY
                        vista.id_requerimiento
                ) AS orden

            FROM vista_surtido_mrp_diario AS vista

            WHERE DATE(vista.fecha_eta) =
                @fecha

              AND CASE
                  WHEN UPPER(
                      TRIM(vista.proyecto)
                  ) IN (
                      'RIV',
                      'RIV2',
                      'RIVIAN'
                  )
                  THEN 'RIVIAN'

                  ELSE UPPER(
                      TRIM(vista.proyecto)
                  )
              END = UPPER(
                  TRIM(@proyecto)
              )

              AND UPPER(
                  TRIM(vista.familia)
              ) = UPPER(
                  TRIM(@familia)
              )

              AND vista.tipo_material <> 'T'

              AND UPPER(TRIM(vista.nombre_material)) NOT LIKE '%SQUIB%'

              AND UPPER(TRIM(vista.nombre_material)) NOT LIKE '%TAPE%'

              AND UPPER(TRIM(vista.nombre_material)) NOT LIKE '%TPEE%'
        ) AS secuencia

        ORDER BY
            secuencia.orden;
        """;

        command.Parameters.Add(
            "@idSesion",
            MySqlDbType.Int64
        ).Value =
            idSesion;

        command.Parameters.Add(
            "@fecha",
            MySqlDbType.Date
        ).Value =
            fecha.Date;

        command.Parameters.Add(
            "@proyecto",
            MySqlDbType.VarChar
        ).Value =
            proyecto;

        command.Parameters.Add(
            "@familia",
            MySqlDbType.VarChar
        ).Value =
            familia;

        return await command
            .ExecuteNonQueryAsync();
    }


    private static async Task<int>
    ObtenerTotalSecuenciaAsync(
        MySqlConnection connection,
        MySqlTransaction transaction,
        long idSesion)
    {
        await using var command =
            connection.CreateCommand();

        command.Transaction =
            transaction;

        command.CommandText = """
        SELECT COUNT(*)

        FROM surtidomrpsecuencia

        WHERE IdSesion =
            @idSesion;
        """;

        command.Parameters.Add(
            "@idSesion",
            MySqlDbType.Int64
        ).Value =
            idSesion;

        var resultado =
            await command
                .ExecuteScalarAsync();

        return Convert.ToInt32(
            resultado
        );
    }
    private static async Task<IResult>
    ObtenerSiguienteKitFifoAsync(
        long idRequerimiento,
        MySqlConnectionFactory connectionFactory)
    {
        await using var connection =
            connectionFactory.CreateConnection();

        await connection.OpenAsync();

        string numeroMaterial;
        decimal pendienteDia;

        await using (
            var command =
                connection.CreateCommand()
        )
        {
            command.CommandText = """
        SELECT
            numero_material,
            cantidad_pendiente_dia

        FROM vista_surtido_mrp_diario

        WHERE id_requerimiento =
              @idRequerimiento

        LIMIT 1;
        """;

            command.Parameters.Add(
                "@idRequerimiento",
                MySqlDbType.Int64
            ).Value =
                idRequerimiento;

            await using var reader =
                await command.ExecuteReaderAsync();

            if (!await reader.ReadAsync())
            {
                return Results.NotFound(
                    new
                    {
                        mensaje =
                            "No se encontroel requerimiento MRP."
                    }
                );
            }

            numeroMaterial =
                reader.GetString(
                    "numero_material"
                );

            pendienteDia =
                reader.GetDecimal(
                    "cantidad_pendiente_dia"
                );
        }

        if (pendienteDia <= 0)
        {
            return Results.Conflict(
                new
                {
                    mensaje =
                        "El requerimiento del di­a ya esta completado."
                }
            );
        }

        await using var kitCommand =
            connection.CreateCommand();

        kitCommand.CommandText = """
    SELECT
        mk.id_material_kit,
        mk.serial_caja,

        TRIM(
            mk.numero_material_origen
        ) AS numero_material,

        mk.cantidad_inicial,
        mk.cantidad_disponible,
        mk.estado_kit,
        mk.fecha_importacion

    FROM material_kit AS mk

    INNER JOIN importacion_pics AS ip
        ON ip.id_importacion_pics =
           mk.id_importacion_pics

    WHERE mk.activo = TRUE
      AND ip.activo = TRUE

      AND mk.estado_kit IN (
          'DISPONIBLE',
          'PARCIAL'
      )

      AND mk.cantidad_disponible > 0

      AND UPPER(
          TRIM(
              mk.numero_material_origen
          )
      ) = UPPER(
          @numeroMaterial
      )

    ORDER BY
        mk.fecha_importacion,
        mk.id_material_kit

    LIMIT 1;
    """;

        kitCommand.Parameters.Add(
            "@numeroMaterial",
            MySqlDbType.VarChar
        ).Value =
            numeroMaterial;

        await using var kitReader =
            await kitCommand.ExecuteReaderAsync();

        if (!await kitReader.ReadAsync())
        {
            return Results.NotFound(
                new
                {
                    mensaje =
                        "No existe un kit recibido y disponible para este material.",

                    numeroMaterial,
                    pendienteDia
                }
            );
        }

        return Results.Ok(
            new
            {
                idMaterialKit =
                    kitReader.GetInt64(
                        "id_material_kit"
                    ),

                serialKit =
                    kitReader.GetString(
                        "serial_caja"
                    ),

                numeroMaterial =
                    kitReader.GetString(
                        "numero_material"
                    ),

                cantidadInicial =
                    kitReader.GetDecimal(
                        "cantidad_inicial"
                    ),

                cantidadDisponible =
                    kitReader.GetDecimal(
                        "cantidad_disponible"
                    ),

                estadoKit =
                    kitReader.GetString(
                        "estado_kit"
                    ),

                pendienteDia,

                fechaRegistroPics =
                    kitReader
                        .GetDateTime(
                            "fecha_importacion"
                        )
                        .ToString(
                            "yyyy-MM-dd HH:mm:ss"
                        )
            }
        );
    }

    // Valida temporalmente la solicitud
    // antes de agregar el descuento FIFO.
    private static Task<IResult>
        EscanearKitAsync(
            EscanearKitMrpRequest request,
            HttpContext httpContext,
            MySqlConnectionFactory connectionFactory)
    {
        var serialNormalizado =
            request.SerialKit?.Trim() ?? "";

        if (request.IdRequerimiento <= 0)
        {
            IResult resultado =
                Results.BadRequest(
                    new
                    {
                        mensaje =
                            "El requerimiento MRP no es valido."
                    }
                );

            return Task.FromResult(
                resultado
            );
        }

        if (
            string.IsNullOrWhiteSpace(
                serialNormalizado
            )
        )
        {
            IResult resultado =
                Results.BadRequest(
                    new
                    {
                        mensaje =
                            "Escanea el serial del kit."
                    }
                );

            return Task.FromResult(
                resultado
            );
        }

        var idUsuarioTexto =
            httpContext.User.FindFirst(
                ClaimTypes.NameIdentifier
            )?.Value;

        if (
            !int.TryParse(
                idUsuarioTexto,
                out _
            )
        )
        {
            IResult resultado =
                Results.Unauthorized();

            return Task.FromResult(
                resultado
            );
        }

        // Se utilizara cuando agreguemos
        // la transaccion FIFO real.
        _ = connectionFactory;

        IResult pendienteImplementacion =
            Results.Json(
                new
                {
                    mensaje =
                        "La solicitud de escaneo es valida. Falta habilitar el descuento FIFO.",

                    idRequerimiento =
                        request.IdRequerimiento,

                    serialKit =
                        serialNormalizado
                },
                statusCode:
                    StatusCodes
                        .Status501NotImplemented
            );

        return Task.FromResult(
            pendienteImplementacion
        );
    }

}

internal sealed class
    MaterialSecuenciaTemporal
{
    public long IdRequerimiento
    {
        get;
        init;
    }

    public string? NumeroRequisicion
    {
        get;
        init;
    }

    public DateTime Fecha
    {
        get;
        init;
    }

    public string Proyecto
    {
        get;
        init;
    } = "";

    public string Familia
    {
        get;
        init;
    } = "";

    public int? IdMaterial
    {
        get;
        init;
    }

    public string NumeroMaterial
    {
        get;
        init;
    } = "";

    public string? NombreMaterial
    {
        get;
        init;
    }

    public string? TipoMaterial
    {
        get;
        init;
    }

    public decimal CantidadRequerida
    {
        get;
        init;
    }

    public decimal CantidadSurtida
    {
        get;
        init;
    }

    public decimal CantidadPendiente
    {
        get;
        init;
    }

    public long KitsDisponibles
    {
        get;
        init;
    }

    public decimal CantidadDisponible
    {
        get;
        init;
    }

    public decimal CantidadSurtible
    {
        get;
        init;
    }

    public string EstadoSurtido
    {
        get;
        init;
    } = "";
}
public sealed record
    IniciarSecuenciaMrpRequest(
        DateTime Fecha,
        string Proyecto,
        string Familia,
        int Turno
    );
public sealed record EscanearKitMrpRequest(
    long IdRequerimiento,
    string SerialKit
);
