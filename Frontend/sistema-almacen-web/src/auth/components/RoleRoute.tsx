import type {
    ReactNode,
} from "react";

import {
    Navigate,
} from "react-router-dom";

import {
    obtenerUsuarioActual,
} from "../userSession";

import {
    normalizarRol,
} from "../config/roles.config";

interface RoleRouteProps {
    children: ReactNode;
    rolesPermitidos?: readonly string[];
    rolesExcluidos?: readonly string[];
    redireccion?: string;
}

// Controla el acceso a una ruta
// según el rol del usuario autenticado.
export function RoleRoute({
    children,
    rolesPermitidos,
    rolesExcluidos,
    redireccion = "/solicitudes",
}: RoleRouteProps) {
    const usuario =
        obtenerUsuarioActual();

    const rolActual =
        normalizarRol(
            usuario?.role
        );

    if (
        rolesExcluidos?.includes(
            rolActual
        )
    ) {
        return (
            <Navigate
                to={redireccion}
                replace
            />
        );
    }

    if (
        rolesPermitidos &&
        !rolesPermitidos.includes(
            rolActual
        )
    ) {
        return (
            <Navigate
                to={redireccion}
                replace
            />
        );
    }

    return children;
}

