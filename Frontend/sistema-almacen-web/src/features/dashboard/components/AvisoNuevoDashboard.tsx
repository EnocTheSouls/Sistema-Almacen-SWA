import {
    dashboardDismissNotificationStyle,
    dashboardNotificationStyle,
} from "../styles/dashboard.styles";

interface AvisoNuevoDashboardProps {
    mensaje: string;
    totalNuevas: number;
    onMarcarVista: () => void;
}

// Muestra el aviso de una nueva
// requisición recibida en tiempo real.
export function AvisoNuevoDashboard({
    mensaje,
    totalNuevas,
    onMarcarVista,
}: AvisoNuevoDashboardProps) {
    if (!mensaje) {
        return null;
    }

    return (
        <div
            style={
                dashboardNotificationStyle
            }
            role="status"
            aria-live="polite"
        >
            <span>
                🔔 {mensaje}
            </span>

            {totalNuevas > 0 && (
                <button
                    type="button"
                    onClick={
                        onMarcarVista
                    }
                    style={
                        dashboardDismissNotificationStyle
                    }
                >
                    Marcar vista
                </button>
            )}
        </div>
    );
}