import type {
    EstadoAbastecimiento,
} from "../../../services/surtidoMrpService";

import {
    formGroupStyle,
    inputStyle,
    labelStyle,
} from "../styles/surtidoMrp.styles";

interface FiltrosBasicosSurtidoProps {
    fechas: string[];
    fecha: string;

    proyectos: string[];
    proyecto: string;

    familias: string[];
    familia: string;

    busqueda: string;

    estado:
        | EstadoAbastecimiento
        | "";

    cargandoFechas: boolean;
    cargandoProyectos: boolean;
    cargandoFamilias: boolean;

    onCambiarFecha: (
        fecha: string
    ) => void;

    onCambiarBusqueda: (
        busqueda: string
    ) => void;

    onCambiarProyecto: (
        proyecto: string
    ) => void;

    onCambiarFamilia: (
        familia: string
    ) => void;

    onCambiarEstado: (
        estado:
            | EstadoAbastecimiento
            | ""
    ) => void;
}

// Muestra los filtros principales
// de la consulta MRP.
export function FiltrosBasicosSurtido({
    fechas,
    fecha,
    proyectos,
    proyecto,
    familias,
    familia,
    busqueda,
    estado,
    cargandoFechas,
    cargandoProyectos,
    cargandoFamilias,
    onCambiarFecha,
    onCambiarBusqueda,
    onCambiarProyecto,
    onCambiarFamilia,
    onCambiarEstado,
}: FiltrosBasicosSurtidoProps) {
    const fechasOrdenadas =
        [...fechas].sort();

    return (
        <>
            <div style={formGroupStyle}>
                <label
                    htmlFor="fechaSurtido"
                    style={labelStyle}
                >
                    Fecha de surtido
                </label>

                <input
                    id="fechaSurtido"
                    type="date"
                    value={fecha}
                    disabled={
                        cargandoFechas
                    }
                    min={
                        fechasOrdenadas.length > 0
                            ? fechasOrdenadas[0]
                            : undefined
                    }
                    max={
                        fechasOrdenadas.length > 0
                            ? fechasOrdenadas[
                                fechasOrdenadas.length -
                                1
                            ]
                            : undefined
                    }
                    onChange={(event) => {
                        onCambiarFecha(
                            event.target.value
                        );
                    }}
                    style={{
                        ...inputStyle,
                        colorScheme: "light",

                        cursor:
                            cargandoFechas
                                ? "not-allowed"
                                : "pointer",
                    }}
                />
            </div>

            <div style={formGroupStyle}>
                <label
                    htmlFor="busquedaSurtido"
                    style={labelStyle}
                >
                    Buscar material
                </label>

                <input
                    id="busquedaSurtido"
                    type="text"
                    value={busqueda}
                    disabled={
                        !familia &&
                        estado !==
                            "NO_RECIBIDO"
                    }
                    onChange={(event) => {
                        onCambiarBusqueda(
                            event.target.value
                        );
                    }}
                    placeholder="Número o descripción"
                    style={inputStyle}
                />
            </div>

            <div style={formGroupStyle}>
                <label
                    htmlFor="proyectoSurtido"
                    style={labelStyle}
                >
                    Proyecto
                </label>

                <select
                    id="proyectoSurtido"
                    value={proyecto}
                    disabled={
                        cargandoProyectos
                    }
                    onChange={(event) => {
                        onCambiarProyecto(
                            event.target.value
                        );
                    }}
                    style={inputStyle}
                >
                    <option value="">
                        {cargandoProyectos
                            ? "Cargando proyectos..."
                            : estado ===
                                "NO_RECIBIDO"
                                ? "Todos los proyectos"
                                : "Selecciona un proyecto"}
                    </option>

                    {proyectos.map(
                        (valor) => (
                            <option
                                key={valor}
                                value={valor}
                            >
                                {valor}
                            </option>
                        )
                    )}
                </select>
            </div>

            <div style={formGroupStyle}>
                <label
                    htmlFor="familiaSurtido"
                    style={labelStyle}
                >
                    Familia
                </label>

                <select
                    id="familiaSurtido"
                    value={familia}
                    disabled={
                        cargandoFamilias ||
                        (
                            !proyecto &&
                            estado !==
                                "NO_RECIBIDO"
                        )
                    }
                    onChange={(event) => {
                        onCambiarFamilia(
                            event.target.value
                        );
                    }}
                    style={inputStyle}
                >
                    <option value="">
                        {cargandoFamilias
                            ? "Cargando familias..."
                            : estado ===
                                "NO_RECIBIDO"
                                ? "Todas las familias"
                                : !proyecto
                                    ? "Selecciona primero un proyecto"
                                    : "Selecciona una familia"}
                    </option>

                    {familias.map(
                        (valor) => (
                            <option
                                key={valor}
                                value={valor}
                            >
                                {valor}
                            </option>
                        )
                    )}
                </select>
            </div>

            <div style={formGroupStyle}>
                <label
                    htmlFor="estadoSurtido"
                    style={labelStyle}
                >
                    Estado
                </label>

                <select
                    id="estadoSurtido"
                    value={estado}
                    disabled={!fecha}
                    onChange={(event) => {
                        onCambiarEstado(
                            event.target.value as
                                | EstadoAbastecimiento
                                | ""
                        );
                    }}
                    style={inputStyle}
                >
                    <option value="">
                        Todos
                    </option>

                    <option value="DISPONIBLE">
                        Disponible
                    </option>

                    <option value="DISPONIBLE_PARCIAL">
                        Disponible parcial
                    </option>

                    <option value="NO_RECIBIDO">
                        No recibido
                    </option>

                    <option value="SIN_KITS">
                        Sin kits
                    </option>
                </select>
            </div>
        </>
    );
}
