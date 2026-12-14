import {
    useEffect,
    useState,
} from "react";

import {
    formatearFecha,
} from "../utils/formatosSurtidoMrp";

import {
    selectionLabelStyle,
    selectionStyle,
} from "../styles/surtidoMrp.styles";

interface ResumenSeleccionSurtidoProps {
    fecha: string;
    proyecto: string;
    familia: string;
    totalMateriales: number;
}

// Muestra un resumen de la selección
// activa de fecha, proyecto y familia.
export function ResumenSeleccionSurtido({
    fecha,
    proyecto,
    familia,
    totalMateriales,
}: ResumenSeleccionSurtidoProps) {
    const [angosto, setAngosto] =
        useState(
            () =>
                typeof window !== "undefined" &&
                window.matchMedia(
                    "(max-width: 1024px)"
                ).matches
        );

    useEffect(() => {
        const media =
            window.matchMedia(
                "(max-width: 1024px)"
            );

        const manejador = (
            evento: MediaQueryListEvent
        ) => {
            setAngosto(evento.matches);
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

    if (
        !proyecto ||
        !familia
    ) {
        return null;
    }

    // El resumen de busqueda solo se muestra en PC;
    // en movil/iPad se oculta para ahorrar espacio.
    if (angosto) {
        return null;
    }

    return (
        <div style={selectionStyle}>
            <div>
                <span style={selectionLabelStyle}>
                    Fecha
                </span>

                <strong>
                    {formatearFecha(
                        fecha
                    )}
                </strong>
            </div>

            <div>
                <span style={selectionLabelStyle}>
                    Proyecto
                </span>

                <strong>
                    {proyecto}
                </strong>
            </div>

            <div>
                <span style={selectionLabelStyle}>
                    Familia
                </span>

                <strong>
                    {familia}
                </strong>
            </div>

            <div>
                <span style={selectionLabelStyle}>
                    Materiales
                </span>

                <strong>
                    {totalMateriales.toLocaleString(
                        "es-MX"
                    )}
                </strong>
            </div>
        </div>
    );
}
