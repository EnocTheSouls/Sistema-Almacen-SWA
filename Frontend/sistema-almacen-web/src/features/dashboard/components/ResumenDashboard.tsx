import {
    KpiDashboardCard,
} from "./KpiDashboardCard";

import {
    dashboardKpiGridStyle,
} from "../styles/dashboard.styles";

interface ResumenDashboardProps {
    pendientes: number;
    surtidas: number;
    total: number;
    modoMovil: boolean;
    pantallaCompleta: boolean;
}

// Agrupa los indicadores principales
// del Dashboard.
export function ResumenDashboard({
    pendientes,
    surtidas,
    total,
    modoMovil,
    pantallaCompleta,
}: ResumenDashboardProps) {
    return (
        <div
            style={{
                ...dashboardKpiGridStyle,

                gridTemplateColumns:
                    modoMovil
                        ? "minmax(0, 1fr)"
                        : "repeat(3, minmax(220px, 1fr))",

                gap:
                    modoMovil
                        ? "10px"
                        : "18px",

                marginBottom:
                    modoMovil
                        ? "18px"
                        : "28px",
            }}
        >
            <KpiDashboardCard
                titulo="Pendientes"
                cantidad={
                    pendientes
                }
                color="#ffffff"
                fondo="#dc2626"
                descripcion="Requisiciones esperando atención"
                compacto={
                    modoMovil
                }
                alerta={
                    pendientes > 0
                }
                pantallaCompleta={
                    pantallaCompleta
                }
            />

            <KpiDashboardCard
                titulo="Surtidas"
                cantidad={
                    surtidas
                }
                color="#ffffff"
                fondo="#16a34a"
                descripcion="Requisiciones preparadas"
                compacto={
                    modoMovil
                }
                pantallaCompleta={
                    pantallaCompleta
                }
            />

            <KpiDashboardCard
                titulo="Total"
                cantidad={
                    total
                }
                color="#ffffff"
                fondo="#2563eb"
                descripcion="Requisiciones registradas"
                compacto={
                    modoMovil
                }
                pantallaCompleta={
                    pantallaCompleta
                }
            />
        </div>
    );
}