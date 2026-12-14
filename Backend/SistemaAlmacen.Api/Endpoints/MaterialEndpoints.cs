using MySqlConnector;
using SistemaAlmacen.Api.Data;
using SistemaAlmacen.Api.Dtos;

namespace SistemaAlmacen.Api.Endpoints;

// Define las rutas HTTP del modulo de materiales.
public static class MaterialEndpoints
{
    public static void MapMaterialEndpoints(
        this WebApplication app)
    {
        // Agrupa y protege las rutas de materiales.
        var grupo =
            app.MapGroup(
                "/api/materiales"
            )
            .WithTags(
                "Materiales"
            )
            .RequireAuthorization();

        // Obtiene todos los materiales.
        grupo.MapGet(
            "/",
            async (
                MaterialRepository repository) =>
            {
                var materiales =
                    await repository
                        .ObtenerTodosAsync();

                return Results.Ok(
                    materiales
                );
            }
        )
        .WithName(
            "ObtenerMateriales"
        );

        // Obtiene un material por su identificador.
        grupo.MapGet(
            "/{idMaterial:int}",
            async (
                int idMaterial,
                MaterialRepository repository) =>
            {
                var material =
                    await repository
                        .ObtenerPorIdAsync(
                            idMaterial
                        );

                if (material is null)
                {
                    return Results.NotFound(
                        new
                        {
                            mensaje =
                                $"No existe un material con el identificador {idMaterial}."
                        }
                    );
                }

                return Results.Ok(
                    material
                );
            }
        )
        .WithName(
            "ObtenerMaterialPorId"
        );

        // Obtiene un material por nÃºmero de parte.
        grupo.MapGet(
            "/numero-parte/{numeroParte}",
            async (
                string numeroParte,
                MaterialRepository repository) =>
            {
                if (
                    string.IsNullOrWhiteSpace(
                        numeroParte
                    )
                )
                {
                    return Results.BadRequest(
                        new
                        {
                            mensaje =
                                "El nÃºmero de parte es obligatorio."
                        }
                    );
                }

                var material =
                    await repository
                        .ObtenerPorNumeroParteAsync(
                            numeroParte
                        );

                if (material is null)
                {
                    return Results.NotFound(
                        new
                        {
                            mensaje =
                                $"No existe el material con nÃºmero de parte {numeroParte}."
                        }
                    );
                }

                return Results.Ok(
                    material
                );
            }
        )
        .WithName(
            "ObtenerMaterialPorNumeroParte"
        );

        // Valida una etiqueta QR contextual
        // contra la estructura real del BOM.
        grupo.MapPost(
            "/validar-qr",
            async (
                ValidarMaterialQrDto dto,
                BomRepository bomRepository) =>
            {
                if (
                    string.IsNullOrWhiteSpace(
                        dto.ContenidoQr
                    )
                )
                {
                    return Results.BadRequest(
                        new
                        {
                            mensaje =
                                "El contenido del QR es obligatorio."
                        }
                    );
                }
                var contenidoQrNormalizado =
                    dto.ContenidoQr
                        .Replace("Ã§", "|")
                        .Replace("Ã‡", "|")
                        .Replace("Â¡", "=")
                        .ToUpperInvariant();

                var resultadoLectura =
                    InterpretarQr(
                        contenidoQrNormalizado
                    );



                if (
                    !resultadoLectura.EsValido
                )
                {
                    return Results.BadRequest(
                        new
                        {
                            mensaje =
                                resultadoLectura.Mensaje
                        }
                    );
                }

                var datosQr =
                    resultadoLectura.Datos!;


                var contexto =
                 await bomRepository
        .ObtenerContextoQrAsync(
            datosQr.IdBomDetalle
        );
                if (contexto is null)
                {
                    
                    contexto =
                        await bomRepository
                            .ObtenerContextoQrPorMaterialAsync(
                                datosQr.IdArnes,
                                datosQr.IdMaterial
                            );
                }


                if (contexto is null)
                {
                    return Results.NotFound(
                        new
                        {
                            mensaje =
                                "La etiqueta no corresponde a una relacion activa y vigente del BOM."
                        }
                    );
                }

                // Comprueba que el texto QR no haya
                // sido alterado manualmente.
                var coincidenDatos =
                    contexto.IdProyecto ==
                        datosQr.IdProyecto &&
                    contexto.IdFamilia ==
                        datosQr.IdFamilia &&
                    contexto.IdArnes ==
                        datosQr.IdArnes &&
                    contexto.IdMaterial ==
                        datosQr.IdMaterial &&
                    contexto.NumeroParteMaterial
                        .Equals(
                            datosQr.NumeroParteMaterial,
                            StringComparison.OrdinalIgnoreCase
                        );
                if (!coincidenDatos)
                {
                    return Results.BadRequest(
                        new
                        {
                            mensaje =
                                "La informacion del QR no coincide con la relacion registrada en el BOM."
                        }
                    );
                }

                return Results.Ok(
                    contexto
                );
            }
        )
        .WithName(
            "ValidarMaterialQr"
        );
        // Obtiene el contexto BOM de un material
        // para la estacion seleccionada.
        grupo.MapGet(
            "/{idMaterial:int}/contexto-estacion/{idEstacion:int}",
            async (
                int idMaterial,
                int idEstacion,
                BomRepository bomRepository) =>
            {
                if (
                    idMaterial <= 0 ||
                    idEstacion <= 0
                )
                {
                    return Results.BadRequest(
                        new
                        {
                            mensaje =
                                "El material o la estacion no son vÃ¡lidos."
                        }
                    );
                }

                var contexto =
                    await bomRepository
                        .ObtenerContextoMaterialAsync(
                            idMaterial,
                            idEstacion
                        );

                if (contexto is null)
                {
                    return Results.NotFound(
                        new
                        {
                            mensaje =
                                "La etiqueta no corresponde a una relacion activa y vigente del BOM."
                        }
                    );
                }

                return Results.Ok(
                    contexto
                );
            }
        )
        .WithName(
            "ObtenerContextoMaterialEstacion"
        );

        // Valida una etiqueta QR para requisicion extraordinaria:
        // identifica el material SIN exigir BOM vigente ni relacion
        // con el plan. Solo valida existencia del material activo
        // y consistencia etiqueta-material (id + numero de parte).
        grupo.MapPost(
            "/validar-qr-requisicion",
            async (
                ValidarMaterialQrDto dto,
                BomRepository bomRepository) =>
            {
                if (
                    dto is null ||
                    string.IsNullOrWhiteSpace(
                        dto.ContenidoQr
                    )
                )
                {
                    return Results.BadRequest(
                        new
                        {
                            mensaje =
                                "El contenido del QR es obligatorio."
                        }
                    );
                }

                var resultadoLectura =
                    InterpretarQr(
                        dto.ContenidoQr
                    );

                if (!resultadoLectura.EsValido)
                {
                    return Results.BadRequest(
                        new
                        {
                            mensaje =
                                resultadoLectura.Mensaje
                        }
                    );
                }

                var datosQr =
                    resultadoLectura.Datos!;

                // 1) Relacion exacta de la etiqueta, sin exigir vigencia.
                var contexto =
                    await bomRepository
                        .ObtenerContextoQrAsync(
                            datosQr.IdBomDetalle,
                            exigirBomVigente: false
                        );

                // 2) Relacion del material por arnes, sin exigir vigencia.
                if (contexto is null)
                {
                    contexto =
                        await bomRepository
                            .ObtenerContextoQrPorMaterialAsync(
                                datosQr.IdArnes,
                                datosQr.IdMaterial,
                                exigirBomVigente: false
                            );
                }

                // 3) Solo catalogo: el material existe aunque ya no
                //    tenga relacion BOM vigente (o nunca la tuvo).
                if (contexto is null)
                {
                    contexto =
                        await bomRepository
                            .ObtenerContextoSoloMaterialRequisicionAsync(
                                datosQr.IdMaterial
                            );
                }

                if (contexto is null)
                {
                    return Results.NotFound(
                        new
                        {
                            mensaje =
                                "El material de la etiqueta no existe en el catalogo activo."
                        }
                    );
                }

                // Consistencia etiqueta-material: id y numero de parte.
                // No se comparan proyecto/familia/arnes/estacion del QR
                // porque pueden estar desactualizados en requisiciones.
                var coincideMaterial =
                    contexto.IdMaterial ==
                        datosQr.IdMaterial &&
                    contexto.NumeroParteMaterial
                        .Trim()
                        .Equals(
                            datosQr.NumeroParteMaterial,
                            StringComparison.OrdinalIgnoreCase
                        );

                if (!coincideMaterial)
                {
                    return Results.BadRequest(
                        new
                        {
                            mensaje =
                                "La etiqueta no coincide con el material indicado."
                        }
                    );
                }

                // Requisicion extraordinaria: sin limite por plan diario.
                contexto.Plan = null;
                contexto.BolsasCalculadas = null;
                contexto.MaximoBolsas = null;

                return Results.Ok(
                    contexto
                );
            }
        )
        .WithName(
            "ValidarMaterialQrRequisicion"
        );

        // Contexto de un material para requisicion extraordinaria
        // segun el destino elegido por el usuario. NO exige BOM
        // vigente ni relacion en el plan.
        grupo.MapGet(
            "/{idMaterial:int}/contexto-requisicion",
            async (
                int idMaterial,
                int idProyecto,
                int idFamilia,
                int idEstacion,
                BomRepository bomRepository,
                MaterialRepository materialRepository) =>
            {
                if (idMaterial <= 0)
                {
                    return Results.BadRequest(
                        new
                        {
                            mensaje =
                                "El material no es valido."
                        }
                    );
                }

                if (idProyecto <= 0)
                {
                    return Results.BadRequest(
                        new
                        {
                            mensaje =
                                "El proyecto es obligatorio."
                        }
                    );
                }

                if (idFamilia <= 0)
                {
                    return Results.BadRequest(
                        new
                        {
                            mensaje =
                                "La familia es obligatoria."
                        }
                    );
                }

                if (idEstacion <= 0)
                {
                    return Results.BadRequest(
                        new
                        {
                            mensaje =
                                "La estacion es obligatoria."
                        }
                    );
                }

                var material =
                    await materialRepository
                        .ObtenerPorIdAsync(
                            idMaterial
                        );

                if (material is null)
                {
                    return Results.NotFound(
                        new
                        {
                            mensaje =
                                $"No existe un material con el identificador {idMaterial}."
                        }
                    );
                }

                if (!material.Activo)
                {
                    return Results.BadRequest(
                        new
                        {
                            mensaje =
                                $"El material {material.NumeroParteMaterial} esta inactivo."
                        }
                    );
                }

                var contexto =
                    await bomRepository
                        .ObtenerContextoMaterialRequisicionAsync(
                            idMaterial,
                            idProyecto,
                            idFamilia,
                            idEstacion
                        );

                if (contexto is null)
                {
                    return Results.BadRequest(
                        new
                        {
                            mensaje =
                                "El destino seleccionado no es valido."
                        }
                    );
                }

                return Results.Ok(
                    contexto
                );
            }
        )
        .WithName(
            "ObtenerContextoMaterialRequisicion"
        );

        // Obtiene las estaciones relacionadas
        // directamente con un material.
        grupo.MapGet(
            "/{idMaterial:int}/estaciones",
            async (
                int idMaterial,
                MaterialRepository materialRepository,
                MaterialEstacionRepository
                    materialEstacionRepository) =>
            {
                if (idMaterial <= 0)
                {
                    return Results.BadRequest(
                        new
                        {
                            mensaje =
                                "El material no es vÃ¡lido."
                        }
                    );
                }

                var material =
                    await materialRepository
                        .ObtenerPorIdAsync(
                            idMaterial
                        );

                if (material is null)
                {
                    return Results.NotFound(
                        new
                        {
                            mensaje =
                                $"No existe el material {idMaterial}."
                        }
                    );
                }

                var estaciones =
                    await materialEstacionRepository
                        .ObtenerPorMaterialAsync(
                            idMaterial
                        );

                return Results.Ok(
                    estaciones
                );
            }
        )
        .WithName(
            "ObtenerEstacionesDeMaterial"
        );


        // Relaciona una estacion
        // directamente con un material.
        grupo.MapPost(
            "/{idMaterial:int}/estaciones",
            async (
                int idMaterial,
                AgregarMaterialEstacionDto dto,
                MaterialRepository materialRepository,
                MaterialEstacionRepository
                    materialEstacionRepository) =>
            {
                if (idMaterial <= 0)
                {
                    return Results.BadRequest(
                        new
                        {
                            mensaje =
                                "El material no es vÃ¡lido."
                        }
                    );
                }

                if (dto.IdEstacion <= 0)
                {
                    return Results.BadRequest(
                        new
                        {
                            mensaje =
                                "Selecciona una estacion vÃ¡lida."
                        }
                    );
                }

                var material =
                    await materialRepository
                        .ObtenerPorIdAsync(
                            idMaterial
                        );

                if (material is null)
                {
                    return Results.NotFound(
                        new
                        {
                            mensaje =
                                $"No existe el material {idMaterial}."
                        }
                    );
                }

                var relacion =
                    await materialEstacionRepository
                        .AgregarAsync(
                            idMaterial,
                            dto.IdEstacion
                        );

                if (relacion is null)
                {
                    return Results.NotFound(
                        new
                        {
                            mensaje =
                                "No se encontrouna estacion activa con ese identificador."
                        }
                    );
                }

                return Results.Ok(
                    new
                    {
                        mensaje =
                            "La estacion fue relacionada con el material.",

                        relacion
                    }
                );
            }
        )
        .WithName(
            "AgregarEstacionAMaterial"
        )
        .RequireAuthorization(
            policy =>
                policy.RequireRole(
                    "Administrador"
                )
        );


        // Quita la relacion entre
        // un material y una estacion.
        grupo.MapDelete(
            "/{idMaterial:int}/estaciones/{idEstacion:int}",
            async (
                int idMaterial,
                int idEstacion,
                MaterialEstacionRepository
                    materialEstacionRepository) =>
            {
                if (
                    idMaterial <= 0 ||
                    idEstacion <= 0
                )
                {
                    return Results.BadRequest(
                        new
                        {
                            mensaje =
                                "El material o la estacion no son vÃ¡lidos."
                        }
                    );
                }

                var eliminada =
                    await materialEstacionRepository
                        .QuitarAsync(
                            idMaterial,
                            idEstacion
                        );

                if (!eliminada)
                {
                    return Results.NotFound(
                        new
                        {
                            mensaje =
                                "No existe una relacion activa entre el material y la estacion."
                        }
                    );
                }

                return Results.NoContent();
            }
        )
        .WithName(
            "QuitarEstacionDeMaterial"
        )
        .RequireAuthorization(
            policy =>
                policy.RequireRole(
                    "Administrador"
                )
        );

        // Crea un material nuevo.
        grupo.MapPost(
            "/",
            async (
                CrearMaterialDto dto,
                MaterialRepository repository) =>
            {
                if (
                    string.IsNullOrWhiteSpace(
                        dto.NumeroParteMaterial
                    )
                )
                {
                    return Results.BadRequest(
                        new
                        {
                            mensaje =
                                "El nÃºmero de parte del material es obligatorio."
                        }
                    );
                }

                if (
                    dto.NumeroParteMaterial
                        .Trim()
                        .Length > 100
                )
                {
                    return Results.BadRequest(
                        new
                        {
                            mensaje =
                                "El nÃºmero de parte no puede exceder 100 caracteres."
                        }
                    );
                }

                if (
                    string.IsNullOrWhiteSpace(
                        dto.Descripcion
                    )
                )
                {
                    return Results.BadRequest(
                        new
                        {
                            mensaje =
                                "La descripcion del material es obligatoria."
                        }
                    );
                }

                if (
                    dto.Descripcion
                        .Trim()
                        .Length > 255
                )
                {
                    return Results.BadRequest(
                        new
                        {
                            mensaje =
                                "La descripcion no puede exceder 255 caracteres."
                        }
                    );
                }

                if (
                    dto.UnidadMedida
                        ?.Trim()
                        .Length > 20
                )
                {
                    return Results.BadRequest(
                        new
                        {
                            mensaje =
                                "La unidad de medida no puede exceder 20 caracteres."
                        }
                    );
                }

                if (
                    dto.CodigoBarras
                        ?.Trim()
                        .Length > 100
                )
                {
                    return Results.BadRequest(
                        new
                        {
                            mensaje =
                                "El codigo QR no puede exceder 100 caracteres."
                        }
                    );
                }

                if (
                    dto.SerialKits
                        ?.Trim()
                        .Length > 100
                )
                {
                    return Results.BadRequest(
                        new
                        {
                            mensaje =
                                "El serial de kits no puede exceder 100 caracteres."
                        }
                    );
                }

                if (
                    string.IsNullOrWhiteSpace(
                        dto.GenericCode
                    )
                )
                {
                    return Results.BadRequest(
                        new
                        {
                            mensaje =
                                "El codigo generico es obligatorio."
                        }
                    );
                }

                if (
                    dto.GenericCode
                        .Trim()
                        .Length != 1
                )
                {
                    return Results.BadRequest(
                        new
                        {
                            mensaje =
                                "El codigo generico debe contener exactamente un carÃ¡cter."
                        }
                    );
                }

                var genericCodeLimpio =
                    dto.GenericCode
                        .Trim()
                        .ToUpperInvariant();

                if (
                    !new[]
                    {
                        "C",
                        "P",
                        "S",
                        "W"
                    }
                    .Contains(
                        genericCodeLimpio
                    )
                )
                {
                    return Results.BadRequest(
                        new
                        {
                            mensaje =
                                "El codigo generico debe ser C, P, S o W."
                        }
                    );
                }

                if (
                    dto.TipoEmpaque
                        ?.Trim()
                        .Length > 30
                )
                {
                    return Results.BadRequest(
                        new
                        {
                            mensaje =
                                "El tipo de empaque no puede exceder 30 caracteres."
                        }
                    );
                }

                if (
                    dto.StdPack.HasValue &&
                    dto.StdPack.Value <= 0
                )
                {
                    return Results.BadRequest(
                        new
                        {
                            mensaje =
                                "La cantidad estÃ¡ndar por empaque debe ser mayor que cero."
                        }
                    );
                }

                // Tipo de empaque y STD Pack
                // deben capturarse juntos.
                var tieneTipoEmpaque =
                    !string.IsNullOrWhiteSpace(
                        dto.TipoEmpaque
                    );

                if (
                    tieneTipoEmpaque !=
                    dto.StdPack.HasValue
                )
                {
                    return Results.BadRequest(
                        new
                        {
                            mensaje =
                                "El tipo de empaque y el estÃ¡ndar de empaque deben capturarse juntos."
                        }
                    );
                }

                try
                {
                    var materialCreado =
                        await repository
                            .CrearAsync(
                                dto.NumeroParteMaterial,
                                dto.Descripcion,
                                dto.UnidadMedida,
                                dto.CodigoBarras,
                                dto.SerialKits,
                                genericCodeLimpio,
                                dto.TipoEmpaque,
                                dto.StdPack
                            );

                    if (materialCreado is null)
                    {
                        return Results.Problem(
                            title:
                                "No se obtuvo el material creado",

                            detail:
                                "El registro fue insertado, pero no pudo consultarse.",

                            statusCode:
                                StatusCodes
                                    .Status500InternalServerError
                        );
                    }

                    return Results.Created(
                        $"/api/materiales/{materialCreado.IdMaterial}",
                        materialCreado
                    );
                }
                catch (MySqlException ex)
                    when (ex.Number == 1062)
                {
                    return Results.Conflict(
                        new
                        {
                            mensaje =
                                "Ya existe un material con el mismo nÃºmero de parte, codigo QR o serial de kits."
                        }
                    );
                }
            }
        )
        .WithName(
            "CrearMaterial"
        )
        .RequireAuthorization(
            policy =>
                policy.RequireRole(
                    "Administrador"
                )
        );

        // Actualiza un material.
        grupo.MapPut(
            "/{idMaterial:int}",
            async (
                int idMaterial,
                ActualizarMaterialDto dto,
                MaterialRepository repository) =>
            {
                var materialExistente =
                    await repository
                        .ObtenerPorIdAsync(
                            idMaterial
                        );

                if (materialExistente is null)
                {
                    return Results.NotFound(
                        new
                        {
                            mensaje =
                                $"No existe el material {idMaterial}."
                        }
                    );
                }

                if (
                    string.IsNullOrWhiteSpace(
                        dto.NumeroParteMaterial
                    )
                )
                {
                    return Results.BadRequest(
                        new
                        {
                            mensaje =
                                "El nÃºmero de parte es obligatorio."
                        }
                    );
                }

                if (
                    string.IsNullOrWhiteSpace(
                        dto.Descripcion
                    )
                )
                {
                    return Results.BadRequest(
                        new
                        {
                            mensaje =
                                "La descripcion es obligatoria."
                        }
                    );
                }

                if (
                    string.IsNullOrWhiteSpace(
                        dto.GenericCode
                    )
                )
                {
                    return Results.BadRequest(
                        new
                        {
                            mensaje =
                                "El codigo generico es obligatorio."
                        }
                    );
                }

                var genericCodeLimpio =
                    dto.GenericCode
                        .Trim()
                        .ToUpperInvariant();

                if (
                    !new[]
                    {
                        "C",
                        "P",
                        "S",
                        "W"
                    }
                    .Contains(
                        genericCodeLimpio
                    )
                )
                {
                    return Results.BadRequest(
                        new
                        {
                            mensaje =
                                "El codigo generico debe ser C, P, S o W."
                        }
                    );
                }

                try
                {
                    var material =
                        await repository
                            .ActualizarAsync(
                                idMaterial,
                                dto.NumeroParteMaterial,
                                dto.Descripcion,
                                dto.UnidadMedida,
                                dto.CodigoBarras,
                                dto.SerialKits,
                                genericCodeLimpio,
                                dto.TipoEmpaque,
                                dto.StdPack,
                                dto.Activo
                            );

                    return Results.Ok(
                        material
                    );
                }
                catch (MySqlException ex)
                    when (ex.Number == 1062)
                {
                    return Results.Conflict(
                        new
                        {
                            mensaje =
                                "Ya existe un material con esos datos."
                        }
                    );
                }
            }
        )
        .WithName(
            "ActualizarMaterial"
        )
        .RequireAuthorization(
            policy =>
                policy.RequireRole(
                    "Administrador"
                )
        );

        // Activa o desactiva un material.
        grupo.MapPatch(
            "/{idMaterial:int}/estado",
            async (
                int idMaterial,
                bool activo,
                MaterialRepository repository) =>
            {
                var actualizado =
                    await repository
                        .CambiarEstadoAsync(
                            idMaterial,
                            activo
                        );

                if (!actualizado)
                {
                    return Results.NotFound(
                        new
                        {
                            mensaje =
                                $"No existe el material {idMaterial}."
                        }
                    );
                }

                return Results.NoContent();
            }
        )
        .WithName(
            "CambiarEstadoMaterial"
        )
        .RequireAuthorization(
            policy =>
                policy.RequireRole(
                    "Administrador"
                )
        );

        // Elimina un material sin relaciones.
        grupo.MapDelete(
            "/{idMaterial:int}",
            async (
                int idMaterial,
                MaterialRepository repository) =>
            {
                var material =
                    await repository
                        .ObtenerPorIdAsync(
                            idMaterial
                        );

                if (material is null)
                {
                    return Results.NotFound(
                        new
                        {
                            mensaje =
                                $"No existe el material {idMaterial}."
                        }
                    );
                }

                try
                {
                    var eliminado =
                        await repository
                            .EliminarAsync(
                                idMaterial
                            );

                    if (!eliminado)
                    {
                        return Results.NotFound(
                            new
                            {
                                mensaje =
                                    $"No existe el material {idMaterial}."
                            }
                        );
                    }

                    return Results.NoContent();
                }
                catch (MySqlException ex)
                    when (ex.Number == 1451)
                {
                    return Results.Conflict(
                        new
                        {
                            mensaje =
                                "El material no puede eliminarse porque tiene inventario, solicitudes, movimientos o BOM relacionados. Puedes marcarlo como inactivo."
                        }
                    );
                }
            }
        )
        .WithName(
            "EliminarMaterial"
        )
        .RequireAuthorization(
            policy =>
                policy.RequireRole(
                    "Administrador"
                )
        );
    }

