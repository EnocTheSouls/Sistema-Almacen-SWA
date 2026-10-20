import axios from "axios";

// Obtiene el mensaje enviado por el backend
// o utiliza un mensaje predeterminado.
export function obtenerMensajeError(
    error: unknown,
    mensajePredeterminado: string
) {
    if (axios.isAxiosError(error)) {
        const mensaje =
            error.response?.data?.mensaje;

        if (typeof mensaje === "string") {
            return mensaje;
        }

        const detalle =
            error.response?.data?.detail;

        if (typeof detalle === "string") {
            return detalle;
        }

        if (error.response?.status === 401) {
            return "La sesión no es válida.";
        }

        if (error.response?.status === 403) {
            return "No tienes permiso para consultar este módulo.";
        }
    }

    return mensajePredeterminado;
}