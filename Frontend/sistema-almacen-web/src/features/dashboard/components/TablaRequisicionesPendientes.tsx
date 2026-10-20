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