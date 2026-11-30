using System.Globalization;
using ClosedXML.Excel;
using SistemaAlmacen.Api.Data;
using SistemaAlmacen.Api.Models;

namespace SistemaAlmacen.Api.Services;

// Importa familias, arneses, diseños y planes semanales del 5MF.
public sealed class FiveMfImportService
{
    private readonly BitacoraRepository
         _bitacoraRepository;
    private readonly FamiliaRepository
        _familiaRepository;

    private readonly ArnesRepository
        _arnesRepository;

    private readonly ImportacionFiveMfRepository
        _importacionRepository;



    public FiveMfImportService(
    FamiliaRepository familiaRepository,
    ArnesRepository arnesRepository,
    ImportacionFiveMfRepository importacionRepository,
    BitacoraRepository bitacoraRepository)
    {
        _familiaRepository =
            familiaRepository;

        _arnesRepository =
            arnesRepository;

        _importacionRepository =
            importacionRepository;

        _bitacoraRepository =
            bitacoraRepository;
    }

    public async Task<FiveMfImportResult>
    ImportarAsync(
        Stream archivo,
        string nombreArchivo,
        long idImportacion,
        int idUsuario)
    {
        var resultado =
            new FiveMfImportResult
            {
                NombreArchivo =
                    nombreArchivo
            };
        await _bitacoraRepository
            .RegistrarAsync(
                idUsuario,
                "IMPORTACION_5MF",
                "importaciones_5mf",
                idImportacion.ToString(),
                $"Inicio de importación {nombreArchivo}"
            );

        var familiasEncontradas =
            new HashSet<string>(
                StringComparer.OrdinalIgnoreCase
            );

        var arnesesCreados =
            new HashSet<string>(
                StringComparer.OrdinalIgnoreCase
            );

        var arnesesExistentes =
            new HashSet<string>(
                StringComparer.OrdinalIgnoreCase
            );

        using var workbook =
            new XLWorkbook(archivo);

        var worksheet =
            workbook.Worksheets
                .FirstOrDefault(
                    hoja =>
                        hoja.Name.Equals(
                            "Data",
                            StringComparison.OrdinalIgnoreCase
                        )
                );

        if (worksheet is null)
        {
            throw new InvalidOperationException(
                "El archivo no contiene la hoja Data."
            );
        }

        var filaEncabezados =
            worksheet.FirstRowUsed();

        if (filaEncabezados is null)
        {
            throw new InvalidOperationException(
                "La hoja Data no contiene encabezados."
            );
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
            filaEncabezados.RowNumber();
        // Conserva el último List porque algunas filas
        // del archivo lo dejan vacío.
        int? ultimoNumeroList = null;

        for (
            var numeroFila =
                primeraFilaDatos;
            numeroFila <= ultimaFila;
            numeroFila++
        )
        {
            var filaExcel =
                worksheet.Row(
                    numeroFila
                );

            if (filaExcel.IsEmpty())
            {
                continue;
            }

            var numeroListFila =
                ObtenerEnteroOpcional(
                    filaExcel,
                    columnas,
                    "LIST"
                );

            // Algunas filas heredan el List anterior.
            if (numeroListFila.HasValue)
            {
                ultimoNumeroList =
                    numeroListFila;
            }

            var fila =
                CrearFila(
                    filaExcel,
                    columnas,
                    numeroFila,
                    ultimoNumeroList,
                    nombreArchivo
                );

            // Ignora las filas de subtotal ("Total ...") del Excel.
            if (
                fila.Familia.StartsWith(
                    "Total",
                    StringComparison.OrdinalIgnoreCase
                )
            )
            {
                continue;
            }

            // Ignora filas completamente vacías.
            if (
                string.IsNullOrWhiteSpace(
                    fila.Familia
                ) &&
                string.IsNullOrWhiteSpace(
                    fila.NumeroArnes
                ) &&
                string.IsNullOrWhiteSpace(
                    fila.NivelDiseno
                )
            )
            {
                continue;
            }

            resultado.TotalFilas++;

            int? idFamilia = null;
            int? idArnes = null;

            var esValido = false;
            var tieneAdvertencia = false;
            string? detalleValidacion = null;

            try
            {
                Familia? familiaDetectada =
                    null;

                // Los archivos nuevos utilizan List pequeños.
                // Si el List no identifica el proyecto,
                // lo obtiene desde la familia oficial.
                if (
                    string.IsNullOrWhiteSpace(
                        fila.Proyecto
                    ) &&
                    !string.IsNullOrWhiteSpace(
                        fila.Familia
                    )
                )
                {
                    familiaDetectada =
                        await _familiaRepository
                            .ObtenerUnicaParaFiveMfAsync(
                                fila.Familia
                            );

                    if (familiaDetectada is not null)
                    {
                        fila.Proyecto =
                            familiaDetectada
                                .NombreProyecto;
                    }
                }

                // Valida después de intentar resolver
                // automáticamente el proyecto.
                ValidarFila(
                    fila
                );

                var familia =
                    familiaDetectada ??
                    await _familiaRepository
                        .ObtenerOCrearParaFiveMfAsync(
                            fila.Familia,
                            fila.Proyecto
                        );
                if (familia is null)
                {
                    throw new InvalidOperationException(
                        $"No se pudo obtener o crear la familia \"{fila.Familia}\" en el proyecto {fila.Proyecto}."
                    );
                }

                idFamilia =
                    familia.IdFamilia;

                // Cuenta la familia por proyecto para evitar
                // mezclar nombres iguales.
                familiasEncontradas.Add(
                    $"{fila.Proyecto}|" +
                    fila.Familia
                );



                var claveArnes =
                    CrearClaveArnes(
                        fila.NumeroArnes,
                        fila.NivelDiseno
                    );

                var arnesExistente =
                    await _arnesRepository
                        .ObtenerPorNumeroYDisenoAsync(
                            fila.NumeroArnes,
                            fila.NivelDiseno
                        );

                Arnes? arnes;

                if (arnesExistente is null)
                {
                    arnes =
                        await _arnesRepository
                            .ObtenerOCrearAsync(
                                familia.IdFamilia,
                                fila.NumeroArnes,
                                fila.NivelDiseno,
                                fila.FechaInicio
                            );

                    if (arnes is null)
                    {
                        throw new InvalidOperationException(
                            "No se pudo crear el arnés."
                        );
                    }

                    arnesesCreados.Add(
                        claveArnes
                    );
                }
                else
                {
                    if (
                        arnesExistente.IdFamilia !=
                        familia.IdFamilia
                    )
                    {
                        throw new InvalidOperationException(
                            $"El arnés {fila.NumeroArnes} con diseño {fila.NivelDiseno} pertenece a otra familia."
                        );
                    }

                    arnes =
                        arnesExistente;

                    if (
                        !arnesesCreados.Contains(
                            claveArnes
                        )
                    )
                    {
                        arnesesExistentes.Add(
                            claveArnes
                        );
                    }
                }

                idArnes =
                    arnes.IdArnes;

                await _importacionRepository
                    .GuardarPlanSemanalAsync(
                        idImportacion,
                        arnes.IdArnes,
                        fila
                    );

                resultado
                    .PlanesSemanalesGuardados++;

                esValido = true;

                await _importacionRepository
                    .GuardarStagingAsync(
                        idImportacion,
                        fila,
                        idFamilia,
                        idArnes,
                        esValido,
                        tieneAdvertencia,
                        detalleValidacion
                    );

                resultado.FilasCorrectas++;
            }
            catch (Exception ex)
            {
                resultado.FilasConError++;

                detalleValidacion =
                    ex.Message;

                await _bitacoraRepository
                    .RegistrarAsync(
                        idUsuario,
                        "ERROR_5MF",
                        "staging_5mf",
                        numeroFila.ToString(),
                        $"Fila:{numeroFila} | " +
                        $"Familia:{fila.Familia} | " +
                        $"Arnés:{fila.NumeroArnes} | " +
                        $"Diseño:{fila.NivelDiseno} | " +
                        $"Error:{ex.Message}"
                    );

                resultado.Errores.Add(
                    new FiveMfImportError
                    {
                        NumeroFila =
                            numeroFila,

                        Familia =
                            fila.Familia,

                        NumeroArnes =
                            fila.NumeroArnes,

                        NivelDiseno =
                            fila.NivelDiseno,

                        Mensaje =
                            ex.Message
                    }
                );

                await _importacionRepository
                    .GuardarStagingAsync(
                        idImportacion,
                        fila,
                        idFamilia,
                        idArnes,
                        false,
                        tieneAdvertencia,
                        detalleValidacion
                    );
            }
        }

        resultado.FamiliasEncontradas =
            familiasEncontradas.Count;

        resultado.FamiliasSinCoincidencia = 0;

        resultado.ArnesesCreados =
            arnesesCreados.Count;

        resultado.ArnesesExistentes =
            arnesesExistentes.Count;

        await _bitacoraRepository
            .RegistrarAsync(
                idUsuario,
                "IMPORTACION_5MF",
                "importaciones_5mf",
                idImportacion.ToString(),
                $"Archivo:{nombreArchivo} " +
                $"Total:{resultado.TotalFilas} " +
                $"Correctas:{resultado.FilasCorrectas} " +
                $"Errores:{resultado.FilasConError} " +
                $"Familias:{resultado.FamiliasEncontradas} " +
                $"Arneses creados:{resultado.ArnesesCreados}"
            );

        return resultado;
    }


    // Construye una fila del archivo 5MF.
    private static FiveMfRow CrearFila(
        IXLRow fila,
        Dictionary<string, int> columnas,
        int numeroFila,
        int? numeroList,
        string nombreArchivo)
    {
        return new FiveMfRow
        {
            NumeroFila =
                numeroFila,

            NumeroList =
                numeroList,

            Proyecto =
                DetectarProyecto(
                    numeroList,
                    nombreArchivo
                ),

            Familia =
                ObtenerTexto(
                    fila,
                    columnas,
                    "CODE"
                ),

            NumeroArnes =
                ObtenerTexto(
                    fila,
                    columnas,
                    "SUPLRPN"
                ),

            NivelDiseno =
                NormalizarDiseno(
                    ObtenerTexto(
                        fila,
                        columnas,
                        "DL"
                    )
                ),

            ClienteFiveMf =
                ObtenerTexto(
                    fila,
                    columnas,
                    "CUST"
                ),

            FechaInicio =
                ObtenerFechaOpcional(
                    fila,
                    columnas,
                    "ASSYSTART"
                ),

            FechaFinal =
                ObtenerFechaOpcional(
                    fila,
                    columnas,
                    "ETADOOR"
                ),

            NumeroRequisicion =
                ObtenerTextoOpcional(
                    fila,
                    columnas,
                    "REQNO"
                ),

            SetsPlaneados =
                ObtenerDecimalOpcional(
                    fila,
                    columnas,
                    "SETS"
                ) ?? 0
        };
    }

    // Valida los datos mínimos de una fila semanal.
    private static void ValidarFila(
        FiveMfRow fila)
    {
        if (
    string.IsNullOrWhiteSpace(
        fila.Proyecto
    )
)
        {
            throw new InvalidOperationException(
                $"No fue posible determinar el proyecto " +
                $"de la familia \"{fila.Familia}\"" +
                (
                    fila.NumeroList.HasValue
                        ? $" en el List {fila.NumeroList.Value}."
                        : "."
                )
            );
        }


        if (
            string.IsNullOrWhiteSpace(
                fila.Familia
            )
        )
        {
            throw new InvalidOperationException(
                "La familia Code está vacía."
            );
        }

        if (
            string.IsNullOrWhiteSpace(
                fila.NumeroArnes
            )
        )
        {
            throw new InvalidOperationException(
                "Suplr_pn está vacío."
            );
        }

        if (
            string.IsNullOrWhiteSpace(
                fila.NivelDiseno
            )
        )
        {
            throw new InvalidOperationException(
                "El nivel de diseño Dl está vacío."
            );
        }

        if (!fila.FechaInicio.HasValue)
        {
            throw new InvalidOperationException(
                "Assy_start no contiene una fecha válida."
            );
        }

        var diferenciaAnios =
        fila.FechaInicio.Value.Year -
        DateTime.Today.Year;

        if (
            diferenciaAnios > 2 ||
            diferenciaAnios < -1
        )
        {
            throw new InvalidOperationException(
                $"Fecha de inicio fuera de rango: {fila.FechaInicio}"
            );
        }

        if (!fila.FechaFinal.HasValue)
        {
            throw new InvalidOperationException(
                "Eta_door no contiene una fecha válida."
            );
        }

        if (
            fila.FechaFinal.Value <
            fila.FechaInicio.Value
        )
        {
            throw new InvalidOperationException(
                "Eta_door no puede ser anterior a Assy_start."
            );
        }

        if (fila.SetsPlaneados < 0)
        {
            throw new InvalidOperationException(
                "SETS no puede ser negativo."
            );
        }
    }

    // Obtiene las posiciones de los encabezados.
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
                ) &&
                !columnas.ContainsKey(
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

    // Revisa que la hoja Data tenga las columnas necesarias.
    private static void
        ValidarColumnasObligatorias(
            Dictionary<string, int> columnas)
    {
        var obligatorias =
    new[]
    {
        "LIST",
        "CODE",
        "SUPLRPN",
        "DL",
        "CUST",
        "ASSYSTART",
        "ETADOOR",
        "REQNO",
        "SETS"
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
                "Faltan columnas obligatorias en la hoja Data: " +
                string.Join(
                    ", ",
                    faltantes
                )
            );
        }
    }

