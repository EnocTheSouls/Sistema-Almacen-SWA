// Cliente HTTP del plan diario de surtido (materiales, escaneo,
// consumos, incidencias y posposiciones).
import {
    apiClient,
} from "../api/apiClient";

import {
    buscarRequerimientoMrpFlexible,
} from "./mrpService";

export interface ArnesPlanDiario {
    idArnes: number;
    numeroArnes: string;
    nivelDiseno: string;
    mostrarMrp: boolean;
    sets: number;
}


export interface MaterialPlanDiario {
    idBomDetalle: number;
    idArnes: number;
    numeroArnes: string;
    nivelDiseno: string;
    idMaterial: number;
    numeroParte: string;
    descripcion: string;
    genericCode?: string;
    planDiario: number;
    consumido: number;
    pendiente: number;
    enLinea: number;
    kitEnLinea?: string | null;
    sinKitPics: boolean;
    esTape: boolean;
    tipoControl: string;
    unidadPlan: string;
    unidadSurtido: string;
    metrosPorRollo: number | null;
    rollosPorCajaReferencia: number | null;
    rollosRequeridos: number | null;
    rollosConsumidos: number | null;
    rollosPendientes: number | null;
    rollosEnLinea: number | null;
    metrosEquivalentesEnLinea: number | null;
    idPosposicion: number | null;
    estadoPosposicion: string | null;
    causaPosposicion: string | null;
    prioridadPosposicion: string | null;
    fechaAutorizacion: string | null;
    pospuesto: boolean;
    posposicionPendiente: boolean;
    programadoHoy: boolean;
    sobranteEnLinea: number;
    sobranteAnterior?: number;
    excedenteKitHoy?: number;

}


export type EscaneoPlanDiarioRequest = {
    idBomDetalle: number;
    serialKit: string;
    proyecto: string;
    familia: string;
    fechaSurtido: string;
    idUsuario: number;
    modoPrueba?: boolean;
    numeroParte?: string;
    idArnes?: number;
};

export type ResultadoEscaneoPlanDiario = {
    exitoso: boolean;
    mensaje: string;
    idBomDetalle: number | null;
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
    sobranteAnterior?: number | null;
    excedenteKitHoy?: number | null;

};

// Consulta el plan diario de la selección actual.
export async function obtenerPlanDiario(
    fecha: string,
    proyecto: string,
    familia: string,
    idArnes?: string
) {

    const respuesta =
        await apiClient.get<
            MaterialPlanDiario[]
        >(
            "/plan-diario/materiales",
            {
                params: {
                    fecha,
                    proyecto,
                    familia,
                    idArnes: idArnes || undefined,
                    timestamp: Date.now(),
                },
            }
        );

    return respuesta.data;
}

// Registra el consumo del serial escaneado.
export async function escanearPlanDiario(
    solicitud: EscaneoPlanDiarioRequest
) {
    // Buscar requerimiento MRP flexiblemente antes de escanear
    // para obtener el nombre exacto de la familia según el MRP
    const requerimiento = await buscarRequerimientoMrpFlexible({
        numeroParte: solicitud.numeroParte,
        idArnes: solicitud.idArnes,
        proyecto: solicitud.proyecto,
        familia: solicitud.familia,
        fechaDesde: solicitud.fechaSurtido,
        fechaHasta: solicitud.fechaSurtido,
    });

    // Si encontramos el requerimiento, usar la familia exacta del MRP
    const solicitudConFamiliaExacta = requerimiento
        ? { ...solicitud, familia: requerimiento.familia ?? solicitud.familia }
        : solicitud;

    const respuesta =
        await apiClient.post<
            ResultadoEscaneoPlanDiario
        >(
            "/plan-diario/escanear",
            solicitudConFamiliaExacta
        );
    return respuesta.data;
}

// Surte todo el pendiente de un Tape
// confirmando su número de parte.
export async function surtirTapePlanDiario(
    solicitud: SurtirTapeRequest
) {
    const respuesta =
        await apiClient.post<
            ResultadoEscaneoPlanDiario
        >(
            "/plan-diario/surtir-tape",
            solicitud
        );

    return respuesta.data;
}

export type SurtirTapeRequest = {
    idBomDetalle: number;
    numeroParte: string;
    proyecto: string;
    familia: string;
    fechaSurtido: string;
    idUsuario: number;
    modoPrueba?: boolean;
};
export type RegistrarSinKitPicsRequest = {
    idBomDetalle: number;
    proyecto: string;
    familia: string;
    fechaSurtido: string;
    fechaProduccion: string;
    idUsuario: number;
    observaciones?: string;
};

// Registra una incidencia cuando el material
// no tiene ningún kit disponible en PICS.
export async function registrarSinKitPics(
    solicitud: RegistrarSinKitPicsRequest
) {
    const respuesta =
        await apiClient.post<
            ResultadoEscaneoPlanDiario
        >(
            "/plan-diario/sin-kit-pics",
            solicitud
        );

    return respuesta.data;
}


