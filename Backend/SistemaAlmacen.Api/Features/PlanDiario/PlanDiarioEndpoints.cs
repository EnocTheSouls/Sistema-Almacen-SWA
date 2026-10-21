namespace SistemaAlmacen.Api.Features.PlanDiario;

public static class PlanDiarioEndpoints
{
    public static void MapPlanDiarioEndpoints(
        this IEndpointRouteBuilder app)
    {
        app.MapGet(
            "/api/plan-diario/materiales",
            async (
                string proyecto,
                string familia,
                PlanDiarioRepository repository
            ) =>
            {
                var materiales =
                    await repository
                        .ObtenerMaterialesAsync(
                            proyecto,
                            familia
                        );

                return Results.Ok(
                    materiales
                );
            }
        );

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
        );
    }
}