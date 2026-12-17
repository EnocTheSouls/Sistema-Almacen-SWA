import {
    useEffect,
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

interface GraficaAvancePlanProps {
    materiales: MaterialPlanDiario[];
    onRefrescar?: () => void;
}



export function GraficaAvancePlan({
    materiales,
    onRefrescar,
}: GraficaAvancePlanProps) {
    const [
        expandida,
        setExpandida,
    ] = useState(false);

    const refrescarRef = useRef(onRefrescar);

    useEffect(() => {
        refrescarRef.current = onRefrescar;
    }, [onRefrescar]);

    // Mientras la gráfica está abierta en grande se recarga sola,
    // empezando por uno inmediato al abrirla, para que siempre
    // muestre el avance más reciente sin cerrarla ni reabrirla.
    useEffect(() => {
        if (!expandida || !refrescarRef.current) {
            return;
        }

        refrescarRef.current?.();

        const intervalo = window.setInterval(() => {
            if (
                document.visibilityState !==
                "visible"
            ) {
                return;
            }

            refrescarRef.current?.();
        }, 10000);

        return () => {
            window.clearInterval(intervalo);
        };
    }, [expandida]);

    // Solo cuentan los materiales con plan diario
    // mayor a cero (evita un 100% falso por plan=0).
    const materialesConPlan =
        materiales.filter(
            (material) =>
                material.planDiario > 0
        );

    const totalMateriales = materialesConPlan.filter(
        (m) => !m.sinKitPics
    ).length;

    const totalCompletados = materialesConPlan.filter(
        (m) => !m.sinKitPics && esMaterialCompletado(m)
    ).length;
    const totalOmitidos = materialesConPlan.filter(
        (m) => m.sinKitPics && !esMaterialCompletado(m)
    ).length;
    const totalEnProceso = materialesConPlan.filter(
        (m) => !m.sinKitPics && esMaterialEnProceso(m)
    ).length;
    const totalPendientes = totalMateriales - totalCompletados - totalEnProceso;
    const totalCubierto = totalCompletados;

    const porcentajeTotal = totalMateriales > 0 ? Math.round((totalCubierto / totalMateriales) * 100) : 0;
    const porcentajeCubierto = totalMateriales > 0 ? (totalCubierto / totalMateriales) * 100 : 0;
    const porcentajeEnProceso = totalMateriales > 0 ? (totalEnProceso / totalMateriales) * 100 : 0;

    const partesGradiente: string[] = [];
    if (totalCubierto > 0) {
        partesGradiente.push("#22c55e 0% " + porcentajeCubierto + "%");
    }
    if (totalEnProceso > 0) {
        partesGradiente.push("#fef08a " + porcentajeCubierto + "% " + (porcentajeCubierto + porcentajeEnProceso) + "%");
    }
    if (totalCubierto + totalEnProceso < totalMateriales) {
        partesGradiente.push("#e7eef8 " + (porcentajeCubierto + porcentajeEnProceso) + "% 100%");
    }

    const fondoPastel =
        totalMateriales > 0
            ? `conic-gradient(
          from -90deg,
          ${partesGradiente.join(",")}
        )`
            : "#e7eef8";

    const resumenEstados = [
        {
            etiqueta: "Completados",
            cantidad: totalCompletados,
            color: "#22c55e",
        },
        {
            etiqueta: "Omitidos",
            cantidad: totalOmitidos,
            color: "#64748b",
        },
        {
            etiqueta: "En proceso",
            cantidad: totalEnProceso,
            color: "#eab308",
        },
        {
            etiqueta: "Pendientes",
            cantidad: totalPendientes,
            color: "#cbd5e1",
        },
    ];

    return (
        <>
        <section
            style={contenedorStyle}
            onClick={() => setExpandida(true)}
            title="Ver gráfica más grande"
        >
            <div style={tituloStyle}>
                Avance
            </div>

            <div style={filaGraficaStyle}>
                <div
                    role="progressbar"
                    aria-label="Avance del plan de producción"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={
                        porcentajeTotal
                    }
                    title={
                        `${totalCubierto} de ` +
                        `${totalMateriales} materiales completados`
                    }
                    style={{
                        ...pastelStyle,
                        background:
                            fondoPastel,
                    }}
                >
                    <span
                        style={
                            porcentajeStyle
                        }
                    >
                        {porcentajeTotal}%
                    </span>
                </div>

                <div style={informacionStyle}>
                    <strong style={cantidadStyle}>
                        {totalCompletados}
                    </strong>

                    <span style={separadorTextoStyle}>
                        de
                    </span>

                    <strong style={totalStyle}>
                        {totalMateriales}
                    </strong>

                    <span style={descripcionStyle}>
                        materiales
                    </span>
                </div>
            </div>
        </section>

        {expandida && (
            <div
                style={overlayStyle}
                onClick={() => setExpandida(false)}
            >
                <div
                    style={panelStyle}
                    onClick={(evento) =>
                        evento.stopPropagation()
                    }
                >
                    <button
                        type="button"
                        style={cerrarStyle}
                        aria-label="Cerrar gráfica"
                        onClick={() => setExpandida(false)}
                    >
                        ×
                    </button>

                    <div style={tituloGrandeStyle}>
                        Avance del plan de producción
                    </div>

                    <div style={graficaGrandeWrapStyle}>
                        <div
                            role="progressbar"
                            aria-label="Avance del plan de producción"
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-valuenow={porcentajeTotal}
                            style={{
                                ...pastelGrandeStyle,
                                background: fondoPastel,
                            }}
                        >
                            <span style={porcentajeGrandeStyle}>
                                {porcentajeTotal}%
                            </span>
                        </div>
                    </div>

                    <div>
                        {resumenEstados.map((estado) => (
                            <div
                                key={estado.etiqueta}
                                style={filaResumenStyle}
                            >
                                <span style={etiquetaResumenStyle}>
                                    <span
                                        style={{
                                            ...puntoStyle,
                                            background: estado.color,
                                        }}
                                    />
                                    {estado.etiqueta}
                                </span>

                                <strong>{estado.cantidad}</strong>
                            </div>
                        ))}

                        <div style={filaResumenStyle}>
                            <span style={etiquetaResumenStyle}>
                                Total
                            </span>

                            <strong>{totalMateriales}</strong>
                        </div>
                    </div>
                </div>
            </div>
        )}
        </>
    );
}

const contenedorStyle = {
    flex: "0 0 auto",

    display: "flex",
    flexDirection: "row" as const,
    alignItems: "center",
    justifyContent: "CENTER",

    gap: "10px",
    padding: "2px 6px",

    boxSizing: "border-box" as const,

    border: "none",
    background: "transparent",
    boxShadow: "none",
    cursor: "pointer",
};

const tituloStyle = {
    color: "#17335f",
    fontSize: "10px",
    fontWeight: 800,
    letterSpacing: "0.05em",
    textTransform: "uppercase" as const,
};

const filaGraficaStyle = {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",

    gap: "14px",
};

const pastelStyle = {
    width: "82px",
    height: "82px",

    flexShrink: 0,

    display: "flex",
    alignItems: "center",
    justifyContent: "center",

    border: "3px solid #ffffff",
    borderRadius: "50%",



    transition:
        "background 400ms ease",
};

const porcentajeStyle = {
    minWidth: "23px",
    minHeight: "15px",

    display: "flex",
    alignItems: "center",
    justifyContent: "center",

    padding: "2px 7px",

    border:
        "1px solid rgba(255, 255, 255, 0.9)",
    borderRadius: "999px",

    background:
        "rgba(255, 255, 255, 0.94)",

    color: "#17335f",

    fontSize: "12px",
    fontWeight: 900,

    boxShadow:
        "0 2px 8px rgba(15, 23, 42, 0.14)",
};

const informacionStyle = {
    display: "grid",
    gridTemplateColumns:
        "auto auto auto",
    alignItems: "baseline",
    justifyContent: "center",

    columnGap: "5px",
};

const cantidadStyle = {
    color: "#2563eb",
    fontSize: "21px",
    fontWeight: 900,
};

const separadorTextoStyle = {
    color: "#64748b",
    fontSize: "11px",
};

const totalStyle = {
    color: "#17335f",
    fontSize: "16px",
    fontWeight: 800,
};

const descripcionStyle = {
    gridColumn: "1 / -1",

    color: "#64748b",
    fontSize: "10px",
    fontWeight: 700,

    textAlign: "center" as const,
};

const overlayStyle = {
    position: "fixed" as const,
    inset: 0,
    zIndex: 3000,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "16px",
    boxSizing: "border-box" as const,
    background: "rgba(15, 23, 42, 0.55)",
};

const panelStyle = {
    position: "relative" as const,
    width: "min(420px, 100%)",
    maxHeight: "90dvh",
    overflowY: "auto" as const,
    padding: "24px",
    boxSizing: "border-box" as const,
    borderRadius: "16px",
    background: "#ffffff",
    boxShadow: "0 18px 50px rgba(15, 23, 42, 0.3)",
};

const cerrarStyle = {
    position: "absolute" as const,
    top: "10px",
    right: "10px",
    width: "36px",
    height: "36px",
    border: "none",
    borderRadius: "50%",
    background: "#e2e8f0",
    color: "#102957",
    fontSize: "20px",
    lineHeight: 1,
    cursor: "pointer",
};

const tituloGrandeStyle = {
    marginBottom: "18px",
    color: "#17335f",
    fontSize: "17px",
    fontWeight: 800,
    textAlign: "center" as const,
};

const graficaGrandeWrapStyle = {
    display: "flex",
    justifyContent: "center",
    marginBottom: "18px",
};

const pastelGrandeStyle = {
    width: "min(300px, 80vw)",
    height: "min(300px, 80vw)",
    flexShrink: 0,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    border: "4px solid #ffffff",
    borderRadius: "50%",
    boxShadow: "0 8px 24px rgba(15, 23, 42, 0.15)",
};

const porcentajeGrandeStyle = {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "6px 16px",
    border: "1px solid rgba(255, 255, 255, 0.9)",
    borderRadius: "999px",
    background: "rgba(255, 255, 255, 0.94)",
    color: "#17335f",
    fontSize: "28px",
    fontWeight: 900,
    boxShadow: "0 2px 8px rgba(15, 23, 42, 0.14)",
};

const filaResumenStyle = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "8px 2px",
    borderTop: "1px solid #e2e8f0",
    color: "#17335f",
    fontSize: "15px",
};

const etiquetaResumenStyle = {
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
};

const puntoStyle = {
    width: "12px",
    height: "12px",
    borderRadius: "50%",
    flexShrink: 0,
};

