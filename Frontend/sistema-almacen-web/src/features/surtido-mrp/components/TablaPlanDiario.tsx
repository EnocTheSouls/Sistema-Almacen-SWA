import {
    useEffect,
    useMemo,
    useState,
} from "react";

import type {
    MaterialPlanDiario,
} from "../../../services/planDiarioService";

type TablaPlanDiarioProps = {
    materiales:
    MaterialPlanDiario[];

    materialSeleccionado:
    MaterialPlanDiario | null;

    cargando: boolean;

    modoPruebaAdministrador: boolean;

    onSeleccionar: (
        material: MaterialPlanDiario
    ) => void;
};
const TAMANO_PAGINA = 15;

const esMaterialTape = (
    material: MaterialPlanDiario
) =>
    material.esTape === true;



const formatearCantidad = (
    cantidad: number,
    material: MaterialPlanDiario
) => {
    const valor =
        Math.round(
            cantidad
        ).toLocaleString(
            "es-MX",
            {
                maximumFractionDigits: 0,
            }
        );

    return esMaterialTape(material)
        ? `${valor} m`
        : valor;
};

export function TablaPlanDiario({
    materiales,
    materialSeleccionado,
    cargando,
    modoPruebaAdministrador,
    onSeleccionar,
}: TablaPlanDiarioProps) {
    const [
        pagina,
        setPagina,
    ] = useState(1);

    const totalPaginas =
        Math.max(
            1,
            Math.ceil(
                materiales.length /
                TAMANO_PAGINA
            )
        );

    const materialesPaginados =
        useMemo(() => {
            const inicio =
                (pagina - 1) *
                TAMANO_PAGINA;

            return materiales.slice(
                inicio,
                inicio + TAMANO_PAGINA
            );
        }, [
            materiales,
            pagina,
        ]);

    const primerMaterialAtendible =
        useMemo(
            () =>
                materiales.find(
                    (material) =>
                        material.pendiente > 0 &&
                        !material.sinKitPics &&
                        !material.pospuesto
                ) ?? null,
            [
                materiales,
            ]
        );

    useEffect(() => {
        setPagina(1);
    }, [
        materiales.length,
    ]);

    // Muestra automáticamente la página
    // que contiene el material seleccionado.
    useEffect(() => {
        if (!materialSeleccionado) {
            return;
        }

        const indice =
            materiales.findIndex(
                (material) =>
                    material.idBomDetalle ===
                    materialSeleccionado.idBomDetalle
            );

        if (indice < 0) {
            return;
        }

        setPagina(
            Math.floor(
                indice /
                TAMANO_PAGINA
            ) + 1
        );
    }, [
        materialSeleccionado,
        materiales,
    ]);

    if (cargando) {
        return (
            <p style={mensajeStyle}>
                Cargando plan diario...
            </p>
        );
    }

    if (materiales.length === 0) {
        return (
            <p style={mensajeStyle}>
                No hay materiales para la
                selección actual.
            </p>
        );
    }

    return (
        <section style={seccionStyle}>
            <div style={resumenTablaStyle}>
                <span>
                    Mostrando{" "}
                    <strong>
                        {
                            materialesPaginados
                                .length
                        }
                    </strong>{" "}
                    de{" "}
                    <strong>
                        {materiales.length}
                    </strong>{" "}
                    materiales
                </span>

                <span>
                    Página{" "}
                    <strong>
                        {pagina}
                    </strong>{" "}
                    de{" "}
                    <strong>
                        {totalPaginas}
                    </strong>
                </span>
            </div>

            <div style={contenedorStyle}>
                <table style={tablaStyle}>
                    <thead>
                        <tr>
                            <th style={textoEncabezadoStyle}>
                                Material No.
                            </th>

                            <th style={textoEncabezadoStyle}>
                                Material Name
                            </th>

                            <th style={numeroEncabezadoStyle}>
                                Plan diario
                            </th>

                            <th style={numeroEncabezadoStyle}>
                                Entregado
                            </th>

                            <th style={numeroEncabezadoStyle}>
                                Pendiente
                            </th>

                            <th style={numeroEncabezadoStyle}>
                                Excedente
                            </th>

                            <th style={centroEncabezadoStyle}>
                                Estado
                            </th>

                            <th style={centroEncabezadoStyle}>
                            </th>
                        </tr>
                    </thead>

                    <tbody>
                        {materialesPaginados.map(
                            (material) => {
                                const completado =
                                    material.pendiente <= 0;

                                const sinKitPics =
                                    material.sinKitPics;

                                const pospuesto =
                                    material.pospuesto === true;

                                const posposicionPendiente =
                                    material.posposicionPendiente === true;

                                const enSurtido =
                                    !completado &&
                                    !sinKitPics &&
                                    !pospuesto &&
                                    material.consumido > 0;

                                const esMaterialActual =
                                    primerMaterialAtendible
                                        ?.idBomDetalle ===
                                    material.idBomDetalle;

                                const tape = esMaterialTape(material);

                                const seleccionado =
                                    materialSeleccionado
                                        ?.idBomDetalle ===
                                    material.idBomDetalle;

                                const bloqueado =
                                    !modoPruebaAdministrador &&
                                    !sinKitPics &&
                                    !pospuesto &&
                                    !esMaterialActual &&
                                    material.pendiente > 0;

                                const puedeAbrir =
                                    modoPruebaAdministrador
                                        ? !material.pospuesto
                                        : !bloqueado &&
                                        !pospuesto &&
                                        !posposicionPendiente;



                                const estado =
                                    completado
                                        ? "COMPLETADO"
                                        : pospuesto
                                            ? "POSPUESTO"
                                            : posposicionPendiente
                                                ? "POR AUTORIZAR"
                                                : sinKitPics
                                                    ? "AGOTADO"
                                                    : enSurtido
                                                        ? "EN SURTIDO"
                                                        : esMaterialActual
                                                            ? "ACTUAL"
                                                            : "PENDIENTE";





                                return (
                                    <tr
                                        key={
                                            material.idBomDetalle
                                        }
                                        style={{
                                            background:
                                                seleccionado
                                                    ? "#eff6ff"
                                                    : "#ffffff",

                                            boxShadow:
                                                seleccionado
                                                    ? "inset 4px 0 0 #2563eb"
                                                    : "none",
                                        }}
                                    >
                                        <td
                                            style={
                                                textoCeldaStyle
                                            }
                                        >
                                            <strong>
                                                {
                                                    material.numeroParte
                                                }
                                            </strong>
                                        </td>

                                        <td
                                            style={
                                                textoCeldaStyle
                                            }
                                        >
                                            {
                                                material.descripcion
                                            }
                                        </td>

                                        <td
                                            style={
                                                numeroCeldaStyle
                                            }
                                        >
                                            {formatearCantidad(
                                                material.planDiario,
                                                material
                                            )}
                                        </td>

                                        <td
                                            style={
                                                numeroCeldaStyle
                                            }
                                        >
                                            {formatearCantidad(
                                                material.consumido,
                                                material
                                            )}
                                        </td>
                                        <td
                                            style={
                                                numeroCeldaStyle
                                            }
                                        >
                                            {formatearCantidad(
                                                material.pendiente,
                                                material
                                            )}
                                        </td>

                                        <td
                                            style={
                                                numeroCeldaStyle
                                            }
                                        >
                                            {formatearCantidad(
                                                material.enLinea,
                                                material
                                            )}
                                        </td>

                                        <td
                                            style={
                                                centroCeldaStyle
                                            }
                                        >


                                            <span
                                                style={{
                                                    ...estadoStyle,

                                                    background:
                                                        completado
                                                            ? "#dcfce7"
                                                            : pospuesto
                                                                ? "#ede9fe"
                                                                : posposicionPendiente
                                                                    ? "#dbeafe"
                                                                    : sinKitPics
                                                                        ? "#ffedd5"
                                                                        : enSurtido
                                                                            ? "#fef3c7"
                                                                            : esMaterialActual
                                                                                ? "#dcfce7"
                                                                                : "#e2e8f0",

                                                    color:
                                                        completado
                                                            ? "#166534"
                                                            : pospuesto
                                                                ? "#6d28d9"
                                                                : posposicionPendiente
                                                                    ? "#1d4ed8"
                                                                    : sinKitPics
                                                                        ? "#9a3412"
                                                                        : enSurtido
                                                                            ? "#92400e"
                                                                            : esMaterialActual
                                                                                ? "#166534"
                                                                                : "#475569",
                                                }}
                                            >
                                                {estado}
                                            </span>
                                        </td>

                                        <td
                                            style={
                                                centroCeldaStyle
                                            }
                                        >
                                            <button
                                                type="button"
                                                disabled={!puedeAbrir}
                                                onClick={() => {
                                                    if (!puedeAbrir) {
                                                        return;
                                                    }

                                                    onSeleccionar(
                                                        material
                                                    );
                                                }}
                                                style={{
                                                    ...botonStyle,

                                                    background:
                                                        seleccionado
                                                            ? "#2563eb"
                                                            : esMaterialActual
                                                                ? "#16a34a"
                                                                : modoPruebaAdministrador &&
                                                                    puedeAbrir
                                                                    ? "#99989bb9"
                                                                    : "#000000",

                                                    color:
                                                        seleccionado ||
                                                            esMaterialActual ||
                                                            (
                                                                modoPruebaAdministrador &&
                                                                puedeAbrir
                                                            )
                                                            ? "#ffffff"
                                                            : "#94a3b8",

                                                    borderColor:
                                                        esMaterialActual
                                                            ? "#16a34a"
                                                            : modoPruebaAdministrador &&
                                                                puedeAbrir
                                                                ? "#f7f7f7"
                                                                : "#93c5fd",

                                                    cursor:
                                                        puedeAbrir
                                                            ? "pointer"
                                                            : "not-allowed",

                                                    opacity:
                                                        puedeAbrir
                                                            ? 1
                                                            : 0.65,
                                                }}
                                            >
                                                {completado
                                                    ? "Ver detalles"
                                                    : pospuesto
                                                        ? "Pospuesto"
                                                        : posposicionPendiente &&
                                                            !modoPruebaAdministrador
                                                            ? "Por autorizar"
                                                            : seleccionado
                                                                ? tape
                                                                    ? "Tape abierto"
                                                                    : "Abierto"
                                                                : esMaterialActual
                                                                    ? tape
                                                                        ? "Surtir Tape"
                                                                        : "Escanear"
                                                                    : modoPruebaAdministrador
                                                                        ? tape
                                                                            ? "Capturar Tape"
                                                                            : "Capturar"
                                                                        : sinKitPics
                                                                            ? "Agotado"
                                                                            : "Bloqueado"}
                                            </button>
                                        </td>
                                    </tr>
                                );
                            }
                        )}
                    </tbody>
                </table>
            </div>

            {totalPaginas > 1 && (
                <div style={paginacionStyle}>
                    <button
                        type="button"
                        disabled={pagina === 1}
                        style={{
                            ...botonPaginaStyle,
                            opacity:
                                pagina === 1
                                    ? 0.5
                                    : 1,
                        }}
                        onClick={() => {
                            setPagina(
                                (paginaActual) =>
                                    Math.max(
                                        1,
                                        paginaActual - 1
                                    )
                            );
                        }}
                    >
                        Anterior
                    </button>

                    <span style={paginaActualStyle}>
                        {pagina} / {totalPaginas}
                    </span>

                    <button
                        type="button"
                        disabled={
                            pagina ===
                            totalPaginas
                        }
                        style={{
                            ...botonPaginaStyle,
                            opacity:
                                pagina ===
                                    totalPaginas
                                    ? 0.5
                                    : 1,
                        }}
                        onClick={() => {
                            setPagina(
                                (paginaActual) =>
                                    Math.min(
                                        totalPaginas,
                                        paginaActual + 1
                                    )
                            );
                        }}
                    >
                        Siguiente
                    </button>
                </div>
            )}
        </section>
    );
}

