import type {
    EstadoAbastecimiento,
} from "../../../services/surtidoMrpService";

export const SURTIDO_MRP_FILTROS_KEY =
    "surtido_mrp_filtros";

export interface FiltrosGuardadosSurtidoMrp {
    fecha: string;
    proyecto: string;
    familia: string;
    busqueda: string;
    estado: EstadoAbastecimiento | "";
    tiposMaterial: string[];
    recepcionPics: string;
}

// Recupera los filtros usados anteriormente
// y valida que tengan el formato esperado.
export function obtenerFiltrosGuardados():
    FiltrosGuardadosSurtidoMrp {
    const filtrosPredeterminados:
        FiltrosGuardadosSurtidoMrp = {
        fecha: "",
        proyecto: "",
        familia: "",
        busqueda: "",
        estado: "",
        tiposMaterial: [],
        recepcionPics: "",
    };

    try {
        const filtrosJson =
            localStorage.getItem(
                SURTIDO_MRP_FILTROS_KEY
            );

        if (!filtrosJson) {
            return filtrosPredeterminados;
        }

        const filtros =
            JSON.parse(
                filtrosJson
            ) as Partial<
                FiltrosGuardadosSurtidoMrp
            >;

        return {
            fecha:
                typeof filtros.fecha === "string"
                    ? filtros.fecha
                    : "",

            proyecto:
                typeof filtros.proyecto === "string"
                    ? filtros.proyecto
                    : "",

            familia:
                typeof filtros.familia === "string"
                    ? filtros.familia
                    : "",

            busqueda:
                typeof filtros.busqueda === "string"
                    ? filtros.busqueda
                    : "",

            estado:
                typeof filtros.estado === "string"
                    ? filtros.estado as
                        | EstadoAbastecimiento
                        | ""
                    : "",

            tiposMaterial:
                Array.isArray(
                    filtros.tiposMaterial
                )
                    ? filtros.tiposMaterial.filter(
                        (tipo): tipo is string =>
                            typeof tipo === "string"
                    )
                    : [],

            recepcionPics:
                typeof filtros.recepcionPics ===
                    "string"
                    ? filtros.recepcionPics
                    : "",
        };
    } catch {
        localStorage.removeItem(
            SURTIDO_MRP_FILTROS_KEY
        );

        return filtrosPredeterminados;
    }
}