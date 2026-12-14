import {
    useEffect,
    useState,
} from "react";
import { useNavigate } from "react-router-dom";

import { Layout } from "../layouts/app-layout/AppLayout";
import {
    obtenerRegistrosEntrega,
    type FaltanteEntrega,
    type RegistroEntrega,
} from "../services/planDiarioService";
import { obtenerMensajeError } from "../features/surtido-mrp/utils/obtenerMensajeError";
import { SURTIDO_MRP_FILTROS_KEY, SURTIDO_MRP_ESCANEAR_KEY } from "../features/surtido-mrp/utils/filtrosGuardadosSurtidoMrp";
import {
    cardStyle,
    descriptionStyle,
    filterActionsStyle,
    filtersStyle,
    formGroupStyle,
    inputStyle,
    labelStyle,
    pageContainerStyle,
    secondaryButtonStyle,
    titleStyle,
} from "../features/surtido-mrp/styles/surtidoMrp.styles";
import {
    filtersStyleMovil,
} from "../features/surtido-mrp/styles/surtidoMrpPage.styles";

function formatearFecha(fechaIso: string): string {
    if (!fechaIso) {
        return "";
    }

    return fechaIso.slice(0, 10);
}

function formatearFechaHora(fechaIso: string): string {
    const fecha = new Date(fechaIso);

    if (Number.isNaN(fecha.getTime())) {
        return fechaIso;
    }

    const dia = String(fecha.getDate()).padStart(2, "0");
    const mes = String(fecha.getMonth() + 1).padStart(2, "0");
    const hora = String(fecha.getHours()).padStart(2, "0");
    const minutos = String(fecha.getMinutes()).padStart(2, "0");

    return `${dia}/${mes}/${fecha.getFullYear()} ${hora}:${minutos}`;
}

