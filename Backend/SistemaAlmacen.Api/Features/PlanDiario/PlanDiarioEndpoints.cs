namespace SistemaAlmacen.Api.Features.PlanDiario;

public static class PlanDiarioEndpoints
{
    public static void MapPlanDiarioEndpoints(
        this IEndpointRouteBuilder app)
    {
        app.MapGet(
            "/api/plan-diario/materiales",
            async (
                DateTime fecha,
                string proyecto,
                string familia,
                int? idArnes,
                PlanDiarioRepository repository
            ) =>
                    {
                        var materiales =
                            await repository
                                .ObtenerMaterialesAsync(
                                    fecha,
                                    proyecto,
                                    familia,
                                    idArnes
                                );

                        return Results.Ok(
                            materiales
                        );
                    }
        ).RequireAuthorization();

        app.MapGet(
            "/api/plan-diario/arneses",
            async (
                DateTime fecha,
                string proyecto,
                string familia,
                PlanDiarioRepository repository
            ) =>    
            {
                var arneses =
                    await repository
                        .ObtenerArnesesAsync(
                            fecha,
                            proyecto,
                            familia
                        );

                return Results.Ok(arneses);
            }
        ).RequireAuthorization();


        app.MapPut(
     "/api/plan-diario/planes/{idPlanSemanal:long}/fecha-corrida",
     async (
         long idPlanSemanal,
         ActualizarFechaCorridaDto request,
         PlanDiarioRepository repository
     ) =>
     {
         await repository
             .ActualizarFechaCorridaAsync(
                 idPlanSemanal,
                 request.FechaCorrida
             );

         return Results.Ok(
             new
             {
                 mensaje =
                     "Fecha de corrida actualizada."
             }
         );
     }
 ).RequireAuthorization("Admin");


        app.MapGet(
    "/api/plan-diario/fechas-disponibles",
    async (
        PlanDiarioRepository repository
    ) =>
    {
        var fechas =
            await repository
                .ObtenerFechasDisponiblesAsync();

        return Results.Ok(
            fechas
        );
    }
).RequireAuthorization();
        app.MapPost(
            "/api/plan-diario/validar-serial",
            async (
                EscaneoPlanDiarioDto request,
                PlanDiarioRepository repository
            ) =>
            {
                var resultado =
                    await repository
                        .ValidarSerialAsync(
                            request
                        );

                return resultado.Exitoso
                    ? Results.Ok(resultado)
                    : Results.BadRequest(resultado);
            }
        ).RequireAuthorization();

        app.MapPost(
            "/api/plan-diario/escanear",
            async (
                EscaneoPlanDiarioDto request,
                PlanDiarioRepository repository
            ) =>
            {
                var resultado =
                    await repository
                        .RegistrarConsumoAsync(
                            request
                        );

                return resultado.Exitoso
                    ? Results.Ok(resultado)
                    : Results.BadRequest(resultado);
            }
        ).RequireAuthorization();
        // Surte un material Tape usando
        // solamente el número de parte.
        app.MapPost(
            "/api/plan-diario/surtir-tape",
            async (
                SurtirTapeDto request,
                PlanDiarioRepository repository
            ) =>
            {
                var resultado =
                    await repository
                        .SurtirTapeAsync(
                            request
                        );

                return resultado.Exitoso
                    ? Results.Ok(resultado)
                    : Results.BadRequest(resultado);
            }
        ).RequireAuthorization();

        app.MapPost(
            "/api/plan-diario/sin-kit-pics",
            async (
                RegistrarIncidenciaPlanDiarioDto request,
                PlanDiarioRepository repository
            ) =>
            {
                var resultado =
                    await repository
                        .RegistrarSinKitPicsAsync(
                            request
                        );

                return resultado.Exitoso
                    ? Results.Ok(resultado)
                    : Results.BadRequest(resultado);
            }
        ).RequireAuthorization();
        app.MapPost(
            "/api/plan-diario/serial-alternativo",
            async (
                RegistrarSerialAlternativoDto request,
                PlanDiarioRepository repository
            ) =>
            {
                var resultado =
                    await repository
                        .RegistrarSerialAlternativoAsync(
                            request
                        );


                return resultado.Exitoso
                    ? Results.Ok(resultado)
                    : Results.BadRequest(resultado);
            }
        ).RequireAuthorization();




        app.MapGet(
            "/api/plan-diario/materiales/{idBomDetalle:long}/disponibilidad-pics",
            async (
                long idBomDetalle,
                PlanDiarioRepository repository
            ) =>
            {
                var resultado =
                    await repository
                        .ObtenerDisponibilidadPicsAsync(
                            idBomDetalle
                        );

                return Results.Ok(
                    resultado
                );
            }
        ).RequireAuthorization();

        app.MapGet(
    "/api/plan-diario/{idBomDetalle:long}/seriales",
    async (
        long idBomDetalle,
        DateTime fechaSurtido,
        PlanDiarioRepository repository
    ) =>
    {
        var seriales =
            await repository
                .ObtenerSerialesSurtidosAsync(
                    idBomDetalle,
                    fechaSurtido
                );

        return Results.Ok(
            seriales
        );
    }
).RequireAuthorization();

        app.MapGet(
    "/api/plan-diario/{idBomDetalle:long}/kits-anteriores",
    async (
        long idBomDetalle,
        DateTime fechaProduccion,
        PlanDiarioRepository repository
    ) =>
    {
        var kits =
            await repository
                .ObtenerKitsAnterioresConExcedenteAsync(
                    idBomDetalle,
                    fechaProduccion
                );

        return Results.Ok(kits);
    }
).RequireAuthorization();

        // Guarda un registro (snapshot) del surtido actual.
        app.MapPost(
            "/api/plan-diario/cerrar",
            async (
                CierrePlanDiarioDto request,
                PlanDiarioRepository repository
            ) =>
            {
                var resultado =
                    await repository
                        .RegistrarCierreAsync(
                            request
                        );

                return resultado.Exitoso
                    ? Results.Ok(resultado)
                    : Results.BadRequest(resultado);
            }
        )
        .RequireAuthorization();

        app.MapGet(
            "/api/plan-diario/cierres",
            async (
                string? fecha,
                string? proyecto,
                string? familia,
                int? idArnes,
                string? tipo,
                PlanDiarioRepository repository
            ) =>
            {
                DateTime? fechaConsulta = null;

                if (
                    !string.IsNullOrWhiteSpace(fecha) &&
                    DateTime.TryParse(fecha, out var fechaValor)
                )
                {
                    fechaConsulta = fechaValor.Date;
                }

                var registros =
                    await repository
                        .ObtenerCierresAsync(
                            fechaConsulta,
                            proyecto,
                            familia,
                            idArnes,
                            tipo
                        );

                return Results.Ok(registros);
            }
        ).RequireAuthorization();

        // Revierte el ltimo escaneo de un material del plan diario.
        app.MapPost(
            "/api/plan-diario/deshacer-escaneo",
            async (
                DeshacerEscaneoDto request,
                PlanDiarioRepository repository
            ) =>
            {
                var resultado =
                    await repository
                        .DeshacerUltimoConsumoAsync(
                            request
                        );

                return resultado.Exitoso
                    ? Results.Ok(resultado)
                    : Results.BadRequest(resultado);
            }
        )
        .RequireAuthorization();

    }
}