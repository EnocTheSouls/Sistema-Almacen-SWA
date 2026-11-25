import {
    useEffect,
    useState,
} from "react";

import {
    formGroupStyle,
    inputStyle,
    labelStyle,
} from "../styles/surtidoMrp.styles";

interface ArnesOption {
    idArnes: number;
    numeroArnes: string;
    nivelDiseno: string;
    sets: number;
}

interface FiltrosBasicosSurtidoProps {
    fechas: string[];
    fecha: string;

    proyectos: string[];
    proyecto: string;

    familias: string[];
    familia: string;

    busqueda: string;

    cargandoFechas: boolean;
    cargandoProyectos: boolean;
    cargandoFamilias: boolean;

    arneses: ArnesOption[];

    idArnes: string;

    cargandoArneses: boolean;

    onCambiarArnes: (
        idArnes: string
    ) => void;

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
}

export function FiltrosBasicosSurtido({
    fechas,
    fecha,
    proyectos,
    proyecto,
    familias,
    familia,
    busqueda,
    arneses,
    idArnes,
    cargandoFechas,
    cargandoProyectos,
    cargandoFamilias,
    cargandoArneses,
    onCambiarFecha,
    onCambiarBusqueda,
    onCambiarProyecto,
    onCambiarFamilia,
    onCambiarArnes,

}: FiltrosBasicosSurtidoProps) {

    const fechasOrdenadas =
        [...fechas].sort();

    const fechaMinima =
        fechasOrdenadas[0];

    const fechaMaxima =
        fechasOrdenadas[
        fechasOrdenadas.length - 1
        ];

    // Detecta modo movil para compactar el filtro
    // y reducir el tamano de la letra.
    const [modoMovil, setModoMovil] =
        useState(
            () =>
                typeof window !== "undefined" &&
                window.matchMedia(
                    "(max-width: 767px)"
                ).matches
        );

    useEffect(() => {
        const media =
            window.matchMedia(
                "(max-width: 767px)"
            );

        const manejador = (
            evento: MediaQueryListEvent
        ) => {
            setModoMovil(evento.matches);
        };

        media.addEventListener(
            "change",
            manejador
        );

        return () => {
            media.removeEventListener(
                "change",
                manejador
            );
        };
    }, []);

    const estiloGrupo = modoMovil
        ? {
            ...formGroupStyle,
            marginBottom: "6px",
        }
        : formGroupStyle;

    const estiloLabel = modoMovil
        ? {
            ...labelStyle,
            fontSize: "10px",
            marginBottom: "2px",
        }
        : labelStyle;

    const estiloInput = modoMovil
        ? {
            ...inputStyle,
            fontSize: "12px",
            padding: "6px 8px",
        }
        : inputStyle;

    return (
        <>
            <div style={estiloGrupo}>
                <label
                    htmlFor="fechaSurtido"
                    style={estiloLabel}
                >
                    Fecha de surtido
                </label>

                <input
                    id="fechaSurtido"
                    type="date"
                    value={fecha}
                    disabled={
                        cargandoFechas ||
                        fechasOrdenadas.length === 0
                    }
                    min={fechaMinima}
                    max={fechaMaxima}
                    onChange={(event) => {
                        const nuevaFecha =
                            event.target.value;

                        // Solo permite fechas que
                        // existen en el plan vigente.
                        if (
                            !fechas.includes(
                                nuevaFecha
                            )
                        ) {
                            return;
                        }

                        onCambiarFecha(
                            nuevaFecha
                        );
                    }}
                    style={{
                        ...estiloInput,

                        colorScheme:
                            "light",

                        cursor:
                            cargandoFechas ||
                                fechasOrdenadas.length === 0
                                ? "not-allowed"
                                : "pointer",
                    }}
                />
            </div>
            <div style={estiloGrupo}>
                <label
                    htmlFor="busquedaSurtido"
                    style={estiloLabel}
                >
                    Buscar material
                </label>

                <input
                    id="busquedaSurtido"
                    type="text"
                    value={busqueda}
                    disabled={!familia}
                    onChange={(event) => {
                        onCambiarBusqueda(
                            event.target.value
                        );
                    }}
                    placeholder="Número o descripción"
                    style={estiloInput}
                />
            </div>
            <div style={estiloGrupo}>
                <label
                    htmlFor="proyectoSurtido"
                    style={estiloLabel}
                >
                    Proyecto
                </label>

                <select
                    id="proyectoSurtido"
                    value={proyecto}
                    disabled={
                        cargandoProyectos ||
                        !fecha
                    }
                    onChange={(event) => {
                        onCambiarProyecto(
                            event.target.value
                        );
                    }}
                    style={estiloInput}
                >
                    <option value="">
                        {cargandoProyectos
                            ? "Cargando proyectos..."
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

            <div style={estiloGrupo}>
                <label
                    htmlFor="familiaSurtido"
                    style={estiloLabel}
                >
                    Familia
                </label>

                <select
                    id="familiaSurtido"
                    value={familia}
                    disabled={
                        cargandoFamilias ||
                        !proyecto
                    }
                    onChange={(event) => {
                        onCambiarFamilia(
                            event.target.value
                        );
                    }}
                    style={estiloInput}
                >
                    <option value="">
                        {cargandoFamilias
                            ? "Cargando familias..."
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
            <div style={estiloGrupo}>
                <label
                    htmlFor="arnesSurtido"
                    style={estiloLabel}
                >
                    Arnés
                </label>

                <select
                    id="arnesSurtido"
                    value={idArnes}
                    disabled={
                        cargandoArneses ||
                        !familia
                    }
                    onChange={(event) => {
                        onCambiarArnes(
                            event.target.value
                        );
                    }}
                    style={estiloInput}
                >
                    <option value="">
                        {cargandoArneses
                            ? "Cargando arneses..."
                            : "Selecciona un arnés"}
                    </option>

                    {arneses.map(
                        (arnes) => (
                            <option
                                key={arnes.idArnes}
                                value={arnes.idArnes}
                            >
                                {arnes.numeroArnes} | {arnes.nivelDiseno}
                            </option>
                        )
                    )}
                </select>
            </div>

        </>
    );
}