export type DisponibilidadPics = {
    disponible: boolean;

    cantidadKits: number;

    cantidadDisponible: number;

    estado:
    | "DISPONIBLE"
    | "POR_RECIBIR"
    | "AGOTADO";

    mensaje: string;
};
// Consulta automáticamente si el material
// tiene existencia disponible en PICS.
export async function obtenerDisponibilidadPics(
    idBomDetalle: number
) {
    const respuesta =
        await apiClient.get<DisponibilidadPics>(
            `/plan-diario/materiales/${idBomDetalle}/disponibilidad-pics`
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
        await apiClient.get<
            FechaDisponiblePlanDiario[]
        >(
            "/plan-diario/fechas-disponibles"
        );

    return respuesta.data;
}

export type SerialSurtido = {
    serialKit: string;

    cantidadConsumida: number;
    cantidadEntregada: number;
    cantidadExcedenteLinea: number;
    cantidadAplicadaLinea: number;

    fechaSurtido: string;
};

export type KitAnterior = {
    serialKit: string | null;
    fechaSurtido: string | null;
    cantidadExcedente: number;
};

export async function obtenerSerialesSurtidos(
    idBomDetalle: number,
    fechaSurtido: string
): Promise<SerialSurtido[]> {
    const response =
        await apiClient.get<SerialSurtido[]>(
            `/plan-diario/${idBomDetalle}/seriales`,
            {
                params: {
                    fechaSurtido,
                },
            }
        );

    return response.data;
}

export async function obtenerKitsAnteriores(
    idBomDetalle: number,
    fechaProduccion: string
): Promise<KitAnterior[]> {
    const response =
        await apiClient.get<KitAnterior[]>(
            `/plan-diario/${idBomDetalle}/kits-anteriores`,
            {
                params: {
                    fechaProduccion,
                },
            }
        );

    return response.data;
}

export async function reactivarPosposicion(
    payload: {
        idPosposicion: number;
        comentario?: string;
        idUsuario: number;
    }
) {
    const response =

        await apiClient.post(
            "/plan-diario/posposiciones/reactivar",
            payload
        );

    return response.data;
}


export async function resolverPosposicion(
    payload: {
        idPosposicion: number;
        accion: "AUTORIZAR" | "RECHAZAR";
        comentario?: string;
        idUsuario: number;
    }
) {
    const response =
        await apiClient.post(
            "/plan-diario/posposiciones/resolver",
            payload
        );

    return response.data;
}

export async function solicitarPosposicion(
    payload: {
        idBomDetalle: number;
        fechaSurtido: string;
        proyecto: string;
        familia: string;
        causa: string;
        prioridad: string;
        observaciones?: string;
        idUsuario: number;
    }
) {
    const response =
        await apiClient.post(
            "/plan-diario/posposiciones",
            payload
        );

    return response.data;
}

export async function obtenerArnesesPlan(
    fecha: string,
    proyecto: string,
    familia: string
) {
    const respuesta =
        await apiClient.get<
            ArnesPlanDiario[]
        >(
            "/plan-diario/arneses",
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

export type CierrePlanDiarioRequest = {
    idArnes: number;
    fechaSurtido: string;
    proyecto: string;
    familia: string;
    idUsuario: number;
    tipo?: string;
};

export type ResultadoCierrePlanDiario = {
    exitoso: boolean;
    mensaje: string;
    idCompletado: number;
    materialesTotales: number;
    materialesCompletados: number;
    porcentajeCompletado: number;
    tipo?: string;
    materialesFaltantes?: number;
};

// Guarda un registro (snapshot) del surtido actual.
export async function cerrarPlanDiario(
    solicitud: CierrePlanDiarioRequest
) {
    const respuesta =
        await apiClient.post<
            ResultadoCierrePlanDiario
        >(
            "/plan-diario/cerrar",
            solicitud
        );

    return respuesta.data;
}

export type FaltanteEntrega = {
    numeroParte: string;
    descripcion: string;
    planDiario: number;
    entregado: number;
    pendiente: number;
    sobranteEnLinea: number;
    cantidadDisponible: number;
    agotado: boolean;
};

export type RegistroEntrega = {
    idCompletado: number;
    idArnes: number;
    numeroArnes: string;
    fechaSurtido: string;
    proyecto: string;
    familia: string;
    materialesTotales: number;
    materialesCompletados: number;
    porcentajeCompletado: number;
    tipo: string;
    fechaCompletado: string;
    idUsuario: number;
    nombreUsuario: string;
    faltantes: FaltanteEntrega[];
};

export async function obtenerRegistrosEntrega(
    parametros: {
        fecha?: string;
        proyecto?: string;
        familia?: string;
        idArnes?: number;
        tipo?: string;
    } = {}
) {
    const respuesta =
        await apiClient.get<
            RegistroEntrega[]
        >(
            "/plan-diario/cierres",
            {
                params: parametros,
            }
        );

    return respuesta.data;
}

export type DeshacerEscaneoRequest = {
    idBomDetalle: number;
    fechaSurtido: string;
    idUsuario: number;
    serialKit?: string;
};

export type DeshacerEscaneoResultado = {
    exitoso: boolean;
    mensaje: string;
    idBomDetalle: number | null;
    serialKitRevertido: string | null;
    cantidadRevertida: number | null;
    nuevoPendiente: number | null;
    nuevoSaldoLinea: number | null;
};

// Revierte el ltimo escaneo registrado para un material.
export async function deshacerUltimoEscaneo(
    solicitud: DeshacerEscaneoRequest
) {
    const respuesta =
        await apiClient.post<
            DeshacerEscaneoResultado
        >(
            "/plan-diario/deshacer-escaneo",
            solicitud
        );

    return respuesta.data;
}