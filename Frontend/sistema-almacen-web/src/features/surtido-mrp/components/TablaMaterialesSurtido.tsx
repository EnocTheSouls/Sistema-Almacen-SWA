import type {
    MaterialSurtidoMrp,
} from "../../../services/surtidoMrpService";

import {
    formatearCantidad,
} from "../utils/formatosSurtidoMrp";

import {
    obtenerColorEstado,
    obtenerColorTipo,
    obtenerTextoEstado,
} from "../utils/estadosSurtidoMrp";

import {
    counterStyle,
    descriptionTotalTdStyle,
    descriptionTotalThStyle,
    emptyStyle,
    kitsAvailableStyle,
    materialNumberStyle,
    materialTotalRowStyle,
    materialTotalTableStyle,
    materialTotalTdStyle,
    materialTotalThStyle,
    paginationButtonStyle,
    paginationStyle,
    paginationTextStyle,
    physicalTotalTdStyle,
    quantityTotalTdStyle,
    quantityTotalThStyle,
    resultsDescriptionStyle,
    resultsHeaderStyle,
    sectionTitleStyle,
    statusBadgeStyle,
    statusTotalTdStyle,
    statusTotalThStyle,
    tableContainerStyle,
    tableHeaderStyle,
    typeBadgeStyle,
    typeTotalTdStyle,
    typeTotalThStyle,
} from "../styles/surtidoMrp.styles";

interface TablaMaterialesSurtidoProps {
    proyecto: string;
    familia: string;

    materiales:
        MaterialSurtidoMrp[];

    materialesPaginados:
        MaterialSurtidoMrp[];

    cargando: boolean;

    pagina: number;
    totalPaginas: number;

    onCambiarPagina: (
        pagina: number
    ) => void;

    onSeleccionarMaterial: (
        material: MaterialSurtidoMrp
    ) => void;
}

