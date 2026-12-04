import { apiClient }
    from "../api/apiClient";

import { useEffect, useMemo, useState }
    from "react";

import {
    obtenerArnesesAdministracion
} from "../services/administracionDisenosService";

import {
    obtenerMensajeError
} from "../features/materiales/utils/materialError.utils";

import { Layout as AppLayout }
    from "../layouts/app-layout/AppLayout";

interface Arnes {
    idArnes: number;
    idFamilia: number;
    numeroParteArnes: string;
    nombreFamilia: string;
    nombreProyecto: string;
    nivelDiseno: string;
    estado: string;
    activo: boolean;
    mostrarMrp: boolean;
    mostrarPlanDiario: boolean;
}

interface FamiliaGrupo {
    idFamilia: number;
    proyecto: string;
    familia: string;
    totalArneses: number;
    disenos: Arnes[];
}

const TAMANIO_PAGINA = 15;

const estiloFiltro: React.CSSProperties = {
    height: "44px",
    border: "1px solid #cbd5e1",
    borderRadius: "10px",
    padding: "0 14px",
    background: "#ffffff",
    color: "#0f172a",
    fontSize: "14px",
    minWidth: "190px",
};

const estiloFiltroCombo: React.CSSProperties = {
    height: "44px",
    border: "1px solid #cbd5e1",
    borderRadius: "10px",
    padding: "0 14px",
    background: "#ffffff",
    color: "#0f172a",
    fontSize: "14px",
    minWidth: "220px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    cursor: "pointer",
    fontWeight: 600,
};

const estiloBoton: React.CSSProperties = {
    height: "40px",
    border: "1px solid #bfdbfe",
    borderRadius: "10px",
    padding: "0 16px",
    background: "#eff6ff",
    color: "#2563eb",
    cursor: "pointer",
    fontWeight: 700,
    fontSize: "14px",
};

