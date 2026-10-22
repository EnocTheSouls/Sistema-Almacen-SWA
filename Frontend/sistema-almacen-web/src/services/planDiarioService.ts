import axios from "axios";

const API_URL =
    import.meta.env.VITE_API_URL;

export interface MaterialPlanDiario {
    idBomDetalle: number;
    idArnes: number;
    numeroArnes: string;
    nivelDiseno: string;
    idMaterial: number;
    numeroParte: string;
    descripcion: string;
    planDiario: number;
    consumido: number;
    pendiente: number;
    enLinea: number;
    sinKitPics: boolean;
}


export type EscaneoPlanDiarioRequest = {
    idBomDetalle: number;
    serialKit: string;
    proyecto: string;
    familia: string;
    fechaSurtido: string;
    idUsuario: number;
};

export type ResultadoEscaneoPlanDiario = {
    exitoso: boolean;
    mensaje: string;
    idMaterialKit: number | null;
    idRequerimiento: number | null;
    idMaterial: number | null;
    numeroParte: string | null;
    serialKit: string | null;
    numeroRequisicion: string | null;
    fechaOrden: string | null;
    cantidadDisponible: number | null;
    cantidadConsumida: number | null;
    cantidadRestanteKit: number | null;
    planDiario: number | null;
    consumido: number | null;
    pendiente: number | null;
    enLinea?: number | null;

};

// Consulta el plan diario de la selección actual.
export async function obtenerPlanDiario(
    fecha: string,
    proyecto: string,
    familia: string
) {
    const respuesta =
        await axios.get<
            MaterialPlanDiario[]
        >(
            `${API_URL}/api/plan-diario/materiales`,
            {
                params: {
                    fecha,
                    proyecto,
                    familia,
                },
            }
        );

    return respuesta.data;
}

// Registra el consumo del serial escaneado.
export async function escanearPlanDiario(
    solicitud: EscaneoPlanDiarioRequest
) {
    const respuesta =
        await axios.post<
            ResultadoEscaneoPlanDiario
        >(
            `${API_URL}/api/plan-diario/escanear`,
            solicitud
        );

    return respuesta.data;
}


export type RegistrarSinKitPicsRequest = {
    idBomDetalle: number;
    proyecto: string;
    familia: string;
    fechaSurtido: string;
    idUsuario: number;
    observaciones?: string;
};

// Registra una incidencia cuando el material
// no tiene ningún kit disponible en PICS.
export async function registrarSinKitPics(
    solicitud: RegistrarSinKitPicsRequest
) {
    const respuesta =
        await axios.post<
            ResultadoEscaneoPlanDiario
        >(
            `${API_URL}/api/plan-diario/sin-kit-pics`,
            solicitud
        );

    return respuesta.data;
}


export type DisponibilidadPics = {
    disponible: boolean;
    cantidadKits: number;
    cantidadDisponible: number;
    mensaje: string;
};

// Consulta automáticamente si el material
// tiene existencia disponible en PICS.
export async function obtenerDisponibilidadPics(
    idBomDetalle: number
) {
    const respuesta =
        await axios.get<DisponibilidadPics>(
            `${API_URL}/api/plan-diario/materiales/${idBomDetalle}/disponibilidad-pics`
        );

    return respuesta.data;
}

export type FechaDisponiblePlanDiario = {
    fecha: string;
    materialesProgramados: number;
    materialesDisponibles: number;
    materialesSinPics: number;
    estado:
    | "DISPONIBLE"
    | "PARCIAL"
    | "SIN_PICS";
};

// Obtiene las fechas hábiles del MRP
// cruzadas con la disponibilidad de PICS.
// Obtiene los due date del MRP vigente
// cruzados con la existencia de PICS.
export async function obtenerFechasDisponibles() {
    const respuesta =
        await axios.get<
            FechaDisponiblePlanDiario[]
        >(
            `${API_URL}/api/plan-diario/fechas-disponibles`
        );

    return respuesta.data;
}
