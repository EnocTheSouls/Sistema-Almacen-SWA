import {
    useEffect,
    useMemo,
    useState,
} from "react";

import type {
    MaterialSecuenciaSurtido,
    SecuenciaSurtidoMrp,
} from "../../../services/surtidoMrpService";

const ELEMENTOS_POR_PAGINA = 10;

interface ListaSecuenciaSurtidoProps {
    secuencia:
    SecuenciaSurtidoMrp | null;

    cargando: boolean;
    error: string;
}

// Muestra la secuencia obligatoria
// con paginación independiente.
export function ListaSecuenciaSurtido({
    secuencia,
    cargando,
    error,
}: ListaSecuenciaSurtidoProps) {
    const [
        paginaActual,
        setPaginaActual,
    ] = useState(1);

    const items =
        secuencia?.items ?? [];

    const totalPaginas =
        Math.max(
            1,
            Math.ceil(
                items.length /
                ELEMENTOS_POR_PAGINA
            )
        );

    const itemsPaginados =
        useMemo(() => {
            const inicio =
                (
                    paginaActual - 1
                ) * ELEMENTOS_POR_PAGINA;

            return items.slice(
                inicio,
                inicio +
                ELEMENTOS_POR_PAGINA
            );
        }, [
            items,
            paginaActual,
        ]);

    useEffect(() => {
        setPaginaActual(1);
    }, [
        secuencia?.fecha,
        secuencia?.proyecto,
        secuencia?.familia,
    ]);

    useEffect(() => {
        if (
            paginaActual >
            totalPaginas
        ) {
            setPaginaActual(
                totalPaginas
            );
        }
    }, [
        paginaActual,
        totalPaginas,
    ]);

    if (cargando) {
        return (
            <div style={messageStyle}>
                Cargando secuencia de surtido...
            </div>
        );
    }

    if (error) {
        return (
            <div style={errorStyle}>
                {error}
            </div>
        );
    }

    if (!secuencia) {
        return (
            <div style={emptyStyle}>
                Selecciona una fecha, proyecto y
                familia para iniciar la secuencia.
            </div>
        );
    }

    if (
        secuencia.totalMateriales === 0
    ) {
        return (
            <div style={emptyStyle}>
                No hay materiales programados
                para la selección actual.
            </div>
        );
    }

    const primerRegistro =
        items.length === 0
            ? 0
            : (
                paginaActual - 1
            ) * ELEMENTOS_POR_PAGINA + 1;

    const ultimoRegistro =
        Math.min(
            paginaActual *
            ELEMENTOS_POR_PAGINA,
            items.length
        );

    return (
        <section style={containerStyle}>
            <div style={headerStyle}>
                <div>
                    <h2 style={titleStyle}>
                        Secuencia de surtido
                    </h2>

                    <p style={descriptionStyle}>
                        Completa el material actual
                        para desbloquear el siguiente.
                    </p>
                </div>

                <div style={summaryStyle}>
                    <span style={counterStyle}>
                        {
                            secuencia
                                .materialesCompletados
                        }
                        /{secuencia.totalMateriales}
                        {" "}
                        completados
                    </span>

                    {secuencia.listaCompletada && (
                        <span
                            style={
                                completedListStyle
                            }
                        >
                            Familia completada
                        </span>
                    )}
                </div>
            </div>

            {secuencia.materialActual && (
                <div style={currentSummaryStyle}>
                    <div>
                        <span
                            style={currentLabelStyle}
                        >
                            Material actual
                        </span>

                        <strong
                            style={currentMaterialStyle}
                        >
                            {
                                secuencia
                                    .materialActual
                                    .numeroMaterial
                            }
                        </strong>

                        <span
                            style={
                                currentDescriptionStyle
                            }
                        >
                            {
                                secuencia
                                    .materialActual
                                    .nombreMaterial ??
                                "Sin descripción"
                            }
                        </span>
                    </div>

                    <div
                        style={currentAmountsStyle}
                    >
                        <span>
                            Requerido:{" "}
                            <strong>
                                {
                                    secuencia
                                        .materialActual
                                        .cantidadRequerida
                                }
                            </strong>
                        </span>

                        <span>
                            Surtido:{" "}
                            <strong>
                                {
                                    secuencia
                                        .materialActual
                                        .cantidadSurtida
                                }
                            </strong>
                        </span>

                        <span>
                            Pendiente:{" "}
                            <strong>
                                {
                                    secuencia
                                        .materialActual
                                        .cantidadPendiente
                                }
                            </strong>
                        </span>
                    </div>
                </div>
            )}

            <div style={tableContainerStyle}>
                <table style={tableStyle}>
                    <thead>
                        <tr>
                            <th style={tableHeaderStyle}>
                                Orden
                            </th>

                            <th style={tableHeaderStyle}>
                                Material
                            </th>

                            <th style={tableHeaderStyle}>
                                Descripción
                            </th>

                            <th style={tableHeaderStyle}>
                                Requerido
                            </th>

                            <th style={tableHeaderStyle}>
                                Surtido
                            </th>

                            <th style={tableHeaderStyle}>
                                Pendiente
                            </th>

                            <th style={tableHeaderStyle}>
                                Kits
                            </th>

                            <th style={tableHeaderStyle}>
                                Avance
                            </th>

                            <th style={tableHeaderStyle}>
                                Estado
                            </th>
                        </tr>
                    </thead>

                    <tbody>
                        {itemsPaginados.map(
                            (material) => (
                                <FilaSecuencia
                                    key={
                                        material
                                            .idRequerimiento
                                    }
                                    material={material}
                                />
                            )
                        )}
                    </tbody>
                </table>
            </div>

            <div style={paginationStyle}>
                <span style={paginationInfoStyle}>
                    Mostrando {primerRegistro} a{" "}
                    {ultimoRegistro} de{" "}
                    {items.length} materiales
                </span>

                <div
                    style={
                        paginationButtonsStyle
                    }
                >
                    <button
                        type="button"
                        onClick={() => {
                            setPaginaActual(
                                (actual) =>
                                    Math.max(
                                        1,
                                        actual - 1
                                    )
                            );
                        }}
                        disabled={
                            paginaActual <= 1
                        }
                        style={{
                            ...paginationButtonStyle,
                            opacity:
                                paginaActual <= 1
                                    ? 0.5
                                    : 1,
                            cursor:
                                paginaActual <= 1
                                    ? "not-allowed"
                                    : "pointer",
                        }}
                    >
                        Anterior
                    </button>

                    <span style={pageNumberStyle}>
                        Página {paginaActual} de{" "}
                        {totalPaginas}
                    </span>

                    <button
                        type="button"
                        onClick={() => {
                            setPaginaActual(
                                (actual) =>
                                    Math.min(
                                        totalPaginas,
                                        actual + 1
                                    )
                            );
                        }}
                        disabled={
                            paginaActual >=
                            totalPaginas
                        }
                        style={{
                            ...paginationButtonStyle,
                            opacity:
                                paginaActual >=
                                    totalPaginas
                                    ? 0.5
                                    : 1,
                            cursor:
                                paginaActual >=
                                    totalPaginas
                                    ? "not-allowed"
                                    : "pointer",
                        }}
                    >
                        Siguiente
                    </button>
                </div>
            </div>
        </section>
    );
}