// Muestra la disponibilidad física
// de los materiales del MRP.
export function TablaMaterialesSurtido({
    proyecto,
    familia,
    materiales,
    materialesPaginados,
    cargando,
    pagina,
    totalPaginas,
    onCambiarPagina,
    onSeleccionarMaterial,
}: TablaMaterialesSurtidoProps) {
    return (
        <>
            <div style={resultsHeaderStyle}>
                <div>
                    <h2 style={sectionTitleStyle}>
                        Materiales disponibles para surtido
                    </h2>

                    <p style={resultsDescriptionStyle}>
                        Consulta el requerimiento diario,
                        la existencia física y los kits sin
                        recepción registrada.
                    </p>
                </div>

                <span style={counterStyle}>
                    {materiales.length.toLocaleString(
                        "es-MX"
                    )}{" "}
                    materiales
                </span>
            </div>

            {!proyecto ? (
                <div style={emptyStyle}>
                    Selecciona un proyecto para
                    comenzar.
                </div>
            ) : !familia ? (
                <div style={emptyStyle}>
                    Selecciona una familia del
                    proyecto {proyecto}.
                </div>
            ) : cargando ? (
                <div style={emptyStyle}>
                    Cargando disponibilidad de
                    materiales...
                </div>
            ) : materiales.length === 0 ? (
                <div style={emptyStyle}>
                    No hay materiales que coincidan
                    con los filtros seleccionados.
                </div>
            ) : (
                <div style={tableContainerStyle}>
                    <table style={materialTotalTableStyle}>
                        <thead>
                            <tr style={tableHeaderStyle}>
                                <th style={materialTotalThStyle}>
                                    Material
                                </th>

                                <th style={descriptionTotalThStyle}>
                                    Descripción
                                </th>

                                <th style={typeTotalThStyle}>
                                    Tipo
                                </th>

                                <th style={quantityTotalThStyle}>
                                    Requerido del día
                                </th>

                                <th style={quantityTotalThStyle}>
                                    Total de kits
                                </th>

                                <th style={quantityTotalThStyle}>
                                    Cantidad total
                                </th>

                                <th style={statusTotalThStyle}>
                                    Estado
                                </th>
                            </tr>
                        </thead>

                        <tbody>
                            {materialesPaginados.map(
                                (material) => {
                                    const coloresEstado =
                                        obtenerColorEstado(
                                            material
                                                .estadoSurtido
                                        );

                                    const colorTipo =
                                        obtenerColorTipo(
                                            material
                                                .tipoMaterial
                                        );

                                    const seleccionarMaterial =
                                        () => {
                                            onSeleccionarMaterial(
                                                material
                                            );
                                        };

                                    return (
                                        <tr
                                            key={
                                                material
                                                    .idRequerimiento
                                            }
                                            tabIndex={0}
                                            onClick={
                                                seleccionarMaterial
                                            }
                                            onKeyDown={(
                                                event
                                            ) => {
                                                if (
                                                    event.key ===
                                                        "Enter" ||
                                                    event.key ===
                                                        " "
                                                ) {
                                                    event.preventDefault();

                                                    seleccionarMaterial();
                                                }
                                            }}
                                            style={
                                                materialTotalRowStyle
                                            }
                                            title="Haz clic para ver los detalles del material"
                                        >
                                            <td
                                                style={
                                                    materialTotalTdStyle
                                                }
                                            >
                                                <strong
                                                    style={
                                                        materialNumberStyle
                                                    }
                                                >
                                                    {
                                                        material
                                                            .numeroMaterial
                                                    }
                                                </strong>
                                            </td>

                                            <td
                                                style={
                                                    descriptionTotalTdStyle
                                                }
                                                title={
                                                    material
                                                        .nombreMaterial ??
                                                    "Sin descripción"
                                                }
                                            >
                                                {material
                                                    .nombreMaterial ??
                                                    "Sin descripción"}
                                            </td>

                                            <td
                                                style={
                                                    typeTotalTdStyle
                                                }
                                            >
                                                <span
                                                    style={{
                                                        ...typeBadgeStyle,

                                                        background:
                                                            colorTipo
                                                                .fondo,

                                                        color:
                                                            colorTipo
                                                                .texto,
                                                    }}
                                                >
                                                    {material
                                                        .tipoMaterial ??
                                                        "N/A"}
                                                </span>
                                            </td>

                                            <td
                                                style={
                                                    quantityTotalTdStyle
                                                }
                                            >
                                                <strong>
                                                    {formatearCantidad(
                                                        material
                                                            .cantidadRequeridaDia
                                                    )}
                                                </strong>
                                            </td>

                                            <td
                                                style={
                                                    quantityTotalTdStyle
                                                }
                                            >
                                                <span
                                                    style={
                                                        kitsAvailableStyle
                                                    }
                                                >
                                                    {material
                                                        .kitsDisponibles
                                                        .toLocaleString(
                                                            "es-MX"
                                                        )}{" "}
                                                    kits
                                                </span>
                                            </td>

                                            <td
                                                style={
                                                    physicalTotalTdStyle
                                                }
                                            >
                                                <strong>
                                                    {formatearCantidad(
                                                        material
                                                            .cantidadDisponible
                                                    )}
                                                </strong>
                                            </td>

                                            <td
                                                style={
                                                    statusTotalTdStyle
                                                }
                                            >
                                                <span
                                                    style={{
                                                        ...statusBadgeStyle,

                                                        background:
                                                            coloresEstado
                                                                .fondo,

                                                        color:
                                                            coloresEstado
                                                                .texto,
                                                    }}
                                                >
                                                    {obtenerTextoEstado(
                                                        material
                                                            .estadoSurtido
                                                    )}
                                                </span>
                                            </td>
                                        </tr>
                                    );
                                }
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {proyecto &&
                familia &&
                !cargando &&
                materiales.length > 0 && (
                    <div style={paginationStyle}>
                        <button
                            type="button"
                            disabled={
                                pagina <= 1
                            }
                            onClick={() => {
                                onCambiarPagina(
                                    Math.max(
                                        1,
                                        pagina - 1
                                    )
                                );
                            }}
                            style={{
                                ...paginationButtonStyle,

                                opacity:
                                    pagina <= 1
                                        ? 0.5
                                        : 1,

                                cursor:
                                    pagina <= 1
                                        ? "not-allowed"
                                        : "pointer",
                            }}
                        >
                            Anterior
                        </button>

                        <span style={paginationTextStyle}>
                            Página {pagina} de{" "}
                            {totalPaginas}
                        </span>

                        <button
                            type="button"
                            disabled={
                                pagina >= totalPaginas
                            }
                            onClick={() => {
                                onCambiarPagina(
                                    Math.min(
                                        totalPaginas,
                                        pagina + 1
                                    )
                                );
                            }}
                            style={{
                                ...paginationButtonStyle,

                                opacity:
                                    pagina >= totalPaginas
                                        ? 0.5
                                        : 1,

                                cursor:
                                    pagina >= totalPaginas
                                        ? "not-allowed"
                                        : "pointer",
                            }}
                        >
                            Siguiente
                        </button>
                    </div>
                )}
        </>
    );
}