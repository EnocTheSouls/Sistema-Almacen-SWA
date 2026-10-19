import type {
    Solicitud,
} from "../../../types/solicitud";

import {
    activeRequestColumnStyle,
    activeRequestIndexStyle,
    activeRequestMaterialNameStyle,
    activeRequestMaterialNumberRowStyle,
    activeRequestMaterialNumberStyle,
    activeRequestMaterialStyle,
    activeRequestNumberStyle,
    activeRequestOpenButtonStyle,
    activeRequestRowStyle,
    activeRequestsColumnsHeaderStyle,
    activeRequestsCounterStyle,
    activeRequestsDescriptionStyle,
    activeRequestsEmptyStyle,
    activeRequestsHeaderStyle,
    activeRequestsListStyle,
    activeRequestsSectionStyle,
    activeRequestsTitleStyle,
    additionalMaterialsStyle,
    emptyMaterialStyle,
} from "../styles/solicitudes.styles";

interface ListaPeticionesActivasProps {
    solicitudes: Solicitud[];
    modoMovil: boolean;

    onSeleccionar: (
        solicitud: Solicitud
    ) => void;
}

// Muestra solicitudes pendientes
// y parcialmente surtidas.
export function ListaPeticionesActivas({
    solicitudes,
    modoMovil,
    onSeleccionar,
}: ListaPeticionesActivasProps) {
    return (
        <section style={activeRequestsSectionStyle}>
            <div
                style={{
                    ...activeRequestsHeaderStyle,

                    flexDirection:
                        modoMovil
                            ? "column"
                            : "row",

                    alignItems:
                        modoMovil
                            ? "stretch"
                            : "center",
                }}
            >
                <div>
                    <h2 style={activeRequestsTitleStyle}>
                        Pendientes
                    </h2>

                    <p style={activeRequestsDescriptionStyle}>
                        Selecciona una requisición para atenderla.
                    </p>
                </div>

                <span style={activeRequestsCounterStyle}>
                    {solicitudes.length}{" "}
                    {solicitudes.length === 1
                        ? "pendiente"
                        : "peticiones"}
                </span>
            </div>

            {solicitudes.length === 0 ? (
                <div style={activeRequestsEmptyStyle}>
                    No hay pendientes por atender.
                </div>
            ) : (
                <div style={activeRequestsListStyle}>
                    {!modoMovil && (
                        <div
                            style={
                                activeRequestsColumnsHeaderStyle
                            }
                        >
                            <span>No.</span>
                            <span>Solicitud</span>
                            <span>Proyecto</span>
                            <span>Familia</span>
                            <span>Estación</span>
                            <span>Materiales</span>
                            <span />
                        </div>
                    )}

                    {solicitudes.map(
                        (
                            solicitud,
                            indice
                        ) => {
                            const materialesPendientes =
                                (
                                    solicitud.materiales ??
                                    []
                                ).filter(
                                    (material) =>
                                        material.cantidadSurtida <
                                        material.cantidadSolicitada
                                );

                            const estadoNormalizado =
                                solicitud.nombreEstado
                                    .trim()
                                    .toLowerCase();

                            const esParcial =
                                estadoNormalizado ===
                                "parcial";

                            const seleccionar =
                                () => {
                                    onSeleccionar(
                                        solicitud
                                    );
                                };

                            return (
                                <div
                                    key={
                                        solicitud
                                            .idSolicitud
                                    }
                                    role="button"
                                    tabIndex={0}
                                    aria-label={`Abrir solicitud ${solicitud.idSolicitud}`}
                                    onClick={
                                        seleccionar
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
                                            seleccionar();
                                        }
                                    }}
                                    style={{
                                        ...activeRequestRowStyle,

                                        borderLeft:
                                            esParcial
                                                ? "4px solid #d97706"
                                                : "4px solid #dc2626",

                                        gridTemplateColumns:
                                            modoMovil
                                                ? "40px minmax(0, 1fr) 70px"
                                                : "45px minmax(100px, 0.8fr) minmax(110px, 1fr) minmax(120px, 1fr) minmax(140px, 1.2fr) minmax(260px, 2fr) 80px",
                                    }}
                                >
                                    <strong
                                        style={
                                            activeRequestIndexStyle
                                        }
                                    >
                                        {indice + 1}
                                    </strong>

                                    <div
                                        style={
                                            activeRequestColumnStyle
                                        }
                                    >
                                        <strong
                                            style={
                                                activeRequestNumberStyle
                                            }
                                        >
                                            #
                                            {
                                                solicitud
                                                    .idSolicitud
                                            }
                                        </strong>
                                    </div>

                                    <div
                                        style={{
                                            ...activeRequestColumnStyle,

                                            display:
                                                modoMovil
                                                    ? "none"
                                                    : "flex",
                                        }}
                                    >
                                        <strong>
                                            {solicitud.nombreProyecto ??
                                                "Sin proyecto"}
                                        </strong>
                                    </div>

                                    <div
                                        style={{
                                            ...activeRequestColumnStyle,

                                            display:
                                                modoMovil
                                                    ? "none"
                                                    : "flex",
                                        }}
                                    >
                                        <strong>
                                            {solicitud.nombreFamilia ??
                                                "Sin familia"}
                                        </strong>
                                    </div>

                                    <div
                                        style={{
                                            ...activeRequestColumnStyle,

                                            display:
                                                modoMovil
                                                    ? "none"
                                                    : "flex",
                                        }}
                                    >
                                        <strong>
                                            {solicitud.nombreEstacion ??
                                                materialesPendientes[
                                                    0
                                                ]?.nombreEstacion ??
                                                "Sin estación"}
                                        </strong>
                                    </div>

                                    <div
                                        style={{
                                            ...activeRequestColumnStyle,

                                            display:
                                                modoMovil
                                                    ? "none"
                                                    : "flex",

                                            alignItems:
                                                "flex-start",
                                        }}
                                    >
                                        {materialesPendientes[
                                            0
                                        ] ? (
                                            <div
                                                style={
                                                    activeRequestMaterialStyle
                                                }
                                            >
                                                <strong
                                                    title={
                                                        materialesPendientes[
                                                            0
                                                        ]
                                                            .descripcionMaterial ??
                                                        "Material sin descripción"
                                                    }
                                                    style={
                                                        activeRequestMaterialNameStyle
                                                    }
                                                >
                                                    {materialesPendientes[
                                                        0
                                                    ]
                                                        .descripcionMaterial ??
                                                        "Material sin descripción"}
                                                </strong>

                                                <div
                                                    style={
                                                        activeRequestMaterialNumberRowStyle
                                                    }
                                                >
                                                    <span
                                                        style={
                                                            activeRequestMaterialNumberStyle
                                                        }
                                                    >
                                                        {
                                                            materialesPendientes[
                                                                0
                                                            ]
                                                                .numeroParteMaterial
                                                        }
                                                    </span>

                                                    {materialesPendientes
                                                        .length >
                                                        1 && (
                                                        <span
                                                            style={
                                                                additionalMaterialsStyle
                                                            }
                                                        >
                                                            +
                                                            {materialesPendientes
                                                                .length -
                                                                1}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        ) : (
                                            <span
                                                style={
                                                    emptyMaterialStyle
                                                }
                                            >
                                                Sin materiales pendientes
                                            </span>
                                        )}
                                    </div>

                                    <button
                                        type="button"
                                        onClick={(
                                            event
                                        ) => {
                                            event.stopPropagation();
                                            seleccionar();
                                        }}
                                        style={
                                            activeRequestOpenButtonStyle
                                        }
                                    >
                                        Abrir
                                    </button>
                                </div>
                            );
                        }
                    )}
                </div>
            )}
        </section>
    );
}