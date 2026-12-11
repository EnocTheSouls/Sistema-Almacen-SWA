using System.Globalization;
using System.Text.RegularExpressions;
using ClosedXML.Excel;
using MySqlConnector;
using SistemaAlmacen.Api.Data;
using SistemaAlmacen.Api.Models;

namespace SistemaAlmacen.Api.Services;

// Importa cajas o kits desde
// el reporte PICSFR010.
public sealed class MaterialKitImportService
{
    private readonly MySqlConnectionFactory
        _connectionFactory;

    public MaterialKitImportService(
        MySqlConnectionFactory connectionFactory)
    {
        _connectionFactory =
            connectionFactory;
    }

    public async Task<MaterialKitImportResult>
        ImportarAsync(
            Stream archivo,
            string nombreArchivo)
    {
        var resultado =
            new MaterialKitImportResult
            {
                NombreArchivo =
                    nombreArchivo
            };

        using var workbook =
            new XLWorkbook(archivo);

        var hojas =
            workbook.Worksheets
                .Where(
                    hoja =>
                        hoja.Name.StartsWith(
                            "PICSFR010",
                            StringComparison
                                .OrdinalIgnoreCase
                        )
                )
                .OrderBy(
                    hoja => hoja.Name,
                    StringComparer.OrdinalIgnoreCase
                )
                .ToList();

        if (hojas.Count == 0)
        {
            throw new InvalidOperationException(
                "El archivo no contiene hojas PICSFR010."
            );
        }

        var fechaReporte =
            ObtenerFechaReporte(
                nombreArchivo
            );

        var periodoInicio =
            ObtenerLunesSemana(
                fechaReporte
            );

        var periodoFin =
            fechaReporte;

        var filas = new List<DatosMaterialKit>(400000);

        foreach (var worksheet in hojas)
        {
            LeerHoja(
                worksheet,
                resultado,
                filas
            );
        }

        if (filas.Count == 0)
        {
            return resultado;
        }

        // Si el mismo serial aparece varias veces, se conserva la ultima fila.
        filas = filas
            .GroupBy(f => f.SerialCaja, StringComparer.OrdinalIgnoreCase)
            .Select(g => g.Last())
            .ToList();

        await using var connection =
            _connectionFactory
                .CreateConnection();

        await connection.OpenAsync();

        await CrearTablaTemporalAsync(connection, null);

        await using var transaction =
            await connection
                .BeginTransactionAsync();

        try
        {
            var idImportacionPics =
                await CrearImportacionAsync(
                    connection,
                    transaction,
                    nombreArchivo,
                    periodoInicio,
                    periodoFin
                );

            foreach (var fila in filas)
            {
                fila.IdImportacionPics = idImportacionPics;
            }

            var materiales =
                await CargarMapaMaterialesAsync(
                    connection,
                    transaction
                );

            foreach (var fila in filas)
            {
                if (materiales.TryGetValue(
                        fila.NumeroMaterialOrigen,
                        out var idMaterial))
                {
                    fila.IdMaterial = idMaterial;
                }
            }

            await InsertarLoteTemporalAsync(
                connection,
                transaction,
                filas
            );

            var stats =
                await AplicarMergeAsync(
                    connection,
                    transaction
                );

            resultado.KitsCreados = stats.Creados;
            resultado.KitsActualizados = stats.Actualizados;
            resultado.KitsSinCambios = stats.SinCambios;
            resultado.FilasCorrectas =
                resultado.TotalFilas - resultado.FilasConError;

            var totalRecibidos = filas.Count(f => f.EstadoKit == "DISPONIBLE");
            var totalPorRecibir = filas.Count - totalRecibidos;

            await ActualizarImportacionAsync(
                connection,
                transaction,
                idImportacionPics,
                resultado,
                totalRecibidos,
                totalPorRecibir
            );

            await transaction.CommitAsync();
            return resultado;
        }
        catch
        {
            await transaction.RollbackAsync();
            throw;
        }
        finally
        {
            try
            {
                await using var drop = connection.CreateCommand();
                drop.CommandTimeout = 300;
                drop.CommandText = "DROP TEMPORARY TABLE IF EXISTS tmp_material_kit_import;";
                await drop.ExecuteNonQueryAsync();
            }
            catch
            {
            }
        }
    }

