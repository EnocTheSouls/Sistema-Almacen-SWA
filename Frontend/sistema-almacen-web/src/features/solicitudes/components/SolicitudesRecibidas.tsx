import type {
    Solicitud,
} from "../../../types/solicitud";

import {
    SolicitudesTable,
} from "./SolicitudesTable";

import {
    receivedCounterStyle,
    receivedResultsHeaderStyle,
    receivedSectionTitleStyle,
} from "../styles/solicitudes.styles";

interface SolicitudesRecibidasProps {
    solicitudes: Solicitud[];
    cargando: boolean;

    onSeleccionar: (
        solicitud: Solicitud
    ) => void;
}

// Muestra las requisiciones recibidas
// que coinciden con los filtros activos.
export function SolicitudesRecibidas({
    solicitudes,
    cargando,
    onSeleccionar,
}: SolicitudesRecibidasProps) {
    return (
        <>
            <div style={receivedResultsHeaderStyle}>
                <h2 style={receivedSectionTitleStyle}>
                    Recibidas
                </h2>

                <span style={receivedCounterStyle}>
                    {solicitudes.length}{" "}
                    {solicitudes.length === 1
                        ? "solicitud"
                        : "solicitudes"}
                </span>
            </div>

            <SolicitudesTable
                solicitudes={
                    solicitudes
                }
                cargando={
                    cargando
                }
                onSeleccionar={
                    onSeleccionar
                }
            />
        </>
    );
}