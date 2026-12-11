import type {
    MaterialPlanDiario,
} from "../../../services/planDiarioService";

interface GraficaAvancePlanProps {
    materiales: MaterialPlanDiario[];
}



export function GraficaAvancePlan({
    materiales,
}: GraficaAvancePlanProps) {
    // Solo cuentan los materiales con plan diario
    // mayor a cero (evita un 100% falso por plan=0).
    const materialesConPlan =
        materiales.filter(
            (material) =>
                material.planDiario > 0
        );

    const totalMateriales = materialesConPlan.length;

    const getEstadoReal = (m: MaterialPlanDiario): "COMPLETADO" | "EN_PROCESO" | "NO_INICIADO" => {
        if (m.pendiente <= 0) return "COMPLETADO";
        if ((m.consumido ?? 0) > 0 || (m.entregado ?? 0) > 0) return "EN_PROCESO";
        return "NO_INICIADO";
    };

    const totalCompletados = materialesConPlan.filter((m) => getEstadoReal(m) === "COMPLETADO").length;
    const totalEnProceso = materialesConPlan.filter((m) => getEstadoReal(m) === "EN_PROCESO").length;

    const porcentajeTotal = totalMateriales > 0 ? Math.round((totalCompletados / totalMateriales) * 100) : 0;
    const porcentajeCompletado = totalMateriales > 0 ? (totalCompletados / totalMateriales) * 100 : 0;
    const porcentajeEnProceso = totalMateriales > 0 ? (totalEnProceso / totalMateriales) * 100 : 0;

    const partesGradiente: string[] = [];
    if (totalCompletados > 0) {
        partesGradiente.push("#22c55e 0% " + porcentajeCompletado + "%");
    }
    if (totalEnProceso > 0) {
        partesGradiente.push("#fef08a " + porcentajeCompletado + "% " + (porcentajeCompletado + porcentajeEnProceso) + "%");
    }
    if (totalCompletados + totalEnProceso < totalMateriales) {
        partesGradiente.push("#e7eef8 " + (porcentajeCompletado + porcentajeEnProceso) + "% 100%");
    }

    const fondoPastel =
        totalMateriales > 0
            ? `conic-gradient(
          from -90deg,
          ${partesGradiente.join(",")}
        )`
            : "#e7eef8";

    return (
        <section style={contenedorStyle}>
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
                        `${totalCompletados} de ` +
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

