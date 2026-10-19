import type {
    Solicitud,
} from "../../../types/solicitud";

import {
    summaryCardStyle,
    summaryGridStyle,
    summaryLabelStyle,
    summaryNumberStyle,
} from "../styles/solicitudes.styles";

interface ResumenSolicitudesProps {
    solicitudes: Solicitud[];
}

interface TarjetaResumenProps {
    etiqueta: string;
    cantidad: number;
    color: string;
    fondo: string;
}

// Muestra los totales generales
// de las requisiciones.
export function ResumenSolicitudes({
    solicitudes,
}: ResumenSolicitudesProps) {
    const total =
        solicitudes.length;

    const pendientes =
        solicitudes.filter(
            (solicitud) =>
                solicitud.nombreEstado
                    ?.trim()
                    .toLowerCase() ===
                "pendiente"
        ).length;

    const enProceso =
        solicitudes.filter(
            (solicitud) => {
                const estado =
                    solicitud.nombreEstado
                        ?.trim()
                        .toLowerCase() ??
                    "";

                return (
                    estado ===
                    "en surtido" ||
                    estado ===
                    "parcial" ||
                    estado ===
                    "faltante"
                );
            }
        ).length;

    const surtidas =
        solicitudes.filter(
            (solicitud) =>
                solicitud.nombreEstado
                    ?.trim()
                    .toLowerCase() ===
                "surtida"
        ).length;

    return (
        <div style={summaryGridStyle}>
            <TarjetaResumen
                etiqueta="Total"
                cantidad={total}
                color="rgb(29, 78, 216)"
                fondo="#eff6ff"
            />

            <TarjetaResumen
                etiqueta="Pendientes"
                cantidad={pendientes}
                color="rgb(146, 14, 14)"
                fondo="rgba(254, 199, 199)"
            />

            <TarjetaResumen
                etiqueta="En proceso"
                cantidad={enProceso}
                color="rgb(146, 14, 14)"
                fondo="rgb(254, 243, 199)"
            />

            <TarjetaResumen
                etiqueta="Surtidas"
                cantidad={surtidas}
                color="#166534"
                fondo="#dcfce7"
            />
        </div>
    );
}

function TarjetaResumen({
    etiqueta,
    cantidad,
    color,
    fondo,
}: TarjetaResumenProps) {
    return (
        <div
            style={{
                ...summaryCardStyle,
                background: fondo,
            }}
        >
            <span
                style={{
                    ...summaryNumberStyle,
                    color,
                }}
            >
                {cantidad}
            </span>

            <span
                style={{
                    ...summaryLabelStyle,
                    color,
                }}
            >
                {etiqueta}
            </span>
        </div>
    );
}