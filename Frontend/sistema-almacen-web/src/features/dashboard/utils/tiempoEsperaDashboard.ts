export interface LimitesEsperaDashboard {
    limiteAmarillo: number;
    limiteNaranja: number;
    limiteRojo: number;
}

export interface AlertaEsperaDashboard {
    fondo: string;
    color: string;
}

// Calcula los minutos transcurridos
// desde la creación de la solicitud.
export function calcularMinutosEspera(
    fechaSolicitud: string,
    fechaActual: Date
) {
    const fecha =
        new Date(
            fechaSolicitud
        );

    if (
        Number.isNaN(
            fecha.getTime()
        )
    ) {
        return 0;
    }

    const diferencia =
        fechaActual.getTime() -
        fecha.getTime();

    return Math.max(
        0,
        Math.floor(
            diferencia / 60000
        )
    );
}

// Convierte los minutos a un texto
// corto para mostrar en la tabla.
export function formatearTiempoEspera(
    minutos: number
) {
    if (minutos < 1) {
        return "Ahora";
    }

    if (minutos < 60) {
        return `${minutos} min`;
    }

    const horas =
        Math.floor(
            minutos / 60
        );

    const minutosRestantes =
        minutos % 60;

    if (
        minutosRestantes === 0
    ) {
        return `${horas} h`;
    }

    return `${horas} h ${minutosRestantes} min`;
}

// Obtiene los colores de alerta
// según el tiempo transcurrido.
export function obtenerAlertaEspera(
    minutos: number,
    limites: LimitesEsperaDashboard
): AlertaEsperaDashboard {
    if (
        minutos >=
        limites.limiteRojo
    ) {
        return {
            fondo: "#fef2f2",
            color: "#dc2626",
        };
    }

    if (
        minutos >=
        limites.limiteNaranja
    ) {
        return {
            fondo: "#fff7ed",
            color: "#ea580c",
        };
    }

    if (
        minutos >=
        limites.limiteAmarillo
    ) {
        return {
            fondo: "#fefce8",
            color: "#ca8a04",
        };
    }

    return {
        fondo: "#f8fafc",
        color: "#2563eb",
    };
}