    // Obtiene texto de una columna obligatoria.
    private static string ObtenerTexto(
        IXLRow fila,
        Dictionary<string, int> columnas,
        string nombreColumna)
    {
        var numeroColumna =
            columnas[nombreColumna];

        return fila
            .Cell(numeroColumna)
            .GetString()
            .Trim()
            .ToUpperInvariant();
    }

    // Obtiene texto permitiendo celdas vacías.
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

        return string.IsNullOrWhiteSpace(texto)
            ? null
            : texto;
    }

    // Obtiene una fecha de Excel.
    private static DateOnly?
        ObtenerFechaOpcional(
            IXLRow fila,
            Dictionary<string, int> columnas,
            string nombreColumna)
    {
        var celda =
            fila.Cell(
                columnas[nombreColumna]
            );

        if (celda.IsEmpty())
        {
            return null;
        }

        if (
            celda.TryGetValue<DateTime>(
                out var fecha
            )
        )
        {
            return DateOnly.FromDateTime(
                fecha
            );
        }

        var texto =
            celda.GetString().Trim();

        if (
            DateTime.TryParse(
                texto,
                CultureInfo.InvariantCulture,
                DateTimeStyles.None,
                out fecha
            ) ||
            DateTime.TryParse(
                texto,
                CultureInfo.GetCultureInfo(
                    "en-US"
                ),
                DateTimeStyles.None,
                out fecha
            )
        )
        {
            return DateOnly.FromDateTime(
                fecha
            );
        }

        return null;
    }

    // Obtiene un decimal de Excel.
    private static decimal?
        ObtenerDecimalOpcional(
            IXLRow fila,
            Dictionary<string, int> columnas,
            string nombreColumna)
    {
        var celda =
            fila.Cell(
                columnas[nombreColumna]
            );

        if (celda.IsEmpty())
        {
            return null;
        }

        if (
            celda.TryGetValue<decimal>(
                out var valor
            )
        )
        {
            return valor;
        }

        var texto =
            celda.GetString()
                .Trim()
                .Replace(
                    ",",
                    ""
                );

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

        return null;
    }


    // Obtiene un número entero permitiendo celdas vacías.
    private static int? ObtenerEnteroOpcional(
        IXLRow fila,
        Dictionary<string, int> columnas,
        string nombreColumna)
    {
        var celda =
            fila.Cell(
                columnas[nombreColumna]
            );

        if (celda.IsEmpty())
        {
            return null;
        }

        if (
            celda.TryGetValue<int>(
                out var numeroEntero
            )
        )
        {
            return numeroEntero;
        }

        if (
            celda.TryGetValue<decimal>(
                out var numeroDecimal
            )
        )
        {
            return Convert.ToInt32(
                numeroDecimal
            );
        }

        var texto =
            celda.GetString()
                .Trim();

        if (
            int.TryParse(
                texto,
                NumberStyles.Integer,
                CultureInfo.InvariantCulture,
                out numeroEntero
            )
        )
        {
            return numeroEntero;
        }

        return null;
    }

    private static string? DetectarProyecto(
    int? numeroList,
    string nombreArchivo)
    {
        // RIVIAN se carga desde un archivo independiente.
        if (
            nombreArchivo.Contains(
                "RIVIAN",
                StringComparison.OrdinalIgnoreCase
            )
        )
        {
            return "RIV";
        }

        if (!numeroList.HasValue)
        {
            return null;
        }

        var list =
            numeroList.Value;

        // RIVIAN utiliza Lists pequeños.
        if (
            list > 0 &&
            list < 100
        )
        {
            return "RIV";
        }

        // KM corresponde exclusivamente al List 1102.
        if (list == 1102)
        {
            return "KM";
        }

        if (
            list >= 600 &&
            list <= 699
        )
        {
            return "WL";
        }

        if (
            list >= 800 &&
            list <= 899
        )
        {
            return "DT";
        }

        if (
            list >= 900 &&
            list <= 999
        )
        {
            return "WS";
        }

        return null;
    }
    private static string CrearClaveArnes(
        string numeroArnes,
        string nivelDiseno)
    {
        return
            $"{numeroArnes.Trim().ToUpperInvariant()}|" +
            $"{nivelDiseno.Trim().ToUpperInvariant()}";
    }
    private static string
    NormalizarDiseno(
        string diseno)
    {
        return diseno
            .Replace(" ", "")
            .Trim()
            .ToUpperInvariant();
    }

    private static string NormalizarEncabezado(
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
}