    // Interpreta el contenido compacto
    // de una etiqueta QR del sistema.
    private static ResultadoLecturaQr
        InterpretarQr(
            string contenidoQr)
    {
        var contenidoLimpio =
             contenidoQr
                .Replace("Ã§", "|")
                .Replace("Ã§", "|")
                .Replace("Ã‡", "|")
                .Replace("Â¡", "=")
                .Trim()
                .ToUpperInvariant();


        if (
            !contenidoLimpio.StartsWith(
                "SWA|",
                StringComparison.OrdinalIgnoreCase
            )
        )
        {
            return ResultadoLecturaQr.Error(
                "El codigo escaneado no es una etiqueta QR vÃ¡lida del Sistema Web de Almacen."
            );
        }

        var segmentos =
            contenidoLimpio.Split(
                '|',
                StringSplitOptions
                    .RemoveEmptyEntries |
                StringSplitOptions
                    .TrimEntries
            );

        if (
            segmentos.Length < 8 ||
            !segmentos[0].Equals(
                "SWA",
                StringComparison.OrdinalIgnoreCase
            )
        )
        {
            return ResultadoLecturaQr.Error(
                "La estructura de la etiqueta QR no es vÃ¡lida."
            );
        }

        var valores =
            new Dictionary<string, string>(
                StringComparer.OrdinalIgnoreCase
            );

        foreach (
            var segmento in
            segmentos.Skip(1)
        )
        {
            var posicionIgual =
                segmento.IndexOf('=');

            if (
                posicionIgual <= 0 ||
                posicionIgual >=
                    segmento.Length - 1
            )
            {
                return ResultadoLecturaQr.Error(
                    $"El segmento '{segmento}' del QR no es vÃ¡lido."
                );
            }

            var clave =
                segmento[
                    ..posicionIgual
                ]
                .Trim();

            var valor =
                segmento[
                    (posicionIgual + 1)..
                ]
                .Trim();

            if (
                string.IsNullOrWhiteSpace(
                    clave
                ) ||
                string.IsNullOrWhiteSpace(
                    valor
                )
            )
            {
                return ResultadoLecturaQr.Error(
                    "La etiqueta QR contiene valores vacÃ­os."
                );
            }

            if (
                valores.ContainsKey(
                    clave
                )
            )
            {
                return ResultadoLecturaQr.Error(
                    $"La propiedad {clave} aparece repetida en el QR."
                );
            }

            valores[clave] =
                valor;
        }

        var clavesObligatorias =
            new[]
            {
                "V",
                "BD",
                "P",
                "F",
                "A",
                "E",
                "M",
                "NP"
            };

        var clavesFaltantes =
            clavesObligatorias
                .Where(
                    clave =>
                        !valores.ContainsKey(
                            clave
                        )
                )
                .ToList();

        if (clavesFaltantes.Count > 0)
        {
            return ResultadoLecturaQr.Error(
                "La etiqueta QR no contiene: " +
                string.Join(
                    ", ",
                    clavesFaltantes
                ) +
                "."
            );
        }

        if (
            !int.TryParse(
                valores["V"],
                out var version
            ) ||
            version != 1
        )
        {
            return ResultadoLecturaQr.Error(
                "La version de la etiqueta QR no es compatible."
            );
        }

        if (
            !long.TryParse(
                valores["BD"],
                out var idBomDetalle
            ) ||
            idBomDetalle <= 0
        )
        {
            return ResultadoLecturaQr.Error(
                "El identificador del detalle BOM no es vÃ¡lido."
            );
        }

        if (
            !int.TryParse(
                valores["P"],
                out var idProyecto
            ) ||
            idProyecto <= 0
        )
        {
            return ResultadoLecturaQr.Error(
                "El identificador del proyecto no es vÃ¡lido."
            );
        }

        if (
            !int.TryParse(
                valores["F"],
                out var idFamilia
            ) ||
            idFamilia <= 0
        )
        {
            return ResultadoLecturaQr.Error(
                "El identificador de la familia no es vÃ¡lido."
            );
        }

        if (
            !int.TryParse(
                valores["A"],
                out var idArnes
            ) ||
            idArnes <= 0
        )
        {
            return ResultadoLecturaQr.Error(
                "El identificador del arnes no es vÃ¡lido."
            );
        }

        if (
            !int.TryParse(
                valores["E"],
                out var idEstacion
            ) ||
            idEstacion <= 0
        )
        {
            return ResultadoLecturaQr.Error(
                "El identificador de la estacion no es vÃ¡lido."
            );
        }

        if (
            !int.TryParse(
                valores["M"],
                out var idMaterial
            ) ||
            idMaterial <= 0
        )
        {
            return ResultadoLecturaQr.Error(
                "El identificador del material no es vÃ¡lido."
            );
        }

        var numeroParte =
            valores["NP"]
                .Trim()
                .ToUpperInvariant();

        if (
            string.IsNullOrWhiteSpace(
                numeroParte
            ) ||
            numeroParte.Length > 100
        )
        {
            return ResultadoLecturaQr.Error(
                "El nÃºmero de parte contenido en el QR no es vÃ¡lido."
            );
        }

        return ResultadoLecturaQr.Exito(
            new MaterialQrDataDto
            {
                Version =
                    version,

                IdBomDetalle =
                    idBomDetalle,

                IdProyecto =
                    idProyecto,

                IdFamilia =
                    idFamilia,

                IdArnes =
                    idArnes,

                IdEstacion =
                    idEstacion,

                IdMaterial =
                    idMaterial,

                NumeroParteMaterial =
                    numeroParte
            }
        );
    }

    // Encapsula el resultado obtenido
    // al interpretar la etiqueta QR.
    private sealed class ResultadoLecturaQr
    {
        public bool EsValido
        {
            get;
            init;
        }

        public string Mensaje
        {
            get;
            init;
        } = string.Empty;

        public MaterialQrDataDto? Datos
        {
            get;
            init;
        }

        public static ResultadoLecturaQr
            Exito(
                MaterialQrDataDto datos)
        {
            return new ResultadoLecturaQr
            {
                EsValido =
                    true,

                Datos =
                    datos
            };
        }

        public static ResultadoLecturaQr
            Error(
                string mensaje)
        {
            return new ResultadoLecturaQr
            {
                EsValido =
                    false,

                Mensaje =
                    mensaje
            };
        }
    }
}
