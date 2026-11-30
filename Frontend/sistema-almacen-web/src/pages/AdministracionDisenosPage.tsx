import { apiClient }
    from "../api/apiClient";

import { useEffect, useMemo, useState }
    from "react";

import {
    obtenerArnesesAdministracion
} from "../services/administracionDisenosService";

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

interface ArnesGrupo {
    numeroParte: string;
    disenos: Arnes[];
}

interface FamiliaGrupo {
    idFamilia: number;
    proyecto: string;
    familia: string;
    arneses: ArnesGrupo[];
    totalDisenos: number;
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

const estiloChip: React.CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    height: "30px",
    padding: "0 12px",
    borderRadius: "999px",
    fontSize: "13px",
    fontWeight: 700,
};

export function AdministracionDisenosPage() {
    const [arneses, setArneses] = useState<Arnes[]>([]);
    const [cargando, setCargando] = useState(true);
    const [guardandoId, setGuardandoId] = useState<number | null>(null);
    const [mensajeError, setMensajeError] = useState("");

    const [filtro, setFiltro] = useState("");
    const [filtroProyecto, setFiltroProyecto] = useState("");
    const [filtroFamilia, setFiltroFamilia] = useState("");
    const [filtroDisenos, setFiltroDisenos] = useState("todos");

    const [pagina, setPagina] = useState(1);
    const [familiasAbiertas, setFamiliasAbiertas] = useState<number[]>([]);
    const [arnesesAbiertos, setArnesesAbiertos] = useState<string[]>([]);

    async function cargar() {
        setCargando(true);
        setMensajeError("");

        try {
            const data = await obtenerArnesesAdministracion();
            setArneses(data);
        } catch (error: any) {
            setMensajeError(
                error?.response?.data?.mensaje ??
                "No fue posible cargar los diseños."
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
            } catch (error: any) {
                if (activo) {
                    setMensajeError(
                        error?.response?.data?.mensaje ??
                        "No fue posible cargar los diseños."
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
        } catch (error: any) {
            setMensajeError(
                error?.response?.data?.mensaje ??
                "No fue posible actualizar el diseño."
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
                !filtroProyecto ||
                arnes.nombreProyecto === filtroProyecto;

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
                    arneses: [],
                    totalDisenos: 0,
                };

                mapa.set(arnes.idFamilia, familia);
            }

            let arnesGrupo =
                familia.arneses.find(
                    (a) =>
                        a.numeroParte ===
                        arnes.numeroParteArnes
                );

            if (!arnesGrupo) {
                arnesGrupo = {
                    numeroParte: arnes.numeroParteArnes,
                    disenos: [],
                };

                familia.arneses.push(arnesGrupo);
            }

            arnesGrupo.disenos.push(arnes);
            familia.totalDisenos += 1;
        }

        return [...mapa.values()].sort(
            (a, b) =>
                a.proyecto.localeCompare(b.proyecto) ||
                a.familia.localeCompare(b.familia)
        );
    }, [
        arneses,
        filtro,
        filtroProyecto,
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

    function alternarArnes(numeroParte: string) {
        setArnesesAbiertos((previos) =>
            previos.includes(numeroParte)
                ? previos.filter((p) => p !== numeroParte)
                : [...previos, numeroParte]
        );
    }

    function limpiarFiltros() {
        setFiltro("");
        setFiltroProyecto("");
        setFiltroFamilia("");
        setFiltroDisenos("todos");
        setPagina(1);
    }

    function resumen(disenos: Arnes[]) {
        const visibles =
            disenos.filter(
                (d) => d.mostrarPlanDiario && d.mostrarMrp
            ).length;

        return { visibles, total: disenos.length };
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

                        <select
                            style={estiloFiltro}
                            value={filtroProyecto}
                            onChange={(e) => {
                                setFiltroProyecto(
                                    e.target.value
                                );
                                setPagina(1);
                            }}
                        >
                            <option value="">
                                Todos los proyectos
                            </option>

                            {proyectos.map((proyecto) => (
                                <option
                                    key={proyecto}
                                    value={proyecto}
                                >
                                    {proyecto}
                                </option>
                            ))}
                        </select>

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
                                        borderCollapse:
                                            "collapse",
                                    }}
                                >
                                    <thead>
                                        <tr>
                                            <th style={encabezadoStyle}>
                                                Proyecto / Familia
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

                                                const todos =
                                                    resumen(
                                                        familia.arneses.flatMap(
                                                            (a) =>
                                                                a.disenos
                                                        )
                                                    );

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
                                                            {abierta
                                                                ? "▾"
                                                                : "▸"}{" "}
                                                            {
                                                                familia.proyecto
                                                            }
                                                            {" · "}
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
                                                                familia.arneses
                                                                    .length
                                                            }{" "}
                                                            arnés
                                                            {familia
                                                                .arneses
                                                                .length ===
                                                            1
                                                                ? ""
                                                                : "es"}
                                                        </td>

                                                        <td
                                                            style={
                                                                celdaStyle
                                                            }
                                                        >
                                                            {
                                                                familia.totalDisenos
                                                            }{" "}
                                                            diseño
                                                            {familia
                                                                .totalDisenos ===
                                                            1
                                                                ? ""
                                                                : "s"}
                                                        </td>

                                                        <td
                                                            style={
                                                                celdaStyle
                                                            }
                                                        >
                                                            <span
                                                                style={{
                                                                    ...estiloChip,
                                                                    background:
                                                                        todos.visibles ===
                                                                        todos.total
                                                                            ? "#dcfce7"
                                                                            : "#f1f5f9",
                                                                    color:
                                                                        todos.visibles ===
                                                                        todos.total
                                                                            ? "#166534"
                                                                            : "#475569",
                                                                }}
                                                            >
                                                                {
                                                                    todos.visibles
                                                                }{" "}
                                                                de{" "}
                                                                {
                                                                    todos.total
                                                                }{" "}
                                                                visibles
                                                            </span>
                                                        </td>
                                                    </tr>,

                                                    ...(abierta
                                                        ? familia.arneses.map(
                                                            (arnesGrupo) => {
                                                                const arnesAbierto =
                                                                    arnesesAbiertos.includes(
                                                                        arnesGrupo.numeroParte
                                                                    );

                                                                const r =
                                                                    resumen(
                                                                        arnesGrupo.disenos
                                                                    );

                                                                return [
                                                                    <tr
                                                                        key={`a-${familia.idFamilia}-${arnesGrupo.numeroParte}`}
                                                                        style={{
                                                                            cursor:
                                                                                "pointer",
                                                                        }}
                                                                        onClick={() =>
                                                                            alternarArnes(
                                                                                arnesGrupo.numeroParte
                                                                            )
                                                                        }
                                                                    >
                                                                        <td
                                                                            style={{
                                                                                ...celdaStyle,
                                                                                paddingLeft:
                                                                                    "44px",
                                                                            }}
                                                                        >
                                                                            {arnesAbierto
                                                                                ? "▾"
                                                                                : "▸"}
                                                                        </td>

                                                                        <td
                                                                            style={{
                                                                                ...celdaStyle,
                                                                                fontWeight:
                                                                                    700,
                                                                            }}
                                                                        >
                                                                            {
                                                                                arnesGrupo.numeroParte
                                                                            }
                                                                        </td>

                                                                        <td
                                                                            style={
                                                                                celdaStyle
                                                                            }
                                                                        >
                                                                            {
                                                                                arnesGrupo
                                                                                    .disenos
                                                                                    .length
                                                                            }{" "}
                                                                            diseño
                                                                            {arnesGrupo
                                                                                .disenos
                                                                                .length ===
                                                                            1
                                                                                ? ""
                                                                                : "s"}
                                                                        </td>

                                                                        <td
                                                                            style={
                                                                                celdaStyle
                                                                            }
                                                                        >
                                                                            <span
                                                                                style={{
                                                                                    ...estiloChip,
                                                                                    background:
                                                                                        r.visibles ===
                                                                                        r.total
                                                                                            ? "#dcfce7"
                                                                                            : "#f1f5f9",
                                                                                    color:
                                                                                        r.visibles ===
                                                                                        r.total
                                                                                            ? "#166534"
                                                                                            : "#475569",
                                                                                }}
                                                                            >
                                                                                {
                                                                                    r.visibles
                                                                                }{" "}
                                                                                de{" "}
                                                                                {
                                                                                    r.total
                                                                                }{" "}
                                                                                visibles
                                                                            </span>
                                                                        </td>
                                                                    </tr>,

                                                                    ...(arnesAbierto
                                                                        ? arnesGrupo.disenos.map(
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
                                                                                                    "88px",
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
                                                                                            <div
                                                                                                style={{
                                                                                                    display:
                                                                                                        "flex",
                                                                                                    gap:
                                                                                                        "10px",
                                                                                                    alignItems:
                                                                                                        "center",
                                                                                                }}
                                                                                            >
                                                                                                <span
                                                                                                    style={{
                                                                                                        ...estiloChip,
                                                                                                        background:
                                                                                                            visible
                                                                                                                ? "#dcfce7"
                                                                                                                : "#f1f5f9",
                                                                                                        color:
                                                                                                            visible
                                                                                                                ? "#166534"
                                                                                                                : "#475569",
                                                                                                    }}
                                                                                                >
                                                                                                    {visible
                                                                                                        ? "Visible"
                                                                                                        : "Oculto"}
                                                                                                </span>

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
                                                                                            </div>
                                                                                        </td>
                                                                                    </tr>
                                                                                );
                                                                            }
                                                                        )
                                                                        : []),
                                                                ];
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
                                    {grupos.length === 0
                                        ? 0
                                        : (pagina - 1) *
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