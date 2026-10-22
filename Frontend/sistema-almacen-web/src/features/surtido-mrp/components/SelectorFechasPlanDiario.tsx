import {
    useMemo,
} from "react";

import type {
    FechaDisponiblePlanDiario,
} from "../../../services/planDiarioService";

type SelectorFechasPlanDiarioProps = {
    fechas:
        FechaDisponiblePlanDiario[];

    fechaSeleccionada: string;

    cargando: boolean;

    error: string;

    onSeleccionar: (
        fecha: string
    ) => void;
};

export function SelectorFechasPlanDiario({
    fechas,
    fechaSeleccionada,
    cargando,
    error,
    onSeleccionar,
}: SelectorFechasPlanDiarioProps) {
    const fechasOrdenadas =
        useMemo(
            () =>
                [...fechas].sort(
                    (fechaA, fechaB) =>
                        obtenerFechaLocal(
                            fechaA.fecha
                        ).getTime() -
                        obtenerFechaLocal(
                            fechaB.fecha
                        ).getTime()
                ),
            [
                fechas,
            ]
        );

    if (cargando) {
        return (
            <div style={mensajeCargaStyle}>
                Consultando días de surtido...
            </div>
        );
    }

    if (error) {
        return (
            <div
                style={mensajeErrorStyle}
                role="alert"
            >
                {error}
            </div>
        );
    }

    if (fechasOrdenadas.length === 0) {
        return (
            <div style={mensajeVacioStyle}>
                No existen días hábiles con
                requerimientos MRP pendientes para
                la selección actual.
            </div>
        );
    }

    return (
        <section style={seccionStyle}>
            <div style={encabezadoStyle}>
                <div>
                    <h3 style={tituloStyle}>
                        Días disponibles para surtido
                    </h3>

                    <p style={subtituloStyle}>
                        Fechas obtenidas desde el due
                        date del MRP y cruzadas con la
                        existencia actual de PICS.
                    </p>
                </div>

                <div style={leyendaStyle}>
                    <Leyenda
                        color="#16a34a"
                        texto="Disponible"
                    />

                    <Leyenda
                        color="#d97706"
                        texto="Parcial"
                    />

                    <Leyenda
                        color="#dc2626"
                        texto="Sin PICS"
                    />
                </div>
            </div>

            <div style={listaStyle}>
                {fechasOrdenadas.map(
                    (fechaDisponible) => {
                        const fechaLocal =
                            obtenerFechaLocal(
                                fechaDisponible.fecha
                            );

                        const fechaValor =
                            formatearFechaValor(
                                fechaLocal
                            );

                        const seleccionada =
                            fechaValor ===
                            fechaSeleccionada;

                        const apariencia =
                            obtenerAparienciaEstado(
                                fechaDisponible.estado
                            );

                        return (
                            <button
                                key={fechaValor}
                                type="button"
                                aria-pressed={
                                    seleccionada
                                }
                                onClick={() => {
                                    onSeleccionar(
                                        fechaValor
                                    );
                                }}
                                style={{
                                    ...tarjetaStyle,

                                    borderColor:
                                        seleccionada
                                            ? "#2563eb"
                                            : apariencia.borde,

                                    background:
                                        seleccionada
                                            ? "#eff6ff"
                                            : apariencia.fondo,

                                    boxShadow:
                                        seleccionada
                                            ? "0 0 0 3px rgba(37, 99, 235, 0.16)"
                                            : "none",
                                }}
                            >
                                <div
                                    style={
                                        fechaEncabezadoStyle
                                    }
                                >
                                    <span
                                        style={
                                            diaSemanaStyle
                                        }
                                    >
                                        {fechaLocal
                                            .toLocaleDateString(
                                                "es-MX",
                                                {
                                                    weekday:
                                                        "long",
                                                }
                                            )
                                            .toUpperCase()}
                                    </span>

                                    <span
                                        style={{
                                            ...estadoStyle,

                                            background:
                                                apariencia
                                                    .estadoFondo,

                                            color:
                                                apariencia
                                                    .estadoTexto,
                                        }}
                                    >
                                        {formatearEstado(
                                            fechaDisponible
                                                .estado
                                        )}
                                    </span>
                                </div>

                                <strong
                                    style={
                                        fechaPrincipalStyle
                                    }
                                >
                                    {fechaLocal.toLocaleDateString(
                                        "es-MX",
                                        {
                                            day: "2-digit",
                                            month: "long",
                                            year: "numeric",
                                        }
                                    )}
                                </strong>

                                <div
                                    style={
                                        resumenStyle
                                    }
                                >
                                    <Dato
                                        etiqueta="Programados"
                                        valor={
                                            fechaDisponible
                                                .materialesProgramados
                                        }
                                    />

                                    <Dato
                                        etiqueta="Con PICS"
                                        valor={
                                            fechaDisponible
                                                .materialesDisponibles
                                        }
                                    />

                                    <Dato
                                        etiqueta="Sin PICS"
                                        valor={
                                            fechaDisponible
                                                .materialesSinPics
                                        }
                                    />
                                </div>
                            </button>
                        );
                    }
                )}
            </div>
        </section>
    );
}

