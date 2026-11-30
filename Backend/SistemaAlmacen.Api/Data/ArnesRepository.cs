using SistemaAlmacen.Api.Models;

namespace SistemaAlmacen.Api.Data;

// Gestiona las operaciones de arneses en MySQL.
public sealed class ArnesRepository
{
    private readonly MySqlConnectionFactory _connectionFactory;

    public ArnesRepository(
        MySqlConnectionFactory connectionFactory)
    {
        _connectionFactory = connectionFactory;
    }

    // Obtiene todos los arneses con su familia y proyecto.
    public async Task<List<Arnes>> ObtenerTodosAsync()
    {
        var arneses = new List<Arnes>();

        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText = """
            SELECT
                a.id_arnes,
                a.id_familia,
                f.nombre AS nombre_familia,
                f.id_proyecto,
                p.nombre AS nombre_proyecto,
                a.numero_parte_arnes,
                a.descripcion,
                a.nivel_diseno,
                a.fecha_vigencia,
                a.activo,
                a.mostrar_mrp,
                a.mostrar_plan_diario,
                a.estado
            FROM arneses AS a
            INNER JOIN familias AS f
                ON f.id_familia = a.id_familia
            INNER JOIN proyectos AS p
                ON p.id_proyecto = f.id_proyecto
            ORDER BY
                p.nombre,
                f.nombre,
                a.numero_parte_arnes;
            """;

        await using var reader =
            await command.ExecuteReaderAsync();

        // Convierte cada registro en un objeto Arnes.
        while (await reader.ReadAsync())
        {
            arneses.Add(new Arnes
            {
                IdArnes = reader.GetInt32("id_arnes"),
                IdFamilia = reader.GetInt32("id_familia"),
                NombreFamilia =
                    reader.GetString("nombre_familia"),
                IdProyecto = reader.GetInt32("id_proyecto"),
                NombreProyecto =
                    reader.GetString("nombre_proyecto"),
                NumeroParteArnes =
                    reader.GetString("numero_parte_arnes"),
                Descripcion = reader.IsDBNull(
                    reader.GetOrdinal("descripcion")
                )
                    ? null
                    : reader.GetString("descripcion"),
                NivelDiseno =
                    reader.GetString("nivel_diseno"),
                FechaVigencia = reader.IsDBNull(
                    reader.GetOrdinal("fecha_vigencia")
                )
                    ? null
                    : DateOnly.FromDateTime(
                        reader.GetDateTime("fecha_vigencia")
                    ),
                Activo = reader.GetBoolean("activo"),

                MostrarMrp = reader.GetBoolean("mostrar_mrp"),
                MostrarPlanDiario = reader.GetBoolean("mostrar_plan_diario"),

                Estado = reader.GetString("estado")
            });
        }

        return arneses;
    }

