import type {
    MouseEvent,
} from "react";

import type {
    AlertaCambioDiseno,
} from "../../../types/alertaCambioDiseno";

import {
    designAlertDaysBadgeStyle,
    designAlertsDescriptionStyle,
    designAlertsEmptyStyle,
    designAlertsHeaderStyle,
    designAlertsSectionStyle,
    designAlertsTableContainerStyle,
    designAlertsTableHeaderStyle,
    designAlertsTableStyle,
    designAlertsTdStyle,
    designAlertsThStyle,
    designAlertsTitleStyle,
    designAlertsViewAllButtonStyle,
} from "../styles/dashboard.styles";

interface ResumenAlertasDisenoProps {
    alertas: AlertaCambioDiseno[];
    onVerTodos: () => void;
}

// Muestra los próximos cambios de diseño
// disponibles para el administrador.
export function ResumenAlertasDiseno({
    alertas,
    onVerTodos,
}: ResumenAlertasDisenoProps) {
    const abrirAlertas = () => {
        onVerTodos();
    };

    const manejarBoton = (
        event: MouseEvent<HTMLButtonElement>
    ) => {
        event.stopPropagation();
        abrirAlertas();
    };

    return (
        <section
            style={{
                ...designAlertsSectionStyle,
                cursor: "pointer",
            }}
            onClick={abrirAlertas}
        >
            <div style={designAlertsHeaderStyle}>
                <div>
                    <h2 style={designAlertsTitleStyle}>
                        Próximos Cambios de Diseño
                    </h2>

                    <p
                        style={
                            designAlertsDescriptionStyle
                        }
                    >
                        Cambios detectados automáticamente
                        desde el 5MF.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={manejarBoton}
                    style={
                        designAlertsViewAllButtonStyle
                    }
                >
                    Ver todos
                </button>
            </div>

            {alertas.length === 0 ? (
                <div
                    style={
                        designAlertsEmptyStyle
                    }
                >
                    No hay cambios próximos.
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
                                    Cambio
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
                                    Fecha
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
                                    const esUrgente =
                                        alerta.diasRestantes <=
                                        7;

                                    const esProxima =
                                        alerta.diasRestantes <=
                                        14;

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
                                                <strong>
                                                    {
                                                        alerta.arnesActual
                                                    }
                                                </strong>
                                            </td>
                                            <td
                                                style={
                                                    designAlertsTdStyle
                                                }
                                            >
                                                {
                                                    alerta.proyecto
                                                }
                                            </td>

                                            <td
                                                style={
                                                    designAlertsTdStyle
                                                }
                                            >
                                                {
                                                    alerta.familia
                                                }
                                            </td>

                                            <td
                                                style={
                                                    designAlertsTdStyle
                                                }
                                            >
                                                <strong>
                                                    {
                                                        alerta.disenoActual
                                                    }
                                                </strong>

                                                {" → "}

                                                <strong>
                                                    {
                                                        alerta.disenoSiguiente
                                                    }
                                                </strong>
                                            </td>

                                            <td
                                                style={
                                                    designAlertsTdStyle
                                                }
                                            >
                                                {
                                                    alerta.fechaCambio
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
                                                            esUrgente
                                                                ? "#fecaca"
                                                                : esProxima
                                                                    ? "#fed7aa"
                                                                    : "#dcfce7",

                                                        color:
                                                            esUrgente
                                                                ? "#991b1b"
                                                                : esProxima
                                                                    ? "#9a3412"
                                                                    : "#166534",
                                                    }}
                                                >
                                                    {alerta
                                                        .diasRestantes ===
                                                        0
                                                        ? "Hoy"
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
        </section>
    );
}