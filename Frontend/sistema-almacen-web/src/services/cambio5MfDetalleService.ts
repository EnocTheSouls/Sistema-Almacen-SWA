import { apiBaseUrl } from "../api/apiClient";
import { obtenerToken } from "../auth/authService";

export async function obtenerDetalleCambio5Mf(
    numeroParte: string
) {
    const token = obtenerToken();

    const response = await fetch(
        `${apiBaseUrl}/api/5mf/cambios/detalle/${encodeURIComponent(numeroParte)}`,
        {
            headers: token
                ? {
                    Authorization: `Bearer ${token}`,
                }
                : undefined,
        }
    );

    if (!response.ok) {
        throw new Error(
            "No se pudo obtener el detalle del cambio."
        );
    }

    return await response.json();
}