import "../styles/dashboard.css";

import {
    dashboardKpiCardStyle,
    dashboardKpiDescriptionStyle,
    dashboardKpiNumberStyle,
    dashboardKpiTitleStyle,
    dashboardKpiTooltipArrowStyle,
    dashboardKpiTooltipStyle,
} from "../styles/dashboard.styles";

interface KpiDashboardCardProps {
    titulo: string;
    cantidad: number;
    color: string;
    fondo: string;
    descripcion: string;
    compacto: boolean;
    alerta?: boolean;
    pantallaCompleta?: boolean;
    alPresionar?: () => void;
    seleccionado?: boolean;
}

// Muestra un indicador numérico
// del Dashboard.
export function KpiDashboardCard({
    titulo,
    cantidad,
    color,
    fondo,
    descripcion,
    compacto,
    alerta = false,
    pantallaCompleta = false,
    alPresionar,
    seleccionado = false,
}: KpiDashboardCardProps) {
    return (
        <article
            className={
                alerta
                    ? "kpi-card kpi-pendientes-alerta"
                    : "kpi-card"
            }
            onClick={
                compacto
                    ? alPresionar
                    : undefined
            }
            aria-pressed={
                compacto
                    ? seleccionado
                    : undefined
            }
            style={{
                ...dashboardKpiCardStyle,
                background: fondo,

                width: "100%",
                minWidth: 0,

                minHeight:
                    compacto
                        ? "auto"
                        : pantallaCompleta
                            ? "50px"
                            : "155px",

                padding:
                    compacto
                        ? "10px 6px"
                        : pantallaCompleta
                            ? "12px"
                            : "22px",

                flexDirection: "column",

                justifyContent: "center",

                textAlign: "center",

                gap: 0,

                boxSizing:
                    "border-box",

                borderRadius:
                    compacto
                        ? "16px"
                        : "12px",

                ...(compacto
                    ? {
                        aspectRatio: "1 / 1",
                        cursor: "pointer" as const,
                        position: "relative" as const,
                    }
                    : {}),

                ...(compacto && seleccionado
                    ? {
                        boxShadow:
                            "0 0 0 3px #ffffff, 0 0 0 6px #102957",
                    }
                    : {}),
            }}
        >
            {compacto && seleccionado && (
                <span
                    style={dashboardKpiTooltipStyle}
                    role="tooltip"
                >
                    <strong>{titulo}:</strong> {descripcion}

                    <span
                        style={dashboardKpiTooltipArrowStyle}
                    />
                </span>
            )}

            <strong
                style={{
                    ...dashboardKpiNumberStyle,
                    color,

                    minWidth: "auto",

                    fontSize:
                        compacto
                            ? "28px"
                            : pantallaCompleta
                                ? "64px"
                                : "46px",

                    textAlign:
                        compacto
                            ? "center"
                            : "inherit",
                }}
            >
                {cantidad}
            </strong>

            {!compacto && (
            <div
                style={{
                    minWidth: 0,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                }}
            >
                <h3
                    style={{
                        ...dashboardKpiTitleStyle,
                        color,

                        margin:
                            compacto
                                ? "0 0 3px"
                                : "10px 0 5px",

                        fontSize:
                            compacto
                                ? "17px"
                                : pantallaCompleta
                                    ? "26px"
                                    : "21px",
                    }}
                >
                    {titulo}
                </h3>

                <span
                    style={{
                        ...dashboardKpiDescriptionStyle,
                        color,

                        fontSize:
                            compacto
                                ? "13px"
                                : pantallaCompleta
                                    ? "16px"
                                    : "14px",

                        lineHeight: 1.35,
                    }}
                >
                    {descripcion}
                </span>
            </div>
            )}
        </article>
    );
}