interface FilaSecuenciaProps {
    material:
    MaterialSecuenciaSurtido;
}

function FilaSecuencia({
    material,
}: FilaSecuenciaProps) {
    return (
        <tr
            style={{
                background:
                    material.esMaterialActual
                        ? "#eff6ff"
                        : material.estado ===
                            "COMPLETADO"
                            ? "#f0fdf4"
                            : "#ffffff",

                opacity:
                    material.bloqueado
                        ? 0.58
                        : 1,
            }}
        >
            <td style={tableCellStyle}>
                <span style={orderStyle}>
                    {material.orden}
                </span>
            </td>

            <td style={tableCellStyle}>
                <strong
                    style={
                        materialNumberStyle
                    }
                >
                    {material.numeroMaterial}
                </strong>
            </td>

            <td style={tableCellStyle}>
                {material.nombreMaterial ??
                    "Sin descripción"}
            </td>

            <td style={numberCellStyle}>
                {material.cantidadRequerida}
            </td>

            <td style={numberCellStyle}>
                {material.cantidadSurtida}
            </td>

            <td style={numberCellStyle}>
                <strong>
                    {material.cantidadPendiente}
                </strong>
            </td>

            <td style={numberCellStyle}>
                {material.kitsDisponibles}
            </td>

            <td style={tableCellStyle}>
                <div style={progressWrapperStyle}>
                    <div
                        style={
                            progressTrackStyle
                        }
                    >
                        <div
                            style={{
                                ...progressFillStyle,

                                width:
                                    `${Math.min(
                                        100,
                                        Math.max(
                                            0,
                                            material.porcentaje
                                        )
                                    )}%`,

                                background:
                                    material.estado ===
                                        "COMPLETADO"
                                        ? "#16a34a"
                                        : "#2563eb",
                            }}
                        />
                    </div>

                    <span style={percentageStyle}>
                        {material.porcentaje}%
                    </span>
                </div>
            </td>

            <td style={tableCellStyle}>
                <EstadoSecuenciaBadge
                    material={material}
                />
            </td>
        </tr>
    );
}