    // Obtiene un arnÃ©s por su identificador.
    public async Task<Arnes?> ObtenerPorIdAsync(int idArnes)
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
                f.nombre AS nombre_familia,
                f.id_proyecto,
                p.nombre AS nombre_proyecto,
                a.numero_parte_arnes,
                a.descripcion,
                a.nivel_diseno,
                a.fecha_vigencia,
                a.activo,
                a.mostrar_mrp,
                a.mostrar_plan_diario,
                a.estado
            FROM arneses AS a
            INNER JOIN familias AS f
                ON f.id_familia = a.id_familia
            INNER JOIN proyectos AS p
                ON p.id_proyecto = f.id_proyecto
            WHERE a.id_arnes = @idArnes;
            """;

        // EnvÃ­a el identificador mediante un parÃ¡metro seguro.
        command.Parameters.AddWithValue(
            "@idArnes",
            idArnes
        );

        await using var reader =
            await command.ExecuteReaderAsync();

        // Devuelve null cuando el arnÃ©s no existe.
        if (!await reader.ReadAsync())
        {
            return null;
        }

        return new Arnes
        {
            IdArnes = reader.GetInt32("id_arnes"),

            IdFamilia = reader.GetInt32("id_familia"),

            NombreFamilia = reader.GetString("nombre_familia"),

            IdProyecto = reader.GetInt32("id_proyecto"),

            NombreProyecto = reader.GetString("nombre_proyecto"),

            NumeroParteArnes = reader.GetString("numero_parte_arnes"),
            Descripcion = reader.IsDBNull(
                reader.GetOrdinal("descripcion")
            )
                ? null
                : reader.GetString("descripcion"),

            NivelDiseno = reader.GetString("nivel_diseno"),

            FechaVigencia = reader.IsDBNull(
                reader.GetOrdinal("fecha_vigencia")
            )
                ? null
                : DateOnly.FromDateTime(
                    reader.GetDateTime("fecha_vigencia")
                ),

            Activo = reader.GetBoolean("activo"),

            MostrarMrp = reader.GetBoolean("mostrar_mrp"),
                MostrarPlanDiario = reader.GetBoolean("mostrar_plan_diario"),

            Estado = reader.GetString("estado")

        };
    }


    // Busca un arnÃ©s por nÃºmero de parte y nivel de diseÃ±o.
    public async Task<Arnes?> ObtenerPorNumeroYDisenoAsync(
        string numeroParteArnes,
        string nivelDiseno)
    {
        var numeroParteLimpio =
            numeroParteArnes
                .Trim()
                .ToUpperInvariant();

        var nivelDisenoLimpio =
            nivelDiseno
                .Trim()
                .ToUpperInvariant();

        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText = """
        SELECT
            id_arnes
        FROM arneses
        WHERE UPPER(
            TRIM(
                numero_parte_arnes
            )
        ) = @numeroParteArnes
          AND UPPER(
            TRIM(
                nivel_diseno
            )
        ) = @nivelDiseno
        LIMIT 1;
        """;

        command.Parameters.AddWithValue(
            "@numeroParteArnes",
            numeroParteLimpio
        );

        command.Parameters.AddWithValue(
            "@nivelDiseno",
            nivelDisenoLimpio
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

        return await ObtenerPorIdAsync(
            Convert.ToInt32(resultado)
        );
    }
    // Busca un arnÃ©s existente o lo crea durante la importaciÃ³n.
    public async Task<Arnes?> ObtenerOCrearAsync(
    int idFamilia,
    string numeroParteArnes,
    string nivelDiseno,
    DateOnly? fechaVigencia)
    {
        var numeroParteLimpio =
            numeroParteArnes
                .Trim()
                .ToUpperInvariant();

        var nivelDisenoLimpio =
            nivelDiseno
                .Trim()
                .ToUpperInvariant();

        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText = """
        SELECT
            id_arnes,
            id_familia
        FROM arneses
        WHERE UPPER(numero_parte_arnes) =
              @numeroParteArnes
          AND UPPER(nivel_diseno) =
              @nivelDiseno
        LIMIT 1;
        """;

        command.Parameters.AddWithValue(
            "@numeroParteArnes",
            numeroParteLimpio
        );

        command.Parameters.AddWithValue(
            "@nivelDiseno",
            nivelDisenoLimpio
        );

        await using var reader =
            await command.ExecuteReaderAsync();

        if (await reader.ReadAsync())
        {
            var idArnes =
                reader.GetInt32("id_arnes");

            var idFamiliaActual =
                reader.GetInt32("id_familia");

            if (idFamiliaActual != idFamilia)
            {
                throw new InvalidOperationException(
                    $"El arnÃ©s {numeroParteLimpio} ya pertenece a otra familia."
                );
            }

            await reader.DisposeAsync();

            return await ObtenerPorIdAsync(
                idArnes
            );
        }

        await reader.DisposeAsync();

        var nuevoArnes =
    await CrearAsync(
            idFamilia,
            numeroParteLimpio,
            "Creado automÃ¡ticamente desde importaciÃ³n 5MF",
            nivelDisenoLimpio,
            fechaVigencia
        );

        if (nuevoArnes is not null)
        {
            await CopiarPlanesPendientesAsync(
                nuevoArnes.IdArnes
            );
        }

        return nuevoArnes;


    }



    // Crea un arnÃ©s y devuelve el registro completo.
    public async Task<Arnes?> CrearAsync(
        int idFamilia,
        string numeroParteArnes,
        string? descripcion,
        string nivelDiseno,
        DateOnly? fechaVigencia)
    {
        // Limpia los datos antes de guardarlos.
        var numeroParteLimpio =
            numeroParteArnes.Trim();

        var descripcionLimpia =
            string.IsNullOrWhiteSpace(descripcion)
                ? null
                : descripcion.Trim();

        var nivelDisenoLimpio =
            nivelDiseno.Trim();

        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText = """
        INSERT INTO arneses (
            id_familia,
            numero_parte_arnes,
            descripcion,
            nivel_diseno,
            fecha_vigencia,
            activo,
            estado
        )
        VALUES (
            @idFamilia,
            @numeroParteArnes,
            @descripcion,
            @nivelDiseno,
            @fechaVigencia,
            TRUE,
            'ACTIVO'
        );
        """;

        // EnvÃ­a los valores mediante parÃ¡metros seguros.
        command.Parameters.AddWithValue(
            "@idFamilia",
            idFamilia
        );

        command.Parameters.AddWithValue(
            "@numeroParteArnes",
            numeroParteLimpio
        );

        command.Parameters.AddWithValue(
            "@descripcion",
            descripcionLimpia is null
                ? DBNull.Value
                : descripcionLimpia
        );

        command.Parameters.AddWithValue(
            "@nivelDiseno",
            nivelDisenoLimpio
        );

        command.Parameters.AddWithValue(
            "@fechaVigencia",
            fechaVigencia.HasValue
                ? fechaVigencia.Value.ToDateTime(
                    TimeOnly.MinValue
                )
                : DBNull.Value
        );

        await command.ExecuteNonQueryAsync();

        // Recupera el identificador generado por MySQL.
        var idArnes =
            Convert.ToInt32(command.LastInsertedId);

        // Consulta el registro para incluir familia y proyecto.
        return await ObtenerPorIdAsync(idArnes);
    }
    // Actualiza los datos de un arnÃ©s existente.
    public async Task<bool> ActualizarAsync(
        int idArnes,
        int idFamilia,
        string numeroParteArnes,
        string? descripcion,
        string nivelDiseno,
        DateOnly? fechaVigencia,
        bool activo,
        string estado)
    {
        // Limpia los datos antes de guardarlos.
        var numeroParteLimpio =
            numeroParteArnes.Trim();

        var descripcionLimpia =
            string.IsNullOrWhiteSpace(descripcion)
                ? null
                : descripcion.Trim();

        var nivelDisenoLimpio =
            nivelDiseno.Trim();

        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText = """
        UPDATE arneses
        SET
            id_familia = @idFamilia,
            numero_parte_arnes = @numeroParteArnes,
            descripcion = @descripcion,
            nivel_diseno = @nivelDiseno,
            fecha_vigencia = @fechaVigencia,
            activo = @activo,
            estado = @estado
        WHERE id_arnes = @idArnes;
        """;

        // EnvÃ­a los valores mediante parÃ¡metros seguros.
        command.Parameters.AddWithValue(
            "@idArnes",
            idArnes
        );

        command.Parameters.AddWithValue(
            "@idFamilia",
            idFamilia
        );

        command.Parameters.AddWithValue(
            "@numeroParteArnes",
            numeroParteLimpio
        );

        command.Parameters.AddWithValue(
            "@descripcion",
            descripcionLimpia is null
                ? DBNull.Value
                : descripcionLimpia
        );

        command.Parameters.AddWithValue(
            "@nivelDiseno",
            nivelDisenoLimpio
        );

        command.Parameters.AddWithValue(
            "@fechaVigencia",
            fechaVigencia.HasValue
                ? fechaVigencia.Value.ToDateTime(
                    TimeOnly.MinValue
                )
                : DBNull.Value
        );

        command.Parameters.AddWithValue(
            "@activo",
            activo
        );

        command.Parameters.AddWithValue(
            "@estado",
            estado
        );

        var filasActualizadas =
            await command.ExecuteNonQueryAsync();

        // Indica si el arnÃ©s fue actualizado.
        return filasActualizadas > 0;
    }

    // Obtiene los arneses activos agrupables por proyecto
    // para generar las listas de carga de IPS.
    public async Task<List<IpsProductRow>>
        ObtenerProductosParaIpsAsync()
    {
        var productos =
            new List<IpsProductRow>();

        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText = """
        SELECT DISTINCT
            UPPER(
                TRIM(
                    p.nombre
                )
            ) AS proyecto,

