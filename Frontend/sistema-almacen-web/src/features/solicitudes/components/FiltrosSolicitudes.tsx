import {
    solicitudesFilterGroupStyle,
    solicitudesFilterInputStyle,
    solicitudesFilterLabelStyle,
    solicitudesFiltersStyle,
    solicitudesSecondaryButtonStyle,
} from "../styles/solicitudes.styles";

interface FiltrosSolicitudesProps {
    busqueda: string;
    estado: string;
    estadosDisponibles: string[];
    modoMovil: boolean;

    onCambiarBusqueda: (
        busqueda: string
    ) => void;

    onCambiarEstado: (
        estado: string
    ) => void;

    onLimpiar: () => void;
}

// Muestra los filtros de búsqueda
// y estado de las requisiciones.
export function FiltrosSolicitudes({
    busqueda,
    estado,
    estadosDisponibles,
    modoMovil,
    onCambiarBusqueda,
    onCambiarEstado,
    onLimpiar,
}: FiltrosSolicitudesProps) {
    return (
        <div
            style={{
                ...solicitudesFiltersStyle,

                gridTemplateColumns:
                    modoMovil
                        ? "minmax(0, 1fr)"
                        : "minmax(250px, 2fr) minmax(180px, 1fr) auto",

                padding:
                    modoMovil
                        ? "12px"
                        : "17px",

                gap:
                    modoMovil
                        ? "12px"
                        : "13px",
            }}
        >
            <div style={solicitudesFilterGroupStyle}>
                <label
                    htmlFor="busquedaSolicitud"
                    style={
                        solicitudesFilterLabelStyle
                    }
                >
                    Buscar requisicion
                </label>

                <input
                    id="busquedaSolicitud"
                    type="search"
                    value={busqueda}
                    onChange={(event) => {
                        onCambiarBusqueda(
                            event.target.value
                        );
                    }}
                    placeholder="Folio, proyecto, familia, estación o material"
                    style={
                        solicitudesFilterInputStyle
                    }
                />
            </div>

            <div style={solicitudesFilterGroupStyle}>
                <label
                    htmlFor="filtroEstado"
                    style={
                        solicitudesFilterLabelStyle
                    }
                >
                    Estado
                </label>

                <select
                    id="filtroEstado"
                    value={estado}
                    onChange={(event) => {
                        onCambiarEstado(
                            event.target.value
                        );
                    }}
                    style={
                        solicitudesFilterInputStyle
                    }
                >
                    {estadosDisponibles.map(
                        (estadoDisponible) => (
                            <option
                                key={
                                    estadoDisponible
                                }
                                value={
                                    estadoDisponible
                                }
                            >
                                {
                                    estadoDisponible
                                }
                            </option>
                        )
                    )}
                </select>
            </div>

            <button
                type="button"
                onClick={onLimpiar}
                style={{
                    ...solicitudesSecondaryButtonStyle,

                    width:
                        modoMovil
                            ? "100%"
                            : "auto",
                }}
            >
                Limpiar filtros
            </button>
        </div>
    );
}