const seccionStyle = {
    marginTop: "20px",
} as const;

const resumenTablaStyle = {
    display: "flex",
    justifyContent: "space-between",
    gap: "12px",
    flexWrap: "wrap",
    marginBottom: "8px",
    color: "#64748b",
    fontSize: "13px",
} as const;

const contenedorStyle = {
    overflowX: "auto",
    border: "1px solid #dbe3ee",
    borderRadius: "12px",
} as const;

const tablaStyle = {
    width: "100%",
    borderCollapse: "collapse",
    tableLayout: "fixed",
    minWidth: "1050px",
} as const;

const encabezadoBaseStyle = {
    padding: "12px",
    background: "#17335f",
    color: "#ffffff",
    fontSize: "13px",
    verticalAlign: "middle",
} as const;

const textoEncabezadoStyle = {
    ...encabezadoBaseStyle,
    textAlign: "left",
} as const;

const numeroEncabezadoStyle = {
    ...encabezadoBaseStyle,
    textAlign: "right",
} as const;

const centroEncabezadoStyle = {
    ...encabezadoBaseStyle,
    textAlign: "center",
} as const;

const celdaBaseStyle = {
    padding: "7px 12px",
    borderBottom: "1px solid #e2e8f0",
    color: "#334155",
    verticalAlign: "middle",
} as const;

