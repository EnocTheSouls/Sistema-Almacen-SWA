import {
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";

import type {
    MaterialPlanDiario,
} from "../../../services/planDiarioService";
import {
    esMaterialCompletado,
    esMaterialEnProceso,
} from "../utils/surtidoMrpHelpers";

type TablaPlanDiarioProps = {
    materiales: MaterialPlanDiario[];

    proyecto: string;

    familia: string;

    idArnes: string;

    materialSeleccionado: MaterialPlanDiario | null;

    arnesHabilitadoMrp: boolean;

    cargando: boolean;

    puedeEscanearLibre: boolean;

    puedeAutorizarPosposiciones: boolean;

    onAutorizar: (
        material: MaterialPlanDiario
    ) => void;

    onEscanear: (
        material: MaterialPlanDiario
    ) => void;

    onConfirmarEntregaParcial: () => Promise<{
        exitoso: boolean;
        mensaje: string;
    }>;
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

function esVistaMovil() {
    return window.innerWidth <= 768;
}

export function TablaPlanDiario({
    materiales,
    proyecto,
    familia,
    idArnes,
    arnesHabilitadoMrp,
    materialSeleccionado,
    cargando,
    puedeEscanearLibre,
    puedeAutorizarPosposiciones,
    onAutorizar,
    onEscanear,
    onConfirmarEntregaParcial,
}: TablaPlanDiarioProps) {

    const [
        pagina,
        setPagina,
    ] = useState(1);

    const idMaterialSeleccionadoPrevioRef =
        useRef<number | null>(null);

    const [
        mostrarConfirmacionParcial,
        setMostrarConfirmacionParcial,
    ] = useState(false);

    const [
        procesandoParcial,
        setProcesandoParcial,
    ] = useState(false);

    const [
        mensajeParcial,
        setMensajeParcial,
    ] = useState("");

    const materialesConPlanParcial =
        materiales.filter(
            (material) =>
                material.planDiario > 0
        );

    const materialesFaltantesParcial =
        materialesConPlanParcial.filter(
            (material) =>
                material.pendiente > 0
        );

    const materialesCompletadosParcial =
        materialesConPlanParcial.length -
        materialesFaltantesParcial.length;

    const mostrarEntregaParcial =
        materialesConPlanParcial.length > 0 &&
        materialesFaltantesParcial.length > 0 &&
        (
            materialesCompletadosParcial > 0 ||
            materialesConPlanParcial.some(
                (material) =>
                    (material.consumido ?? 0) > 0
            )
        );

    const [
        ahora,
        setAhora,
    ] = useState(
        Date.now()
    );


    const totalPaginas =
        Math.max(
            1,
            Math.ceil(
                materiales.length /
                TAMANO_PAGINA
            )
        );
    const inicio =
        (pagina - 1) *
        TAMANO_PAGINA;

    const materialesPaginados =
        materiales.slice(
            inicio,
            inicio + TAMANO_PAGINA
        );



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
    }, [
        primerMaterialAtendible,
    ]);



    useEffect(() => {
        const intervalo =
            window.setInterval(() => {
                setAhora(
                    Date.now()
                );
            }, 1000);

        return () => {
            window.clearInterval(
                intervalo
            );
        };
    }, []);





    // Muestra automaticamente la pagina
    // que contiene el material seleccionado.
    useEffect(() => {
        if (!materialSeleccionado) {
            idMaterialSeleccionadoPrevioRef.current =
                null;

            return;
        }

        if (
            idMaterialSeleccionadoPrevioRef.current ===
            materialSeleccionado.idBomDetalle
        ) {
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

        idMaterialSeleccionadoPrevioRef.current =
            materialSeleccionado.idBomDetalle;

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

    // Reinicia la pagina al cambiar de proyecto, familia o arnes.
    useEffect(() => {
        setPagina(1);
    }, [
        proyecto,
        familia,
        idArnes,
    ]);

    // Mantiene la pagina dentro del rango cuando cambia el total.
    useEffect(() => {
        setPagina(
            (paginaActual) =>
                Math.min(
                    paginaActual,
                    totalPaginas
                )
        );
    }, [
        totalPaginas,
    ]);

    const botonEntregaParcial =
        mostrarEntregaParcial ? (
            <>
                <div>
                    <button
                        type="button"
                        disabled={procesandoParcial}
                        onClick={() => {
                            setMensajeParcial("");
                            setMostrarConfirmacionParcial(true);
                        }}
                        style={{
                            ...botonStyle,
                            ...(esVistaMovil()
                                ? {
                                      fontSize: "12px",
                                      padding: "7px 8px",
                                      whiteSpace: "nowrap",
                                  }
                                : {}),
                            background: "#b45309",
                            borderColor: "#92400e",
                            color: "#ffffff",
                        }}
                    >
                        Confirmar entrega parcial
                    </button>
                </div>

                {mensajeParcial &&
                    !mostrarConfirmacionParcial && (
                        <p
                            style={{
                                textAlign: "right",
                                color: "#15803d",
                                fontWeight: 700,
                                marginTop: "8px",
                            }}
                        >
                            {mensajeParcial}
                        </p>
                    )}
            </>
        ) : null;

    const modalEntregaParcial =
        mostrarConfirmacionParcial ? (
            <div style={modalParcialOverlayStyle}>
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-label="Confirmar entrega parcial"
                    style={modalParcialStyle}
                >
                    <h3 style={{ marginTop: 0 }}>
                        Confirmar entrega parcial
                    </h3>

                    <p>
                        Se guardara registro del material faltante
                    </p>

                    <p>
                        <strong>
                            {materialesCompletadosParcial} de{" "}
                            {materialesConPlanParcial.length}
                        </strong>{" "}
                        completados ({materialesConPlanParcial.length > 0
                            ? Math.round(
                                materialesCompletadosParcial /
                                materialesConPlanParcial.length *
                                100
                            )
                            : 0}%) · Faltan{" "}
                        <strong>
                            {materialesFaltantesParcial.length}
                        </strong>
                    </p>

                    <div
                        style={{
                            maxHeight: "40vh",
                            overflowY: "auto",
                            border: "1px solid #e2e8f0",
                            borderRadius: "8px",
                            padding: "8px 12px",
                            marginBottom: "12px",
                        }}
                    >
                        {materialesFaltantesParcial.map(
                            (material) => (
                                <div
                                    key={material.idBomDetalle}
                                    style={{
                                        padding: "6px 0",
                                        borderBottom: "1px solid #f1f5f9",
                                        fontSize: "13px",
                                    }}
                                >
                                    <strong>{material.numeroParte}</strong>{" "}
                                    {material.descripcion} · Pendiente{" "}
                                    {formatearCantidad(
                                        material.pendiente,
                                        material
                                    )}
                                    {" "}de{" "}
                                    {formatearCantidad(
                                        material.planDiario,
                                        material
                                    )}
                                </div>
                            )
                        )}
                    </div>

                    <p style={{ fontSize: "13px", color: "#64748b" }}>
                       Al alcanzar el 100 %, el registro se completará automáticamente.
                    </p>

                    {mensajeParcial && (
                        <p style={{ color: "#b91c1c", fontWeight: 700 }}>
                            {mensajeParcial}
                        </p>
                    )}

                    <div
                        style={{
                            display: "flex",
                            justifyContent: "flex-end",
                            gap: "8px",
                            flexWrap: "wrap",
                        }}
                    >
                        <button
                            type="button"
                            disabled={procesandoParcial}
                            onClick={() =>
                                setMostrarConfirmacionParcial(false)
                            }
                            style={{
                                ...botonStyle,
                                background: "#e2e8f0",
                                borderColor: "#cbd5e1",
                                color: "#334155",
                            }}
                        >
                            Cancelar
                        </button>

                        <button
                            type="button"
                            disabled={procesandoParcial}
                            onClick={async () => {
                                setProcesandoParcial(true);
                                setMensajeParcial("");

                                const resultado =
                                    await onConfirmarEntregaParcial();

                                setProcesandoParcial(false);

                                if (resultado.exitoso) {
                                    setMostrarConfirmacionParcial(false);
                                    setMensajeParcial(
                                        resultado.mensaje ||
                                        "Entrega parcial registrada."
                                    );
                                } else {
                                    setMensajeParcial(
                                        resultado.mensaje ||
                                        "No se pudo registrar la entrega parcial."
                                    );
                                }
                            }}
                            style={{
                                ...botonStyle,
                                background: "#b45309",
                                borderColor: "#92400e",
                                color: "#ffffff",
                            }}
                        >
                            {procesandoParcial
                                ? "Guardando..."
                                : "Confirmar entrega parcial"}
                        </button>
                    </div>
                </div>
            </div>
        ) : null;

    if (cargando) {
        return (
            <p style={mensajeStyle}>
                Cargando plan diario...
            </p>
        );
    }

    if (materiales.length === 0) {

        let mensaje =
            "Seleccione un proyecto, familia y arnes para consultar los materiales pendientes de surtido.";

        if (
            proyecto &&
            familia &&
            idArnes
        ) {
            mensaje =
                arnesHabilitadoMrp
                    ? "No existe plan para este arnes en la fecha seleccionada."
                    : "Este arnes no se encuentra habilitado en los cambios de diseÃ±o.";
        }

        return (
            <div
                style={{
                    marginTop: "20px",
                    minHeight: "280px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    textAlign: "center",
                    border: "1px solid #dbe3ee",
                    borderRadius: "12px",
                    background:
                        "linear-gradient(135deg, #f8fafc 0%, #eef4ff 100%)",
                    color: "#64748b",
                    fontSize: "18px",
                    fontWeight: 400,
                    padding: "24px",
                }}
            >
                {mensaje}
            </div>
        );
    }

  

    

    if (esVistaMovil()) {
        return (
            <>
                <section style={seccionStyle}>
                    <div style={tarjetasContainerStyle}>
                        {materialesPaginados.map(
                            (material) => {
                                const completado =
                                    esMaterialCompletado(material);

                                const enProceso =
                                    esMaterialEnProceso(material);

return (
                                    <div
                                        key={material.idBomDetalle}
                                        role="button"
                                        tabIndex={0}
                                        onClick={() => {
                                            onEscanear(material);
                                        }}
                                        onKeyDown={(e) => {
                                            if (
                                                e.key === "Enter" ||
                                                e.key === " "
                                            ) {
                                                e.preventDefault();
                                                onEscanear(material);
                                            }
                                        }}
                                        style={{
                                            ...tarjetaMaterialStyle,
                                            touchAction: "manipulation",
                                            WebkitTapHighlightColor:
                                                "transparent",
                                        }}
                                    >
                                        <div
                                            style={{
                                                width: "100%",
                                                display: "flex",
                                                justifyContent:
                                                    "space-between",
                                                alignItems: "center",
                                            }}
                                        >
                                            <div
                                                style={{
                                                    flex: 1,
                                                }}
                                            >
                                                <div
                                                    style={{
                                                        fontSize: "16px",
                                                        fontWeight: 800,
                                                        color: "#17335f",
                                                    }}
                                                >
                                                    {material.numeroParte}
                                                </div>

                                                <div
                                                    style={{
                                                        fontSize: "12px",
                                                        color: "#64748b",
                                                        marginTop: "2px",
                                                    }}
                                                >
                                                    {material.descripcion}
                                                </div>
                                            </div>
                                        </div>

                                        <div
                                            style={{
                                                marginTop: "8px",
                                                width: "100%",
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "space-between",
                                            }}
                                        >
                                            <span
                                                style={{
                                                    padding: "2px 8px",
                                                    borderRadius: "999px",
                                                    fontSize: "11px",
                                                    fontWeight: 700,

                                                    background: completado
                                                        ? "#dcfce7"
                                                        : enProceso
                                                            ? "#fef3c7"
                                                            : "#e2e8f0",

                                                    color: completado
                                                        ? "#166534"
                                                        : enProceso
                                                            ? "#b45309"
                                                            : "#64748b",
                                                }}
                                            >
                                                {completado
                                                    ? "COMPLETADO"
                                                    : enProceso
                                                        ? "EN PROCESO"
                                                        : "PENDIENTE"}
                                            </span>

                                            <div
                                                style={{
                                                    display: "flex",
                                                    flexDirection: "column",
                                                    alignItems: "flex-end",
                                                    marginRight: "35px",
                                                    marginTop: "-50px",
                                                }}
                                            >
                                                <div
                                                    style={{
                                                        display: "flex",
                                                        alignItems: "center",
                                                        gap: "6px",
                                                    }}
                                                >
                                                    <span
                                                        style={{
                                                            fontSize: "10px",
                                                            fontWeight: 700,
                                                            color: "#64748b",
                                                        }}
                                                    >
                                                        PLAN
                                                    </span>

                                                    <span
                                                        style={{
                                                            fontSize: "18px",
                                                            fontWeight: 800,
                                                            color: "#2563eb",
                                                        }}
                                                    >
                                                        {formatearCantidad(
                                                            material.planDiario,
                                                            material
                                                        )}
                                                    </span>

                                                </div>

                                                <span
                                                    style={{
                                                        fontSize: "10px",
                                                        fontWeight: 700,
                                                        color: "#64748b",
                                                    }}
                                                >
                                                    RESTANTE: {material.pendiente}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                );
                            }
                        )}
                    </div>
                </section >

                <div style={{ ...pieTablaStyle, flexWrap: "nowrap", gap: "8px" }}>
                    <div>
                {totalPaginas > 1 && (
                    <div style={{ ...paginacionStyle, gap: "6px" }}>
                        <button
                            type="button"
                            aria-label={"P\u00e1gina anterior"}
                            disabled={pagina === 1}
                            style={{ ...botonPaginaStyle, ...botonPaginaMovilStyle }}
                            onClick={() =>
                                setPagina(
                                    (paginaActual) =>
                                        Math.max(
                                            1,
                                            paginaActual - 1
                                        )
                                )
                            }
                        >
                            {"\u25C0"}
                        </button>

                        <span style={{ ...paginaActualStyle, ...paginaActualMovilStyle }}>
                            {pagina} / {totalPaginas}
                        </span>

                        <button
                            type="button"
                            aria-label={"P\u00e1gina siguiente"}
                            disabled={
                                pagina === totalPaginas
                            }
                            style={{ ...botonPaginaStyle, ...botonPaginaMovilStyle }}
                            onClick={() =>
                                setPagina(
                                    (paginaActual) =>
                                        Math.min(
                                            totalPaginas,
                                            paginaActual + 1
                                        )
                                )
                            }
                        >
                            {"\u25B6"}
                        </button>
                    </div>
                )
                }
                    </div>
                    <div style={{ marginLeft: "auto" }}>
                        {botonEntregaParcial}
                    </div>
                </div>
                {modalEntregaParcial}
            </>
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
                    Pagina{" "}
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
                                <th
                                    style={{
                                        ...textoEncabezadoStyle,
                                        width: "13%",
                                    }}
                                >
                                    Material No.
                                </th>

                                <th
                                    style={{
                                        ...textoEncabezadoStyle,
                                        width: "30%",
                                    }}
                                >
                                    Material Name
                                </th>

                                <th
                                    style={{
                                        ...numeroEncabezadoStyle,
                                        width: "8%",
                                    }}
                                >
                                    Plan diario
                                </th>

                                <th
                                    style={{
                                        ...numeroEncabezadoStyle,
                                        width: "8%",
                                    }}
                                >
                                    Aplicado
                                </th>

                                <th
                                    style={{
                                        ...numeroEncabezadoStyle,
                                        width: "8%",
                                    }}
                                >
                                    Pendiente
                                </th>

                                <th
                                    style={{
                                        ...centroEncabezadoStyle,
                                        width: "11%",
                                    }}
                                >
                                    Saldo anterior
                                </th>

                                <th
                                    style={{
                                        ...centroEncabezadoStyle,
                                        width: "11%",
                                    }}
                                >
                                    Estado
                                </th>

                                <th
                                    style={{
                                        ...centroEncabezadoStyle,
                                        width: "14%",
                                    }}
                                >

                                </th>
                            </tr>
                        </thead>

                    <tbody>
                        {materialesPaginados.map(
                            (material) => {
                                const noProgramado =
                                    !material.programadoHoy;

                                const completado =
                                    esMaterialCompletado(material);

                                const enProceso =
                                    esMaterialEnProceso(material);


                                const sinKitPics =
                                    material.sinKitPics;

                                const pospuesto =
                                    material.pospuesto === true;

                                const fechaAutorizacion =
                                    material.fechaAutorizacion
                                        ? new Date(
                                            material.fechaAutorizacion
                                        ).getTime()
                                        : 0;

                                const tiempoDesdeAutorizacion =
                                    ahora - fechaAutorizacion;

                                const autorizacionReciente =
                                    pospuesto &&
                                    fechaAutorizacion > 0 &&
                                    tiempoDesdeAutorizacion >= 0 &&
                                    tiempoDesdeAutorizacion < 5000;


                                const posposicionPendiente =
                                    material.posposicionPendiente === true;


                                const puedeEscanear =
                                    !completado &&
                                    !sinKitPics &&
                                    !posposicionPendiente &&
                                    material.planDiario > 0;






                                const puedeAutorizar =
                                    puedeAutorizarPosposiciones &&
                                    posposicionPendiente &&
                                    !completado &&
                                    !sinKitPics;
                                const seleccionado =
                                    materialSeleccionado
                                        ?.idBomDetalle ===
                                    material.idBomDetalle;
                                const estado =
                                    material.planDiario <= 0
                                        ? "NO PROGRAMADO"
                                        : completado
                                            ? "COMPLETADO"
                                            : enProceso
                                                ? "EN PROCESO"
                                                : sinKitPics
                                                    ? "OMITIDO"
                                                    : posposicionPendiente
                                                        ? "POR AUTORIZAR"
                                                        : autorizacionReciente
                                                            ? "AUTORIZADO"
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
                                                    : sinKitPics
                                                        ? "#e5e7eb"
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
                                                (() => {
                                                    const consumido =
                                                        material.consumido;
                                                    const plan =
                                                        material.planDiario;
                                                    const sobranteAnterior =
                                                        material
                                                            .sobranteAnterior ??
                                                        0;
                                                    if (material.pendiente === 0) {
                                                        return plan;
                                                    }
                                                    if (
                                                        sobranteAnterior >=
                                                        plan
                                                    ) {
                                                        return plan;
                                                    }
                                                    const pendienteAntesDeKit =
                                                        Math.max(
                                                            plan -
                                                                sobranteAnterior,
                                                            0
                                                        );
                                                    return Math.min(
                                                        consumido,
                                                        pendienteAntesDeKit
                                                    );
                                                })(),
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
                                                material.sobranteAnterior ??
                                                    material.sobranteEnLinea ??
                                                0,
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
                                                        noProgramado
                                                            ? "#f1f5f9"
                                                            : completado
                                                                ? "#dcfce7"
                                                                : enProceso
                                                                    ? "#fef3c7"
                                                    : sinKitPics
                                                        ? "#4b5563"
                                                                        : posposicionPendiente
                                                                            ? "#dbeafe"
                                                                            : autorizacionReciente
                                                                                ? "#ede9fe"
                                                                                : "#e2e8f0",

                                                    color:
                                                        noProgramado
                                                            ? "#64748b"
                                                            : completado
                                                                ? "#166534"
                                                                : enProceso
                                                                    ? "#b45309"
: sinKitPics
                                                        ? "#ffffff"
                                                        : posposicionPendiente
                                                                            ? "#1d4ed8"
                                                                            : autorizacionReciente
                                                                                ? "#6d28d9"
                                                                                : "#475569",
                                                }}
                                            >
                                                {estado}
                                            </span>
                                        </td>

                                        <td
                                            style={
                                                accionesCeldaStyle
                                            }
                                        >
                                            <div
                                                style={{
                                                    display: "flex",
                                                    flexDirection: "row",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                    gap: "6px",
                                                    flexWrap: "wrap",
                                                    whiteSpace: "normal",
                                                }}
                                            >
                                                {puedeEscanear && (
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            onEscanear(
                                                                material
                                                            );
                                                        }}
                                                        style={{
                                                            ...botonStyle,
                                                            background: "#2563eb",
                                                            color: "#ffffff",
                                                        }}
                                                    >
                                                        Escanear
                                                    </button>
                                                )}

                                                {material.planDiario <= 0 && (
                                                    <button
                                                        type="button"
                                                        disabled
                                                        style={{
                                                            ...botonStyle,
                                                            background: "#e2e8f0",
                                                            color: "#64748b",
                                                            cursor: "not-allowed",
                                                            opacity: 0.75,
                                                        }}
                                                    >
                                                        Escanear
                                                    </button>
                                                )}

                                                {puedeAutorizar && (
                                                    <button
                                                        type="button"
                                                        onClick={() => {

                                                            onAutorizar(material);
                                                        }}
                                                        style={{
                                                            ...botonStyle,
                                                            background: "#16a34a",
                                                            color: "#ffffff",
                                                        }}
                                                    >
                                                        Autorizar
                                                    </button>
                                                )}

                                                {posposicionPendiente &&
                                                    !puedeEscanearLibre &&
                                                    !completado && (
                                                        <button
                                                            type="button"
                                                            disabled
                                                            style={{
                                                                ...botonStyle,
                                                                background: "#dbeafe",
                                                                color: "#1d4ed8",
                                                                cursor: "not-allowed",
                                                                opacity: 0.8,
                                                            }}
                                                        >
                                                            Esperando autorizaciÃ³n
                                                        </button>
                                                    )}

                                                {sinKitPics &&
                                                    !completado && (
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                onEscanear(
                                                                    material
                                                                );
                                                            }}
                                                            style={{
                                                                ...botonStyle,
                                                                background: "#cbd5e1",
                                                                borderColor: "#94a3b8",
                                                                color: "#475569",
                                                            }}
                                                        >
                                                            Escanear
                                                        </button>
                                                    )}



                                                {completado && (
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            onEscanear(
                                                                material
                                                            );
                                                        }}
                                                        style={{
                                                            ...botonStyle,
                                                            background: "#64748b",
                                                            color: "#ffffff",
                                                        }}
                                                    >
                                                        Ver detalles
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            }
                        )}
                    </tbody>
                </table>
            </div>

            <div style={pieTablaStyle}>
                <div>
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
                </div>
                <div style={{ marginLeft: "auto" }}>
                    {botonEntregaParcial}
                </div>
            </div>

            {modalEntregaParcial}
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
    padding: "7px 8px",
    textAlign: "right",
    fontVariantNumeric: "tabular-nums",
} as const;

