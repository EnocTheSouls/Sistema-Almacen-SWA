import {
    useEffect,
    useState,
} from "react";

import type {
    CSSProperties,
} from "react";

import type {
    Solicitud,
} from "../../../types/solicitud";

import type {
    LimitesEsperaDashboard,
} from "../utils/tiempoEsperaDashboard";

import {
    calcularMinutosEspera,
    formatearTiempoEspera,
    obtenerAlertaEspera,
} from "../utils/tiempoEsperaDashboard";

import {
    operationalOpenButtonStyle,
    operationalRowStyle,
    operationalTableContainerStyle,
    operationalTableHeaderStyle,
    operationalTableStyle,
    operationalTdStyle,
    operationalThStyle,
    operationalTimeStyle,
    pendingCounterStyle,
    pendingEmptyStyle,
    pendingHeaderStyle,
    pendingSectionActionsStyle,
    pendingSectionDescriptionStyle,
    pendingSectionStyle,
    pendingSectionTitleStyle,
    pendingViewAllButtonStyle,
} from "../styles/dashboard.styles";

interface TablaRequisicionesPendientesProps {
    solicitudes: Solicitud[];
    totalPendientes: number;
    fechaActual: Date;
    limites: LimitesEsperaDashboard;
    modoMovil: boolean;
    pantallaCompleta: boolean;

    onSeleccionar: (
        solicitud: Solicitud
    ) => void;

    onVerTodos: () => void;
}

