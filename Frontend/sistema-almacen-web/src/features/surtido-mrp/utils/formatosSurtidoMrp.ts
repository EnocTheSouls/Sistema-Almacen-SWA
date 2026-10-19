// Convierte una fecha YYYY-MM-DD
// al formato DD/MM/YYYY.
export function formatearFecha(
    valor: string
) {
    if (!valor) {
        return "";
    }

    const [
        anio,
        mes,
        dia,
    ] = valor
        .slice(0, 10)
        .split("-");

    return `${dia}/${mes}/${anio}`;
}

// Convierte una fecha y hora del backend
// al formato local utilizado en pantalla.
export function formatearFechaHora(
    valor: string
) {
    if (!valor) {
        return "Sin dato";
    }

    const fechaNormalizada =
        valor.replace(
            " ",
            "T"
        );

    const fechaValor =
        new Date(
            fechaNormalizada
        );

    if (
        Number.isNaN(
            fechaValor.getTime()
        )
    ) {
        return valor;
    }

    return fechaValor.toLocaleString(
        "es-MX",
        {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        }
    );
}

// Formatea cantidades MRP y PICS
// evitando valores nulos o no numéricos.
export function formatearCantidad(
    cantidad:
        | number
        | null
        | undefined
) {
    if (
        cantidad === null ||
        cantidad === undefined ||
        !Number.isFinite(cantidad)
    ) {
        return "0";
    }

    return cantidad.toLocaleString(
        "es-MX",
        {
            maximumFractionDigits: 4,
        }
    );
}

// Normaliza texto para búsquedas
// y comparaciones sin acentos.
export function normalizarTexto(
    texto: string | null | undefined
) {
    return (
        texto
            ?.trim()
            .toUpperCase()
            .normalize("NFD")
            .replace(
                /[\u0300-\u036f]/g,
                ""
            ) ?? ""
    );
}

// Crea una fecha local sin permitir que
// la zona horaria cambie el día.
export function crearFechaLocal(
    fecha: string
) {
    const [
        anio,
        mes,
        dia,
    ] = fecha
        .slice(0, 10)
        .split("-")
        .map(Number);

    return new Date(
        anio,
        mes - 1,
        dia
    );
}

// Devuelve el nombre del día.
export function formatearNombreDia(
    fecha: string
) {
    return crearFechaLocal(
        fecha
    )
        .toLocaleDateString(
            "es-MX",
            {
                weekday: "long",
            }
        )
        .toUpperCase();
}

// Devuelve día y mes para las
// tarjetas del calendario MRP.
export function formatearDiaMes(
    fecha: string
) {
    return crearFechaLocal(
        fecha
    ).toLocaleDateString(
        "es-MX",
        {
            day: "numeric",
            month: "short",
        }
    );
}

// Formatea el periodo cubierto
// por la semana MRP seleccionada.
export function formatearPeriodoMrp(
    fechaInicio: string,
    fechaFin: string
) {
    const inicio =
        crearFechaLocal(
            fechaInicio
        );

    const fin =
        crearFechaLocal(
            fechaFin
        );

    const mismoMes =
        inicio.getMonth() ===
        fin.getMonth() &&
        inicio.getFullYear() ===
        fin.getFullYear();

    if (mismoMes) {
        return (
            `${inicio.getDate()} al ` +
            `${fin.getDate()} de ` +
            fin.toLocaleDateString(
                "es-MX",
                {
                    month: "long",
                    year: "numeric",
                }
            )
        );
    }

    return (
        inicio.toLocaleDateString(
            "es-MX"
        ) +
        " al " +
        fin.toLocaleDateString(
            "es-MX"
        )
    );
}