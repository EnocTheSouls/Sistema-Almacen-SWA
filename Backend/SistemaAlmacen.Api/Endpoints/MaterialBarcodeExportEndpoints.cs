using SistemaAlmacen.Api.Services;

namespace SistemaAlmacen.Api.Endpoints;

// Expone la descarga del Excel
// con los cÃ³digos QR.
public static class MaterialBarcodeExportEndpoints
{
    public static IEndpointRouteBuilder
        MapMaterialBarcodeExportEndpoints(
            this IEndpointRouteBuilder app)
    {
        var grupo =
            app.MapGroup(
                "/api/materiales"
            )
            .RequireAuthorization();

        grupo.MapGet(
            "/exportar-codigos-qr",
            ExportarCodigosBarrasAsync
        );

        return app;
    }

    private static async Task<IResult>
        ExportarCodigosBarrasAsync(
            MaterialBarcodeExportService
                exportService)
    {
        try
        {
            var archivoExcel =
                await exportService
                    .GenerarExcelAsync();

            var fecha =
                DateTime.Now.ToString(
                    "yyyy-MM-dd"
                );

            var nombreArchivo =
                $"CODIGOS_BARRAS_MATERIALES_{fecha}.xlsx";

            return Results.File(
                archivoExcel,
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                nombreArchivo
            );
        }
        catch (
            InvalidOperationException ex
        )
        {
            return Results.BadRequest(
                new
                {
                    mensaje =
                        ex.Message
                }
            );
        }
        catch (Exception ex)
        {
            Console.Error.WriteLine(
                "Error al exportar cÃ³digos QR:"
            );

            Console.Error.WriteLine(
                ex
            );

            return Results.Problem(
                title:
                    "No fue posible exportar los cÃ³digos QR.",
                detail:
                    "No fue posible completar la operacion.",
                statusCode:
                    StatusCodes
                        .Status500InternalServerError
            );
        }
    }
}