// Muestra las requisiciones pendientes
// con tiempo de espera y material principal.
export function TablaRequisicionesPendientes({
    solicitudes,
    totalPendientes,
    fechaActual,
    limites,
    modoMovil,
    pantallaCompleta,
    onSeleccionar,
    onVerTodos,
}: TablaRequisicionesPendientesProps) {
    const [
        horizontalPequeno,
        setHorizontalPequeno,
    ] = useState(
        () =>
            typeof window !== "undefined" &&
            window.matchMedia(
                "(max-width: 1100px) and (max-height: 600px)"
            ).matches
    );

    useEffect(() => {
        const media = window.matchMedia(
            "(max-width: 1100px) and (max-height: 600px)"
        );

        const manejador = (
            evento: MediaQueryListEvent
        ) => {
            setHorizontalPequeno(evento.matches);
        };

        media.addEventListener(
            "change",
            manejador
        );

        return () => {
            media.removeEventListener(
                "change",
                manejador
            );
        };
    }, []);

    const mostrarCards =
        modoMovil || horizontalPequeno;

    const tamanoTextoTabla =
        modoMovil
            ? "13px"
            : pantallaCompleta
                ? "18px"
                : "17px";

    const tamanoEncabezadoTabla =
        modoMovil
            ? "11px"
            : pantallaCompleta
                ? "14px"
                : "16px";

    const tamanoNumeroSolicitud =
        modoMovil
            ? "15px"
            : "18px";

    const tamanoEstado =
        modoMovil
            ? "11px"
            : pantallaCompleta
                ? "17px"
                : "13px";

    const tamanoBotonAbrir =
        modoMovil
            ? "12px"
            : pantallaCompleta
                ? "18px"
                : "14px";

    const paddingFila =
        modoMovil
            ? "1px"
            : pantallaCompleta
                ? "10px 12px"
                : "16px";

    const encabezadoColumna: CSSProperties = {
        ...operationalThStyle,
        fontSize:
            tamanoEncabezadoTabla,
    };

    return (
        <section
            style={{
                ...pendingSectionStyle,

                padding:
                    pantallaCompleta
                        ? "22px"
                        : "18px",

                minHeight:
                    modoMovil
                        ? "260px"
                        : "320px",
            }}
        >
            <div
                style={{
                    ...pendingHeaderStyle,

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
                    <h2
                        style={{
                            ...pendingSectionTitleStyle,

                            fontSize:
                                modoMovil
                                    ? "18px"
                                    : pantallaCompleta
                                        ? "23px"
                                        : "20px",
                        }}
                    >
                        Requisiciones pendientes
                    </h2>

                    <p
                        style={
                            pendingSectionDescriptionStyle
                        }
                    >
                        Selecciona para ver detalles.
                    </p>
                </div>

                <div
                    style={{
                        display: "flex",

                        width:
                            modoMovil
                                ? "100%"
                                : "auto",

                        justifyContent:
                            modoMovil
                                ? "flex-start"
                                : "flex-end",
                    }}
                >
                    <div
                        style={{
                            ...pendingCounterStyle,

                            padding:
                                pantallaCompleta
                                    ? "10px 17px"
                                    : "8px 13px",
                        }}
                    >
                        {totalPendientes}{" "}
                        {totalPendientes === 1
                            ? "pendiente"
                            : "pendientes"}
                    </div>
                </div>
            </div>

            {solicitudes.length === 0 ? (
                <div style={pendingEmptyStyle}>
                    No hay requisiciones pendientes.
                </div>
            ) : mostrarCards ? (
                <div style={pendingCardsContainerStyle}>
                    {solicitudes.map(
                        (
                            solicitud,
                            indice
                        ) => {
                            const minutos =
                                calcularMinutosEspera(
                                    solicitud
                                        .fechaSolicitud,
                                    fechaActual
                                );

                            const alerta =
                                obtenerAlertaEspera(
                                    minutos,
                                    limites
                                );

                            const materialesPendientes =
                                (
                                    solicitud.materiales ??
                                    []
                                ).filter(
                                    (material) =>
                                        material
                                            .cantidadSurtida <
                                        material
                                            .cantidadSolicitada
                                );

                            const materialPrincipal =
                                materialesPendientes[
                                    0
                                ];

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
                                    tabIndex={0}
                                    role="button"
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
                                        ...pendingCardStyle,
                                        borderLeft: `5px solid ${alerta.color}`,
                                    }}
                                >
                                    <div
                                        style={
                                            pendingCardTopStyle
                                        }
                                    >
                                        <strong
                                            style={{
                                                color:
                                                    "#102957",

                                                fontSize:
                                                    tamanoNumeroSolicitud,

                                                fontWeight:
                                                    "900",
                                            }}
                                        >
                                            {indice + 1}
                                        </strong>

                                        <span
                                            style={{
                                                ...operationalTimeStyle,

                                                minWidth:
                                                    "auto",

                                                padding:
                                                    "5px 10px",

                                                fontSize:
                                                    tamanoEstado,

                                                border: `1px solid ${alerta.color}`,

                                                background:
                                                    alerta.fondo,

                                                color:
                                                    alerta.color,
                                            }}
                                        >
                                            {formatearTiempoEspera(
                                                minutos
                                            )}
                                        </span>
                                    </div>

                                    <div
                                        style={
                                            pendingCardGridStyle
                                        }
                                    >
                                        <div
                                            style={
                                                pendingCardFieldStyle
                                            }
                                        >
                                            <span
                                                style={
                                                    pendingCardLabelStyle
                                                }
                                            >
                                                Proyecto
                                            </span>

                                            <span
                                                style={
                                                    pendingCardValueStyle
                                                }
                                            >
                                                {solicitud
                                                    .nombreProyecto ??
                                                    "Sin proyecto"}
                                            </span>
                                        </div>

                                        <div
                                            style={
                                                pendingCardFieldStyle
                                            }
                                        >
                                            <span
                                                style={
                                                    pendingCardLabelStyle
                                                }
                                            >
                                                Familia
                                            </span>

                                            <span
                                                style={
                                                    pendingCardValueStyle
                                                }
                                            >
                                                {solicitud
                                                    .nombreFamilia ??
                                                    "Sin familia"}
                                            </span>
                                        </div>

                                        <div
                                            style={
                                                pendingCardFieldStyle
                                            }
                                        >
                                            <span
                                                style={
                                                    pendingCardLabelStyle
                                                }
                                            >
                                                Estación
                                            </span>

                                            <span
                                                style={
                                                    pendingCardValueStyle
                                                }
                                            >
                                                {solicitud
                                                    .nombreEstacion ??
                                                    materialPrincipal
                                                        ?.nombreEstacion ??
                                                    "Sin estación"}
                                            </span>
                                        </div>

                                        <div
                                            style={
                                                pendingCardFieldStyle
                                            }
                                        >
                                            <span
                                                style={
                                                    pendingCardLabelStyle
                                                }
                                            >
                                                Material
                                            </span>

                                            {materialPrincipal ? (
                                                <>
                                                    <span
                                                        style={
                                                            pendingCardMaterialStyle
                                                        }
                                                    >
                                                        {materialPrincipal
                                                            .descripcionMaterial ??
                                                            "Material sin descripción"}
                                                    </span>

                                                    <span
                                                        style={
                                                            pendingCardNumberStyle
                                                        }
                                                    >
                                                        {
                                                            materialPrincipal
                                                                .numeroParteMaterial
                                                        }
                                                    </span>
                                                </>
                                            ) : (
                                                <span
                                                    style={{
                                                        color:
                                                            "#64748b",

                                                        fontSize:
                                                            tamanoTextoTabla,
                                                    }}
                                                >
                                                    Sin materiales pendientes
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    <div
                                        style={
                                            pendingCardFooterStyle
                                        }
                                    >
                                        {materialPrincipal && (
                                            <span
                                                style={
                                                    pendingCardQuantityStyle
                                                }
                                            >
                                                {materialPrincipal
                                                    .cantidadBolsas ??
                                                    0}{" "}
                                                {(materialPrincipal
                                                    .cantidadBolsas ??
                                                    0) ===
                                                1
                                                    ? "BOLSA"
                                                    : "BOLSAS"}
                                            </span>
                                        )}

                                        {materialesPendientes
                                            .length >
                                            1 && (
                                            <span
                                                style={
                                                    pendingCardExtraStyle
                                                }
                                            >
                                                +
                                                {materialesPendientes
                                                    .length -
                                                    1}
                                            </span>
                                        )}

                                        <span
                                            style={{
                                                flex:
                                                    "1 1 auto",
                                            }}
                                        />

                                        <button
                                            type="button"
                                            onClick={(
                                                event
                                            ) => {
                                                event.stopPropagation();
                                                seleccionar();
                                            }}
                                            style={{
                                                ...operationalOpenButtonStyle,

                                                minHeight:
                                                    "36px",

                                                padding:
                                                    "7px 14px",

                                                fontSize:
                                                    tamanoBotonAbrir,

                                                borderRadius:
                                                    "8px",
                                            }}
                                        >
                                            Abrir
                                        </button>
                                    </div>
                                </div>
                            );
                        }
                    )}
                </div>
            ) : (
                <div
                    style={
                        operationalTableContainerStyle
                    }
                >
                    <table
                        style={
                            operationalTableStyle
                        }
                    >
                        <thead>
                            <tr
                                style={
                                    operationalTableHeaderStyle
                                }
                            >
                                <th style={encabezadoColumna}>
                                    No.
                                </th>

                                <th style={encabezadoColumna}>
                                    Proyecto
                                </th>

                                <th style={encabezadoColumna}>
                                    Familia
                                </th>

                                <th style={encabezadoColumna}>
                                    Estación
                                </th>

                                <th
                                    style={{
                                        ...encabezadoColumna,
                                        width: "35%",
                                    }}
                                >
                                    Material
                                </th>

                                <th
                                    style={{
                                        ...encabezadoColumna,
                                        width: "5%",
                                        minWidth: "55px",
                                        padding: "12px 4px",
                                    }}
                                    aria-label="Materiales adicionales"
                                />

                                <th
                                    style={{
                                        ...encabezadoColumna,
                                        width: "11%",
                                    }}
                                >
                                    Cantidad
                                </th>

                                <th style={encabezadoColumna}>
                                    Tiempo
                                </th>

                                <th style={encabezadoColumna}>
                                    Acción
                                </th>
                            </tr>
                        </thead>

                        <tbody>
                            {solicitudes.map(
                                (
                                    solicitud,
                                    indice
                                ) => {
                                    const minutos =
                                        calcularMinutosEspera(
                                            solicitud
                                                .fechaSolicitud,
                                            fechaActual
                                        );

                                    const alerta =
                                        obtenerAlertaEspera(
                                            minutos,
                                            limites
                                        );

                                    const materialesPendientes =
                                        (
                                            solicitud.materiales ??
                                            []
                                        ).filter(
                                            (material) =>
                                                material
                                                    .cantidadSurtida <
                                                material
                                                    .cantidadSolicitada
                                        );

                                    const materialPrincipal =
                                        materialesPendientes[
                                            0
                                        ];

                                    const seleccionar =
                                        () => {
                                            onSeleccionar(
                                                solicitud
                                            );
                                        };

                                    const estiloCelda: CSSProperties = {
                                        ...operationalTdStyle,
                                        padding:
                                            paddingFila,
                                        fontSize:
                                            tamanoTextoTabla,
                                    };

                                    return (
                                        <tr
                                            key={
                                                solicitud
                                                    .idSolicitud
                                            }
                                            tabIndex={0}
                                            role="button"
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
                                            style={
                                                operationalRowStyle
                                            }
                                            onMouseEnter={(
                                                event
                                            ) => {
                                                event.currentTarget
                                                    .querySelectorAll(
                                                        "td"
                                                    )
                                                    .forEach(
                                                        (celda) => {
                                                            celda.style.background =
                                                                "#eff6ff";
                                                        }
                                                    );
                                            }}
                                            onMouseLeave={(
                                                event
                                            ) => {
                                                event.currentTarget
                                                    .querySelectorAll(
                                                        "td"
                                                    )
                                                    .forEach(
                                                        (celda) => {
                                                            celda.style.background =
                                                                "#ffffff";
                                                        }
                                                    );
                                            }}
                                        >
                                            <td
                                                style={{
                                                    ...estiloCelda,

                                                    borderLeft:
                                                        `5px solid ${alerta.color}`,

                                                    borderTopLeftRadius:
                                                        "9px",

                                                    borderBottomLeftRadius:
                                                        "9px",
                                                }}
                                            >
                                                <strong
                                                    style={{
                                                        color:
                                                            "#102957",

                                                        fontSize:
                                                            tamanoNumeroSolicitud,

                                                        fontWeight:
                                                            "900",
                                                    }}
                                                >
                                                    {indice +
                                                        1}
                                                </strong>
                                            </td>

                                            <td style={estiloCelda}>
                                                {solicitud
                                                    .nombreProyecto ??
                                                    "Sin proyecto"}
                                            </td>

                                            <td style={estiloCelda}>
                                                {solicitud
                                                    .nombreFamilia ??
                                                    "Sin familia"}
                                            </td>

                                            <td style={estiloCelda}>
                                                {solicitud
                                                    .nombreEstacion ??
                                                    materialPrincipal
                                                        ?.nombreEstacion ??
                                                    "Sin estación"}
                                            </td>

                                            <td
                                                style={{
                                                    ...estiloCelda,

                                                    width:
                                                        "35%",

                                                    minWidth:
                                                        0,

                                                    padding:
                                                        pantallaCompleta
                                                            ? "12px 8px"
                                                            : "10px 8px",

                                                    whiteSpace:
                                                        "normal",
                                                }}
                                            >
                                                {materialPrincipal ? (
                                                    <div
                                                        style={{
                                                            width:
                                                                "100%",

                                                            minWidth:
                                                                0,

                                                            textAlign:
                                                                "center",
                                                        }}
                                                    >
                                                        <div
                                                            title={
                                                                materialPrincipal
                                                                    .descripcionMaterial ??
                                                                "Material sin descripción"
                                                            }
                                                            style={{
                                                                marginBottom:
                                                                    "5px",

                                                                overflow:
                                                                    "hidden",

                                                                color:
                                                                    "#102957",

                                                                fontSize:
                                                                    "17px",

                                                                fontWeight:
                                                                    "800",

                                                                lineHeight:
                                                                    1.15,

                                                                textOverflow:
                                                                    "ellipsis",

                                                                whiteSpace:
                                                                    "nowrap",
                                                            }}
                                                        >
                                                            {materialPrincipal
                                                                .descripcionMaterial ??
                                                                "Material sin descripción"}
                                                        </div>

                                                        <div
                                                            style={{
                                                                color:
                                                                    "#102957",

                                                                fontSize:
                                                                    "17px",

                                                                fontWeight:
                                                                    "700",

                                                                lineHeight:
                                                                    1.15,

                                                                whiteSpace:
                                                                    "nowrap",
                                                            }}
                                                        >
                                                            {
                                                                materialPrincipal
                                                                    .numeroParteMaterial
                                                            }
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <span
                                                        style={{
                                                            color:
                                                                "#64748b",

                                                            fontSize:
                                                                tamanoTextoTabla,
                                                        }}
                                                    >
                                                        Sin materiales pendientes
                                                    </span>
                                                )}
                                            </td>

                                            <td
                                                style={{
                                                    ...estiloCelda,

                                                    width:
                                                        "5%",

                                                    minWidth:
                                                        "55px",

                                                    padding:
                                                        "8px 4px",
                                                }}
                                            >
                                                {materialesPendientes
                                                    .length >
                                                    1 && (
                                                    <span
                                                        style={{
                                                            minWidth:
                                                                "36px",

                                                            height:
                                                                "36px",

                                                            padding:
                                                                "0 7px",

                                                            display:
                                                                "inline-flex",

                                                            alignItems:
                                                                "center",

                                                            justifyContent:
                                                                "center",

                                                            border:
                                                                "2px solid #ec008c",

                                                            borderRadius:
                                                                "999px",

                                                            background:
                                                                "#fdf2f8",

                                                            color:
                                                                "#be185d",

                                                            fontSize:
                                                                "13px",

                                                            fontWeight:
                                                                "900",

                                                            boxSizing:
                                                                "border-box",
                                                        }}
                                                    >
                                                        +
                                                        {materialesPendientes
                                                            .length -
                                                            1}
                                                    </span>
                                                )}
                                            </td>

                                            <td
                                                style={{
                                                    ...estiloCelda,

                                                    width:
                                                        "11%",

                                                    minWidth:
                                                        "105px",

                                                    padding:
                                                        "8px 6px",
                                                }}
                                            >
                                                {materialPrincipal && (
                                                    <span
                                                        style={{
                                                            display:
                                                                "inline-flex",

                                                            alignItems:
                                                                "center",

                                                            justifyContent:
                                                                "center",

                                                            minWidth:
                                                                "86px",

                                                            padding:
                                                                "5px 10px",

                                                            border:
                                                                "1px solid #2563eb",

                                                            borderRadius:
                                                                "999px",

                                                            background:
                                                                "#eff6ff",

                                                            color:
                                                                "#1e40af",

                                                            fontSize:
                                                                "12px",

                                                            fontWeight:
                                                                "900",

                                                            lineHeight:
                                                                1,
                                                        }}
                                                    >
                                                        {materialPrincipal
                                                            .cantidadBolsas ??
                                                            0}{" "}
                                                        {(materialPrincipal
                                                            .cantidadBolsas ??
                                                            0) ===
                                                        1
                                                            ? "BOLSA"
                                                            : "BOLSAS"}
                                                    </span>
                                                )}
                                            </td>

                                            <td style={estiloCelda}>
                                                <span
                                                    style={{
                                                        ...operationalTimeStyle,

                                                        minWidth:
                                                            modoMovil
                                                                ? "72px"
                                                                : pantallaCompleta
                                                                    ? "135px"
                                                                    : "95px",

                                                        padding:
                                                            modoMovil
                                                                ? "5px 7px"
                                                                : pantallaCompleta
                                                                    ? "10px 15px"
                                                                    : "7px 10px",

                                                        fontSize:
                                                            tamanoEstado,

                                                        border:
                                                            `1px solid ${alerta.color}`,

                                                        background:
                                                            alerta.fondo,

                                                        color:
                                                            alerta.color,
                                                    }}
                                                >
                                                    {formatearTiempoEspera(
                                                        minutos
                                                    )}
                                                </span>
                                            </td>

                                            <td
                                                style={{
                                                    ...estiloCelda,

                                                    borderRight:
                                                        "1px solid #d8e0eb",

                                                    borderTopRightRadius:
                                                        "9px",

                                                    borderBottomRightRadius:
                                                        "9px",

                                                    paddingRight:
                                                        modoMovil
                                                            ? "10px"
                                                            : pantallaCompleta
                                                                ? "22px"
                                                                : "16px",
                                                }}
                                            >
                                                <button
                                                    type="button"
                                                    onClick={(
                                                        event
                                                    ) => {
                                                        event.stopPropagation();
                                                        seleccionar();
                                                    }}
                                                    style={{
                                                        ...operationalOpenButtonStyle,

                                                        minHeight:
                                                            modoMovil
                                                                ? "28px"
                                                                : pantallaCompleta
                                                                    ? "42px"
                                                                    : "40px",

                                                        padding:
                                                            modoMovil
                                                                ? "6px 11px"
                                                                : pantallaCompleta
                                                                    ? "9px 14px"
                                                                    : "9px 10px",

                                                        fontSize:
                                                            tamanoBotonAbrir,

                                                        borderRadius:
                                                            modoMovil
                                                                ? "5px"
                                                                : "9px",
                                                    }}
                                                >
                                                    Abrir
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                }
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {!pantallaCompleta && (
                <div
                    style={
                        pendingSectionActionsStyle
                    }
                >
                    <button
                        type="button"
                        onClick={
                            onVerTodos
                        }
                        style={
                            pendingViewAllButtonStyle
                        }
                    >
                        Ver todos
                    </button>
                </div>
            )}
        </section>
    );
}

const pendingCardsContainerStyle = {
    display: "flex",
    flexDirection: "column" as const,
    gap: "8px",
    width: "100%",
    minWidth: 0,
} as const;

const pendingCardStyle = {
    width: "100%",
    minWidth: 0,
    boxSizing: "border-box" as const,
    textAlign: "left" as const,
    padding: "12px",
    borderRadius: "12px",
    border: "1px solid #bfdbfe",
    background: "#ffffff",
    boxShadow: "0 1px 4px rgba(15, 23, 42, 0.05)",
    cursor: "pointer",
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "stretch",
    gap: "10px",
    touchAction: "manipulation" as const,
} as const;

const pendingCardTopStyle = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "10px",
    minWidth: 0,
} as const;

const pendingCardGridStyle = {
    display: "grid",
    gridTemplateColumns:
        "repeat(2, minmax(0, 1fr))",
    gap: "10px",
    width: "100%",
    minWidth: 0,
} as const;

const pendingCardFieldStyle = {
    display: "flex",
    flexDirection: "column" as const,
    gap: "2px",
    minWidth: 0,
} as const;

const pendingCardLabelStyle = {
    color: "#64748b",
    fontSize: "11px",
    fontWeight: 800,
    letterSpacing: "0.04em",
    textTransform: "uppercase" as const,
} as const;

const pendingCardValueStyle = {
    color: "#102957",
    fontSize: "14px",
    fontWeight: 600,
    lineHeight: 1.35,
    overflowWrap: "anywhere" as const,
} as const;

const pendingCardMaterialStyle = {
    color: "#102957",
    fontSize: "14px",
    fontWeight: 800,
    lineHeight: 1.3,
    overflowWrap: "anywhere" as const,
} as const;

const pendingCardNumberStyle = {
    color: "#2563eb",
    fontSize: "13px",
    fontWeight: 700,
    lineHeight: 1.3,
    overflowWrap: "anywhere" as const,
} as const;

const pendingCardFooterStyle = {
    display: "flex",
    alignItems: "center",
    flexWrap: "wrap" as const,
    gap: "8px",
    minWidth: 0,
} as const;

const pendingCardQuantityStyle = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    minWidth: "86px",
    padding: "5px 10px",
    border: "1px solid #2563eb",
    borderRadius: "999px",
    background: "#eff6ff",
    color: "#1e40af",
    fontSize: "12px",
    fontWeight: 900,
    lineHeight: 1,
} as const;

const pendingCardExtraStyle = {
    minWidth: "36px",
    height: "36px",
    padding: "0 7px",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    border: "2px solid #ec008c",
    borderRadius: "999px",
    background: "#fdf2f8",
    color: "#be185d",
    fontSize: "13px",
    fontWeight: 900,
    boxSizing: "border-box" as const,
} as const;