    private static void LeerHoja(
        IXLWorksheet worksheet,
        MaterialKitImportResult resultado,
        List<DatosMaterialKit> filas)
    {
        var filaEncabezados =
            worksheet.FirstRowUsed();

        if (filaEncabezados is null)
        {
            return;
        }

        var columnas =
            ObtenerColumnas(
                filaEncabezados
            );

        ValidarColumnasObligatorias(
            columnas
        );

        var primeraFilaDatos =
            filaEncabezados.RowNumber() + 1;

        var ultimaFila =
            worksheet.LastRowUsed()
                ?.RowNumber() ??
            primeraFilaDatos - 1;

        for (
            var numeroFila = primeraFilaDatos;
            numeroFila <= ultimaFila;
            numeroFila++
        )
        {
            var fila =
                worksheet.Row(numeroFila);

            if (fila.IsEmpty())
            {
                continue;
            }

            resultado.TotalFilas++;

            try
            {
                var serialCaja =
                    ObtenerTexto(fila, columnas, "SERIALDECAJA")
                        .ToUpperInvariant();

                var numeroMaterial =
                    ObtenerTexto(fila, columnas, "MATERIALNO")
                        .ToUpperInvariant();

                var cantidad =
                    ObtenerDecimal(fila, columnas, "CANTIDAD");

                var estadoOrigen =
                    ObtenerTextoOpcional(fila, columnas, "ESTADO");

                if (string.IsNullOrWhiteSpace(serialCaja))
                {
                    throw new InvalidOperationException("Serial de Caja esta vacio.");
                }

                if (serialCaja.Length > 100)
                {
                    throw new InvalidOperationException("Serial de Caja excede 100 caracteres.");
                }

                if (string.IsNullOrWhiteSpace(numeroMaterial))
                {
                    throw new InvalidOperationException("Material No. esta vacio.");
                }

                if (numeroMaterial.Length > 100)
                {
                    throw new InvalidOperationException("Material No. excede 100 caracteres.");
                }

                if (cantidad <= 0)
                {
                    throw new InvalidOperationException("Cantidad debe ser mayor que cero.");
                }

                var estadoKit = ConvertirEstadoKit(estadoOrigen);

                filas.Add(
                    new DatosMaterialKit
                    {
                        NumeroFilaOrigen = numeroFila,
                        IdMaterial = null,
                        NumeroMaterialOrigen = numeroMaterial,
                        SerialCaja = serialCaja,
                        NumeroAsn = ObtenerTextoOpcional(fila, columnas, "NOASN"),
                        NumeroCamion = ObtenerTextoOpcional(fila, columnas, "NODECAMION"),
                        NumeroPallet = ObtenerTextoOpcional(fila, columnas, "NODEPALLET"),
                        Localidad = ObtenerTextoOpcional(fila, columnas, "LOCALIDAD"),
                        Rack = ObtenerTextoOpcional(fila, columnas, "RACK"),
                        Cantidad = cantidad,
                        EstadoOrigen = estadoOrigen,
                        EstadoKit = estadoKit,
                        ShipFrom = ObtenerTextoOpcional(fila, columnas, "SHIPFROM")
                    }
                );
            }
            catch (Exception ex)
            {
                resultado.FilasConError++;

                if (resultado.Errores.Count < 500)
                {
                    resultado.Errores.Add(
                        new ErrorImportacionMaterialKit
                        {
                            Hoja = worksheet.Name,
                            NumeroFila = numeroFila,
                            Mensaje = ex.Message
                        }
                    );
                }
            }
        }
    }

    private static async Task<Dictionary<string, int>> CargarMapaMaterialesAsync(
        MySqlConnection connection,
        MySqlTransaction transaction)
    {
        var mapa = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase);

        await using var command = connection.CreateCommand();
        command.Transaction = transaction;
        command.CommandTimeout = 300;
        command.CommandText = """
            SELECT UPPER(TRIM(numero_parte_material)) AS numero_material, id_material
            FROM materiales
            WHERE activo = TRUE;
            """;

