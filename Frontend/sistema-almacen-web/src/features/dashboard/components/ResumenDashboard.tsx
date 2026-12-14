import {
    useEffect,
    useState,
} from "react";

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
    const [
        seleccionado,
        setSeleccionado,
    ] = useState<string | null>(null);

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

    const compacto = modoMovil || horizontalPequeno;

    const alternarSeleccion = (titulo: string) => {
        setSeleccionado((actual) =>
            actual === titulo
                ? null
                : titulo
        );
    };

    return (
        <>
            <div
                style={{
                    ...dashboardKpiGridStyle,

                    gridTemplateColumns:
                        compacto
                            ? "repeat(3, minmax(0, 1fr))"
                            : "repeat(3, minmax(220px, 1fr))",

                    gap:
                        compacto
                            ? "8px"
                            : "18px",

                    marginBottom:
                        compacto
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
                        compacto
                    }
                    alerta={
                        pendientes > 0
                    }
                    pantallaCompleta={
                        pantallaCompleta
                    }
                    alPresionar={() =>
                        alternarSeleccion("Pendientes")
                    }
                    seleccionado={
                        seleccionado === "Pendientes"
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
                        compacto
                    }
                    pantallaCompleta={
                        pantallaCompleta
                    }
                    alPresionar={() =>
                        alternarSeleccion("Surtidas")
                    }
                    seleccionado={
                        seleccionado === "Surtidas"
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
                        compacto
                    }
                    pantallaCompleta={
                        pantallaCompleta
                    }
                    alPresionar={() =>
                        alternarSeleccion("Total")
                    }
                    seleccionado={
                        seleccionado === "Total"
                    }
                />
            </div>
        </>
    );
}