export function BitacoraPage() {
    const navigate = useNavigate();

    const [fecha, setFecha] = useState("");
    const [proyecto, setProyecto] = useState("");
    const [familia, setFamilia] = useState("");
    const [tipo, setTipo] = useState("");

    const [registros, setRegistros] =
        useState<RegistroEntrega[]>([]);
    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState("");

    const [registroFaltantes, setRegistroFaltantes] =
        useState<RegistroEntrega | null>(null);

    const [pagina, setPagina] = useState(1);

    // Mismo responsivo que el filtro del plan diario:
    // en pantallas de hasta 1024px los filtros se
    // expanden/contraen con un boton.
    const [modoMovil, setModoMovil] = useState(
        () =>
            typeof window !== "undefined" &&
            window.matchMedia(
                "(max-width: 1024px)"
            ).matches
    );

    const [filtrosExpandidos, setFiltrosExpandidos] =
        useState(false);

    useEffect(() => {
        const media = window.matchMedia(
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

    const TAMANO_PAGINA = 15;

    const totalPaginas = Math.max(
        1,
        Math.ceil(registros.length / TAMANO_PAGINA)
    );

    const paginaActual = Math.min(pagina, totalPaginas);

    const registrosPaginados = registros.slice(
        (paginaActual - 1) * TAMANO_PAGINA,
        paginaActual * TAMANO_PAGINA
    );

    const consultar = async (
        filtrosConsulta = { fecha, proyecto, familia, tipo }
    ) => {
        try {
            setCargando(true);
            setError("");
            setPagina(1);

            const datos = await obtenerRegistrosEntrega({
                fecha: filtrosConsulta.fecha || undefined,
                proyecto: filtrosConsulta.proyecto.trim() || undefined,
                familia: filtrosConsulta.familia.trim() || undefined,
                tipo: filtrosConsulta.tipo || undefined,
            });

            setRegistros(datos ?? []);
        } catch (errorConsulta) {
            console.error(errorConsulta);
            setRegistros([]);
            setError(
                obtenerMensajeError(
                    errorConsulta,
                    "No se pudieron cargar los registros de entrega."
                )
            );
        } finally {
            setCargando(false);
        }
    };

    useEffect(() => {
        void consultar();
        // Solo al abrir la pagina.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const limpiarFiltros = () => {
        setFecha("");
        setProyecto("");
        setFamilia("");
        setTipo("");

        void consultar({
            fecha: "",
            proyecto: "",
            familia: "",
            tipo: "",
        });
    };

    const abrirFaltantes = (registro: RegistroEntrega) => {
        setRegistroFaltantes(registro);
    };

    const irAlPlanDiario = (registro: RegistroEntrega) => {
        localStorage.setItem(
            SURTIDO_MRP_FILTROS_KEY,
            JSON.stringify({
                fecha: formatearFecha(registro.fechaSurtido),
                proyecto: registro.proyecto,
                familia: registro.familia,
                idArnes: String(registro.idArnes),
                busqueda: "",
                recepcionPics: "",
            })
        );

        navigate("/surtido-mrp");
    };

    const irAEscanearMaterial = (
        registro: RegistroEntrega,
        faltante: FaltanteEntrega
    ) => {
        localStorage.setItem(
            SURTIDO_MRP_ESCANEAR_KEY,
            JSON.stringify({
                numeroParte: faltante.numeroParte,
            })
        );

        irAlPlanDiario(registro);
    };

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

    const estiloGrupoTipo = modoMovil
        ? { ...estiloGrupo, gridColumn: "1 / span 3", gridRow: "2" }
        : estiloGrupo;

    return (
        <Layout>
          <div style={pageContainerStyle}>
            <div style={cardStyle}>
            <h1 style={titleStyle}>Registros de entrega</h1>

            <p style={descriptionStyle}>
                Entregas completas y parciales del plan diario.
            </p>

            {modoMovil && (
                <button
                    type="button"
                    onClick={() =>
                        setFiltrosExpandidos(
                            (actual) => !actual
                        )
                    }
                    style={{
                        ...secondaryButtonStyle,
                        marginBottom: "8px",
                    }}
                >
                    {filtrosExpandidos
                        ? "Ocultar filtros"
                        : "Mostrar filtros"}
                </button>
            )}

            <div
                style={
                    modoMovil
                        ? filtrosExpandidos
                            ? filtersStyleMovil
                            : {
                                  ...filtersStyleMovil,
                                  display: "none" as const,
                              }
                        : filtersStyle
                }
            >
                <div style={estiloGrupoFecha}>
                    <label
                        htmlFor="fechaBitacora"
                        style={estiloLabel}
                    >
                        {modoMovil ? "Fecha" : "Fecha de surtido"}
                    </label>
                    <input
                        id="fechaBitacora"
                        type="date"
                        value={fecha}
                        onChange={(evento) =>
                            setFecha(evento.target.value)
                        }
                        style={estiloInput}
                    />
                </div>

                <div style={estiloGrupoProyecto}>
                    <label
                        htmlFor="proyectoBitacora"
                        style={estiloLabel}
                    >
                        Proyecto
                    </label>
                    <input
                        id="proyectoBitacora"
                        type="text"
                        value={proyecto}
                        onChange={(evento) =>
                            setProyecto(evento.target.value)
                        }
                        placeholder="Todos"
                        style={estiloInput}
                    />
                </div>

                <div style={estiloGrupoFamilia}>
                    <label
                        htmlFor="familiaBitacora"
                        style={estiloLabel}
                    >
                        Familia
                    </label>
                    <input
                        id="familiaBitacora"
                        type="text"
                        value={familia}
                        onChange={(evento) =>
                            setFamilia(evento.target.value)
                        }
                        placeholder="Todas"
                        style={estiloInput}
                    />
                </div>

                <div style={estiloGrupoTipo}>
                    <label
                        htmlFor="tipoBitacora"
                        style={estiloLabel}
                    >
                        Tipo
                    </label>
                    <select
                        id="tipoBitacora"
                        value={tipo}
                        onChange={(evento) =>
                            setTipo(evento.target.value)
                        }
                        style={estiloInput}
                    >
                        <option value="">Todos</option>
                        <option value="COMPLETO">Completa</option>
                        <option value="PARCIAL">Parcial</option>
                    </select>
                </div>

                <div
                    style={
                        modoMovil
                            ? {
                                  ...filterActionsStyle,
                                  gridColumn: "1 / -1",
                                  gap: "8px",
                              }
                            : {
                                  ...filterActionsStyle,
                                  justifyContent: "center",
                                  gap: "8px",
                              }
                    }
                >
                    <button
                        type="button"
                        disabled={cargando}
                        onClick={limpiarFiltros}
                        style={
                            modoMovil
                                ? {
                                      ...secondaryButtonStyle,
                                      flex: "1 1 0",
                                      width: "auto",
                                  }
                                : {
                                      ...secondaryButtonStyle,
                                      width: "auto",
                                      minWidth: "120px",
                                      padding: "8px 20px",
                                  }
                        }
                    >
                        Limpiar
                    </button>

                    <button
                        type="button"
                        disabled={cargando}
                        onClick={() => void consultar()}
                        style={
                            modoMovil
                                ? {
                                      ...botonStyle,
                                      flex: "1 1 0",
                                      minHeight: "34px",
                                      padding: "5px 6px",
                                      fontSize: "11px",
                                  }
                                : {
                                      ...botonStyle,
                                      minHeight: "42px",
                                      padding: "8px 20px",
                                  }
                        }
                    >
                        {cargando ? "Consultando..." : "Consultar"}
                    </button>
                </div>
            </div>

            {error && <p style={errorStyle}>{error}</p>}

            {!cargando && registros.length === 0 && !error && (
                <p>No hay registros de entrega con esos filtros.</p>
            )}

            {registros.length > 0 && (
                <div style={contenedorStyle}>
                    <table style={tablaStyle}>
                        <thead>
                            <tr>
                                <th style={encabezadoStyle}>Fecha surtido</th>
                                <th style={encabezadoStyle}>Proyecto / Familia</th>
                                <th style={encabezadoStyle}>Arnés</th>
                                <th style={encabezadoStyle}>Tipo</th>
                                <th style={encabezadoStyle}>Avance</th>
                                <th style={encabezadoStyle}>Faltantes</th>
                                <th style={encabezadoStyle}>Registró</th>
                                <th style={encabezadoStyle}>Fecha registro</th>
                                <th style={encabezadoStyle}>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {registrosPaginados.map((registro) => {
                                const esParcial =
                                    registro.tipo?.toUpperCase() ===
                                    "PARCIAL";

                                return (
                                    <tr
                                        key={registro.idCompletado}
                                            onClick={() => {
                                                if (registro.faltantes.length > 0) {
                                                    abrirFaltantes(
                                                        registro
                                                    );
                                                }
                                            }}
                                            style={{
                                                cursor:
                                                    registro.faltantes.length > 0
                                                        ? "pointer"
                                                        : "default",
                                            }}
                                        >
                                            <td style={celdaStyle}>
                                                {formatearFecha(
                                                    registro.fechaSurtido
                                                )}
                                            </td>
                                            <td style={celdaStyle}>
                                                {registro.proyecto} / {registro.familia}
                                            </td>
                                            <td style={celdaStyle}>
                                                {registro.numeroArnes}
                                            </td>
                                            <td style={celdaStyle}>
                                                <span
                                                    style={{
                                                        ...badgeStyle,
                                                        background: esParcial
                                                            ? "#fef3c7"
                                                            : "#dcfce7",
                                                        color: esParcial
                                                            ? "#92400e"
                                                            : "#166534",
                                                    }}
                                                >
                                                    {esParcial
                                                        ? "PARCIAL"
                                                        : "COMPLETA"}
                                                </span>
                                            </td>
                                            <td style={celdaStyle}>
                                                {registro.materialesCompletados} de{" "}
                                                {registro.materialesTotales} (
                                                {Number(
                                                    registro.porcentajeCompletado ?? 0
                                                ).toLocaleString("es-MX", {
                                                    maximumFractionDigits: 2,
                                                })}
                                                %)
                                            </td>
                                            <td style={celdaStyle}>
                                                {registro.faltantes.length > 0 ? (
                                                    <button
                                                        type="button"
                                                        onClick={(evento) => {
                                                            evento.stopPropagation();
                                                            abrirFaltantes(
                                                                registro
                                                            );
                                                        }}
                                                        style={botonLinkStyle}
                                                    >
                                                        Ver{" "}
                                                        {registro.faltantes.length} faltante(s)
                                                    </button>
                                                ) : (
                                                    "—"
                                                )}
                                            </td>
                                            <td style={celdaStyle}>
                                                {registro.nombreUsuario || registro.idUsuario}
                                            </td>
                                            <td style={celdaStyle}>
                                                {formatearFechaHora(
                                                    registro.fechaCompletado
                                                )}
                                            </td>
                                            <td style={celdaStyle}>
                                                <button
                                                    type="button"
                                                    onClick={(evento) => {
                                                        evento.stopPropagation();
                                                        irAlPlanDiario(registro);
                                                    }}
                                                    style={{
                                                        ...botonStyle,
                                                        padding: "6px 10px",
                                                        fontSize: "12px",
                                                        whiteSpace: "nowrap",
                                                    }}
                                                >
                                                    Ir al plan diario
                                                </button>
                                            </td>
                                        </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            {registros.length > 0 && (
                <div style={paginacionStyle}>
                    <span>
                        Mostrando {registrosPaginados.length} de{" "}
                        {registros.length} registros
                    </span>

                    <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <button
                            type="button"
                            disabled={paginaActual === 1}
                            style={{
                                ...botonPaginaStyle,
                                opacity: paginaActual === 1 ? 0.5 : 1,
                            }}
                            onClick={() =>
                                setPagina((actual) =>
                                    Math.max(1, actual - 1)
                                )
                            }
                        >
                            Anterior
                        </button>

                        <span>
                            {paginaActual} / {totalPaginas}
                        </span>

                        <button
                            type="button"
                            disabled={paginaActual === totalPaginas}
                            style={{
                                ...botonPaginaStyle,
                                opacity:
                                    paginaActual === totalPaginas ? 0.5 : 1,
                            }}
                            onClick={() =>
                                setPagina((actual) =>
                                    Math.min(totalPaginas, actual + 1)
                                )
                            }
                        >
                            Siguiente
                        </button>
                    </span>
                </div>
            )}

            {registroFaltantes && (
                <div
                    style={modalOverlayStyle}
                    onClick={() => setRegistroFaltantes(null)}
                >
                    <div
                        style={modalPanelStyle}
                        role="dialog"
                        aria-modal="true"
                        aria-label="Materiales faltantes"
                        onClick={(evento) =>
                            evento.stopPropagation()
                        }
                    >
                        <div style={modalEncabezadoStyle}>
                            <div>
                                <div style={modalTituloStyle}>
                                    Materiales faltantes ·{" "}
                                    {registroFaltantes.numeroArnes}
                                </div>
                                <div style={modalSubtituloStyle}>
                                    {formatearFecha(
                                        registroFaltantes.fechaSurtido
                                    )}{" "}
                                    · {registroFaltantes.proyecto} /{" "}
                                    {registroFaltantes.familia} ·{" "}
                                    {registroFaltantes.materialesCompletados} de{" "}
                                    {registroFaltantes.materialesTotales} ·{" "}
                                    {registroFaltantes.faltantes.length} faltante(s)
                                    {registroFaltantes.faltantes.some(
                                        (faltante) => faltante.agotado
                                    ) && (
                                        <>
                                            {" "}·{" "}
                                            {
                                                registroFaltantes.faltantes.filter(
                                                    (faltante) =>
                                                        faltante.agotado
                                                ).length
                                            }{" "}
                                            agotado(s)
                                        </>
                                    )}
                                </div>
                            </div>

                            <button
                                type="button"
                                style={botonPaginaStyle}
                                onClick={() =>
                                    setRegistroFaltantes(null)
                                }
                            >
                                Cerrar
                            </button>
                        </div>

                        <div style={modalListaStyle}>
                            {registroFaltantes.faltantes.map(
                                (faltante, indice) => (
                                    <div
                                        key={`${faltante.numeroParte}-${indice}`}
                                        title="Escanear material en el plan diario"
                                        onClick={() =>
                                            irAEscanearMaterial(
                                                registroFaltantes,
                                                faltante
                                            )
                                        }
                                        style={modalFaltanteStyle}
                                    >
                                        <div>
                                            <strong
                                                style={
                                                    modalFaltanteNumeroStyle
                                                }
                                            >
                                                {faltante.numeroParte}
                                            </strong>{" "}
                                            {faltante.agotado && (
                                                <span
                                                    style={
                                                        badgeAgotadoStyle
                                                    }
                                                >
                                                    AGOTADO
                                                </span>
                                            )}{" "}
                                            {faltante.descripcion}
                                        </div>

                                        <span style={cantidadColumnaStyle}>
                                            Plan{" "}
                                            <strong
                                                style={valorCantidadStyle}
                                            >
                                                {faltante.planDiario}
                                            </strong>
                                        </span>

                                        <span style={cantidadColumnaStyle}>
                                            Entregado{" "}
                                            <strong
                                                style={valorCantidadStyle}
                                            >
                                                {faltante.entregado}
                                            </strong>
                                        </span>

                                        <span style={faltaColumnaStyle}>
                                            Falta{" "}
                                            <strong
                                                style={valorCantidadStyle}
                                            >
                                                {faltante.pendiente}
                                            </strong>
                                        </span>
                                    </div>
                                )
                            )}

                            {registroFaltantes.faltantes.length ===
                                0 && <p>Sin faltantes.</p>}
                        </div>
                    </div>
                </div>
            )}
            </div>
          </div>
        </Layout>
    );
}

const botonStyle = {
    padding: "8px 16px",
    borderRadius: "8px",
    border: "1px solid #17335f",
    background: "#17335f",
    color: "#ffffff",
    fontWeight: 700,
    cursor: "pointer",
} as const;

const errorStyle = {
    color: "#b91c1c",
    fontWeight: 700,
} as const;

const contenedorStyle = {
    overflowX: "auto",
    border: "1px solid #dbe3ee",
    borderRadius: "12px",
} as const;

const tablaStyle = {
    width: "100%",
    borderCollapse: "collapse",
    minWidth: "820px",
} as const;

const encabezadoStyle = {
    padding: "10px 12px",
    background: "#17335f",
    color: "#ffffff",
    fontSize: "13px",
    textAlign: "left" as const,
} as const;

const celdaStyle = {
    padding: "10px 12px",
    borderTop: "1px solid #e2e8f0",
    fontSize: "13px",
    verticalAlign: "top" as const,
} as const;

const badgeStyle = {
    display: "inline-block",
    padding: "2px 10px",
    borderRadius: "999px",
    fontWeight: 700,
    fontSize: "12px",
} as const;

const botonLinkStyle = {
    background: "none",
    border: "none",
    color: "#1d4ed8",
    fontWeight: 700,
    cursor: "pointer",
    padding: 0,
} as const;

const modalOverlayStyle = {
    position: "fixed",
    inset: 0,
    background: "rgba(15, 23, 42, 0.55)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "16px",
    zIndex: 1000,
} as const;

const modalPanelStyle = {
    background: "#ffffff",
    borderRadius: "14px",
    padding: "20px",
    width: "100%",
    maxWidth: "720px",
    maxHeight: "90vh",
    overflowY: "auto",
    boxShadow: "0 20px 50px rgba(15, 23, 42, 0.35)",
} as const;

const modalEncabezadoStyle = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: "12px",
    marginBottom: "12px",
} as const;

const modalTituloStyle = {
    fontSize: "16px",
    fontWeight: 800,
    color: "#17335f",
} as const;

const modalSubtituloStyle = {
    fontSize: "13px",
    color: "#64748b",
    marginTop: "2px",
} as const;

const modalListaStyle = {
    display: "flex",
    flexDirection: "column" as const,
    gap: "4px",
    fontSize: "13px",
    lineHeight: 1.5,
} as const;

const modalFaltanteStyle = {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr) 92px 118px 92px",
    alignItems: "center",
    gap: "6px",
    padding: "6px 10px",
    background: "#e2e8f0",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    fontSize: "15px",
    lineHeight: 1.4,
    color: "#1e293b",
    cursor: "pointer",
} as const;

const cantidadColumnaStyle = {
    textAlign: "right" as const,
    whiteSpace: "nowrap" as const,
} as const;

const faltaColumnaStyle = {
    textAlign: "right" as const,
    whiteSpace: "nowrap" as const,
    color: "#b91c1c",
} as const;

const modalFaltanteNumeroStyle = {
    color: "#102957",
    fontSize: "16px",
} as const;

const valorCantidadStyle = {
    fontSize: "17px",
    fontWeight: 600,
} as const;

const badgeAgotadoStyle = {
    display: "inline-block",
    padding: "1px 7px",
    borderRadius: "999px",
    background: "#dc2626",
    color: "#ffffff",
    fontSize: "11px",
    fontWeight: 800,
    verticalAlign: "middle" as const,
} as const;

const paginacionStyle = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap" as const,
    gap: "12px",
    marginTop: "12px",
    color: "#475569",
    fontSize: "13px",
    fontWeight: 600,
} as const;

const botonPaginaStyle = {
    padding: "8px 14px",
    borderRadius: "8px",
    border: "1px solid #cbd5e1",
    background: "#ffffff",
    color: "#17335f",
    fontWeight: 700,
    cursor: "pointer",
} as const;
