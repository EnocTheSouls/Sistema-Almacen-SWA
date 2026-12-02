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
// es posterior al día actual.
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

// Determina si un material es "cinta" (numeroParte 400/4000 + descripcion TP).
export function esCinta(material: MaterialPlanDiario): boolean {
    const numeroParte = material.numeroParte?.trim() ?? "";
    const descripcion = material.descripcion?.trim().toUpperCase() ?? "";
    const empieza400 = numeroParte.startsWith("4000") || numeroParte.startsWith("400");
    const esTP = descripcion.startsWith("TP");
    return empieza400 && esTP;
}

// Ordena materiales: primero lo pendiente / en proceso,
// al final lo completado. Dentro de cada grupo se respeta
// el orden original de la fila (uno por uno).
export function ordenarMaterialesPlan(materiales: MaterialPlanDiario[]): MaterialPlanDiario[] {
    const indice = new Map<number, number>();
    materiales.forEach((material, posicion) => {
        indice.set(material.idBomDetalle, posicion);
    });

    return [...materiales].sort((a, b) => {
        const aCompletado = a.planDiario > 0 && a.pendiente <= 0;
        const bCompletado = b.planDiario > 0 && b.pendiente <= 0;

        if (aCompletado !== bCompletado) {
            return aCompletado ? 1 : -1;
        }

        return (indice.get(a.idBomDetalle) ?? 0) - (indice.get(b.idBomDetalle) ?? 0);
    });
}