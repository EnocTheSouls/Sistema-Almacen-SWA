import type {
    KitIndividualMrp,
} from "../../../services/surtidoMrpService";

import {
    formatearCantidad,
} from "../utils/formatosSurtidoMrp";

import {
    obtenerColorTipo,
    obtenerEstiloEstadoKit,
    obtenerTextoEstadoKit,
} from "../utils/estadosSurtidoMrp";

import {
    counterStyle,
    descriptionKitTdStyle,
    descriptionKitThStyle,
    emptyStyle,
    errorStyle,
    kitRowStyle,
    kitsIndividualTableStyle,
    materialKitTdStyle,
    materialKitThStyle,
    materialNumberStyle,
    paginationButtonStyle,
    paginationStyle,
    paginationTextStyle,
    quantityAvailableKitTdStyle,
    quantityKitTdStyle,
    quantityKitThStyle,
    resultsDescriptionStyle,
    resultsHeaderStyle,
    sectionTitleStyle,
    serialKitTdStyle,
    serialKitThStyle,
    statusKitTdStyle,
    statusKitThStyle,
    tableContainerStyle,
    tableHeaderStyle,
    typeBadgeStyle,
    typeKitTdStyle,
    typeKitThStyle,
} from "../styles/surtidoMrp.styles";

interface TablaKitsIndividualesProps {
    kits: KitIndividualMrp[];
    kitsPaginados: KitIndividualMrp[];
    cargando: boolean;
    error: string;
    pagina: number;
    totalPaginas: number;

    onCambiarPagina: (
        pagina: number
    ) => void;

    onSeleccionarKit: (
        kit: KitIndividualMrp
    ) => void;
}

// Muestra los kits PICS separados
// por número de serie.
export function TablaKitsIndividuales({
    kits,
    kitsPaginados,
    cargando,
    error,
    pagina,
    totalPaginas,
    onCambiarPagina,
    onSeleccionarKit,
}: TablaKitsIndividualesProps) {
    return (
        <>
            <div style={resultsHeaderStyle}>
                <div>
                    <h2 style={sectionTitleStyle}>
                        Kits individuales por serial
                    </h2>

                    <p style={resultsDescriptionStyle}>
                        Cada fila corresponde a un kit
                        o caja registrada en PICS.
                    </p>
                </div>

                <span style={counterStyle}>
                    {kits.length.toLocaleString(
                        "es-MX"
                    )}{" "}
                    kits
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
                    Cargando kits individuales...
                </div>
            ) : kits.length === 0 ? (
                <div style={emptyStyle}>
                    No existen kits PICS para
                    esta selección.
                </div>
            ) : (
                <div style={tableContainerStyle}>
                    <table style={kitsIndividualTableStyle}>
                        <thead>
                            <tr style={tableHeaderStyle}>
                                <th style={materialKitThStyle}>
                                    Material
                                </th>

                                <th style={descriptionKitThStyle}>
                                    Descripción
                                </th>

                                <th style={serialKitThStyle}>
                                    Serial Kit
                                </th>

                                <th style={typeKitThStyle}>
                                    Tipo
                                </th>

                                <th style={quantityKitThStyle}>
                                    Cantidad del kit
                                </th>

                                <th style={quantityKitThStyle}>
                                    Disponible
                                </th>

                                <th style={statusKitThStyle}>
                                    Estado
                                </th>
                            </tr>
                        </thead>

                        <tbody>
                            {kitsPaginados.map(
                                (kit) => {
                                    const colorTipo =
                                        obtenerColorTipo(
                                            kit.tipoMaterial
                                        );

                                    const cantidadDisponible =
                                        kit.estadoKit ===
                                        "POR_RECIBIR"
                                            ? 0
                                            : kit
                                                .cantidadDisponible;

                                    return (
                                        <tr
                                            key={
                                                kit.idMaterialKit
                                            }
                                            tabIndex={0}
                                            onClick={() => {
                                                onSeleccionarKit(
                                                    kit
                                                );
                                            }}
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

                                                    onSeleccionarKit(
                                                        kit
                                                    );
                                                }
                                            }}
                                            style={kitRowStyle}
                                            title="Haz clic para ver los detalles del kit"
                                        >
                                            <td
                                                style={
                                                    materialKitTdStyle
                                                }
                                            >
                                                <strong
                                                    style={
                                                        materialNumberStyle
                                                    }
                                                >
                                                    {
                                                        kit
                                                            .numeroMaterial
                                                    }
                                                </strong>
                                            </td>

                                            <td
                                                style={
                                                    descriptionKitTdStyle
                                                }
                                            >
                                                {kit.nombreMaterial ??
                                                    "Sin descripción"}
                                            </td>

                                            <td
                                                style={
                                                    serialKitTdStyle
                                                }
                                            >
                                                <strong>
                                                    {
                                                        kit
                                                            .serialCaja
                                                    }
                                                </strong>
                                            </td>

                                            <td
                                                style={
                                                    typeKitTdStyle
                                                }
                                            >
                                                <span
                                                    style={{
                                                        ...typeBadgeStyle,
                                                        background:
                                                            colorTipo.fondo,
                                                        color:
                                                            colorTipo.texto,
                                                    }}
                                                >
                                                    {kit.tipoMaterial ??
                                                        "N/A"}
                                                </span>
                                            </td>

                                            <td
                                                style={
                                                    quantityKitTdStyle
                                                }
                                            >
                                                {formatearCantidad(
                                                    kit
                                                        .cantidadInicial
                                                )}
                                            </td>

                                            <td
                                                style={
                                                    quantityAvailableKitTdStyle
                                                }
                                            >
                                                <strong>
                                                    {formatearCantidad(
                                                        cantidadDisponible
                                                    )}
                                                </strong>
                                            </td>

                                            <td
                                                style={
                                                    statusKitTdStyle
                                                }
                                            >
                                                <span
                                                    style={obtenerEstiloEstadoKit(
                                                        kit.estadoKit
                                                    )}
                                                >
                                                    {obtenerTextoEstadoKit(
                                                        kit.estadoKit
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

            {kits.length > 0 && (
                <div style={paginationStyle}>
                    <button
                        type="button"
                        disabled={pagina <= 1}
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