interface EstadoSecuenciaBadgeProps {
    material:
    MaterialSecuenciaSurtido;
}

function EstadoSecuenciaBadge({
    material,
}: EstadoSecuenciaBadgeProps) {
    const configuracion = {
        COMPLETADO: {
            etiqueta:
                "Completado",
            background:
                "#dcfce7",
            color:
                "#166534",
        },

        EN_PROCESO: {
            etiqueta:
                "En proceso",
            background:
                "#fef3c7",
            color:
                "#92400e",
        },

        ACTUAL: {
            etiqueta:
                "Actual",
            background:
                "#dbeafe",
            color:
                "#1d4ed8",
        },

        BLOQUEADO: {
            etiqueta:
                "Bloqueado",
            background:
                "#f1f5f9",
            color:
                "#64748b",
        },
    }[material.estado];

    return (
        <span
            style={{
                ...statusStyle,
                background:
                    configuracion.background,
                color:
                    configuracion.color,
            }}
        >
            {configuracion.etiqueta}
        </span>
    );
}

const containerStyle = {
    marginTop: "18px",
    padding: "18px",
    border: "1px solid #dbe3ef",
    borderRadius: "12px",
    background: "#ffffff",
};

const headerStyle = {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    flexWrap: "wrap" as const,
    gap: "14px",
    marginBottom: "16px",
};

const titleStyle = {
    margin: 0,
    color: "#102957",
    fontSize: "20px",
};

const descriptionStyle = {
    margin: "5px 0 0",
    color: "#64748b",
    fontSize: "13px",
};

const summaryStyle = {
    display: "flex",
    flexWrap: "wrap" as const,
    gap: "8px",
};

const counterStyle = {
    padding: "7px 12px",
    borderRadius: "999px",
    background: "#dbeafe",
    color: "#1d4ed8",
    fontSize: "12px",
    fontWeight: "800",
};

const completedListStyle = {
    padding: "7px 12px",
    borderRadius: "999px",
    background: "#dcfce7",
    color: "#166534",
    fontSize: "12px",
    fontWeight: "800",
};

const currentSummaryStyle = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap" as const,
    gap: "12px",
    marginBottom: "16px",
    padding: "15px",
    border: "1px solid #93c5fd",
    borderRadius: "10px",
    background: "#eff6ff",
};

