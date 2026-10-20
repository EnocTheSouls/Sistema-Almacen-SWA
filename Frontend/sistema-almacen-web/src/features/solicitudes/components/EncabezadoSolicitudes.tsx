import {
    solicitudesDescriptionStyle,
    solicitudesHeaderStyle,
    solicitudesPrimaryButtonStyle,
    solicitudesTitleStyle,
} from "../styles/solicitudes.styles";

interface EncabezadoSolicitudesProps {
    modoMovil: boolean;
    onCrearNueva: () => void;
}

// Muestra el encabezado principal
// del módulo de requisiciones.
export function EncabezadoSolicitudes({
    modoMovil,
    onCrearNueva,
}: EncabezadoSolicitudesProps) {
    return (
        <header
            style={{
                ...solicitudesHeaderStyle,

                flexDirection:
                    modoMovil
                        ? "column"
                        : "row",

                alignItems:
                    modoMovil
                        ? "stretch"
                        : "flex-start",

                gap:
                    modoMovil
                        ? "14px"
                        : "20px",
            }}
        >
            <div>
                <h1
                    style={{
                        ...solicitudesTitleStyle,

                        fontSize:
                            modoMovil
                                ? "26px"
                                : "30px",
                    }}
                >
                    Requisiciones
                </h1>

                <p style={solicitudesDescriptionStyle}>
                    Bandeja de solicitudes de material
                    enviadas por las líneas de producción.
                </p>
            </div>

            <button
                type="button"
                onClick={onCrearNueva}
                style={{
                    ...solicitudesPrimaryButtonStyle,

                    width:
                        modoMovil
                            ? "100%"
                            : "auto",

                    maxWidth: "100%",

                    alignSelf:
                        modoMovil
                            ? "stretch"
                            : "auto",

                    boxSizing: "border-box",
                }}
            >
                + Crear nueva
            </button>
        </header>
    );
}