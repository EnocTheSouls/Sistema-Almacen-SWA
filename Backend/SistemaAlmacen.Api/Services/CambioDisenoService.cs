using SistemaAlmacen.Api.Data;
using SistemaAlmacen.Api.Models;

namespace SistemaAlmacen.Api.Services;

public sealed class CambioDisenoService
{
    private readonly BomRepository
        _bomRepository;

    private readonly CambioDisenoRepository
        _cambioRepository;

    public CambioDisenoService(
        BomRepository bomRepository,
        CambioDisenoRepository cambioRepository)
    {
        _bomRepository =
            bomRepository;

        _cambioRepository =
            cambioRepository;
    }

    public async Task DetectarCambioAsync(
        int idBomNuevo)
    {
        var idFamilia =
            await _bomRepository
                .ObtenerFamiliaBomAsync(
                    idBomNuevo
                );

        if (!idFamilia.HasValue)
        {
            return;
        }

        var idBomAnterior =
            await _bomRepository
                .ObtenerBomAnteriorPorFamiliaAsync(
                    idFamilia.Value,
                    idBomNuevo
                );

        if (!idBomAnterior.HasValue)
        {
            return;
        }

        var materialesAnterior =
            await _bomRepository
                .ObtenerMaterialesBomAsync(
                    idBomAnterior.Value
                );

        var materialesNuevo =
            await _bomRepository
                .ObtenerMaterialesBomAsync(
                    idBomNuevo
                );

        if (
            materialesAnterior.Count == 0 ||
            materialesNuevo.Count == 0
        )
        {
            return;
        }

        var materialesAnteriores =
    materialesAnterior.ToDictionary(
        x => x.IdMaterial,
        x => x.CantidadRequerida
    );

        var materialesNuevos =
            materialesNuevo.ToDictionary(
                x => x.IdMaterial,
                x => x.CantidadRequerida
            );

        var materialesAgregados =
            materialesNuevos.Keys
                .Except(
                    materialesAnteriores.Keys
                )
                .ToList();

        var materialesEliminados =
            materialesAnteriores.Keys
                .Except(
                    materialesNuevos.Keys
                )
                .ToList();

        var materialesModificados =
            materialesNuevos.Keys
                .Intersect(
                    materialesAnteriores.Keys
                )
                .Where(
                    idMaterial =>
                        materialesNuevos[idMaterial]
                        !=
                        materialesAnteriores[idMaterial]
                )
                .ToList();

        if (
            materialesAgregados.Count == 0 &&
            materialesEliminados.Count == 0 &&
            materialesModificados.Count == 0
        )
        {
            return;
        }

        var arnesAnterior =
    await _bomRepository
        .ObtenerArnesPorBomAsync(
            idBomAnterior.Value
        );

        var arnesNuevo =
            await _bomRepository
                .ObtenerArnesPorBomAsync(
                    idBomNuevo
                );

        if (
            arnesAnterior is null ||
            arnesNuevo is null
        )
        {
            return;
        }


        var idCambio =
    await _cambioRepository
        .RegistrarCambioAsync(
            new CambioDiseno
            {
                IdFamilia =
                    idFamilia.Value,

                NumeroArnesAnterior =
                    arnesAnterior
                        .NumeroParteArnes,

                NumeroArnesNuevo =
                    arnesNuevo
                        .NumeroParteArnes,

                NivelDisenoAnterior =
                    arnesAnterior
                        .NivelDiseno,

                NivelDisenoNuevo =
                    arnesNuevo
                        .NivelDiseno,

                IdBomAnterior =
                    idBomAnterior.Value,

                IdBomNuevo =
                    idBomNuevo,

                FechaDetectada =
                    DateTime.Now,

                Estado =
                    "DETECTADO"
            }
        );

        foreach (
            var idMaterial
            in materialesAgregados
        )
        {
            await _cambioRepository
                .RegistrarMaterialAsync(
                    new CambioDisenoMaterial
                    {
                        IdCambio =
                            idCambio,

                        IdMaterial =
                            idMaterial,

                        TipoCambio =
                            "AGREGADO",

                        CantidadAnterior =
                            null,

                        CantidadNueva =
                            materialesNuevos[
                                idMaterial
                            ]
                    }
                );
        }

        foreach (
    var idMaterial
    in materialesEliminados
)
        {
            await _cambioRepository
                .RegistrarMaterialAsync(
                    new CambioDisenoMaterial
                    {
                        IdCambio =
                            idCambio,

                        IdMaterial =
                            idMaterial,

                        TipoCambio =
                            "ELIMINADO",

                        CantidadAnterior =
                            materialesAnteriores[
                                idMaterial
                            ],

                        CantidadNueva =
                            null
                    }
                );
        }
        foreach (
    var idMaterial
    in materialesModificados
)
        {
            await _cambioRepository
                .RegistrarMaterialAsync(
                    new CambioDisenoMaterial
                    {
                        IdCambio =
                            idCambio,

                        IdMaterial =
                            idMaterial,

                        TipoCambio =
                            "MODIFICADO",

                        CantidadAnterior =
                            materialesAnteriores[
                                idMaterial
                            ],

                        CantidadNueva =
                            materialesNuevos[
                                idMaterial
                            ]
                    }
                );
        }

    }
}