const currentLabelStyle = {
    display: "block",
    color: "#1d4ed8",
    fontSize: "11px",
    fontWeight: "800",
    textTransform: "uppercase" as const,
};

const currentMaterialStyle = {
    display: "block",
    marginTop: "4px",
    color: "#102957",
    fontSize: "20px",
};

const currentDescriptionStyle = {
    display: "block",
    marginTop: "3px",
    color: "#64748b",
    fontSize: "12px",
};

const currentAmountsStyle = {
    display: "flex",
    flexWrap: "wrap" as const,
    gap: "8px 18px",
    color: "#334155",
    fontSize: "13px",
};

const tableContainerStyle = {
    width: "100%",
    overflowX: "auto" as const,
    border: "1px solid #e2e8f0",
    borderRadius: "10px",
};

const tableStyle = {
    width: "100%",
    minWidth: "980px",
    borderCollapse:
        "collapse" as const,
};

const tableHeaderStyle = {
    padding: "11px 12px",
    borderBottom:
        "1px solid #cbd5e1",
    background: "#f1f5f9",
    color: "#334155",
    fontSize: "11px",
    fontWeight: "800",
    textAlign: "left" as const,
    whiteSpace: "nowrap" as const,
};

const tableCellStyle = {
    padding: "11px 12px",
    borderBottom:
        "1px solid #e2e8f0",
    color: "#475569",
    fontSize: "12px",
    verticalAlign: "middle" as const,
};

const numberCellStyle = {
    ...tableCellStyle,
    textAlign: "right" as const,
    whiteSpace: "nowrap" as const,
};

const orderStyle = {
    display: "inline-flex",
    width: "30px",
    height: "30px",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: "999px",
    background: "#102957",
    color: "#ffffff",
    fontSize: "12px",
    fontWeight: "800",
};

const materialNumberStyle = {
    color: "#102957",
    whiteSpace: "nowrap" as const,
};

const progressWrapperStyle = {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    minWidth: "130px",
};

const progressTrackStyle = {
    width: "90px",
    height: "7px",
    overflow: "hidden",
    borderRadius: "999px",
    background: "#e2e8f0",
};

const progressFillStyle = {
    height: "100%",
    borderRadius: "999px",
};

const percentageStyle = {
    color: "#64748b",
    fontSize: "11px",
    fontWeight: "700",
};

const statusStyle = {
    display: "inline-block",
    padding: "5px 9px",
    borderRadius: "999px",
    fontSize: "11px",
    fontWeight: "800",
    whiteSpace: "nowrap" as const,
};

const paginationStyle = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap" as const,
    gap: "12px",
    marginTop: "14px",
};

const paginationInfoStyle = {
    color: "#64748b",
    fontSize: "12px",
};

const paginationButtonsStyle = {
    display: "flex",
    alignItems: "center",
    gap: "8px",
};

const paginationButtonStyle = {
    minHeight: "36px",
    padding: "7px 12px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    background: "#ffffff",
    color: "#334155",
    fontSize: "12px",
    fontWeight: "700",
};

const pageNumberStyle = {
    color: "#475569",
    fontSize: "12px",
    fontWeight: "700",
};

const messageStyle = {
    marginTop: "18px",
    padding: "24px",
    border: "1px solid #bfdbfe",
    borderRadius: "10px",
    background: "#eff6ff",
    color: "#1e40af",
    textAlign: "center" as const,
};

const emptyStyle = {
    marginTop: "18px",
    padding: "24px",
    border: "1px dashed #cbd5e1",
    borderRadius: "10px",
    background: "#f8fafc",
    color: "#64748b",
    textAlign: "center" as const,
};

const errorStyle = {
    marginTop: "18px",
    padding: "14px 16px",
    border: "1px solid #fecaca",
    borderRadius: "10px",
    background: "#fef2f2",
    color: "#991b1b",
    fontSize: "14px",
};