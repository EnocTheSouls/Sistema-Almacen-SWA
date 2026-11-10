using SistemaAlmacen.Api.Services;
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

        group.MapGet(
            "/cambios-diseno/{idCambio:long}/inventario-afectado",
            async (
            long idCambio,
            CambioDisenoService service) =>
            {
                var resultado =
                    await service
                        .ObtenerInventarioAfectadoAsync(
                            idCambio
                        );

                return Results.Ok(
                    resultado
                );
            })
            .WithName(
            "ObtenerInventarioAfectadoCambioDiseno")
            .WithSummary(
            "Obtiene el inventario afectado por un cambio de diseño.");

        group.MapGet(
     "/comparativo-5mf",
     async (
         long importacionAnterior,
         long importacionActual,
         CambioDisenoService service) =>
     {
         var resultado =
             await service
                 .ObtenerComparativo5MfAsync(
                     importacionAnterior,
                     importacionActual
                 );

         return Results.Ok(
             resultado
         );
     })
     .WithName(
         "ObtenerComparativo5Mf")
     .WithSummary(
         "Compara dos importaciones 5MF.");



        group.MapGet(
   "/comparativo-arneses",
   async (
       long importacionAnterior,
       long importacionActual,
       CambioDisenoService service) =>
   {
       var resultado =
     await service
         .ObtenerComparativoArnesesAsync(
             importacionAnterior,
             importacionActual
         );

       Console.WriteLine(
           $"TOTAL: {resultado.Count}"
       );

       foreach (
           var item in resultado
               .Where(x =>
                   x.TipoCambio ==
                   "DISEÑO_MODIFICADO")
               .Take(20)
       )
       {
           Console.WriteLine(
               $"{item.NumeroParteAnterior} | " +
               $"{item.DisenoAnterior} -> " +
               $"{item.DisenoNuevo}"
           );
       }

       return Results.Ok(
           resultado
       );
   })
   .WithName(
       "ObtenerComparativoArneses")
   .WithSummary(
       "Compara arneses entre dos importaciones 5MF.");

        return group;

    }



}