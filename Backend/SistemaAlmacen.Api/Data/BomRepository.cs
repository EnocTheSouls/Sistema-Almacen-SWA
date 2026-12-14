namespace SistemaAlmacen.Api.Data;

using SistemaAlmacen.Api.Models;
using SistemaAlmacen.Api.Dtos;


// Guarda el encabezado y los materiales de cada BOM.
// BOM y relacion de materiales para QR/etiquetas, y el contexto
// de escaneo (validacion de la etiqueta contra el BOM vigente).
public sealed class BomRepository
{
    private readonly MySqlConnectionFactory
        _connectionFactory;

    public BomRepository(
        MySqlConnectionFactory connectionFactory)
    {
        _connectionFactory =
            connectionFactory;
    }

    // Obtiene un BOM existente o crea uno nuevo.
    public async Task<int> ObtenerOCrearAsync(
        long idImportacion,
        int idArnes,
        string version,
        string archivoOrigen,
        int idUsuario)
    {
        var versionLimpia =
            version
                .Trim()
                .ToUpperInvariant();

        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var buscarCommand =
            connection.CreateCommand();

        buscarCommand.CommandText = """
            SELECT id_bom
            FROM bom
            WHERE id_arnes = @idArnes
              AND UPPER(version) = @version
            LIMIT 1;
            """;

        buscarCommand.Parameters.AddWithValue(
            "@idArnes",
            idArnes
        );

        buscarCommand.Parameters.AddWithValue(
            "@version",
            versionLimpia
        );

        var idExistente =
            await buscarCommand
                .ExecuteScalarAsync();

        if (
            idExistente is not null &&
            idExistente is not DBNull
        )
        {
            return Convert.ToInt32(
                idExistente
            );
        }

        await using var crearCommand =
            connection.CreateCommand();

        crearCommand.CommandText = """
            INSERT INTO bom (
                id_importacion,
                id_arnes,
                version,
                fecha_inicio,
                fecha_final,
                archivo_origen,
                usuario_importacion,
                vigente
            )
            VALUES (
                @idImportacion,
                @idArnes,
                @version,
                CURRENT_DATE,
                NULL,
                @archivoOrigen,
                @idUsuario,
                TRUE
            );
            """;

        crearCommand.Parameters.AddWithValue(
            "@idImportacion",
            idImportacion
        );

        crearCommand.Parameters.AddWithValue(
            "@idArnes",
            idArnes
        );

        crearCommand.Parameters.AddWithValue(
            "@version",
            versionLimpia
        );

        crearCommand.Parameters.AddWithValue(
            "@archivoOrigen",
            archivoOrigen.Trim()
        );

        crearCommand.Parameters.AddWithValue(
            "@idUsuario",
            idUsuario
        );

        await crearCommand
            .ExecuteNonQueryAsync();

        return Convert.ToInt32(
            crearCommand.LastInsertedId
        );
    }
    public async Task<int?>
        ObtenerBomAnteriorAsync(
            int idArnes,
            int idBomActual)
    {
        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText = """
            SELECT
                id_bom
            FROM bom
            WHERE id_arnes = @idArnes
            AND id_bom <> @idBomActual
            ORDER BY
                fecha_importacion DESC
            LIMIT 1;
            """;

        command.Parameters.AddWithValue(
            "@idArnes",
            idArnes
        );

        command.Parameters.AddWithValue(
            "@idBomActual",
            idBomActual
        );

        var resultado =
            await command.ExecuteScalarAsync();

        if (
            resultado is null ||
            resultado is DBNull
        )
        {
            return null;
        }

        return Convert.ToInt32(
            resultado
        );
    }


    public async Task<int?>
    ObtenerFamiliaBomAsync(
        int idBom)
    {
        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText = """
        SELECT
            a.id_familia
        FROM bom b
        INNER JOIN arneses a
            ON a.id_arnes = b.id_arnes
        WHERE b.id_bom = @idBom
        LIMIT 1;
        """;

        command.Parameters.AddWithValue(
            "@idBom",
            idBom
        );

        var resultado =
            await command.ExecuteScalarAsync();

        if (
            resultado is null ||
            resultado is DBNull
        )
        {
            return null;
        }

        return Convert.ToInt32(
            resultado
        );
    }



    // Crea o actualiza una fila del detalle del BOM.
    public async Task GuardarDetalleAsync(
        int idBom,
        int idMaterial,
        int numeroFila,
        decimal cantidadRequerida,
        string? estacion,
        decimal? stdPack)
    {
        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText = """
            INSERT INTO bom_detalle (
                id_bom,
                id_material,
                numero_fila,
                cantidad_requerida,
                localizacion_bom,
                std_pack_bom,
                tiene_advertencia,
                detalle_advertencia
            )
            VALUES (
                @idBom,
                @idMaterial,
                @numeroFila,
                @cantidadRequerida,
                @estacion,
                @stdPack,
                FALSE,
                NULL
            )
            ON DUPLICATE KEY UPDATE
                id_material =
                    VALUES(id_material),

                cantidad_requerida =
                    VALUES(cantidad_requerida),

                localizacion_bom =
                    COALESCE(
                    
                VALUES(localizacion_bom),
                    localizacion_bom),
                    
                std_pack_bom =
                    COALESCE(
                        VALUES(std_pack_bom),
                        std_pack_bom
                    ),   


                tiene_advertencia =
                    VALUES(tiene_advertencia),

                detalle_advertencia =
                    VALUES(detalle_advertencia);
            """;

        command.Parameters.AddWithValue(
            "@idBom",
            idBom
        );

        command.Parameters.AddWithValue(
            "@idMaterial",
            idMaterial
        );

        command.Parameters.AddWithValue(
            "@numeroFila",
            numeroFila
        );

        command.Parameters.AddWithValue(
            "@cantidadRequerida",
            cantidadRequerida
        );

        command.Parameters.AddWithValue(
            "@estacion",
            string.IsNullOrWhiteSpace(
                estacion
            )
                ? DBNull.Value
                : estacion
                    .Trim()
                    .ToUpperInvariant()
        );

        command.Parameters.AddWithValue(
            "@stdPack",
            stdPack.HasValue
                ? stdPack.Value
                : DBNull.Value
        );

        await command.ExecuteNonQueryAsync();


    }

