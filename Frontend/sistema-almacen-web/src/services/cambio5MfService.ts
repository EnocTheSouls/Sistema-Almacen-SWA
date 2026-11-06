import { apiBaseUrl } from "../api/apiClient";
import { obtenerToken } from "../auth/authService";

export async function obtenerCambios5Mf() {
  const token = obtenerToken();

  const response = await fetch(
    `${apiBaseUrl}/api/5mf/cambios`,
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
      "No se pudieron obtener los cambios 5MF."
    );
  }

  return await response.json();
}