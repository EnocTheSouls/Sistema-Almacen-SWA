import type {
    MouseEvent,
} from "react";

import type {
    AlertaCambioDiseno,
} from "../../../types/alertaCambioDiseno";

import {
    designAlertDaysBadgeStyle,
    designAlertsTableContainerStyle,
    designAlertsTableHeaderStyle,
    designAlertsTableStyle,
    designAlertsTdStyle,
    designAlertsThStyle,
    designModalCloseButtonStyle,
    designModalDescriptionStyle,
    designModalHeaderStyle,
    designModalOverlayStyle,
    designModalPaginationButtonStyle,
    designModalPaginationInfoStyle,
    designModalPaginationStyle,
    designModalStyle,
    designModalTitleStyle,
} from "../styles/dashboard.styles";

interface ModalAlertasDisenoProps {
    abierto: boolean;
    alertas: AlertaCambioDiseno[];
    pagina: number;
    totalPaginas: number;

    onCambiarPagina: (
        pagina: number
    ) => void;

    onCerrar: () => void;
}

// Muestra todas las alertas de cambios
// de diseño con paginación.
export function ModalAlertasDiseno({
    abierto,
    alertas,
    pagina,
    totalPaginas,
    onCambiarPagina,
    onCerrar,
}: ModalAlertasDisenoProps) {
    if (!abierto) {
        return null;
    }

    const detenerPropagacion = (
        event: MouseEvent<HTMLElement>
    ) => {
        event.stopPropagation();
    };

    return (
        <div
            style={designModalOverlayStyle}
            role="presentation"
            onClick={onCerrar}
        >
            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="tituloCambiosDiseno"
                style={designModalStyle}
                onClick={detenerPropagacion}
            >
                <div style={designModalHeaderStyle}>
                    <div>
                        <h2
                            id="tituloCambiosDiseno"
                            style={designModalTitleStyle}
                        >
                            Cambios de Diseño Programados
                        </h2>

                        <p
                            style={
                                designModalDescriptionStyle
                            }
                        >
                            Todos los cambios detectados
                            desde los archivos 5MF.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onCerrar}
                        aria-label="Cerrar cambios de diseño"
                        style={
                            designModalCloseButtonStyle
                        }
                    >
                        ×
                    </button>
                </div>

                {alertas.length === 0 ? (
                    <div
                        style={{
                            padding: "35px",
                            border:
                                "1px dashed #cbd5e1",
                            borderRadius: "10px",
                            background: "#f8fafc",
                            color: "#64748b",
                            fontSize: "15px",
                            textAlign: "center",
                        }}
                    >
                        No hay cambios de diseño disponibles.
                    </div>
                ) : (
                    <div
                        style={
                            designAlertsTableContainerStyle
                        }
                    >
                        <table
                            style={
                                designAlertsTableStyle
                            }
                        >
                            <thead>
                                <tr
                                    style={
                                        designAlertsTableHeaderStyle
                                    }
                                >
                                    <th
                                        style={
                                            designAlertsThStyle
                                        }
                                    >
                                        Proyecto
                                    </th>

                                    <th
                                        style={
                                            designAlertsThStyle
                                        }
                                    >
                                        Familia
                                    </th>

                                    <th
                                        style={
                                            designAlertsThStyle
                                        }
                                    >
                                        Arnés
                                    </th>

                                    <th
                                        style={
                                            designAlertsThStyle
                                        }
                                    >
                                        Diseño actual
                                    </th>

                                    <th
                                        style={
                                            designAlertsThStyle
                                        }
                                    >
                                        Diseño nuevo
                                    </th>

                                    <th
                                        style={
                                            designAlertsThStyle
                                        }
                                    >
                                        Fecha de cambio
                                    </th>

                                    <th
                                        style={
                                            designAlertsThStyle
                                        }
                                    >
                                        Días
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {alertas.map(
                                    (alerta) => {
                                        const esCritica =
                                            alerta.diasRestantes <= 3;

                                        const esUrgente =
                                            alerta.diasRestantes <= 7;

                                        const esProxima =
                                            alerta.diasRestantes <= 30;

                                        return (
                                            <tr
                                                key={
                                                    `${alerta.arnesActual}-${alerta.disenoSiguiente}`
                                                }
                                            >
                                                <td
                                                    style={
                                                        designAlertsTdStyle
                                                    }
                                                >
                                                    {
                                                        alerta
                                                            .proyecto
                                                    }
                                                </td>

                                                <td
                                                    style={
                                                        designAlertsTdStyle
                                                    }
                                                >
                                                    {
                                                        alerta
                                                            .familia
                                                    }
                                                </td>

                                                <td
                                                    style={
                                                        designAlertsTdStyle
                                                    }
                                                >
                                                    <strong
                                                        style={{
                                                            color: "#102957"
                                                        }}
                                                    >
                                                        {
                                                            alerta
                                                                .arnesActual
                                                        }
                                                    </strong>
                                                </td>

                                                <td
                                                    style={
                                                        designAlertsTdStyle
                                                    }
                                                >
                                                    {
                                                        alerta
                                                            .disenoActual
                                                    }
                                                </td>

                                                <td
                                                    style={
                                                        designAlertsTdStyle
                                                    }
                                                >
                                                    {
                                                        alerta
                                                            .disenoSiguiente
                                                    }
                                                </td>

                                                <td
                                                    style={
                                                        designAlertsTdStyle
                                                    }
                                                >
                                                    {
                                                        alerta
                                                            .fechaCambio
                                                    }
                                                </td>

                                                <td
                                                    style={
                                                        designAlertsTdStyle
                                                    }
                                                >
                                                    <span
                                                        style={{
                                                            ...designAlertDaysBadgeStyle,

                                                            background:
                                                                esCritica
                                                                    ? "#fee2e2"
                                                                    : esUrgente
                                                                        ? "#fecaca"
                                                                        : esProxima
                                                                            ? "#fed7aa"
                                                                            : "#dcfce7",

                                                            color:
                                                                esCritica
                                                                    ? "#7f1d1d"
                                                                    : esUrgente
                                                                        ? "#991b1b"
                                                                        : esProxima
                                                                            ? "#9a3412"
                                                                            : "#166534",
                                                        }}
                                                    >
                                                        {alerta.diasRestantes === 0
                                                            ? "🚨 Hoy"
                                                            : esCritica
                                                                ? `🚨 ${alerta.diasRestantes} días`
                                                                : esUrgente
                                                                    ? `⚠ ${alerta.diasRestantes} días`
                                                                    : `${alerta.diasRestantes} días`}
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

                {totalPaginas > 1 && (
                    <div
                        style={
                            designModalPaginationStyle
                        }
                    >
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
                                ...designModalPaginationButtonStyle,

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

                        <span
                            style={
                                designModalPaginationInfoStyle
                            }
                        >
                            Página {pagina} de{" "}
                            {totalPaginas}
                        </span>

                        <button
                            type="button"
                            disabled={
                                pagina >=
                                totalPaginas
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
                                ...designModalPaginationButtonStyle,

                                opacity:
                                    pagina >=
                                        totalPaginas
                                        ? 0.5
                                        : 1,

                                cursor:
                                    pagina >=
                                        totalPaginas
                                        ? "not-allowed"
                                        : "pointer",
                            }}
                        >
                            Siguiente
                        </button>
                    </div>
                )}
            </section>
        </div>
    );
}