            UPPER(
                TRIM(
                    a.numero_parte_arnes
                )
            ) AS product_number,

            UPPER(
                TRIM(
                    a.nivel_diseno
                )
            ) AS product_design
        FROM arneses AS a
        INNER JOIN familias AS f
            ON f.id_familia =
               a.id_familia
        INNER JOIN proyectos AS p
            ON p.id_proyecto =
               f.id_proyecto
        WHERE a.activo = TRUE
          AND a.estado = 'ACTIVO'
          AND f.activo = TRUE
          AND p.activo = TRUE
          AND TRIM(
              a.numero_parte_arnes
          ) <> ''
          AND TRIM(
              a.nivel_diseno
          ) <> ''
        ORDER BY
            proyecto,
            product_number,
            product_design;
        """;

        await using var reader =
            await command.ExecuteReaderAsync();

        while (await reader.ReadAsync())
        {
            productos.Add(
                new IpsProductRow
                {
                    Proyecto =
                        reader.GetString(
                            "proyecto"
                        ),

                    ProductNumber =
                        reader.GetString(
                            "product_number"
                        ),

                    ProductDesign =
                        reader.GetString(
                            "product_design"
                        )
                }
            );
        }

        return productos;
    }




    public async Task<Arnes?>
    ObtenerUnicoPorNumeroAsync(
        string numeroArnes)
    {
        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText = """
        SELECT
            id_arnes,
            id_familia,
            numero_parte_arnes,
            nivel_diseno,
            activo,
            estado
        FROM arneses
        WHERE UPPER(
            TRIM(numero_parte_arnes)
        ) = @numeroArnes
          AND activo = TRUE
        ORDER BY id_arnes;
        """;

        command.Parameters.AddWithValue(
            "@numeroArnes",
            numeroArnes
                .Trim()
                .ToUpperInvariant()
        );

        await using var reader =
            await command.ExecuteReaderAsync();

        var encontrados =
            new List<Arnes>();

        while (await reader.ReadAsync())
        {
            encontrados.Add(
                new Arnes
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
                        ),

                    Activo =
                        reader.GetBoolean(
                            "activo"
                        ),
                    Estado =
                        reader.GetString(
                            "estado"
                        )

                }
            );
        }

        // Si no existe o tiene varios diseÃ±os,
        // no se puede decidir automÃ¡ticamente.
        return encontrados.Count == 1
            ? encontrados[0]
            : null;
    }

    public async Task<List<Arnes>>
ObtenerVersionesPorNumeroParteAsync(
    string numeroParte)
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
        a.nivel_diseno,
        a.estado,
        a.activo,
        f.nombre AS nombre_familia,
        p.nombre AS nombre_proyecto
    FROM arneses a
    INNER JOIN familias f
        ON f.id_familia = a.id_familia
    INNER JOIN proyectos p
        ON p.id_proyecto = f.id_proyecto
    WHERE a.numero_parte_arnes =
          @numeroParte
    ORDER BY a.nivel_diseno;
    """;

