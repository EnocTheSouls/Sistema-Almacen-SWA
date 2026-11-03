import {
    apiClient,
} from "./apiClient";

import type {
    CambioDiseno,
} from "../types/cambioDiseno";

export async function
    obtenerCambiosDiseno() {
    const response =
        await apiClient.get<
            CambioDiseno[]
        >(
            "/cambios-diseno"
        );

    return response.data;
}


export async function
    obtenerMaterialesCambio(
        idCambio: number
    ) {
    const response =
        await apiClient.get(
            `/cambios-diseno/${idCambio}/materiales`
        );

    return response.data;
}