const centroCeldaStyle = {
    ...celdaBaseStyle,
    padding: "7px 8px",
    textAlign: "center",
} as const;

const accionesCeldaStyle = {
    ...centroCeldaStyle,
} as const;

const estadoStyle = {
    display: "inline-flex",
    justifyContent: "center",
    minWidth: "55px",
    maxWidth: "100%",
    padding: "5px 7px",
    borderRadius: "999px",
    fontSize: "10px",
    fontWeight: 800,
} as const;

const botonStyle = {
    minWidth: "59px",
    padding: "7px 9px",
    border: "1px solid #93c5fd",
    borderRadius: "8px",
    fontWeight: 700,
    cursor: "pointer",
} as const;

const pieTablaStyle = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: "12px",
    flexWrap: "wrap",
    marginTop: "14px",
} as const;

const paginacionStyle = {
    display: "flex",
    justifyContent: "flex-start",
    alignItems: "center",
    gap: "12px",
} as const;

const botonPaginaStyle = {
    minWidth: "70px",
    padding: "8px 14px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    background: "#ffffff",
    color: "#17335f",
    fontWeight: 700,
    cursor: "pointer",
} as const;

const botonPaginaMovilStyle = {
    minWidth: "0",
    padding: "6px 10px",
    fontSize: "12px",
} as const;

const paginaActualMovilStyle = {
    minWidth: "0",
    fontSize: "12px",
} as const;

const paginaActualStyle = {
    minWidth: "49px",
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

const modalParcialOverlayStyle = {
    position: "fixed",
    inset: 0,
    background: "rgba(15, 23, 42, 0.55)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "16px",
    zIndex: 1000,
} as const;

const modalParcialStyle = {
    background: "#ffffff",
    borderRadius: "14px",
    padding: "20px",
    width: "100%",
    maxWidth: "560px",
    maxHeight: "90vh",
    overflowY: "auto",
    boxShadow: "0 20px 50px rgba(15, 23, 42, 0.35)",
} as const;


const tarjetasContainerStyle = {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
    marginTop: "12px",
} as const;


const tarjetaMaterialStyle = {
    width: "100%",
    textAlign: "left",
    padding: "10px",
    borderRadius: "12px",
    border: "1px solid #dbeafe",
    background: "#ffffff",
    boxShadow:
        "0 1px 4px rgba(15,23,42,.05)",
    cursor: "pointer",
    display: "flex",
    flexDirection: "column",
    alignItems: "stretch",
    gap: "4px",
} as const;