        command.Parameters.AddWithValue(
            "@numeroParte",
            numeroParte
        );

        var resultado =
            new List<Arnes>();

        await using var reader =
            await command.ExecuteReaderAsync();

        while (await reader.ReadAsync())
        {
            resultado.Add(
                new Arnes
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
                        ),

                    NombreFamilia =
                        reader.GetString(
                            "nombre_familia"
                        ),

                    NombreProyecto =
                        reader.GetString(
                            "nombre_proyecto"
                        ),

                    Estado =
                        reader.GetString(
                            "estado"
                        ),

                    Activo =
                        reader.GetBoolean(
                            "activo"
                        )
                }
            );
        }

        return resultado;
    }



    public async Task<List<VersionArnesDto>>
ObtenerVersionesAsync(
    string numeroParte)
    {
        var versiones =
            new List<VersionArnesDto>();

        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText = """
            SELECT
            a.id_arnes,
            a.nivel_diseno,
            a.estado,
            a.mostrar_mrp,
                a.mostrar_plan_diario,
            f.nombre AS nombre_familia,
            p.nombre AS nombre_proyecto,
            EXISTS(
                SELECT 1
                FROM plan_semanal_arnes psa
                WHERE psa.id_arnes =
                    a.id_arnes
                AND psa.activo = 1
                AND psa.fecha_inicio >= CURDATE()
            ) AS vigente
            FROM arneses a
            INNER JOIN familias f
                ON f.id_familia = a.id_familia
            INNER JOIN proyectos p
                ON p.id_proyecto = f.id_proyecto
            WHERE a.numero_parte_arnes =
                @numeroParte
            ORDER BY a.nivel_diseno;
            """;

        command.Parameters.AddWithValue(
            "@numeroParte",
            numeroParte
        );

        await using var reader =
            await command.ExecuteReaderAsync();

        while (await reader.ReadAsync())
        {
            versiones.Add(
                new VersionArnesDto
                {
                    IdArnes =
                        reader.GetInt32(
                            "id_arnes"
                        ),

                    NivelDiseno =
                        reader.GetString(
                            "nivel_diseno"
                        ),

                    Estado =
                        reader.GetString(
                            "estado"
                        ),

                    MostrarMrp =
                        reader.GetBoolean(
                            "mostrar_mrp"
                        ),

                    MostrarPlanDiario =
                        reader.GetBoolean(
                            "mostrar_plan_diario"
                        ),

                    NombreFamilia =
                        reader.GetString(
                            "nombre_familia"
                        ),

                    NombreProyecto =
                        reader.GetString(
                            "nombre_proyecto"
                        ),

                    Vigente =
                        reader.GetBoolean(
                            "vigente"
                        )
                }
            );
        }

        return versiones;
    }

    public async Task<bool>
    CambiarMostrarMrpAsync(
        int idArnes)
    {
        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText = """
    UPDATE arneses
    SET mostrar_mrp =
        CASE
            WHEN mostrar_mrp = 1
                THEN 0
            ELSE 1
        END
    WHERE id_arnes = @idArnes;
    """;

        command.Parameters.AddWithValue(
            "@idArnes",
            idArnes
        );

        var filas =
            await command.ExecuteNonQueryAsync();

        return filas > 0;
    }

    public async Task<bool>
    CambiarMostrarPlanDiarioAsync(
        int idArnes)
    {
        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText = """
    UPDATE arneses
    SET mostrar_plan_diario =
        CASE
            WHEN mostrar_plan_diario = 1
                THEN 0
            ELSE 1
        END
    WHERE id_arnes = @idArnes;
    """;

        command.Parameters.AddWithValue(
            "@idArnes",
            idArnes
        );

        var filas =
            await command.ExecuteNonQueryAsync();

        return filas > 0;
    }


    public async Task<bool>
    CambiarVisibilidadAsync(
        int idArnes)
    {
        var actual =
            await ObtenerPorIdAsync(idArnes);

        if (actual is null)
        {
            return false;
        }

        var nuevo =
            !actual.MostrarPlanDiario;

        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText = """
    UPDATE arneses
    SET mostrar_plan_diario = @nuevo,
        mostrar_mrp = @nuevo
    WHERE id_arnes = @idArnes;
    """;

        command.Parameters.AddWithValue(
            "@nuevo",
            nuevo
        );

        command.Parameters.AddWithValue(
            "@idArnes",
            idArnes
        );

        var filas =
            await command.ExecuteNonQueryAsync();

        return filas > 0;
    }

    public async Task<bool>
    TienePlanSemanalAsync(
        int idArnes
    )
    {
        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText = """
            SELECT COUNT(*)
            FROM plan_semanal_arnes
            WHERE id_arnes = @idArnes
            AND activo = 1
            AND fecha_final >= CURDATE();
            """;
        command.Parameters.AddWithValue(
            "@idArnes",
            idArnes
        );

        var total =
            Convert.ToInt32(
                await command.ExecuteScalarAsync()
            );

        return total > 0;
    }

    public async Task CopiarPlanesPendientesAsync(
    int idArnesDestino)
    {
        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText = """
    INSERT INTO plan_semanal_arnes
    (
        id_importacion_5mf,
        id_arnes,
        cliente_5mf,
        fecha_inicio,
        fecha_final,
        fecha_corrida,
        numero_requisicion,
        sets_planeados,
        activo,
        semana_iso
    )
    SELECT
        psa.id_importacion_5mf,
        @idArnesDestino,
        psa.cliente_5mf,
        psa.fecha_inicio,
        psa.fecha_final,
        psa.fecha_corrida,
        psa.numero_requisicion,
        psa.sets_planeados,
        psa.activo,
        psa.semana_iso
    FROM plan_semanal_arnes psa

    INNER JOIN arneses origen
        ON origen.id_arnes = psa.id_arnes

    INNER JOIN arneses destino
        ON destino.id_arnes = @idArnesDestino

    WHERE origen.numero_parte_arnes =
          destino.numero_parte_arnes

    AND origen.id_arnes <>
        destino.id_arnes

    AND psa.activo = 1

    AND NOT EXISTS
    (
        SELECT 1
        FROM plan_semanal_arnes existente
        WHERE existente.id_arnes =
              @idArnesDestino
        AND existente.fecha_inicio =
            psa.fecha_inicio
        AND existente.fecha_final =
            psa.fecha_final
    );
    """;

        command.Parameters.AddWithValue(
            "@idArnesDestino",
            idArnesDestino
        );
        var filasInsertadas =
            await command.ExecuteNonQueryAsync();

            }

    public async Task
    CopiarPlanSemanaActualAsync(
        int idArnesDestino)
    {
        await using var connection =
            _connectionFactory.CreateConnection();

        await connection.OpenAsync();

        await using var command =
            connection.CreateCommand();

        command.CommandText = """
    INSERT INTO plan_semanal_arnes
    (
        id_importacion_5mf,
        id_arnes,
        cliente_5mf,
        fecha_inicio,
        fecha_final,
        fecha_corrida,
        numero_requisicion,
        sets_planeados,
        activo,
        semana_iso
    )
    SELECT
        psa.id_importacion_5mf,
        @idArnesDestino,
        psa.cliente_5mf,
        psa.fecha_inicio,
        psa.fecha_final,
        psa.fecha_corrida,
        psa.numero_requisicion,
        psa.sets_planeados,
        psa.activo,
        psa.semana_iso
    FROM plan_semanal_arnes psa

    INNER JOIN arneses origen
        ON origen.id_arnes = psa.id_arnes

    INNER JOIN arneses destino
        ON destino.id_arnes = @idArnesDestino

    WHERE
    (
        origen.id_familia =
        destino.id_familia

        OR REGEXP_REPLACE(
            origen.numero_parte_arnes,
            '[^0-9]',
            ''
        ) =
        REGEXP_REPLACE(
            destino.numero_parte_arnes,
            '[^0-9]',
            ''
        )
    )

    AND origen.id_arnes <>
        destino.id_arnes

    AND psa.activo = 1

    AND psa.fecha_inicio =
    (
        SELECT MAX(psa2.fecha_inicio)
        FROM plan_semanal_arnes psa2
        WHERE psa2.activo = 1
        AND psa2.fecha_inicio <= CURDATE()
    )

    AND NOT EXISTS
    (
        SELECT 1
        FROM plan_semanal_arnes existente
        WHERE existente.id_arnes =
              @idArnesDestino
        AND existente.fecha_inicio =
            psa.fecha_inicio
        AND existente.fecha_final =
            psa.fecha_final
    );
    """;

        command.Parameters.AddWithValue(
            "@idArnesDestino",
            idArnesDestino
        );

        await command.ExecuteNonQueryAsync();
    }




}