    // Localiza el detalle BOM por arnés y material.
    public async Task<long?>
        ObtenerIdDetalleAsync(
            int idArnes,
            int idMaterial)
    {
        await using var connection =
            _connectionFactory
                .CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText = """
            SELECT
                bd.id_detalle
            FROM bom_detalle AS bd
            INNER JOIN bom AS b
                ON b.id_bom = bd.id_bom
                WHERE b.id_arnes = @idArnes
                    AND bd.id_material = @idMaterial
                    AND b.vigente = TRUE
            
            ORDER BY
                b.fecha_importacion DESC,
                bd.id_detalle DESC
            LIMIT 1;
            """;

        command.Parameters.AddWithValue(
            "@idArnes",
            idArnes
        );

        command.Parameters.AddWithValue(
            "@idMaterial",
            idMaterial
        );

        var resultado =
            await command
                .ExecuteScalarAsync();

        if (
            resultado is null ||
            resultado is DBNull
        )
        {
            return null;
        }

        return Convert.ToInt64(
            resultado
        );
    }

    // Asigna la estación oficial al detalle BOM.
    public async Task<bool>
        AsignarEstacionAsync(
            long idDetalle,
            int idEstacion,
            string nombreEstacion,
            decimal? stdPack)
    {
        var nombreLimpio =
            nombreEstacion
                .Trim()
                .ToUpperInvariant();

        await using var connection =
            _connectionFactory
                .CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText = """
            UPDATE bom_detalle
            SET
                id_estacion =
                    @idEstacion,

                localizacion_bom =
                    @nombreEstacion,

                std_pack_bom =
                    COALESCE(
                        @stdPack,
                        std_pack_bom
                    ),

                tiene_advertencia =
                    FALSE,

                detalle_advertencia =
                    NULL

            WHERE id_detalle =
                @idDetalle;
            """;
        command.Parameters.AddWithValue(
            "@idDetalle",
            idDetalle
        );

        command.Parameters.AddWithValue(
            "@idEstacion",
            idEstacion
        );

        command.Parameters.AddWithValue(
            "@nombreEstacion",
            nombreLimpio
        );

        command.Parameters.AddWithValue(
            "@stdPack",
            stdPack.HasValue
                ? stdPack.Value
                : DBNull.Value
        );

        var filasAfectadas =
            await command
                .ExecuteNonQueryAsync();

        return filasAfectadas > 0;
    }

