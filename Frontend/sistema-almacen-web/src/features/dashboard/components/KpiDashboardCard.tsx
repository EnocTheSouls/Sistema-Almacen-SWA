import "../styles/dashboard.css";

import {
    dashboardKpiCardStyle,
    dashboardKpiDescriptionStyle,
    dashboardKpiNumberStyle,
    dashboardKpiTitleStyle,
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
}: KpiDashboardCardProps) {
    return (
        <article
            className={
                alerta
                    ? "kpi-card kpi-pendientes-alerta"
                    : "kpi-card"
            }
            style={{
                ...dashboardKpiCardStyle,
                background: fondo,

                width: "100%",
                minWidth: 0,

                minHeight:
                    compacto
                        ? "82px"
                        : pantallaCompleta
                            ? "50px"
                            : "155px",

                padding:
                    compacto
                        ? "13px 16px"
                        : pantallaCompleta
                            ? "12px"
                            : "22px",

                flexDirection:
                    compacto
                        ? "row"
                        : "column",

                justifyContent:
                    compacto
                        ? "flex-start"
                        : "center",

                textAlign:
                    compacto
                        ? "left"
                        : "center",

                gap:
                    compacto
                        ? "15px"
                        : 0,

                boxSizing:
                    "border-box",
            }}
        >
            <strong
                style={{
                    ...dashboardKpiNumberStyle,
                    color,

                    minWidth:
                        compacto
                            ? "52px"
                            : "auto",

                    fontSize:
                        compacto
                            ? "31px"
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
        </article>
    );
}