function obtenerFechaLocal(
    fecha: string
) {
    const fechaBase =
        fecha.split("T")[0];

    const partes =
        fechaBase.split("-");

    const anio =
        Number(partes[0]);

    const mes =
        Number(partes[1]);

    const dia =
        Number(partes[2]);

    return new Date(
        anio,
        mes - 1,
        dia
    );
}

function formatearFechaValor(
    fecha: Date
) {
    const anio =
        fecha.getFullYear();

    const mes =
        String(
            fecha.getMonth() + 1
        ).padStart(
            2,
            "0"
        );

    const dia =
        String(
            fecha.getDate()
        ).padStart(
            2,
            "0"
        );

    return `${anio}-${mes}-${dia}`;
}

function formatearEstado(
    estado:
        FechaDisponiblePlanDiario["estado"]
) {
    switch (estado) {
        case "DISPONIBLE":
            return "Disponible";

        case "PARCIAL":
            return "Parcial";

        default:
            return "Sin PICS";
    }
}

function obtenerAparienciaEstado(
    estado:
        FechaDisponiblePlanDiario["estado"]
) {
    switch (estado) {
        case "DISPONIBLE":
            return {
                borde: "#86efac",
                fondo: "#f0fdf4",
                estadoFondo: "#dcfce7",
                estadoTexto: "#166534",
            };

        case "PARCIAL":
            return {
                borde: "#fcd34d",
                fondo: "#fffbeb",
                estadoFondo: "#fef3c7",
                estadoTexto: "#92400e",
            };

        default:
            return {
                borde: "#fca5a5",
                fondo: "#fef2f2",
                estadoFondo: "#fee2e2",
                estadoTexto: "#991b1b",
            };
    }
}

function Leyenda({
    color,
    texto,
}: {
    color: string;
    texto: string;
}) {
    return (
        <span style={leyendaElementoStyle}>
            <span
                style={{
                    ...leyendaColorStyle,
                    background: color,
                }}
            />

            {texto}
        </span>
    );
}

function Dato({
    etiqueta,
    valor,
}: {
    etiqueta: string;
    valor: number;
}) {
    return (
        <span style={datoStyle}>
            <span style={datoEtiquetaStyle}>
                {etiqueta}
            </span>

            <strong style={datoValorStyle}>
                {valor.toLocaleString(
                    "es-MX"
                )}
            </strong>
        </span>
    );
}

const seccionStyle = {
    marginTop: "16px",
} as const;

const encabezadoStyle = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: "16px",
    flexWrap: "wrap",
    marginBottom: "12px",
} as const;

const tituloStyle = {
    margin: 0,
    color: "#17335f",
    fontSize: "18px",
} as const;

const subtituloStyle = {
    margin: "5px 0 0",
    color: "#64748b",
    fontSize: "13px",
} as const;

const leyendaStyle = {
    display: "flex",
    gap: "12px",
    flexWrap: "wrap",
} as const;

const leyendaElementoStyle = {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    color: "#64748b",
    fontSize: "12px",
    fontWeight: 700,
} as const;

const leyendaColorStyle = {
    width: "9px",
    height: "9px",
    borderRadius: "999px",
} as const;

const listaStyle = {
    display: "grid",
    gridTemplateColumns:
        "repeat(auto-fit, minmax(235px, 1fr))",
    gap: "12px",
} as const;

const tarjetaStyle = {
    width: "100%",
    padding: "15px",
    border: "1px solid",
    borderRadius: "12px",
    textAlign: "left",
    cursor: "pointer",
    transition:
        "border-color 0.15s ease, box-shadow 0.15s ease",
} as const;

const fechaEncabezadoStyle = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "10px",
} as const;

const diaSemanaStyle = {
    color: "#64748b",
    fontSize: "11px",
    fontWeight: 800,
    letterSpacing: "0.05em",
} as const;

const estadoStyle = {
    padding: "4px 8px",
    borderRadius: "999px",
    fontSize: "10px",
    fontWeight: 800,
    textTransform: "uppercase",
} as const;

const fechaPrincipalStyle = {
    display: "block",
    marginTop: "10px",
    color: "#17335f",
    fontSize: "17px",
    textTransform: "capitalize",
} as const;

const resumenStyle = {
    display: "grid",
    gridTemplateColumns:
        "repeat(3, minmax(0, 1fr))",
    gap: "7px",
    marginTop: "13px",
} as const;

const datoStyle = {
    padding: "7px",
    borderRadius: "8px",
    background: "rgba(255, 255, 255, 0.68)",
} as const;

const datoEtiquetaStyle = {
    display: "block",
    color: "#64748b",
    fontSize: "10px",
} as const;

const datoValorStyle = {
    display: "block",
    marginTop: "3px",
    color: "#17335f",
    fontSize: "15px",
} as const;

const mensajeCargaStyle = {
    marginTop: "16px",
    padding: "16px",
    borderRadius: "10px",
    background: "#eff6ff",
    color: "#1d4ed8",
    fontWeight: 700,
} as const;

const mensajeErrorStyle = {
    marginTop: "16px",
    padding: "16px",
    borderRadius: "10px",
    background: "#fee2e2",
    color: "#991b1b",
} as const;

const mensajeVacioStyle = {
    marginTop: "16px",
    padding: "16px",
    borderRadius: "10px",
    background: "#f8fafc",
    color: "#64748b",
} as const;