const textoCeldaStyle = {
    ...celdaBaseStyle,
    textAlign: "left",
} as const;

const numeroCeldaStyle = {
    ...celdaBaseStyle,
    textAlign: "right",
    fontVariantNumeric: "tabular-nums",
} as const;

const centroCeldaStyle = {
    ...celdaBaseStyle,
    textAlign: "center",
} as const;

const estadoStyle = {
    display: "inline-flex",
    justifyContent: "center",
    minWidth: "88px",
    padding: "5px 9px",
    borderRadius: "999px",
    fontSize: "11px",
    fontWeight: 800,
} as const;

const botonStyle = {
    minWidth: "96px",
    padding: "7px 11px",
    border: "1px solid #93c5fd",
    borderRadius: "8px",
    fontWeight: 700,
    cursor: "pointer",
} as const;

const paginacionStyle = {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    gap: "12px",
    marginTop: "14px",
} as const;

const botonPaginaStyle = {
    minWidth: "100px",
    padding: "8px 14px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    background: "#ffffff",
    color: "#17335f",
    fontWeight: 700,
    cursor: "pointer",
} as const;

const paginaActualStyle = {
    minWidth: "70px",
    textAlign: "center",
    color: "#475569",
    fontWeight: 700,
} as const;

const mensajeStyle = {
    marginTop: "20px",
    padding: "18px",
    textAlign: "center",
    color: "#64748b",
} as const;