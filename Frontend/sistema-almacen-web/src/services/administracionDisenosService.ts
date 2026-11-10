import { apiClient } from "../api/apiClient";

export async function
obtenerArnesesAdministracion() {

    const response =
        await apiClient.get(
            "/arneses/administracion"
        );

    return response.data;
}