        await using var reader = await command.ExecuteReaderAsync();
        while (await reader.ReadAsync())
        {
            var numero = reader.GetString("numero_material");
            var id = reader.GetInt32("id_material");
            mapa[numero] = id;
        }

        return mapa;
    }

    private static async Task CrearTablaTemporalAsync(
        MySqlConnection connection,
        MySqlTransaction? transaction)
    {
        await using (var drop = connection.CreateCommand())
        {
            if (transaction is not null) drop.Transaction = transaction;
            drop.CommandTimeout = 300;
            drop.CommandText = "DROP TEMPORARY TABLE IF EXISTS tmp_material_kit_import;";
            await drop.ExecuteNonQueryAsync();
        }

        await using (var create = connection.CreateCommand())
        {
            if (transaction is not null) create.Transaction = transaction;
            create.CommandTimeout = 300;
            create.CommandText = """
                CREATE TEMPORARY TABLE tmp_material_kit_import (
                    id_importacion_pics BIGINT NOT NULL,
                    numero_fila_origen INT NOT NULL,
                    id_material INT NULL,
                    numero_material_origen VARCHAR(100) NOT NULL,
                    serial_caja VARCHAR(100) NOT NULL,
                    numero_asn VARCHAR(100) NULL,
                    numero_camion VARCHAR(100) NULL,
                    numero_pallet VARCHAR(100) NULL,
                    localidad VARCHAR(100) NULL,
                    rack VARCHAR(100) NULL,
                    cantidad DECIMAL(18,4) NOT NULL,
                    estado_origen VARCHAR(50) NULL,
                    estado_kit VARCHAR(20) NOT NULL,
                    ship_from VARCHAR(100) NULL,
                    PRIMARY KEY (serial_caja)
                ) ENGINE=InnoDB;
                """;
            await create.ExecuteNonQueryAsync();
        }
    }

    private static async Task InsertarLoteTemporalAsync(
        MySqlConnection connection,
        MySqlTransaction transaction,
        List<DatosMaterialKit> filas)
    {
        const int tamanoLote = 200;

        for (var i = 0; i < filas.Count; i += tamanoLote)
        {
            var lote = filas.Skip(i).Take(tamanoLote).ToList();
            await using var command = connection.CreateCommand();
            command.Transaction = transaction;
            command.CommandTimeout = 300;

            var values = new List<string>(lote.Count);
            for (var j = 0; j < lote.Count; j++)
            {
                var p = $"p{j}_";
                values.Add(
                    $"(@{p}id_importacion_pics,@{p}numero_fila_origen,@{p}id_material,@{p}numero_material_origen,@{p}serial_caja,@{p}numero_asn,@{p}numero_camion,@{p}numero_pallet,@{p}localidad,@{p}rack,@{p}cantidad,@{p}estado_origen,@{p}estado_kit,@{p}ship_from)"
                );

                var fila = lote[j];
                command.Parameters.AddWithValue($"@{p}id_importacion_pics", fila.IdImportacionPics);
                command.Parameters.AddWithValue($"@{p}numero_fila_origen", fila.NumeroFilaOrigen);
                command.Parameters.AddWithValue($"@{p}id_material", (object?)fila.IdMaterial ?? DBNull.Value);
                command.Parameters.AddWithValue($"@{p}numero_material_origen", fila.NumeroMaterialOrigen);
                command.Parameters.AddWithValue($"@{p}serial_caja", fila.SerialCaja);
                command.Parameters.AddWithValue($"@{p}numero_asn", (object?)fila.NumeroAsn ?? DBNull.Value);
                command.Parameters.AddWithValue($"@{p}numero_camion", (object?)fila.NumeroCamion ?? DBNull.Value);
                command.Parameters.AddWithValue($"@{p}numero_pallet", (object?)fila.NumeroPallet ?? DBNull.Value);
                command.Parameters.AddWithValue($"@{p}localidad", (object?)fila.Localidad ?? DBNull.Value);
                command.Parameters.AddWithValue($"@{p}rack", (object?)fila.Rack ?? DBNull.Value);
                command.Parameters.AddWithValue($"@{p}cantidad", fila.Cantidad);
                command.Parameters.AddWithValue($"@{p}estado_origen", (object?)fila.EstadoOrigen ?? DBNull.Value);
                command.Parameters.AddWithValue($"@{p}estado_kit", fila.EstadoKit);
                command.Parameters.AddWithValue($"@{p}ship_from", (object?)fila.ShipFrom ?? DBNull.Value);
            }

            command.CommandText =
                """
                INSERT INTO tmp_material_kit_import (
                    id_importacion_pics,
                    numero_fila_origen,
                    id_material,
                    numero_material_origen,
                    serial_caja,
                    numero_asn,
                    numero_camion,
                    numero_pallet,
                    localidad,
                    rack,
                    cantidad,
                    estado_origen,
                    estado_kit,
                    ship_from
                )
                VALUES
                """ + string.Join(",\n", values) + ";";

            await command.ExecuteNonQueryAsync();
        }
    }

