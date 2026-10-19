import {
    formatearCantidad,
} from "../utils/formatosSurtidoMrp";

import {
    obtenerColorTipo,
} from "../utils/estadosSurtidoMrp";

import {
    counterStyle,
    descriptionTotalTdStyle,
    descriptionTotalThStyle,
    emptyStyle,
    errorStyle,
    kitsMissingTableStyle,
    kitsPendingStyle,
    materialNumberStyle,
    materialTotalRowStyle,
    materialTotalTdStyle,
    materialTotalThStyle,
    paginationButtonStyle,
    paginationStyle,
    paginationTextStyle,
    pendingQuantityTdStyle,
    quantityTotalTdStyle,
    quantityTotalThStyle,
    resultsDescriptionStyle,
    resultsHeaderStyle,
    sectionTitleStyle,
    statusTotalTdStyle,
    statusTotalThStyle,
    tableContainerStyle,
    tableHeaderStyle,
    typeBadgeStyle,
    typeTotalTdStyle,
    typeTotalThStyle,
    unavailableBadgeStyle,
} from "../styles/surtidoMrp.styles";

export interface MaterialNoRecibidoAgrupado {
    numeroMaterial: string;
    nombreMaterial: string | null;

    tipoMaterial:
    | "C"
    | "P"
    | "S"
    | "W"
    | null;

    cantidadRequeridaDia: number;

    totalKits: number;
    cantidadTotal: number;
}

interface TablaKitsNoRecibidosProps {
    materiales:
    MaterialNoRecibidoAgrupado[];

    materialesPaginados:
    MaterialNoRecibidoAgrupado[];

    cargando: boolean;
    error: string;
    hayFiltros: boolean;

    pagina: number;
    totalPaginas: number;

    onCambiarPagina: (
        pagina: number
    ) => void;
}

// Muestra los materiales cuyos kits
// todavía no tienen recepción en PICS.
export function TablaKitsNoRecibidos({
    materiales,
    materialesPaginados,
    cargando,
    error,
    hayFiltros,
    pagina,
    totalPaginas,
    onCambiarPagina,
}: TablaKitsNoRecibidosProps) {
    return (
        <>
            <div style={resultsHeaderStyle}>
                <div>
                    <h2 style={sectionTitleStyle}>
                        Kits no recibidos
                    </h2>

                    <p style={resultsDescriptionStyle}>
                        Solo se muestran los seriales que
                        PICS todavía marca sin recepción.
                    </p>
                </div>

                <span style={counterStyle}>
                    {materiales.length.toLocaleString(
                        "es-MX"
                    )}{" "}
                    materiales
                </span>
            </div>

            {error && (
                <div
                    style={errorStyle}
                    role="alert"
                >
                    {error}
                </div>
            )}

            {cargando ? (
                <div style={emptyStyle}>
                    Cargando kits no recibidos...
                </div>
            ) : materiales.length === 0 ? (
                <div style={emptyStyle}>
                    {hayFiltros
                        ? "No hay materiales no recibidos que coincidan con los filtros."
                        : "No existen materiales pendientes de recepción para esta fecha."}
                </div>
            ) : (
                <div style={tableContainerStyle}>
                    <table style={kitsMissingTableStyle}>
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
                                    Cantidad faltante
                                </th>

                                <th style={statusTotalThStyle}>
                                    Estado
                                </th>
                            </tr>
                        </thead>

                        <tbody>
                            {materialesPaginados.map(
                                (material) => {
                                    const colorTipo =
                                        obtenerColorTipo(
                                            material
                                                .tipoMaterial
                                        );

                                    return (
                                        <tr
                                            key={
                                                material
                                                    .numeroMaterial
                                            }
                                            style={
                                                materialTotalRowStyle
                                            }
                                            title="Material pendiente de recepción"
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
                                                        kitsPendingStyle
                                                    }
                                                >
                                                    {material
                                                        .totalKits
                                                        .toLocaleString(
                                                            "es-MX"
                                                        )}{" "}
                                                    kits
                                                </span>
                                            </td>

                                            <td
                                                style={
                                                    pendingQuantityTdStyle
                                                }
                                            >
                                                <strong>
                                                    {formatearCantidad(
                                                        material
                                                            .cantidadTotal
                                                    )}
                                                </strong>
                                            </td>

                                            <td
                                                style={
                                                    statusTotalTdStyle
                                                }
                                            >
                                                <span
                                                    style={
                                                        unavailableBadgeStyle
                                                    }
                                                >
                                                    No disponible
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

            {materiales.length > 0 && (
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