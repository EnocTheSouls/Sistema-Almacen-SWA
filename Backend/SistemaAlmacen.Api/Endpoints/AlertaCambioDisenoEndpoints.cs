using SistemaAlmacen.Api.Data;

namespace SistemaAlmacen.Api.Endpoints;

public static class AlertaCambioDisenoEndpoints
{
    public static RouteGroupBuilder
        MapAlertaCambioDisenoEndpoints(
            this RouteGroupBuilder group)
    {
        group.MapGet(
            "/alertas-diseno",
            async (
                AlertaCambioDisenoRepository repository) =>
            {
                var resultado =
                    await repository
                        .ObtenerAlertasAsync();

                return Results.Ok(resultado);
            })
            .WithName(
                "ObtenerAlertasDiseno")
            .WithSummary(
                "Obtiene alertas de cambio de diseño.");

        group.MapGet(
            "/cambios-diseno",
            async (
                CambioDisenoRepository repository) =>
            {
                var resultado =
                    await repository
                        .ObtenerPendientesAsync();

                return Results.Ok(
                    resultado
                );
            })
            .WithName(
                "ObtenerCambiosDiseno")
            .WithSummary(
                "Obtiene cambios de diseño detectados.");

        group.MapGet(
            "/cambios-diseno/{idCambio:long}/materiales",
            async (
                long idCambio,
                CambioDisenoRepository repository) =>
            {
                var resultado =
                    await repository
                        .ObtenerMaterialesCambioAsync(
                            idCambio
                        );

                return Results.Ok(
                    resultado
                );
            })
            .WithName(
                "ObtenerMaterialesCambioDiseno")
            .WithSummary(
                "Obtiene los materiales de un cambio de diseño.");

        return group;
    }
}