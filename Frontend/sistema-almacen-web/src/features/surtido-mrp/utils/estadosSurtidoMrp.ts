import type {
    CSSProperties,
} from "react";

import type {
    EstadoAbastecimiento,
    MaterialSurtidoMrp,
} from "../../../services/surtidoMrpService";

import {
    formatearCantidad,
} from "./formatosSurtidoMrp";

// Convierte el estado interno del material
// en un texto entendible para el usuario.
export function obtenerTextoEstado(
    estado: EstadoAbastecimiento
) {
    switch (estado) {
        case "DISPONIBLE":
            return "Disponible";

        case "DISPONIBLE_PARCIAL":
            return "Disponible parcial";

        case "NO_RECIBIDO":
            return "No recibido";

        case "SIN_KITS":
            return "Sin kits";

        default:
            return estado;
    }
}

// Devuelve los colores utilizados
// para cada tipo de material.
export function obtenerColorTipo(
    tipo:
        | "C"
        | "P"
        | "S"
        | "W"
        | null
) {
    switch (tipo) {
        case "C":
            return {
                fondo: "#dbeafe",
                texto: "#1d4ed8",
            };

        case "P":
            return {
                fondo: "#fef3c7",
                texto: "#92400e",
            };

        case "S":
            return {
                fondo: "#dcfce7",
                texto: "#166534",
            };

        case "W":
            return {
                fondo: "#f3e8ff",
                texto: "#7e22ce",
            };

        default:
            return {
                fondo: "#f1f5f9",
                texto: "#64748b",
            };
    }
}

// Devuelve los colores del estado
// de abastecimiento del material.
export function obtenerColorEstado(
    estado: EstadoAbastecimiento
) {
    switch (estado) {
        case "DISPONIBLE":
            return {
                fondo: "#dcfce7",
                texto: "#166534",
            };

        case "DISPONIBLE_PARCIAL":
            return {
                fondo: "#fef3c7",
                texto: "#92400e",
            };

        case "NO_RECIBIDO":
            return {
                fondo: "#dbeafe",
                texto: "#1d4ed8",
            };

        case "SIN_KITS":
            return {
                fondo: "#fee2e2",
                texto: "#b91c1c",
            };

        default:
            return {
                fondo: "#f1f5f9",
                texto: "#475569",
            };
    }
}

// Explica la condición operativa
// del material seleccionado.
export function obtenerMensajeOperativo(
    material: MaterialSurtidoMrp
) {
    if (
        material.estadoSurtido ===
        "DISPONIBLE"
    ) {
        return (
            "Hay existencia suficiente para surtir " +
            `${formatearCantidad(
                material.cantidadRequeridaDia
            )} piezas requeridas para esta fecha.`
        );
    }

    if (
        material.estadoSurtido ===
        "DISPONIBLE_PARCIAL"
    ) {
        return (
            `Se pueden surtir ${formatearCantidad(
                material.cantidadSurtibleAcumulada
            )}. ` +
            "La existencia física no cubre todo el pendiente."
        );
    }

    if (
        material.estadoSurtido ===
        "NO_RECIBIDO"
    ) {
        return (
            "Este material no puede surtirse. " +
            `PICS registra ${formatearCantidad(
                material.cantidadNoRecibida
            )} en ` +
            `${material.kitsNoRecibidos.toLocaleString(
                "es-MX"
            )} kits sin recepción.`
        );
    }

    return (
        "El MRP requiere este material, pero " +
        "no existen kits registrados en PICS."
    );
}

// Define la apariencia del mensaje
// operativo del material.
export function obtenerEstiloAviso(
    material: MaterialSurtidoMrp
): CSSProperties {
    if (
        material.estadoSurtido ===
        "DISPONIBLE"
    ) {
        return {
            border: "1px solid #bbf7d0",
            background: "#f0fdf4",
            color: "#166534",
        };
    }

    if (
        material.estadoSurtido ===
        "DISPONIBLE_PARCIAL"
    ) {
        return {
            border: "1px solid #fde68a",
            background: "#fffbeb",
            color: "#92400e",
        };
    }

    if (
        material.estadoSurtido ===
        "NO_RECIBIDO"
    ) {
        return {
            border: "1px solid #bfdbfe",
            background: "#eff6ff",
            color: "#1d4ed8",
        };
    }

    return {
        border: "1px solid #fecaca",
        background: "#fef2f2",
        color: "#b91c1c",
    };
}

// Convierte el estado interno del kit
// en un texto entendible.
export function obtenerTextoEstadoKit(
    estadoKit: string
) {
    switch (estadoKit) {
        case "DISPONIBLE":
            return "Recibido";

        case "PARCIAL":
            return "Recibido parcial";

        case "POR_RECIBIR":
            return "No recibido";

        case "AGOTADO":
            return "Agotado";

        case "BLOQUEADO":
            return "Bloqueado";

        default:
            return estadoKit;
    }
}

// Define la apariencia visual
// correspondiente al estado del kit.
export function obtenerEstiloEstadoKit(
    estadoKit: string
): CSSProperties {
    const estiloBase: CSSProperties = {
        display: "inline-block",
        padding: "6px 9px",
        borderRadius: "999px",
        fontSize: "11px",
        fontWeight: "900",
        whiteSpace: "nowrap",
    };

    switch (estadoKit) {
        case "DISPONIBLE":
            return {
                ...estiloBase,
                background: "#dcfce7",
                color: "#166534",
            };

        case "PARCIAL":
            return {
                ...estiloBase,
                background: "#fef3c7",
                color: "#92400e",
            };

        case "POR_RECIBIR":
            return {
                ...estiloBase,
                background: "#eff6ff",
                color: "#1d4ed8",
            };

        case "AGOTADO":
            return {
                ...estiloBase,
                background: "#f1f5f9",
                color: "#64748b",
            };

        case "BLOQUEADO":
            return {
                ...estiloBase,
                background: "#fee2e2",
                color: "#b91c1c",
            };

        default:
            return {
                ...estiloBase,
                background: "#f1f5f9",
                color: "#475569",
            };
    }
}