import { apiClient } from "../api/apiClient";
import type { AlertaCambioDiseno } from "../types/alertaCambioDiseno";

export interface AlertaCambioDisenoPagina {
  items: AlertaCambioDiseno[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export async function obtenerAlertasDiseno(
  page: number,
  pageSize: number
) {
  const { data } =
    await apiClient.get<AlertaCambioDisenoPagina>(
      "/alertas-diseno",
      {
        params: {
          page,
          pageSize,
        },
      }
    );

  return data;
}
