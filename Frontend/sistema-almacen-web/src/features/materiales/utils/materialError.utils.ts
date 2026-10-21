import axios from "axios";

export function obtenerMensajeError(
  error: unknown,
  mensajePredeterminado: string
) {
  if (axios.isAxiosError(error)) {
    const mensaje =
      error.response?.data?.mensaje;

    if (
      typeof mensaje === "string"
    ) {
      return mensaje;
    }

    const detalle =
      error.response?.data?.detail;

    if (
      typeof detalle === "string"
    ) {
      return detalle;
    }
  }

  return mensajePredeterminado;
}