private static async Task<MergeStats> AplicarMergeAsync(
        MySqlConnection connection,
        MySqlTransaction transaction)
    {
        var stats = new MergeStats();

        await using (var countCmd = connection.CreateCommand())
        {
            countCmd.Transaction = transaction;
            countCmd.CommandTimeout = 300;
            countCmd.CommandText = """
                SELECT
                    SUM(CASE WHEN mk.id_material_kit IS NULL THEN 1 ELSE 0 END) AS nuevos,
                    SUM(CASE WHEN mk.id_material_kit IS NOT NULL THEN 1 ELSE 0 END) AS existentes
                FROM tmp_material_kit_import t
                LEFT JOIN material_kit mk
                    ON mk.serial_caja = t.serial_caja;
                """;
            await using var reader = await countCmd.ExecuteReaderAsync();
            if (await reader.ReadAsync())
            {
                stats.Nuevos = reader.IsDBNull(0) ? 0 : Convert.ToInt32(reader.GetValue(0));
                stats.Existentes = reader.IsDBNull(1) ? 0 : Convert.ToInt32(reader.GetValue(1));
            }
        }

        // Solo INSERT: no actualizar kits existentes, solo agregar nuevos
        await using (var insertCmd = connection.CreateCommand())
        {
            insertCmd.Transaction = transaction;
            insertCmd.CommandTimeout = 600;
            insertCmd.CommandText = """
                INSERT INTO material_kit (
                    id_importacion_pics,
                    numero_fila_origen,
                    id_material,
                    numero_material_origen,
                    serial_caja,
                    numero_asn,
                    numero_camion,
                    numero_pallet,
                    localidad,
                    rack,
                    cantidad_inicial,
                    cantidad_disponible,
                    estado_origen,
                    ship_from,
                    estado_kit,
                    activo
                )
                SELECT
                    t.id_importacion_pics,
                    t.numero_fila_origen,
                    t.id_material,
                    t.numero_material_origen,
                    t.serial_caja,
                    t.numero_asn,
                    t.numero_camion,
                    t.numero_pallet,
                    t.localidad,
                    t.rack,
                    t.cantidad,
                    CASE WHEN t.estado_kit = 'POR_RECIBIR' THEN 0 ELSE t.cantidad END,
                    t.estado_origen,
                    t.ship_from,
                    t.estado_kit,
                    TRUE
                FROM tmp_material_kit_import t
                LEFT JOIN material_kit mk
                    ON mk.serial_caja = t.serial_caja
                WHERE mk.id_material_kit IS NULL;
                """;
            stats.Creados = await insertCmd.ExecuteNonQueryAsync();
        }

        stats.Actualizados = 0;
        stats.SinCambios = stats.Existentes;

        return stats;
    }

    private sealed class MergeStats
    {
        public int Nuevos { get; set; }
        public int Existentes { get; set; }
        public int Creados { get; set; }
        public int Actualizados { get; set; }
        public int SinCambios { get; set; }
    }

    // Crea el registro de la importación semanal.
    private static async Task<long>
        CrearImportacionAsync(
            MySqlConnection connection,
            MySqlTransaction transaction,
            string nombreArchivo,
            DateTime periodoInicio,
            DateTime periodoFin)
    {
        await using var command =
            connection.CreateCommand();

        command.Transaction =
            transaction;

        command.CommandText = """
        INSERT INTO importacion_pics (
            nombre_archivo,
            periodo_inicio,
            periodo_fin,
            id_usuario,
            total_filas,
            total_correctas,
            total_errores,
            total_recibidos,
            total_por_recibir,
            activo
        )
        VALUES (
            @nombreArchivo,
            @periodoInicio,
            @periodoFin,
            NULL,
            0,
            0,
            0,
            0,
            0,
            TRUE
        );

        SELECT LAST_INSERT_ID();
        """;

        command.Parameters.AddWithValue(
            "@nombreArchivo",
            nombreArchivo
        );

        command.Parameters.AddWithValue(
            "@periodoInicio",
            periodoInicio.Date
        );

        command.Parameters.AddWithValue(
            "@periodoFin",
            periodoFin.Date
        );

        var id =
            await command.ExecuteScalarAsync();

        return Convert.ToInt64(id);
    }

    // Actualiza los resultados finales
    // de la importación semanal.
    private static async Task
        ActualizarImportacionAsync(
            MySqlConnection connection,
            MySqlTransaction transaction,
            long idImportacionPics,
            MaterialKitImportResult resultado,
            int totalRecibidos,
            int totalPorRecibir)
    {
        await using var command =
            connection.CreateCommand();

        command.Transaction =
            transaction;

        command.CommandText = """
        UPDATE importacion_pics
        SET
            total_filas =
                @totalFilas,

            total_correctas =
                @totalCorrectas,

            total_errores =
                @totalErrores,

            total_recibidos =
                @totalRecibidos,

            total_por_recibir =
                @totalPorRecibir

        WHERE id_importacion_pics =
              @idImportacionPics;
        """;

        command.Parameters.AddWithValue(
            "@totalFilas",
            resultado.TotalFilas
        );

        command.Parameters.AddWithValue(
            "@totalCorrectas",
            resultado.FilasCorrectas
        );

        command.Parameters.AddWithValue(
            "@totalErrores",
            resultado.FilasConError
        );

        command.Parameters.AddWithValue(
            "@totalRecibidos",
            totalRecibidos
        );

        command.Parameters.AddWithValue(
            "@totalPorRecibir",
            totalPorRecibir
        );

        command.Parameters.AddWithValue(
            "@idImportacionPics",
            idImportacionPics
        );

        await command.ExecuteNonQueryAsync();
    }

    private static string ConvertirEstadoKit(
        string? estadoOrigen)
    {
        var estado =
            estadoOrigen?
                .Trim()
                .ToUpperInvariant() ??
            string.Empty;

        return estado switch
        {
            "RECIBIDO" => "DISPONIBLE",
            "SIN RECIBIR" => "POR_RECIBIR",
            _ => "BLOQUEADO"
        };
    }

    private static DateTime ObtenerFechaReporte(
        string nombreArchivo)
    {
        var coincidencias =
            Regex.Matches(
                nombreArchivo,
                @"(?<!\d)(20\d{6})(?!\d)"
            );

        foreach (
            Match coincidencia in
            coincidencias
                .Cast<Match>()
                .Reverse()
        )
        {
            if (
                DateTime.TryParseExact(
                    coincidencia.Value,
                    "yyyyMMdd",
                    CultureInfo.InvariantCulture,
                    DateTimeStyles.None,
                    out var fecha
                )
            )
            {
                return fecha;
            }
        }

        return DateTime.Today;
    }

    private static DateTime ObtenerLunesSemana(
        DateTime fecha)
    {
        var diferencia =
            (
                7 +
                (
                    fecha.DayOfWeek -
                    DayOfWeek.Monday
                )
            ) % 7;

        return fecha.Date.AddDays(-diferencia);
    }

    private static Dictionary<string, int>
        ObtenerColumnas(
            IXLRow filaEncabezados)
    {
        var columnas =
            new Dictionary<string, int>();

        foreach (
            var celda in
            filaEncabezados.CellsUsed()
        )
        {
            var encabezado =
                NormalizarEncabezado(
                    celda.GetString()
                );

            if (
                !string.IsNullOrWhiteSpace(
                    encabezado
                )
            )
            {
                columnas[encabezado] =
                    celda.Address
                        .ColumnNumber;
            }
        }

        return columnas;
    }

    private static void
        ValidarColumnasObligatorias(
            Dictionary<string, int> columnas)
    {
        var obligatorias =
            new[]
            {
                "NOASN",
                "NODECAMION",
                "NODEPALLET",
                "SERIALDECAJA",
                "MATERIALNO",
                "LOCALIDAD",
                "RACK",
                "CANTIDAD",
                "ESTADO",
                "SHIPFROM"
            };

        var faltantes =
            obligatorias
                .Where(
                    columna =>
                        !columnas.ContainsKey(
                            columna
                        )
                )
                .ToList();

        if (faltantes.Count > 0)
        {
            throw new InvalidOperationException(
                "Faltan columnas obligatorias: " +
                string.Join(
                    ", ",
                    faltantes
                )
            );
        }
    }

    private static string ObtenerTexto(
        IXLRow fila,
        Dictionary<string, int> columnas,
        string nombreColumna)
    {
        return fila
            .Cell(
                columnas[nombreColumna]
            )
            .GetFormattedString()
            .Trim();
    }

    private static string?
        ObtenerTextoOpcional(
            IXLRow fila,
            Dictionary<string, int> columnas,
            string nombreColumna)
    {
        var texto =
            ObtenerTexto(
                fila,
                columnas,
                nombreColumna
            );

        return string.IsNullOrWhiteSpace(
            texto
        )
            ? null
            : texto.Trim();
    }
    
    private static decimal ObtenerDecimal(
        IXLRow fila,
        Dictionary<string, int> columnas,
        string nombreColumna)
    {
        var celda =
            fila.Cell(
                columnas[nombreColumna]
            );

        if (
            celda.TryGetValue<decimal>(
                out var valor
            )
        )
        {
            return valor;
        }

        var texto =
            celda.GetFormattedString()
                .Trim()
                .Replace(",", "");

        if (
            decimal.TryParse(
                texto,
                NumberStyles.Number,
                CultureInfo.InvariantCulture,
                out valor
            )
        )
        {
            return valor;
        }

        throw new InvalidOperationException(
            $"{nombreColumna} no contiene un número válido."
        );
    }

    private static string
        NormalizarEncabezado(
            string encabezado)
    {
        return encabezado
            .Trim()
            .ToUpperInvariant()
            .Replace(" ", "")
            .Replace(".", "")
            .Replace("_", "")
            .Replace("-", "");
    }

    private static object ConvertirDbNull(
        string? texto)
    {
        return string.IsNullOrWhiteSpace(
            texto
        )
            ? DBNull.Value
            : texto.Trim();
    }

    private sealed class DatosMaterialKit
    {
        public long IdImportacionPics
        {
            get;
            set;
        }

        public int NumeroFilaOrigen
        {
            get;
            set;
        }

        public int? IdMaterial
        {
            get;
            set;
        }

        public string NumeroMaterialOrigen
        {
            get;
            set;
        } = string.Empty;

        public string SerialCaja
        {
            get;
            set;
        } = string.Empty;

        public string? NumeroAsn
        {
            get;
            set;
        }

        public string? NumeroCamion
        {
            get;
            set;
        }

        public string? NumeroPallet
        {
            get;
            set;
        }

        public string? Localidad
        {
            get;
            set;
        }

        public string? Rack
        {
            get;
            set;
        }

        public decimal Cantidad
        {
            get;
            set;
        }

        public string? EstadoOrigen
        {
            get;
            set;
        }

        public string EstadoKit
        {
            get;
            set;
        } = string.Empty;

        public string? ShipFrom
        {
            get;
            set;
        }
    }

}
