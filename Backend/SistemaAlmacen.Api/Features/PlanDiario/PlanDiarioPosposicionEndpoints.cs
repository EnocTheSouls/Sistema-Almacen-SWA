namespace SistemaAlmacen.Api.Features.PlanDiario;

public static class
    PlanDiarioPosposicionEndpoints
{
    public static void
        MapPlanDiarioPosposicionEndpoints(
            this IEndpointRouteBuilder app)
    {
        app.MapPost(
            "/api/plan-diario/posposiciones",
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

        app.MapPost(
            "/api/plan-diario/posposiciones/resolver",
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
        );

        app.MapPost(
            "/api/plan-diario/posposiciones/reactivar",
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
        );

        app.MapGet(
            "/api/plan-diario/posposiciones/pendientes",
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