export function AdministracionDisenosPage() {
    const [arneses, setArneses] = useState<Arnes[]>([]);
    const [cargando, setCargando] = useState(true);
    const [guardandoId, setGuardandoId] = useState<number | null>(null);
    const [mensajeError, setMensajeError] = useState("");

    const [filtro, setFiltro] = useState("");
    const [proyectosSeleccionados, setProyectosSeleccionados] =
        useState<string[]>([]);
    const [proyectosAbiertos, setProyectosAbiertos] =
        useState(false);
    const [filtroFamilia, setFiltroFamilia] = useState("");
    const [filtroDisenos, setFiltroDisenos] = useState("todos");

    const [pagina, setPagina] = useState(1);
    const [familiasAbiertas, setFamiliasAbiertas] = useState<number[]>([]);

    async function cargar() {
        setCargando(true);
        setMensajeError("");

        try {
            const data = await obtenerArnesesAdministracion();
            setArneses(data);
        } catch (error) {
            setMensajeError(
                obtenerMensajeError(
                    error,
                    "No fue posible cargar los diseños."
                )
            );
        } finally {
            setCargando(false);
        }
    }

    useEffect(() => {
        let activo = true;

        async function cargarInicial() {
            try {
                const data =
                    await obtenerArnesesAdministracion();

                if (activo) {
                    setArneses(data);
                }
        } catch (error) {
            if (activo) {
                setMensajeError(
                    obtenerMensajeError(
                        error,
                        "No fue posible cargar los diseños."
                    )
                );
            }
            } finally {
                if (activo) {
                    setCargando(false);
                }
            }
        }

        void cargarInicial();

        return () => {
            activo = false;
        };
    }, []);

    async function cambiarVisibilidad(arnes: Arnes) {
        setGuardandoId(arnes.idArnes);
        setMensajeError("");

        try {
            await apiClient.put(
                `/arneses/${arnes.idArnes}/visibilidad`
            );

            await cargar();
        } catch (error) {
            setMensajeError(
                obtenerMensajeError(
                    error,
                    "No fue posible actualizar el diseño."
                )
            );
        } finally {
            setGuardandoId(null);
        }
    }

    const totalDisenosPorFamilia = useMemo(() => {
        const conteo: Record<number, number> = {};

        for (const arnes of arneses) {
            conteo[arnes.idFamilia] =
                (conteo[arnes.idFamilia] ?? 0) + 1;
        }

        return conteo;
    }, [arneses]);

    const proyectos = useMemo(
        () =>
            [
                ...new Set(
                    arneses.map((a) => a.nombreProyecto)
                ),
            ].sort(),
        [arneses]
    );

    const familias = useMemo(
        () =>
            [
                ...new Set(
                    arneses.map((a) => a.nombreFamilia)
                ),
            ].sort(),
        [arneses]
    );

    const grupos = useMemo<FamiliaGrupo[]>(() => {
        const filtrados = arneses.filter((arnes) => {
            const texto =
                (
                    arnes.numeroParteArnes +
                    " " +
                    arnes.nombreFamilia +
                    " " +
                    arnes.nivelDiseno +
                    " " +
                    arnes.nombreProyecto
                ).toUpperCase();

            const coincideBusqueda =
                texto.includes(filtro.toUpperCase());

            const coincideProyecto =
                proyectosSeleccionados.length === 0 ||
                proyectosSeleccionados.includes(
                    arnes.nombreProyecto
                );

            const coincideFamilia =
                !filtroFamilia ||
                arnes.nombreFamilia === filtroFamilia;

            const total =
                totalDisenosPorFamilia[
                    arnes.idFamilia
                ] ?? 0;

            const coincideDisenos =
                filtroDisenos === "todos"
                    ? true
                    : filtroDisenos === "uno"
                        ? total === 1
                        : total > 1;

            return (
                coincideBusqueda &&
                coincideProyecto &&
                coincideFamilia &&
                coincideDisenos
            );
        });

        const mapa = new Map<number, FamiliaGrupo>();

        for (const arnes of filtrados) {
            let familia =
                mapa.get(arnes.idFamilia);

            if (!familia) {
                familia = {
                    idFamilia: arnes.idFamilia,
                    proyecto: arnes.nombreProyecto,
                    familia: arnes.nombreFamilia,
                    totalArneses: 0,
                    disenos: [],
                };

                mapa.set(arnes.idFamilia, familia);
            }

            familia.disenos.push(arnes);
        }

        for (const familia of mapa.values()) {
            familia.totalArneses =
                new Set(
                    familia.disenos.map(
                        (d) => d.numeroParteArnes
                    )
                ).size;
        }

        return [...mapa.values()].sort(
            (a, b) =>
                a.proyecto.localeCompare(b.proyecto) ||
                a.familia.localeCompare(b.familia)
        );
    }, [
        arneses,
        filtro,
        proyectosSeleccionados,
        filtroFamilia,
        filtroDisenos,
        totalDisenosPorFamilia,
    ]);

    const totalPaginas =
        Math.max(1, Math.ceil(grupos.length / TAMANIO_PAGINA));

    const familiasPagina =
        grupos.slice(
            (pagina - 1) * TAMANIO_PAGINA,
            pagina * TAMANIO_PAGINA
        );

    function alternarFamilia(idFamilia: number) {
        setFamiliasAbiertas((previos) =>
            previos.includes(idFamilia)
                ? previos.filter((p) => p !== idFamilia)
                : [...previos, idFamilia]
        );
    }

    function alternarProyecto(proyecto: string) {
        setProyectosSeleccionados((previos) =>
            previos.includes(proyecto)
                ? previos.filter((p) => p !== proyecto)
                : [...previos, proyecto]
        );

        setPagina(1);
    }

    function limpiarFiltros() {
        setFiltro("");
        setProyectosSeleccionados([]);
        setFiltroFamilia("");
        setFiltroDisenos("todos");
        setPagina(1);
    }

    return (
        <AppLayout>
            <div
                style={{
                    maxWidth: "1500px",
                    margin: "0 auto",
                    padding: "24px",
                }}
            >
                <div
                    style={{
                        background: "#ffffff",
                        borderRadius: "20px",
                        padding: "28px",
                        boxShadow:
                            "0 10px 30px rgba(15,23,42,.08)",
                    }}
                >
                    <h1
                        style={{
                            margin: 0,
                            fontSize: "32px",
                            fontWeight: 700,
                            color: "#0f2f68",
                        }}
                    >
                        Administración de Diseño
                    </h1>

                    <p
                        style={{
                            color: "#64748b",
                            margin: "8px 0 20px",
                        }}
                    >
                        Familias: {grupos.length}
                        {" | "}
                        Diseños registrados: {arneses.length}
                        {" | "}
                        Un solo control por diseño: al activarlo
                        se habilita plan diario y MRP y se hereda
                        el plan de la semana actual.
                    </p>

                    {mensajeError && (
                        <div
                            style={{
                                background: "#fef2f2",
                                border: "1px solid #fecaca",
                                color: "#b91c1c",
                                padding: "12px 14px",
                                borderRadius: "10px",
                                marginBottom: "18px",
                                fontWeight: 600,
                            }}
                        >
                            {mensajeError}
                        </div>
                    )}

                    <div
                        style={{
                            display: "flex",
                            gap: "12px",
                            flexWrap: "wrap",
                            alignItems: "center",
                            marginBottom: "20px",
                        }}
                    >
                        <input
                            style={estiloFiltro}
                            type="text"
                            placeholder="Buscar número de parte, familia o diseño..."
                            value={filtro}
                            onChange={(e) => {
                                setFiltro(e.target.value);
                                setPagina(1);
                            }}
                        />

                        <div
                            style={{
                                position: "relative",
                            }}
                        >
                            <button
                                type="button"
                                style={
                                    estiloFiltroCombo
                                }
                                onClick={() =>
                                    setProyectosAbiertos(
                                        (v) => !v
                                    )
                                }
                            >
                                <span
                                    style={{
                                        overflow:
                                            "hidden",
                                        textOverflow:
                                            "ellipsis",
                                        whiteSpace:
                                            "nowrap",
                                    }}
                                >
                                    {proyectosSeleccionados.length ===
                                    0
                                        ? "Todos los proyectos"
                                        : proyectosSeleccionados.length ===
                                            1
                                            ? proyectosSeleccionados[0]
                                            : `${proyectosSeleccionados.length} proyectos`}
                                </span>

                                <span
                                    style={{
                                        marginLeft:
                                            "10px",
                                    }}
                                >
                                    {proyectosAbiertos
                                        ? "▴"
                                        : "▾"}
                                </span>
                            </button>

                            {proyectosAbiertos && (
                                <>
                                    <div
                                        onClick={() =>
                                            setProyectosAbiertos(
                                                false
                                            )
                                        }
                                        style={{
                                            position:
                                                "fixed",
                                            inset:
                                                0,
                                            zIndex:
                                                40,
                                        }}
                                    />

                                    <div
                                        style={{
                                            position:
                                                "absolute",
                                            top:
                                                "calc(100% + 6px)",
                                            left:
                                                0,
                                            zIndex:
                                                50,
                                            background:
                                                "#ffffff",
                                            border:
                                                "1px solid #cbd5e1",
                                            borderRadius:
                                                "10px",
                                            boxShadow:
                                                "0 10px 30px rgba(15,23,42,.15)",
                                            padding:
                                                "8px",
                                            minWidth:
                                                "240px",
                                            maxHeight:
                                                "320px",
                                            overflowY:
                                                "auto",
                                        }}
                                    >
                                        {proyectos.map(
                                            (proyecto) => (
                                                <label
                                                    key={
                                                        proyecto
                                                    }
                                                    style={{
                                                        display:
                                                            "flex",
                                                        alignItems:
                                                            "center",
                                                        gap:
                                                            "10px",
                                                        padding:
                                                            "8px 10px",
                                                        borderRadius:
                                                            "8px",
                                                        cursor:
                                                            "pointer",
                                                        fontSize:
                                                            "14px",
                                                        color:
                                                            "#0f172a",
                                                    }}
                                                >
                                                    <input
                                                        type="checkbox"
                                                        checked={
                                                            proyectosSeleccionados.includes(
                                                                proyecto
                                                            )
                                                        }
                                                        onChange={() =>
                                                            alternarProyecto(
                                                                proyecto
                                                            )
                                                        }
                                                    />

                                                    {
                                                        proyecto
                                                    }
                                                </label>
                                            )
                                        )}

                                        {proyectosSeleccionados.length >
                                            0 && (
                                            <button
                                                type="button"
                                                style={{
                                                    ...estiloBoton,
                                                    marginTop:
                                                        "6px",
                                                    width:
                                                        "100%",
                                                }}
                                                onClick={() => {
                                                    setProyectosSeleccionados(
                                                        []
                                                    );

                                                    setPagina(
                                                        1
                                                    );
                                                }}
                                            >
                                                Quitar
                                                selección
                                            </button>
                                        )}
                                    </div>
                                </>
                            )}
                        </div>

                        <select
                            style={estiloFiltro}
                            value={filtroFamilia}
                            onChange={(e) => {
                                setFiltroFamilia(
                                    e.target.value
                                );
                                setPagina(1);
                            }}
                        >
                            <option value="">
                                Todas las familias
                            </option>

                            {familias.map((familia) => (
                                <option
                                    key={familia}
                                    value={familia}
                                >
                                    {familia}
                                </option>
                            ))}
                        </select>

                        <select
                            style={estiloFiltro}
                            value={filtroDisenos}
                            onChange={(e) => {
                                setFiltroDisenos(
                                    e.target.value
                                );
                                setPagina(1);
                            }}
                        >
                            <option value="todos">
                                Todos los diseños
                            </option>

                            <option value="uno">
                                Solo 1 diseño
                            </option>

                            <option value="multiples">
                                Múltiples diseños
                            </option>
                        </select>

                        <button
                            type="button"
                            style={estiloBoton}
                            onClick={limpiarFiltros}
                        >
                            Limpiar filtros
                        </button>
                    </div>

                    {cargando ? (
                        <p style={{ color: "#64748b" }}>
                            Cargando diseños...
                        </p>
                    ) : grupos.length === 0 ? (
                        <div
                            style={{
                                padding: "40px 20px",
                                textAlign: "center",
                                color: "#64748b",
                                border:
                                    "1px dashed #cbd5e1",
                                borderRadius: "14px",
                            }}
                        >
                            No hay diseños que coincidan con
                            los filtros seleccionados.
                        </div>
                    ) : (
                        <>
                            <div className="swa-table-scroll">
                                <table
                                    style={{
                                        width: "100%",
                                        tableLayout:
                                            "fixed",
                                        borderCollapse:
                                            "collapse",
                                    }}
                                >
                                    <colgroup>
                                        <col
                                            style={{
                                                width:
                                                    "10%",
                                            }}
                                        />
                                        <col
                                            style={{
                                                width:
                                                    "26%",
                                            }}
                                        />
                                        <col
                                            style={{
                                                width:
                                                    "20%",
                                            }}
                                        />
                                        <col
                                            style={{
                                                width:
                                                    "14%",
                                            }}
                                        />
                                        <col
                                            style={{
                                                width:
                                                    "30%",
                                            }}
                                        />
                                    </colgroup>

                                    <thead>
                                        <tr>
                                            <th style={encabezadoStyle}>
                                                Proyecto
                                            </th>
                                            <th style={encabezadoStyle}>
                                                Familia
                                            </th>
                                            <th style={encabezadoStyle}>
                                                Arnés
                                            </th>
                                            <th style={encabezadoStyle}>
                                                Diseño
                                            </th>
                                            <th style={encabezadoStyle}>
                                                Disponible
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {familiasPagina.map(
                                            (familia) => {
                                                const abierta =
                                                    familiasAbiertas.includes(
                                                        familia.idFamilia
                                                    );

                                                const total =
                                                    familia.disenos.length;

                                                return [
                                                    <tr
                                                        key={`f-${familia.idFamilia}`}
                                                        style={{
                                                            background:
                                                                "#f8fafc",
                                                            cursor:
                                                                "pointer",
                                                        }}
                                                        onClick={() =>
                                                            alternarFamilia(
                                                                familia.idFamilia
                                                            )
                                                        }
                                                    >
                                                        <td
                                                            style={{
                                                                ...celdaStyle,
                                                                fontWeight:
                                                                    700,
                                                                color:
                                                                    "#0f2f68",
                                                            }}
                                                        >
                                                            <span
                                                                style={{
                                                                    marginRight:
                                                                        "6px",
                                                                }}
                                                            >
                                                                {abierta
                                                                    ? "▾"
                                                                    : "▸"}
                                                            </span>

                                                            {
                                                                familia.proyecto
                                                            }
                                                        </td>

                                                        <td
                                                            style={{
                                                                ...celdaStyle,
                                                                fontWeight:
                                                                    700,
                                                                color:
                                                                    "#0f2f68",
                                                            }}
                                                        >
                                                            {
                                                                familia.familia
                                                            }
                                                        </td>

                                                        <td
                                                            style={
                                                                celdaStyle
                                                            }
                                                        >
                                                            {
                                                                familia.totalArneses
                                                            }{" "}
                                                            arnés
                                                            {familia
                                                                .totalArneses ===
                                                            1
                                                                ? ""
                                                                : "es"}
                                                        </td>

                                                        <td
                                                            style={
                                                                celdaStyle
                                                            }
                                                        >
                                                            {total}{" "}
                                                            diseño
                                                            {total ===
                                                            1
                                                                ? ""
                                                                : "s"}
                                                        </td>

                                                        <td
                                                            style={
                                                                celdaStyle
                                                            }
                                                        >
                                                            <button
                                                                type="button"
                                                                style={
                                                                    estiloBoton
                                                                }
                                                                onClick={(
                                                                    e
                                                                ) => {
                                                                    e.stopPropagation();

                                                                    alternarFamilia(
                                                                        familia.idFamilia
                                                                    );
                                                                }}
                                                            >
                                                                {abierta
                                                                    ? "Ver menos"
                                                                    : "Ver más"}
                                                            </button>
                                                        </td>
                                                    </tr>,

                                                    ...(abierta
                                                        ? familia.disenos.map(
                                                            (diseno) => {
                                                                const visible =
                                                                    diseno.mostrarPlanDiario &&
                                                                    diseno.mostrarMrp;

                                                                return (
                                                                    <tr
                                                                        key={
                                                                            diseno.idArnes
                                                                        }
                                                                    >
                                                                        <td
                                                                            style={{
                                                                                ...celdaStyle,
                                                                                paddingLeft:
                                                                                    "44px",
                                                                                color:
                                                                                    "#94a3b8",
                                                                            }}
                                                                        >
                                                                            ↳
                                                                        </td>

                                                                        <td
                                                                            style={
                                                                                celdaStyle
                                                                            }
                                                                        />

                                                                        <td
                                                                            style={
                                                                                celdaStyle
                                                                            }
                                                                        >
                                                                            {
                                                                                diseno.numeroParteArnes
                                                                            }
                                                                        </td>

                                                                        <td
                                                                            style={
                                                                                celdaStyle
                                                                            }
                                                                        >
                                                                            {
                                                                                diseno.nivelDiseno
                                                                            }
                                                                        </td>

                                                                        <td
                                                                            style={
                                                                                celdaStyle
                                                                            }
                                                                        >
                                                                            <button
                                                                                type="button"
                                                                                disabled={
                                                                                    guardandoId ===
                                                                                    diseno.idArnes
                                                                                }
                                                                                onClick={() =>
                                                                                    cambiarVisibilidad(
                                                                                        diseno
                                                                                    )
                                                                                }
                                                                                style={{
                                                                                    ...estiloBoton,
                                                                                    ...(visible
                                                                                        ? {
                                                                                            background:
                                                                                                "#1d4ed8",
                                                                                            color:
                                                                                                "#ffffff",
                                                                                            border:
                                                                                                "1px solid #1e40af",
                                                                                            boxShadow:
                                                                                                "inset 0 2px 4px rgba(15,23,42,.35)",
                                                                                        }
                                                                                        : {}),
                                                                                    opacity:
                                                                                        guardandoId ===
                                                                                        diseno.idArnes
                                                                                            ? 0.6
                                                                                            : 1,
                                                                                }}
                                                                            >
                                                                                {visible
                                                                                    ? "Desactivar"
                                                                                    : "Activar"}
                                                                            </button>
                                                                        </td>
                                                                    </tr>
                                                                );
                                                            }
                                                        )
                                                        : []),
                                                ];
                                            }
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            <div
                                style={{
                                    display: "flex",
                                    gap: "10px",
                                    alignItems: "center",
                                    justifyContent:
                                        "flex-end",
                                    marginTop: "18px",
                                }}
                            >
                                <span
                                    style={{
                                        color: "#64748b",
                                        fontSize: "14px",
                                    }}
                                >
                                    {(pagina - 1) *
                                        TAMANIO_PAGINA +
                                        1}{" "}
                                    –{" "}
                                    {Math.min(
                                        pagina *
                                            TAMANIO_PAGINA,
                                        grupos.length
                                    )}{" "}
                                    de {grupos.length} familias
                                </span>

                                <button
                                    type="button"
                                    style={{
                                        ...estiloBoton,
                                        opacity:
                                            pagina <= 1
                                                ? 0.5
                                                : 1,
                                        cursor:
                                            pagina <= 1
                                                ? "default"
                                                : "pointer",
                                    }}
                                    disabled={pagina <= 1}
                                    onClick={() =>
                                        setPagina(
                                            (p) =>
                                                Math.max(
                                                    1,
                                                    p - 1
                                                )
                                        )
                                    }
                                >
                                    Anterior
                                </button>

                                <span
                                    style={{
                                        color: "#334155",
                                        fontSize: "14px",
                                        fontWeight: 700,
                                    }}
                                >
                                    {pagina} / {totalPaginas}
                                </span>

                                <button
                                    type="button"
                                    style={{
                                        ...estiloBoton,
                                        opacity:
                                            pagina >=
                                            totalPaginas
                                                ? 0.5
                                                : 1,
                                        cursor:
                                            pagina >=
                                            totalPaginas
                                                ? "default"
                                                : "pointer",
                                    }}
                                    disabled={
                                        pagina >= totalPaginas
                                    }
                                    onClick={() =>
                                        setPagina(
                                            (p) =>
                                                Math.min(
                                                    totalPaginas,
                                                    p + 1
                                                )
                                        )
                                    }
                                >
                                    Siguiente
                                </button>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}

const encabezadoStyle: React.CSSProperties = {
    padding: "14px 18px",
    textAlign: "left",
    fontWeight: 700,
    color: "#0f172a",
    background: "#f1f5f9",
    borderBottom: "2px solid #e2e8f0",
    whiteSpace: "nowrap",
};

const celdaStyle: React.CSSProperties = {
    padding: "12px 18px",
    borderBottom: "1px solid #edf2f7",
    color: "#334155",
    fontSize: "14px",
};