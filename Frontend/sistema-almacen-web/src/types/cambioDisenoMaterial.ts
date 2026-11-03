export interface CambioDisenoMaterial {
    idCambioMaterial: number;

    idCambio: number;

    idMaterial: number;

    tipoCambio: string;

    cantidadAnterior:
    number | null;

    cantidadNueva:
    number | null;
}