export const SURTIDO_MRP_FILTROS_KEY =
    "surtido_mrp_filtros";

// Material que debe abrirse en el modal de escaneo al
// llegar al plan diario (p. ej. desde un faltante de
// la bitacora).
export const SURTIDO_MRP_ESCANEAR_KEY =
    "surtido_mrp_escanear_material";

export function obtenerMaterialPendienteEscaneo(): string {
    try {
        const datosJson =
            localStorage.getItem(
                SURTIDO_MRP_ESCANEAR_KEY
            );

        if (!datosJson) {
            return "";
        }

        const datos = JSON.parse(
            datosJson
        ) as { numeroParte?: unknown };

        return typeof datos.numeroParte === "string"
            ? datos.numeroParte.trim().toUpperCase()
            : "";
    } catch {
        localStorage.removeItem(
            SURTIDO_MRP_ESCANEAR_KEY
        );

        return "";
    }
}

export function limpiarMaterialPendienteEscaneo(): void {
    localStorage.removeItem(
        SURTIDO_MRP_ESCANEAR_KEY
    );
}

export interface FiltrosGuardadosSurtidoMrp {
    fecha: string;
    proyecto: string;
    familia: string;
    idArnes: string;
    busqueda: string;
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
        idArnes: "",
        busqueda: "",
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

            idArnes:
                typeof filtros.idArnes === "string"
                    ? filtros.idArnes
                    : "",

            busqueda:
                typeof filtros.busqueda === "string"
                    ? filtros.busqueda
                    : "",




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