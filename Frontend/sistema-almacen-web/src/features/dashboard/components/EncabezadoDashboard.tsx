import {
    dashboardClockStyle,
    dashboardDateStyle,
    dashboardHeaderActionsStyle,
    dashboardHeaderStyle,
    dashboardIconButtonStyle,
    dashboardTimeStyle,
    dashboardTitleStyle,
    dashboardWelcomeStyle,
} from "../styles/dashboard.styles";

interface EncabezadoDashboardProps {
    nombreUsuario: string;
    fechaHoraActual: Date;
    modoMovil: boolean;
    actualizando: boolean;
    sonidoActivo: boolean;
    esPantallaCompleta: boolean;

    onAlternarSonido: () => void;
    onActualizar: () => void;
    onAlternarPantallaCompleta: () => void;
}

// Muestra el título, reloj y acciones
// principales del Dashboard.
export function EncabezadoDashboard({
    nombreUsuario,
    fechaHoraActual,
    modoMovil,
    actualizando,
    sonidoActivo,
    esPantallaCompleta,
    onAlternarSonido,
    onActualizar,
    onAlternarPantallaCompleta,
}: EncabezadoDashboardProps) {
    return (
        <header
            style={{
                ...dashboardHeaderStyle,

                flexDirection:
                    modoMovil
                        ? "column"
                        : "row",

                alignItems:
                    modoMovil
                        ? "stretch"
                        : "center",

                gap:
                    modoMovil
                        ? "14px"
                        : "20px",
            }}
        >
            <div>
                <h1
                    style={{
                        ...dashboardTitleStyle,

                        fontSize:
                            modoMovil
                                ? "25px"
                                : "30px",
                    }}
                >
                    Requisiciones entrantes
                </h1>

                <p style={dashboardWelcomeStyle}>
                    Bienvenido, {nombreUsuario}
                </p>
            </div>

            <div
                style={{
                    ...dashboardHeaderActionsStyle,

                    width:
                        modoMovil
                            ? "100%"
                            : "auto",

                    justifyContent:
                        modoMovil
                            ? "space-between"
                            : "flex-end",

                    padding:
                        modoMovil
                            ? "10px 0"
                            : 0,

                    boxSizing:
                        "border-box",
                }}
            >
                <div
                    style={{
                        ...dashboardClockStyle,

                        alignItems:
                            modoMovil
                                ? "flex-start"
                                : "flex-end",

                        marginRight:
                            modoMovil
                                ? 0
                                : "10px",

                        flex: "1 1 auto",
                        minWidth: 0,
                    }}
                >
                    <strong
                        style={{
                            ...dashboardTimeStyle,

                            fontSize:
                                modoMovil
                                    ? "21px"
                                    : "27px",
                        }}
                    >
                        {fechaHoraActual
                            .toLocaleTimeString(
                                "es-MX",
                                {
                                    hour:
                                        "2-digit",

                                    minute:
                                        "2-digit",

                                    second:
                                        "2-digit",
                                }
                            )}
                    </strong>

                    <span
                        style={{
                            ...dashboardDateStyle,

                            fontSize:
                                modoMovil
                                    ? "12px"
                                    : "13px",

                            maxWidth:
                                modoMovil
                                    ? "190px"
                                    : "none",

                            lineHeight: 1.35,
                        }}
                    >
                        {fechaHoraActual
                            .toLocaleDateString(
                                "es-MX",
                                {
                                    weekday:
                                        "long",

                                    day:
                                        "2-digit",

                                    month:
                                        "long",

                                    year:
                                        "numeric",
                                }
                            )}
                    </span>
                </div>

                <button
                    type="button"
                    onClick={
                        onAlternarSonido
                    }
                    title={
                        sonidoActivo
                            ? "Desactivar sonido"
                            : "Activar sonido"
                    }
                    aria-label={
                        sonidoActivo
                            ? "Desactivar sonido"
                            : "Activar sonido"
                    }
                    style={{
                        ...dashboardIconButtonStyle,

                        width:
                            modoMovil
                                ? "40px"
                                : "44px",

                        height:
                            modoMovil
                                ? "40px"
                                : "44px",

                        flexShrink: 0,
                        position: "relative",
                        zIndex: 10,
                        pointerEvents: "auto",

                        background:
                            sonidoActivo
                                ? "#dcfce7"
                                : "#ffffff",

                        color:
                            sonidoActivo
                                ? "#166534"
                                : "#102957",

                        border:
                            sonidoActivo
                                ? "1px solid #86efac"
                                : "1px solid #cbd5e1",
                    }}
                >
                    {sonidoActivo
                        ? "🔔"
                        : "🔕"}
                </button>

                <button
                    type="button"
                    onClick={
                        onActualizar
                    }
                    disabled={
                        actualizando
                    }
                    title="Actualizar información"
                    aria-label="Actualizar información"
                    style={{
                        ...dashboardIconButtonStyle,

                        width:
                            modoMovil
                                ? "40px"
                                : "44px",

                        height:
                            modoMovil
                                ? "40px"
                                : "44px",

                        flexShrink: 0,

                        opacity:
                            actualizando
                                ? 0.6
                                : 1,

                        cursor:
                            actualizando
                                ? "not-allowed"
                                : "pointer",
                    }}
                >
                    {actualizando
                        ? "..."
                        : "↻"}
                </button>

                <button
                    type="button"
                    onClick={
                        onAlternarPantallaCompleta
                    }
                    title={
                        esPantallaCompleta
                            ? "Salir de pantalla completa"
                            : "Modo de monitoreo"
                    }
                    aria-label={
                        esPantallaCompleta
                            ? "Salir de pantalla completa"
                            : "Activar modo de monitoreo"
                    }
                    style={{
                        ...dashboardIconButtonStyle,

                        width:
                            modoMovil
                                ? "40px"
                                : "44px",

                        height:
                            modoMovil
                                ? "40px"
                                : "44px",

                        flexShrink: 0,
                    }}
                >
                    {esPantallaCompleta
                        ? "×"
                        : "⛶"}
                </button>
            </div>
        </header>
    );
}