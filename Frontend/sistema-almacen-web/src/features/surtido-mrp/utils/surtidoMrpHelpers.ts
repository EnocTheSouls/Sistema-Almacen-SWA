import type {
    MaterialPlanDiario,
} from "../../../services/planDiarioService";

// Utilidades puras del surtido MRP (sin estado ni efectos).

export function obtenerFechaActualLocal() {
    const hoy = new Date();

    const anio =
        hoy.getFullYear();

    const mes =
        String(
            hoy.getMonth() + 1
        ).padStart(2, "0");

    const dia =
        String(
            hoy.getDate()
        ).padStart(2, "0");

    return `${anio}-${mes}-${dia}`;
}

// Indica si la fecha seleccionada
// es posterior al dA-a actual.
export function esFechaFutura(
    fechaSeleccionada: string
) {
    return (
        fechaSeleccionada >
        obtenerFechaActualLocal()
    );
}

// Conserva unicamente la semana laboral
// correspondiente a la fecha mas reciente.
export function obtenerSemanaMasVigente(
    fechas: string[]
) {
    const fechasValidas =
        [...new Set(fechas)]
            .filter(Boolean)
            .sort();

    if (fechasValidas.length === 0) {
        return [];
    }

    const fechaMasReciente =
        fechasValidas[
        fechasValidas.length - 1
        ];

    const [
        anio,
        mes,
        dia,
    ] =
        fechaMasReciente
            .split("-")
            .map(Number);

    const fechaLocal =
        new Date(
            anio,
            mes - 1,
            dia
        );

    const diaSemana =
        fechaLocal.getDay();

    const diferenciaLunes =
        diaSemana === 0
            ? -6
            : 1 - diaSemana;

    const lunes =
        new Date(fechaLocal);

    lunes.setDate(
        fechaLocal.getDate() +
        diferenciaLunes
    );

    const viernes =
        new Date(lunes);

    viernes.setDate(
        lunes.getDate() + 4
    );

    const convertirFecha = (
        valor: Date
    ) => {
        const anioValor =
            valor.getFullYear();

        const mesValor =
            String(
                valor.getMonth() + 1
            ).padStart(2, "0");

        const diaValor =
            String(
                valor.getDate()
            ).padStart(2, "0");

        return `${anioValor}-${mesValor}-${diaValor}`;
    };

    const fechaLunes =
        convertirFecha(lunes);

    const fechaViernes =
        convertirFecha(viernes);

    return fechasValidas.filter(
        (valor) =>
            valor >= fechaLunes &&
            valor <= fechaViernes
    );
}

export function esDiaLaboral(fecha: string): boolean {
    const partes = fecha.split("-").map(Number);
    const fechaLocal = new Date(partes[0], partes[1] - 1, partes[2]);
    const diaSemana = fechaLocal.getDay();
    return diaSemana >= 1 && diaSemana <= 5;
}

export function obtenerFechasVisiblesSegunRol(
    fechas: string[],
    puedeVerTodosLosDias: boolean
): string[] {
    if (puedeVerTodosLosDias) {
        return [...new Set(fechas)].filter(Boolean).sort();
    }

    return obtenerSemanaMasVigente(fechas);
}

// Determina si un material es "cinta" (numeroParte 400/4000 + descripcion TP).
export function esCinta(material: MaterialPlanDiario): boolean {
    const numeroParte = material.numeroParte?.trim() ?? "";
    const descripcion = material.descripcion?.trim().toUpperCase() ?? "";
    const empieza400 = numeroParte.startsWith("4000") || numeroParte.startsWith("400");
    const esTP = descripcion.startsWith("TP");
    return empieza400 && esTP;
}

export function esMaterialCompletado(material: MaterialPlanDiario): boolean {
    return material.planDiario > 0 && material.pendiente <= 0;
}

export function esMaterialEnProceso(material: MaterialPlanDiario): boolean {
    // "En proceso" = avance real por surtido/escaneo y aún falta por cubrir.
    // No se usa (planDiario-pendiente) aquí porque la cobertura por inventario
    // ya puede completar el renglón; mezclar eso inflaba el amarillo en la gráfica.
    return (
        material.planDiario > 0 &&
        material.pendiente > 0 &&
        (material.consumido ?? 0) > 0
    );
}

// Ordena materiales: primero los pendientes, luego los
// en proceso, luego los completados y al final los
// omitidos (sin kit en PICS). Dentro de cada grupo se
// respeta el orden original de la fila.

export function ordenarMaterialesPlan(materiales: MaterialPlanDiario[]): MaterialPlanDiario[] {
    const indice = new Map<number, number>();
    materiales.forEach((material, posicion) => {
        indice.set(material.idBomDetalle, posicion);
    });

    const prioridad = (material: MaterialPlanDiario) => {
        if (esMaterialCompletado(material)) {
            return 2;
        }

        if (material.sinKitPics) {
            return 3;
        }

        if (esMaterialEnProceso(material)) {
            return 1;
        }

        return 0;
    };

    return [...materiales].sort((a, b) => {
        const diferenciaPrioridad =
            prioridad(a) - prioridad(b);

        if (diferenciaPrioridad !== 0) {
            return diferenciaPrioridad;
        }

        return (indice.get(a.idBomDetalle) ?? 0) - (indice.get(b.idBomDetalle) ?? 0);
    });
}
