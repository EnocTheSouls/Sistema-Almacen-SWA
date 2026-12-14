import {
    useEffect,
    useState,
} from "react";

import {
    formGroupStyle,
    inputStyle,
    labelStyle,
} from "../styles/surtidoMrp.styles";
import {
    esDiaLaboral,
} from "../utils/surtidoMrpHelpers";

interface ArnesOption {
    idArnes: number;
    numeroArnes: string;
    nivelDiseno: string;
    sets: number;
}

function formatearFechaSelect(fecha: string): string {
    const partes =
        fecha
            .split("-")
            .map(Number);

    const dia =
        String(
            partes[2]
        ).padStart(
            2,
            "0"
        );

    const mes =
        String(
            partes[1]
        ).padStart(
            2,
            "0"
        );

    return `${dia}/${mes}/${partes[0]}`;
}

interface FiltrosBasicosSurtidoProps {
    fechas: string[];
    permitirFinDeSemana: boolean;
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
    permitirFinDeSemana,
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

    const fechasVisibles =
        permitirFinDeSemana
            ? fechasOrdenadas
            : fechasOrdenadas.filter(
                esDiaLaboral
            );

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
                    "(max-width: 1024px)"
                ).matches
        );

    useEffect(() => {
        const media =
            window.matchMedia(
                "(max-width: 1024px)"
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
            fontSize: "11px",
            padding: "5px 6px",
            minHeight: "34px",
        }
        : inputStyle;

    const estiloGrupoFecha = modoMovil
        ? { ...estiloGrupo, gridColumn: "1", gridRow: "1" }
        : estiloGrupo;

    const estiloGrupoProyecto = modoMovil
        ? { ...estiloGrupo, gridColumn: "2", gridRow: "1" }
        : estiloGrupo;

    const estiloGrupoFamilia = modoMovil
        ? { ...estiloGrupo, gridColumn: "3", gridRow: "1" }
        : estiloGrupo;

    const estiloGrupoBusqueda = modoMovil
        ? { ...estiloGrupo, gridColumn: "1 / span 2", gridRow: "2" }
        : estiloGrupo;

    const estiloGrupoArnes = modoMovil
        ? { ...estiloGrupo, gridColumn: "3", gridRow: "2" }
        : estiloGrupo;

    return (
        <>
            <div style={estiloGrupoFecha}>
                <label
                    htmlFor="fechaSurtido"
                    style={estiloLabel}
                >
                    {modoMovil ? "Fecha" : "Fecha de surtido"}
                </label>

                {modoMovil ? (
                    <select
                        id="fechaSurtido"
                        value={fecha}
                        disabled={
                            cargandoFechas ||
                            fechasVisibles.length === 0
                        }
                        onChange={(event) => {
                            const nuevaFecha =
                                event.target.value;

                            if (
                                !fechasVisibles.includes(
                                    nuevaFecha
                                )
                            ) {
                                return;
                            }

                            onCambiarFecha(
                                nuevaFecha
                            );
                        }}
                        style={estiloInput}
                    >
                        {fechasVisibles.map(
                            (valor) => (
                                <option
                                    key={valor}
                                    value={valor}
                                >
                                    {formatearFechaSelect(
                                        valor
                                    )}
                                </option>
                            )
                        )}
                    </select>
                ) : (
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
                            ) ||
                            (
                                !permitirFinDeSemana &&
                                !esDiaLaboral(
                                    nuevaFecha
                                )
                            )
                        ) {
                            event.target.value =
                                fecha;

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
                )}
            </div>
            <div style={estiloGrupoBusqueda}>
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
            <div style={estiloGrupoProyecto}>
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

            <div style={estiloGrupoFamilia}>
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
            <div style={estiloGrupoArnes}>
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