    // Cuenta los materiales asignados a una estación.
    public async Task<int>
        ContarMaterialesPorEstacionAsync(
            int idEstacion)
    {
        await using var connection =
            _connectionFactory
                .CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText = """
            SELECT
                COUNT(DISTINCT id_material)
            FROM bom_detalle
            WHERE id_estacion = @idEstacion;
            """;

        command.Parameters.AddWithValue(
            "@idEstacion",
            idEstacion
        );

        var resultado =
            await command
                .ExecuteScalarAsync();

        if (
            resultado is null ||
            resultado is DBNull
        )
        {
            return 0;
        }

        return Convert.ToInt32(
            resultado
        );
    }
    // Obtiene la relación completa de materiales
    // para exportar etiquetas por proyecto y familia.
    public async Task<
        List<MaterialBarcodeRelationRow>>
        ObtenerRelacionesCodigosBarrasAsync()
    {
        var relaciones =
            new List<
                MaterialBarcodeRelationRow
            >();

        await using var connection =
            _connectionFactory
                .CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText = """
            SELECT DISTINCT
                bd.id_detalle AS id_bom_detalle,

                p.id_proyecto,

                UPPER(
                    TRIM(p.nombre)
                ) AS proyecto,

                f.id_familia,

                UPPER(
                    TRIM(f.nombre)
                ) AS familia,

                a.id_arnes,

                UPPER(
                    TRIM(a.numero_parte_arnes)
                ) AS numero_arnes,

                UPPER(
                    TRIM(a.nivel_diseno)
                ) AS diseno_arnes,

                bd.id_estacion,

                UPPER(
                    TRIM(
                        COALESCE(
                            e.nombre,
                            bd.localizacion_bom,
                            ''
                        )
                    )
                ) AS estacion,

                m.id_material,
            UPPER(
                TRIM(
                    m.numero_parte_material
                )
            ) AS numero_material,

            TRIM(
                m.descripcion
            ) AS descripcion,

            UPPER(
                TRIM(
                    m.generic_code
                )
            ) AS generic_code,

            m.unidad_medida,
            m.tipo_empaque,

            COALESCE(
                bd.std_pack_bom,
                m.std_pack
            ) AS std_pack,

            UPPER(
                TRIM(
                    COALESCE(
                        m.codigo_barras,
                        m.numero_parte_material
                    )
                )
            ) AS codigo_barras

        FROM bom_detalle AS bd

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

        INNER JOIN materiales AS m
            ON m.id_material =
               bd.id_material

        LEFT JOIN estaciones AS e
            ON e.id_estacion =
               bd.id_estacion

        WHERE b.vigente = TRUE
          AND f.activo = TRUE
          AND p.activo = TRUE
          AND m.activo = TRUE
        ORDER BY
            proyecto,
            familia,
            numero_arnes,
            diseno_arnes,
            estacion,
            numero_material;
        """;

        await using var reader =
            await command
                .ExecuteReaderAsync();

        while (await reader.ReadAsync())
        {
            relaciones.Add(
                new MaterialBarcodeRelationRow
                {
                    IdBomDetalle =
                        reader.GetInt64(
                            "id_bom_detalle"
                        ),

                    IdProyecto =
                        reader.GetInt32(
                            "id_proyecto"
                        ),

                    Proyecto =
                        reader.GetString(
                            "proyecto"
                        ),
                    IdFamilia =
                        reader.GetInt32(
                            "id_familia"
                         ),

                    Familia =
                        reader.GetString(
                            "familia"
                        ),
                    IdArnes =
                        reader.GetInt32(
                            "id_arnes"
                        ),

                    NumeroArnes =
                        reader.GetString(
                            "numero_arnes"
                        ),

                    DisenoArnes =
                        reader.GetString(
                            "diseno_arnes"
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

                    Estacion =
                        reader.GetString(
                            "estacion"
                        ),

                    IdMaterial =
                        reader.GetInt32(
                            "id_material"
                        ),

                    NumeroParteMaterial =
                        reader.GetString(
                            "numero_material"
                        ),

                    Descripcion =
                        reader.GetString(
                            "descripcion"
                        ),

                    GenericCode =
                        reader.GetString(
                            "generic_code"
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

                    CodigoBarras =
                        reader.GetString(
                            "codigo_barras"
                        )
                }
            );
        }

        return relaciones;
    }
    // Obtiene la relación QR de un detalle BOM específico.
    public async Task<MaterialBarcodeRelationRow?>
        ObtenerRelacionCodigoBarrasAsync(
            long idBomDetalle)
    {
        var relaciones =
            await ObtenerRelacionesCodigosBarrasAsync();

        return relaciones.FirstOrDefault(
            relacion =>
                relacion.IdBomDetalle ==
                idBomDetalle
        );
    }








    // Obtiene y valida el contexto real
    // relacionado con un detalle del BOM.
    public async Task<MaterialQrContextoDto?>
        ObtenerContextoQrAsync(
            long idBomDetalle,
            bool exigirBomVigente = true)
    {
        await using var connection =
            _connectionFactory
                .CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText = """
        SELECT
            bd.id_detalle
                AS id_bom_detalle,

            p.id_proyecto,

            UPPER(
                TRIM(p.nombre)
            ) AS proyecto,

            f.id_familia,

            UPPER(
                TRIM(f.nombre)
            ) AS familia,

            a.id_arnes,

            UPPER(
                TRIM(
                    a.numero_parte_arnes
                )
            ) AS numero_arnes,

            UPPER(
                TRIM(
                    a.nivel_diseno
                )
            ) AS diseno_arnes,

            e.id_estacion,

            UPPER(
                TRIM(e.nombre)
            ) AS estacion,

            m.id_material,

            UPPER(
                TRIM(
                    m.numero_parte_material
                )
            ) AS numero_material,

            TRIM(
                m.descripcion
            ) AS descripcion,

            UPPER(
                TRIM(
                    m.generic_code
                )
            ) AS generic_code,

            m.unidad_medida,
            m.tipo_empaque,

            bd.cantidad_requerida
                AS bom_qty,

            COALESCE(
                NULLIF(
                    bd.std_pack_bom,
                    0
                ),
                NULLIF(
                    m.std_pack,
                    0
                )
            ) AS std_pack,
            bd.plan_diario
                AS plan,
        CASE
            WHEN COALESCE(
                NULLIF(
                    bd.std_pack_bom,
                    0
                ),
                NULLIF(
                    m.std_pack,
                    0
                )
            ) IS NOT NULL
            THEN TRUE
            ELSE FALSE
        END AS requiere_cantidad,

        CASE
            WHEN
                bd.plan_diario > 0
                AND COALESCE(
                    NULLIF(
                        bd.std_pack_bom,
                        0
                    ),
                    NULLIF(
                        m.std_pack,
                        0
                    )
                ) IS NOT NULL
            THEN
                bd.plan_diario /
                COALESCE(
                    NULLIF(
                    bd.std_pack_bom,
                    0
                    ),
                    NULLIF(
                        m.std_pack,
                        0
                    )
                )
            ELSE NULL
        END AS bolsas_calculadas,

            CASE
            WHEN
                bd.plan_diario > 0
                AND COALESCE(
                    NULLIF(
                        bd.std_pack_bom,
                        0
                    ),
                    NULLIF(
                        m.std_pack,
                        0
                    )
                ) IS NOT NULL
            THEN GREATEST(
                CEILING(
                    bd.plan_diario /
                    COALESCE(
                        NULLIF(
                            bd.std_pack_bom,
                            0
                        ),
                        NULLIF(
                            m.std_pack,
                            0
                        )
                    )
                )
                -
                COALESCE(
                    (
                        SELECT
                            SUM(
                                sd.cantidad_bolsas
                            )
                        FROM solicitud_detalle AS sd

                        INNER JOIN solicitudes AS s
                            ON s.id_solicitud =
                            sd.id_solicitud

                        WHERE sd.id_bom_detalle =
                            bd.id_detalle

                        AND sd.requiere_cantidad =
                            TRUE

                        AND DATE(
                            s.fecha_solicitud
                        ) = CURRENT_DATE

                        AND s.id_estado <> 8
                    ),
                    0
                ),
                0
            )
            ELSE NULL
        END AS maximo_bolsas
        FROM bom_detalle AS bd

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

        INNER JOIN materiales AS m
            ON m.id_material =
               bd.id_material

        INNER JOIN estaciones AS e
            ON e.id_estacion =
               bd.id_estacion

        WHERE bd.id_detalle =
              @idBomDetalle

          AND (@exigirVigente = 1 OR b.vigente = TRUE)

          AND (
              a.activo = TRUE
              OR a.estado = 'ACTIVO'
          )
          AND f.activo = TRUE
          AND p.activo = TRUE
          AND m.activo = TRUE
          AND e.activo = TRUE

        LIMIT 1;
        """;

        command.Parameters.AddWithValue(
            "@idBomDetalle",
            idBomDetalle
        );

        command.Parameters.AddWithValue(
            "@exigirVigente",
            exigirBomVigente ? 1 : 0
        );

        await using var reader =
            await command
                .ExecuteReaderAsync();

        if (!await reader.ReadAsync())
        {
            return null;
        }

        return new MaterialQrContextoDto
        {
            IdBomDetalle =
                reader.GetInt64(
                    "id_bom_detalle"
                ),

            IdProyecto =
                reader.GetInt32(
                    "id_proyecto"
                ),

            Proyecto =
                reader.GetString(
                    "proyecto"
                ),

            IdFamilia =
                reader.GetInt32(
                    "id_familia"
                ),

            Familia =
                reader.GetString(
                    "familia"
                ),

            IdArnes =
                reader.GetInt32(
                    "id_arnes"
                ),

            NumeroArnes =
                reader.GetString(
                    "numero_arnes"
                ),

            DisenoArnes =
                reader.GetString(
                    "diseno_arnes"
                ),

            IdEstacion =
                reader.GetInt32(
                    "id_estacion"
                ),

            Estacion =
                reader.GetString(
                    "estacion"
                ),

            IdMaterial =
                reader.GetInt32(
                    "id_material"
                ),

            NumeroParteMaterial =
                reader.GetString(
                    "numero_material"
                ),

            Descripcion =
                reader.GetString(
                    "descripcion"
                ),

            GenericCode =
                reader.GetString(
                    "generic_code"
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

            Plan =
                reader.IsDBNull(
                    reader.GetOrdinal(
                        "plan"
                    )
                )
                    ? null
                    : reader.GetDecimal(
                        "plan"
                    ),

            BomQty =
                reader.GetDecimal(
                    "bom_qty"
                ),

            RequiereCantidad =
                reader.GetBoolean(
                    "requiere_cantidad"
                ),

            BolsasCalculadas =
                reader.IsDBNull(
                    reader.GetOrdinal(
                        "bolsas_calculadas"
                    )
                )
                    ? null
                    : reader.GetDecimal(
                        "bolsas_calculadas"
                    ),

            MaximoBolsas =
                reader.IsDBNull(
                    reader.GetOrdinal(
                        "maximo_bolsas"
                    )
                )
                    ? null
                    : Convert.ToInt32(
                        reader.GetDecimal(
                            "maximo_bolsas"
                        )
                    )
        };
    }
    // Obtiene el contexto BOM de un material
    // según la estación seleccionada.
    public async Task<MaterialQrContextoDto?>
        ObtenerContextoMaterialAsync(
            int idMaterial,
            int idEstacion)
    {
        await using var connection =
            _connectionFactory
                .CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText = """
        SELECT
            bd.id_detalle
        FROM bom_detalle AS bd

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

        INNER JOIN materiales AS m
            ON m.id_material =
               bd.id_material

        INNER JOIN estaciones AS e
            ON e.id_estacion =
               bd.id_estacion

        WHERE bd.id_material =
              @idMaterial

          AND bd.id_estacion =
              @idEstacion

          AND b.vigente = TRUE
          AND a.activo = TRUE
          AND f.activo = TRUE
          AND p.activo = TRUE
          AND m.activo = TRUE
          AND e.activo = TRUE

        ORDER BY
            b.id_bom DESC,
            bd.id_detalle DESC

        LIMIT 1;
        """;

        command.Parameters.AddWithValue(
            "@idMaterial",
            idMaterial
        );

        command.Parameters.AddWithValue(
            "@idEstacion",
            idEstacion
        );

        var resultado =
            await command
                .ExecuteScalarAsync();

        if (
            resultado is null ||
            resultado is DBNull
        )
        {
            return null;
        }

        var idBomDetalle =
            Convert.ToInt64(
                resultado
            );

        // Reutiliza la consulta contextual del QR.
        return await ObtenerContextoQrAsync(
            idBomDetalle
        );
    }
    // Cambia la estación de un detalle BOM específico.
    // Valida que la estación nueva pertenezca
    // a la misma familia y registra el cambio.
    public async Task<CambioEstacionDetalleBomDto?>
        CambiarEstacionDetalleAsync(
            long idDetalle,
            int idEstacionNueva,
            int idUsuario,
            string motivo)
    {
        var motivoLimpio =
            motivo.Trim();

        await using var connection =
            _connectionFactory
                .CreateConnection();

        await connection.OpenAsync();

        await using var transaction =
            await connection
                .BeginTransactionAsync();

        try
        {
            int idMaterial;
            string numeroMaterial;

            int? idEstacionAnterior;
            string estacionAnterior;

            string estacionNueva;

            // Obtiene el detalle BOM y valida que
            // la estación nueva pertenezca a la familia.
            await using (
                var buscarCommand =
                    connection.CreateCommand()
            )
            {
                buscarCommand.Transaction =
                    transaction;

                buscarCommand.CommandText = """
                SELECT
                    bd.id_material,

                    UPPER(
                        TRIM(
                            m.numero_parte_material
                        )
                    ) AS numero_material,

                    bd.id_estacion
                        AS id_estacion_anterior,

                    COALESCE(
                        UPPER(
                            TRIM(
                                e_actual.nombre
                            )
                        ),
                        'SIN ESTACION'
                    ) AS estacion_anterior,

                    UPPER(
                        TRIM(
                            e_nueva.nombre
                        )
                    ) AS estacion_nueva

                FROM bom_detalle AS bd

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

                INNER JOIN materiales AS m
                    ON m.id_material =
                       bd.id_material

                LEFT JOIN estaciones AS e_actual
                    ON e_actual.id_estacion =
                       bd.id_estacion

                INNER JOIN estaciones AS e_nueva
                    ON e_nueva.id_estacion =
                       @idEstacionNueva

                   AND e_nueva.id_familia =
                       f.id_familia

                   AND e_nueva.activo =
                       TRUE

                WHERE bd.id_detalle =
                      @idDetalle

                  AND b.vigente =
                      TRUE

                  AND a.activo =
                      TRUE

                  AND f.activo =
                      TRUE

                  AND p.activo =
                      TRUE

                  AND m.activo =
                      TRUE

                LIMIT 1

                FOR UPDATE;
                """;

                buscarCommand.Parameters
                    .AddWithValue(
                        "@idDetalle",
                        idDetalle
                    );

                buscarCommand.Parameters
                    .AddWithValue(
                        "@idEstacionNueva",
                        idEstacionNueva
                    );

                await using var reader =
                    await buscarCommand
                        .ExecuteReaderAsync();

                if (!await reader.ReadAsync())
                {
                    await transaction
                        .RollbackAsync();

                    return null;
                }

                idMaterial =
                    reader.GetInt32(
                        "id_material"
                    );

                numeroMaterial =
                    reader.GetString(
                        "numero_material"
                    );

                idEstacionAnterior =
                    reader.IsDBNull(
                        reader.GetOrdinal(
                            "id_estacion_anterior"
                        )
                    )
                        ? null
                        : reader.GetInt32(
                            "id_estacion_anterior"
                        );

                estacionAnterior =
                    reader.GetString(
                        "estacion_anterior"
                    );

                estacionNueva =
                    reader.GetString(
                        "estacion_nueva"
                    );
            }

            // Si el material ya tiene esa estación,
            // no realiza cambios ni genera otro QR.
            if (
                idEstacionAnterior ==
                idEstacionNueva
            )
            {
                await transaction
                    .RollbackAsync();

                return new CambioEstacionDetalleBomDto
                {
                    IdBomDetalle =
                        idDetalle,

                    IdMaterial =
                        idMaterial,

                    NumeroMaterial =
                        numeroMaterial,

                    IdEstacionAnterior =
                        idEstacionAnterior,

                    EstacionAnterior =
                        estacionAnterior,

                    IdEstacionNueva =
                        idEstacionNueva,

                    EstacionNueva =
                        estacionNueva,

                    RequiereReemplazarQr =
                        false,

                    ContenidoQr =
                        string.Empty
                };
            }

            // Actualiza únicamente el detalle BOM elegido.
            await using (
                var actualizarCommand =
                    connection.CreateCommand()
            )
            {
                actualizarCommand.Transaction =
                    transaction;

                actualizarCommand.CommandText = """
                UPDATE bom_detalle
                SET
                    id_estacion =
                        @idEstacionNueva,

                    localizacion_bom =
                        @estacionNueva,

                    tiene_advertencia =
                        FALSE,

                    detalle_advertencia =
                        NULL

                WHERE id_detalle =
                      @idDetalle;
                """;

                actualizarCommand.Parameters
                    .AddWithValue(
                        "@idDetalle",
                        idDetalle
                    );

                actualizarCommand.Parameters
                    .AddWithValue(
                        "@idEstacionNueva",
                        idEstacionNueva
                    );

                actualizarCommand.Parameters
                    .AddWithValue(
                        "@estacionNueva",
                        estacionNueva
                    );

                var filasActualizadas =
                    await actualizarCommand
                        .ExecuteNonQueryAsync();

                if (filasActualizadas != 1)
                {
                    throw new InvalidOperationException(
                        "No se pudo actualizar el detalle BOM."
                    );
                }
            }

            // Registra el movimiento en la bitácora.
            await using (
                var bitacoraCommand =
                    connection.CreateCommand()
            )
            {
                bitacoraCommand.Transaction =
                    transaction;

                bitacoraCommand.CommandText = """
                INSERT INTO bitacora (
                    id_usuario,
                    accion,
                    tabla_afectada,
                    id_registro,
                    detalle
                )
                VALUES (
                    @idUsuario,
                    'CAMBIO_ESTACION_BOM',
                    'bom_detalle',
                    @idRegistro,
                    @detalle
                );
                """;

                bitacoraCommand.Parameters
                    .AddWithValue(
                        "@idUsuario",
                        idUsuario
                    );

                bitacoraCommand.Parameters
                    .AddWithValue(
                        "@idRegistro",
                        idDetalle.ToString()
                    );

                bitacoraCommand.Parameters
                    .AddWithValue(
                        "@detalle",
                        $"Material {numeroMaterial}. " +
                        $"Estación anterior: " +
                        $"{estacionAnterior} " +
                        $"(ID " +
                        $"{idEstacionAnterior?.ToString() ?? "N/A"}). " +
                        $"Estación nueva: " +
                        $"{estacionNueva} " +
                        $"(ID {idEstacionNueva}). " +
                        $"Motivo: {motivoLimpio}"
                    );

                await bitacoraCommand
                    .ExecuteNonQueryAsync();
            }

            await transaction
                .CommitAsync();

            // El endpoint completará ContenidoQr
            // consultando nuevamente la relación oficial.
            return new CambioEstacionDetalleBomDto
            {
                IdBomDetalle =
                    idDetalle,

                IdMaterial =
                    idMaterial,

                NumeroMaterial =
                    numeroMaterial,

                IdEstacionAnterior =
                    idEstacionAnterior,

                EstacionAnterior =
                    estacionAnterior,

                IdEstacionNueva =
                    idEstacionNueva,

                EstacionNueva =
                    estacionNueva,

                RequiereReemplazarQr =
                    true,

                ContenidoQr =
                    string.Empty
            };
        }
        catch
        {
            if (
                transaction.Connection
                is not null
            )
            {
                await transaction
                    .RollbackAsync();
            }

            throw;
        }
    }




    public async Task<int>
        AsignarConveyerAFaltantesAsync(
            int idFamilia)
    {
        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText = """
        UPDATE bom_detalle AS bd

        INNER JOIN bom AS b
            ON b.id_bom =
               bd.id_bom
           AND b.vigente = TRUE

        INNER JOIN arneses AS a
            ON a.id_arnes =
               b.id_arnes
           AND a.activo = TRUE

        INNER JOIN estaciones AS e
            ON e.id_familia =
               a.id_familia
           AND UPPER(
                TRIM(e.nombre)
           ) = 'CONVEYER'
           AND e.activo = TRUE

        SET
            bd.id_estacion =
                e.id_estacion,

            bd.localizacion_bom =
                UPPER(TRIM(e.nombre)),

            bd.tiene_advertencia =
                TRUE,

            bd.detalle_advertencia =
                'Estación no informada o no reconocida. Se asignó CONVEYER automáticamente.'

        WHERE a.id_familia =
              @idFamilia

          AND bd.id_estacion IS NULL;
        """;

        command.Parameters.AddWithValue(
            "@idFamilia",
            idFamilia
        );

        var filasActualizadas =
            await command.ExecuteNonQueryAsync();


        return filasActualizadas;
    }

    public async Task<
    List<BomMaterialDto>>
    ObtenerMaterialesBomAsync(
        int idBom)
    {
        var materiales =
            new List<BomMaterialDto>();

        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText = """
            SELECT
                id_material,
                cantidad_requerida
            FROM bom_detalle
            WHERE id_bom = @idBom;
            """;

        command.Parameters.AddWithValue(
            "@idBom",
            idBom
        );

        await using var reader =
            await command.ExecuteReaderAsync();

        while (await reader.ReadAsync())
        {
            materiales.Add(
                new BomMaterialDto
                {
                    IdMaterial =
                        reader.GetInt32(
                            "id_material"
                        ),

                    CantidadRequerida =
                        reader.GetDecimal(
                            "cantidad_requerida"
                        )
                }
            );
        }

        return materiales;
    }

    public async Task<Arnes?>
    ObtenerArnesPorBomAsync(
        int idBom)
    {
        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText = """
        SELECT
            a.id_arnes,
            a.id_familia,
            a.numero_parte_arnes,
            a.nivel_diseno
        FROM bom b
        INNER JOIN arneses a
            ON a.id_arnes = b.id_arnes
        WHERE b.id_bom = @idBom
        LIMIT 1;
        """;

        command.Parameters.AddWithValue(
            "@idBom",
            idBom
        );

        await using var reader =
            await command.ExecuteReaderAsync();

        if (!await reader.ReadAsync())
        {
            return null;
        }

        return new Arnes
        {
            IdArnes =
                reader.GetInt32(
                    "id_arnes"
                ),

            IdFamilia =
                reader.GetInt32(
                    "id_familia"
                ),

            NumeroParteArnes =
                reader.GetString(
                    "numero_parte_arnes"
                ),

            NivelDiseno =
                reader.GetString(
                    "nivel_diseno"
                )
        };
    }

    public async Task<int?>
    ObtenerBomAnteriorPorFamiliaAsync(
        int idFamilia,
        int idBomActual)
    {
        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText = """
            SELECT
                b.id_bom
            FROM bom b
            INNER JOIN arneses a
                ON a.id_arnes = b.id_arnes
            WHERE a.id_familia = @idFamilia
            AND b.id_bom <> @idBomActual
            ORDER BY
                b.fecha_importacion DESC
            LIMIT 1;
            """;

        command.Parameters.AddWithValue(
            "@idFamilia",
            idFamilia
        );

        command.Parameters.AddWithValue(
            "@idBomActual",
            idBomActual
        );

        var resultado =
            await command.ExecuteScalarAsync();

        if (
            resultado is null ||
            resultado is DBNull
        )
        {
            return null;
        }

        return Convert.ToInt32(
            resultado
        );
    }

    public async Task<MaterialQrContextoDto?>
     ObtenerContextoQrPorMaterialAsync(
         int idArnes,
         int idMaterial,
         bool exigirBomVigente = true)
    {
        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText = """
        SELECT
            bd.id_detalle
        FROM bom_detalle AS bd
        INNER JOIN bom AS b
            ON b.id_bom = bd.id_bom
        WHERE
            b.id_arnes = @idArnes
            AND bd.id_material = @idMaterial
            AND (@exigirVigente = 1 OR b.vigente = TRUE)
        ORDER BY
            bd.id_detalle DESC
        LIMIT 1;
        """;

        command.Parameters.AddWithValue(
            "@idArnes",
            idArnes
        );

        command.Parameters.AddWithValue(
            "@idMaterial",
            idMaterial
        );

        command.Parameters.AddWithValue(
            "@exigirVigente",
            exigirBomVigente ? 1 : 0
        );

        var resultado =
            await command.ExecuteScalarAsync();

        if (
            resultado is null ||
            resultado is DBNull
        )
        {
            return null;
        }

        var idBomDetalle =
            Convert.ToInt64(
                resultado
            );

        return await ObtenerContextoQrAsync(
            idBomDetalle,
            exigirBomVigente
        );
    }

    // Contexto solo de catalogo para requisicion extraordinaria.
    // Identifica el material sin relacion BOM: IdBomDetalle = 0
    // significa "sin relacion BOM" y el destino lo captura el usuario.
    public async Task<MaterialQrContextoDto?>
        ObtenerContextoSoloMaterialRequisicionAsync(
            int idMaterial)
    {
        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText = """
        SELECT
            UPPER(TRIM(m.numero_parte_material)) AS numero_material,
            TRIM(m.descripcion) AS descripcion,
            UPPER(TRIM(COALESCE(m.generic_code, ''))) AS generic_code,
            m.unidad_medida,
            m.tipo_empaque,
            m.std_pack
        FROM materiales AS m
        WHERE m.id_material = @idMaterial
          AND m.activo = TRUE
        LIMIT 1;
        """;

        command.Parameters.AddWithValue(
            "@idMaterial",
            idMaterial
        );

        await using var reader =
            await command.ExecuteReaderAsync();

        if (!await reader.ReadAsync())
        {
            return null;
        }

        decimal? stdPack =
            reader.IsDBNull(reader.GetOrdinal("std_pack"))
                ? null
                : reader.GetDecimal("std_pack");

        if (stdPack.HasValue && stdPack.Value <= 0)
        {
            stdPack = null;
        }

        return new MaterialQrContextoDto
        {
            IdBomDetalle = 0,
            IdProyecto = 0,
            Proyecto = string.Empty,
            IdFamilia = 0,
            Familia = string.Empty,
            IdArnes = 0,
            NumeroArnes = string.Empty,
            DisenoArnes = string.Empty,
            IdEstacion = 0,
            Estacion = string.Empty,
            IdMaterial = idMaterial,
            NumeroParteMaterial =
                reader.GetString("numero_material"),
            Descripcion = reader.GetString("descripcion"),
            GenericCode = reader.GetString("generic_code"),
            UnidadMedida =
                reader.IsDBNull(reader.GetOrdinal("unidad_medida"))
                    ? null
                    : reader.GetString("unidad_medida"),
            TipoEmpaque =
                reader.IsDBNull(reader.GetOrdinal("tipo_empaque"))
                    ? null
                    : reader.GetString("tipo_empaque"),
            StdPack = stdPack,
            Plan = null,
            BomQty = 0,
            RequiereCantidad = stdPack.HasValue,
            BolsasCalculadas = null,
            MaximoBolsas = null
        };
    }

    // Contexto para requisicion extraordinaria segun destino
    // seleccionado por el usuario. NO exige BOM vigente ni
    // relacion en el plan: valida catalogo de material y la
    // jerarquia proyecto/familia/estacion activos. Si existe
    // una relacion BOM (vigente o no) con ese destino, se
    // devuelve como trazabilidad, sin limites de plan diario.
    public async Task<MaterialQrContextoDto?>
        ObtenerContextoMaterialRequisicionAsync(
            int idMaterial,
            int idProyecto,
            int idFamilia,
            int idEstacion)
    {
        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        // Valida la jerarquia del destino y obtiene sus nombres.
        await using var destinoCommand =
            connection.CreateCommand();

        destinoCommand.CommandText = """
        SELECT
            p.id_proyecto,
            UPPER(TRIM(p.nombre)) AS proyecto,
            f.id_familia,
            UPPER(TRIM(f.nombre)) AS familia,
            e.id_estacion,
            UPPER(TRIM(e.nombre)) AS estacion
        FROM estaciones AS e
        INNER JOIN familias AS f
            ON f.id_familia = e.id_familia
        INNER JOIN proyectos AS p
            ON p.id_proyecto = f.id_proyecto
        WHERE p.id_proyecto = @idProyecto
          AND f.id_familia = @idFamilia
          AND e.id_estacion = @idEstacion
          AND p.activo = TRUE
          AND f.activo = TRUE
          AND e.activo = TRUE
        LIMIT 1;
        """;

        destinoCommand.Parameters.AddWithValue(
            "@idProyecto",
            idProyecto
        );

        destinoCommand.Parameters.AddWithValue(
            "@idFamilia",
            idFamilia
        );

        destinoCommand.Parameters.AddWithValue(
            "@idEstacion",
            idEstacion
        );

        await using var destinoReader =
            await destinoCommand.ExecuteReaderAsync();

        if (!await destinoReader.ReadAsync())
        {
            return null;
        }

        var nombreProyecto =
            destinoReader.GetString("proyecto");

        var nombreFamilia =
            destinoReader.GetString("familia");

        var nombreEstacion =
            destinoReader.GetString("estacion");

        await destinoReader.CloseAsync();

        // Busca una relacion BOM de trazabilidad para el
        // material en el destino indicado, prefiriendo la
        // vigente pero sin exigirla.
        await using var detalleCommand =
            connection.CreateCommand();

        detalleCommand.CommandText = """
        SELECT bd.id_detalle
        FROM bom_detalle AS bd
        INNER JOIN bom AS b
            ON b.id_bom = bd.id_bom
        INNER JOIN arneses AS a
            ON a.id_arnes = b.id_arnes
        INNER JOIN familias AS f
            ON f.id_familia = a.id_familia
        INNER JOIN proyectos AS p
            ON p.id_proyecto = f.id_proyecto
        INNER JOIN materiales AS m
            ON m.id_material = bd.id_material
        INNER JOIN estaciones AS e
            ON e.id_estacion = bd.id_estacion
        WHERE bd.id_material = @idMaterial
          AND bd.id_estacion = @idEstacion
          AND f.id_familia = @idFamilia
          AND p.id_proyecto = @idProyecto
          AND m.activo = TRUE
          AND a.activo = TRUE
          AND f.activo = TRUE
          AND p.activo = TRUE
          AND e.activo = TRUE
        ORDER BY b.vigente DESC, b.id_bom DESC, bd.id_detalle DESC
        LIMIT 1;
        """;

        detalleCommand.Parameters.AddWithValue(
            "@idMaterial",
            idMaterial
        );

        detalleCommand.Parameters.AddWithValue(
            "@idEstacion",
            idEstacion
        );

        detalleCommand.Parameters.AddWithValue(
            "@idFamilia",
            idFamilia
        );

        detalleCommand.Parameters.AddWithValue(
            "@idProyecto",
            idProyecto
        );

        var resultadoDetalle =
            await detalleCommand.ExecuteScalarAsync();

        if (resultadoDetalle is not null &&
            resultadoDetalle is not DBNull)
        {
            var idBomDetalle =
                Convert.ToInt64(resultadoDetalle);

            var contexto =
                await ObtenerContextoQrAsync(
                    idBomDetalle,
                    exigirBomVigente: false
                );

            if (contexto is not null)
            {
                // Requisicion extraordinaria: sin limite de plan diario.
                contexto.Plan = null;
                contexto.BolsasCalculadas = null;
                contexto.MaximoBolsas = null;

                return contexto;
            }
        }

        // Sin relacion BOM: contexto solo de catalogo
        // con el destino seleccionado por el usuario.
        var contextoSoloCatalogo =
            await ObtenerContextoSoloMaterialRequisicionAsync(
                idMaterial
            );

        if (contextoSoloCatalogo is null)
        {
            return null;
        }

        contextoSoloCatalogo.IdProyecto = idProyecto;
        contextoSoloCatalogo.Proyecto = nombreProyecto;
        contextoSoloCatalogo.IdFamilia = idFamilia;
        contextoSoloCatalogo.Familia = nombreFamilia;
        contextoSoloCatalogo.IdEstacion = idEstacion;
        contextoSoloCatalogo.Estacion = nombreEstacion;

        return contextoSoloCatalogo;
    }

}
















