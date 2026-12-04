namespace SistemaAlmacen.Api.Features.PlanDiario;

public static class
    PlanDiarioPosposicionEndpoints
{
    public static void
        MapPlanDiarioPosposicionEndpoints(
            this IEndpointRouteBuilder app)
    {
        var grupo = app
            .MapGroup("/api/plan-diario/posposiciones")
            .WithTags("Posposiciones plan diario")
            .RequireAuthorization();

        grupo.MapPost(
            "",
            async (
                SolicitarPosposicionDto request,
                PlanDiarioPosposicionRepository
                    repository
            ) =>
            {
                var resultado =
                    await repository
                        .SolicitarAsync(request);

                return resultado.Exitoso
                    ? Results.Ok(resultado)
                    : Results.BadRequest(resultado);
            }
        );

        grupo.MapPost(
            "/resolver",
            async (
                ResolverPosposicionDto request,
                PlanDiarioPosposicionRepository
                    repository
            ) =>
            {
                var resultado =
                    await repository
                        .ResolverAsync(request);

                return resultado.Exitoso
                    ? Results.Ok(resultado)
                    : Results.BadRequest(resultado);
            }
        ).RequireAuthorization("Admin");

        grupo.MapPost(
            "/reactivar",
            async (
                ReactivarPosposicionDto request,
                PlanDiarioPosposicionRepository
                    repository
            ) =>
            {
                var resultado =
                    await repository
                        .ReactivarAsync(request);

                return resultado.Exitoso
                    ? Results.Ok(resultado)
                    : Results.BadRequest(resultado);
            }
        ).RequireAuthorization("Admin");

        grupo.MapGet(
            "/pendientes",
            async (
                PlanDiarioPosposicionRepository
                    repository
            ) =>
            {
                var resultado =
                    await repository
                        .ObtenerPendientesAsync();

                return Results.Ok(resultado);
            }
        );
    }
}