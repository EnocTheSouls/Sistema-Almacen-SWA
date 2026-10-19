import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  useNavigate,
} from "react-router-dom";

import axios from "axios";

import {
  Layout,
} from "../components/Layout";

import {
  obtenerUsuarioActual,
} from "../auth/userSession";

import {
  importarArchivoMrp,
  obtenerCalendarioMrp,
} from "../services/mrpService";

import type {
  CalendarioMrp,
  DiaCalendarioMrp,
} from "../services/mrpService";

export function InventarioPage() {
  const navigate =
    useNavigate();

  const usuarioActual =
    obtenerUsuarioActual();

  const rolActual =
    normalizarTexto(
      usuarioActual?.role
    );

  const puedeImportar =
    rolActual === "ADMIN" ||
    rolActual === "ADMINISTRADOR" ||
    rolActual === "SUPERVISOR";

  const inputArchivoRef =
    useRef<HTMLInputElement | null>(
      null
    );

  const [
    calendario,
    setCalendario,
  ] = useState<CalendarioMrp | null>(
    null
  );

  const [
    fechaSeleccionada,
    setFechaSeleccionada,
  ] = useState("");

  const [
    cargando,
    setCargando,
  ] = useState(true);

  const [
    importando,
    setImportando,
  ] = useState(false);

  const [
    error,
    setError,
  ] = useState("");

  const [
    mensajeExito,
    setMensajeExito,
  ] = useState("");

  // Carga automáticamente la semana
  // ETA más reciente disponible.
  const cargarCalendario =
    async (
      fechaReferencia?: string
    ) => {
      try {
        setCargando(true);
        setError("");

        const resultado =
          await obtenerCalendarioMrp(
            fechaReferencia
          );

        setCalendario(
          resultado
        );

        setFechaSeleccionada(
          (fechaActual) => {
            const fechaExiste =
              resultado.dias.some(
                (dia) =>
                  dia.fecha ===
                  fechaActual
              );

            if (fechaExiste) {
              return fechaActual;
            }

            return (
              resultado.dias[0]
                ?.fecha ?? ""
            );
          }
        );
      } catch (errorCarga) {
        console.error(
          "Error al cargar calendario MRP:",
          errorCarga
        );

        setCalendario(null);
        setFechaSeleccionada("");

        setError(
          obtenerMensajeError(
            errorCarga,
            "No se pudo cargar el calendario MRP."
          )
        );
      } finally {
        setCargando(false);
      }
    };

  useEffect(() => {
    cargarCalendario();
  }, []);

  const manejarArchivo = async (
    archivo: File
  ) => {
    if (!puedeImportar) {
      setError(
        "Solo Administrador o Supervisor puede importar el archivo."
      );

      return;
    }

    const extension =
      archivo.name
        .split(".")
        .pop()
        ?.toLowerCase();

    if (extension !== "xlsx") {
      setError(
        "Selecciona un archivo Excel con extensión .xlsx."
      );

      return;
    }

    const confirmar =
      window.confirm(
        `¿Importar el archivo ${archivo.name}?`
      );

    if (!confirmar) {
      if (inputArchivoRef.current) {
        inputArchivoRef.current.value =
          "";
      }

      return;
    }

    try {
      setImportando(true);
      setError("");
      setMensajeExito("");

      const resultado =
        await importarArchivoMrp(
          archivo
        );

      setMensajeExito(
        `${resultado.mensaje} ` +
        `${resultado.registrosImportados.toLocaleString(
          "es-MX"
        )} registros importados, ` +
        `${resultado.registrosRechazados.toLocaleString(
          "es-MX"
        )} rechazados.`
      );

      // Después de importar no se envía una fecha.
      // El backend buscará MAX(fecha_eta) y abrirá
      // automáticamente la semana más reciente.
      await cargarCalendario();
    } catch (errorImportacion) {
      console.error(
        "Error al importar MRP:",
        errorImportacion
      );

      setError(
        obtenerMensajeError(
          errorImportacion,
          "No se pudo importar el archivo MRP."
        )
      );
    } finally {
      setImportando(false);

      if (inputArchivoRef.current) {
        inputArchivoRef.current.value =
          "";
      }
    }
  };

  const abrirPlanSurtido = (
    fecha: string
  ) => {
    navigate(
      `/surtido-mrp?fecha=${fecha}`
    );
  };

  const diaSeleccionado =
    calendario?.dias.find(
      (dia) =>
        dia.fecha ===
        fechaSeleccionada
    ) ?? null;

  return (
    <Layout>
      <div style={pageContainerStyle}>
        <section style={cardStyle}>
          <header style={headerStyle}>
            <div>
              <span style={eyebrowStyle}>
                Planeación semanal
              </span>

              <h1 style={titleStyle}>
                Calendario MRP
              </h1>

              <p style={descriptionStyle}>
                Consulta la carga diaria de
                requisiciones y abre el plan de
                surtido del día seleccionado.
              </p>
            </div>

            {puedeImportar && (
              <>
                <input
                  ref={inputArchivoRef}
                  type="file"
                  accept=".xlsx"
                  hidden
                  onChange={(event) => {
                    const archivo =
                      event.target
                        .files?.[0];

                    if (archivo) {
                      manejarArchivo(
                        archivo
                      );
                    }
                  }}
                />

                <button
                  type="button"
                  onClick={() =>
                    inputArchivoRef.current
                      ?.click()
                  }
                  disabled={importando}
                  style={{
                    ...primaryButtonStyle,

                    opacity:
                      importando
                        ? 0.65
                        : 1,

                    cursor:
                      importando
                        ? "not-allowed"
                        : "pointer",
                  }}
                >
                  {importando
                    ? "Importando..."
                    : "Importar MRP"}
                </button>
              </>
            )}
          </header>

          {mensajeExito && (
            <div style={successStyle}>
              {mensajeExito}
            </div>
          )}

          {error && (
            <div
              style={errorStyle}
              role="alert"
            >
              {error}
            </div>
          )}

          {cargando ? (
            <div style={emptyStyle}>
              Cargando la semana MRP más
              reciente...
            </div>
          ) : !calendario ? (
            <div style={emptyStyle}>
              No existe información MRP
              disponible.
            </div>
          ) : (
            <>
              <section
                style={periodBannerStyle}
              >
                <div>
                  <span
                    style={
                      periodCaptionStyle
                    }
                  >
                    Semana ETA más reciente
                  </span>

                  <strong
                    style={periodTitleStyle}
                  >
                    {formatearPeriodo(
                      calendario.fechaInicio,
                      calendario.fechaFin
                    )}
                  </strong>
                </div>

                <div style={currentBadgeStyle}>
                  Periodo vigente
                </div>
              </section>

              <section
                style={summaryGridStyle}
              >
                <ResumenCard
                  etiqueta="Requisiciones"
                  valor={
                    calendario
                      .totalRequisiciones
                  }
                  detalle="Requisiciones únicas de la semana"
                  color="#1d4ed8"
                  fondo="#eff6ff"
                />

                <ResumenCard
                  etiqueta="Proyectos"
                  valor={
                    calendario
                      .totalProyectos
                  }
                  detalle="Proyectos con actividad"
                  color="#047857"
                  fondo="#ecfdf5"
                />

                <ResumenCard
                  etiqueta="Grupos de surtido"
                  valor={
                    calendario
                      .totalFamilias
                  }
                  detalle="Combinaciones de proyecto y familia"
                  color="#7c3aed"
                  fondo="#f5f3ff"
                />

                <ResumenCard
                  etiqueta="Renglones MRP"
                  valor={
                    calendario
                      .totalMateriales
                  }
                  detalle="Necesidades registradas"
                  color="#b45309"
                  fondo="#fffbeb"
                />
              </section>

              <section
                style={calendarSectionStyle}
              >
                <div
                  style={
                    sectionHeaderStyle
                  }
                >
                  <div>
                    <h2
                      style={
                        sectionTitleStyle
                      }
                    >
                      Selecciona un día
                    </h2>

                    <p
                      style={
                        sectionDescriptionStyle
                      }
                    >
                      Cada tarjeta muestra la
                      carga registrada para la
                      fecha ETA.
                    </p>
                  </div>

                  <span style={daysBadgeStyle}>
                    {calendario.dias.length}{" "}
                    días con actividad
                  </span>
                </div>

                <div
                  style={daysGridStyle}
                >
                  {calendario.dias.map(
                    (dia) => (
                      <DiaCalendarioCard
                        key={dia.fecha}
                        dia={dia}
                        seleccionado={
                          fechaSeleccionada ===
                          dia.fecha
                        }
                        onSeleccionar={() =>
                          setFechaSeleccionada(
                            dia.fecha
                          )
                        }
                        onAbrir={() =>
                          abrirPlanSurtido(
                            dia.fecha
                          )
                        }
                      />
                    )
                  )}
                </div>
              </section>

              {diaSeleccionado && (
                <section
                  style={
                    selectedDayStyle
                  }
                >
                  <div>
                    <span
                      style={
                        selectedCaptionStyle
                      }
                    >
                      Día seleccionado
                    </span>

                    <h3
                      style={
                        selectedTitleStyle
                      }
                    >
                      {formatearFechaLarga(
                        diaSeleccionado.fecha
                      )}
                    </h3>

                    <p
                      style={
                        selectedDescriptionStyle
                      }
                    >
                      El Plan de surtido abrirá
                      directamente con esta
                      fecha.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      abrirPlanSurtido(
                        diaSeleccionado.fecha
                      )
                    }
                    style={
                      openPlanButtonStyle
                    }
                  >
                    Abrir Plan de surtido
                  </button>
                </section>
              )}
            </>
          )}
        </section>
      </div>
    </Layout>
  );
}

interface ResumenCardProps {
  etiqueta: string;
  valor: number;
  detalle: string;
  color: string;
  fondo: string;
}

function ResumenCard({
  etiqueta,
  valor,
  detalle,
  color,
  fondo,
}: ResumenCardProps) {
  return (
    <article
      style={{
        ...summaryCardStyle,
        background: fondo,
      }}
    >
      <span
        style={{
          ...summaryLabelStyle,
          color,
        }}
      >
        {etiqueta}
      </span>

      <strong
        style={{
          ...summaryValueStyle,
          color,
        }}
      >
        {valor.toLocaleString(
          "es-MX"
        )}
      </strong>

      <span style={summaryDetailStyle}>
        {detalle}
      </span>
    </article>
  );
}

interface DiaCalendarioCardProps {
  dia: DiaCalendarioMrp;
  seleccionado: boolean;
  onSeleccionar: () => void;
  onAbrir: () => void;
}

function DiaCalendarioCard({
  dia,
  seleccionado,
  onSeleccionar,
  onAbrir,
}: DiaCalendarioCardProps) {
  const fecha =
    crearFechaLocal(
      dia.fecha
    );

  const nombreDia =
    fecha
      .toLocaleDateString(
        "es-MX",
        {
          weekday: "long",
        }
      )
      .toUpperCase();

  const nombreMes =
    fecha
      .toLocaleDateString(
        "es-MX",
        {
          month: "long",
        }
      )
      .toUpperCase();

  return (
    <article
      onClick={onSeleccionar}
      style={{
        ...dayCardStyle,

        borderColor:
          seleccionado
            ? "#1d4ed8"
            : "#dbe3ef",

        background:
          seleccionado
            ? "#eff6ff"
            : "#ffffff",

        boxShadow:
          seleccionado
            ? "0 12px 30px rgba(29, 78, 216, 0.16)"
            : "0 5px 16px rgba(15, 23, 42, 0.06)",
      }}
    >
      <div style={dayHeadingStyle}>
        <span
          style={{
            ...weekdayStyle,

            color:
              seleccionado
                ? "#1d4ed8"
                : "#64748b",
          }}
        >
          {nombreDia}
        </span>

        {seleccionado && (
          <span
            style={
              selectedBadgeStyle
            }
          >
            Seleccionado
          </span>
        )}
      </div>

      <div style={dateBlockStyle}>
        <strong style={dayNumberStyle}>
          {fecha.getDate()}
        </strong>

        <span style={monthStyle}>
          {nombreMes}
        </span>
      </div>

      <div style={dayMetricsStyle}>
        <MetricaDia
          etiqueta="Requisiciones"
          valor={
            dia.totalRequisiciones
          }
        />

        <MetricaDia
          etiqueta="Proyectos"
          valor={
            dia.totalProyectos
          }
        />

        <MetricaDia
          etiqueta="Familias"
          valor={
            dia.totalFamilias
          }
        />

        <MetricaDia
          etiqueta="Renglones MRP"
          valor={
            dia.totalMateriales
          }
        />
      </div>

      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          onAbrir();
        }}
        style={{
          ...dayButtonStyle,

          background:
            seleccionado
              ? "#1d4ed8"
              : "#102957",
        }}
      >
        Ver plan del día
      </button>
    </article>
  );
}

interface MetricaDiaProps {
  etiqueta: string;
  valor: number;
}

function MetricaDia({
  etiqueta,
  valor,
}: MetricaDiaProps) {
  return (
    <div style={metricRowStyle}>
      <span>{etiqueta}</span>

      <strong>
        {valor.toLocaleString(
          "es-MX"
        )}
      </strong>
    </div>
  );
}

function crearFechaLocal(
  fecha: string
) {
  const [
    anio,
    mes,
    dia,
  ] = fecha
    .slice(0, 10)
    .split("-")
    .map(Number);

  return new Date(
    anio,
    mes - 1,
    dia
  );
}

function formatearFechaLarga(
  fecha: string
) {
  return crearFechaLocal(
    fecha
  ).toLocaleDateString(
    "es-MX",
    {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }
  );
}

function formatearPeriodo(
  fechaInicio: string,
  fechaFin: string
) {
  const inicio =
    crearFechaLocal(
      fechaInicio
    );

  const fin =
    crearFechaLocal(
      fechaFin
    );

  const mismoMes =
    inicio.getMonth() ===
    fin.getMonth() &&
    inicio.getFullYear() ===
    fin.getFullYear();

  if (mismoMes) {
    return (
      `${inicio.getDate()} al ` +
      `${fin.getDate()} de ` +
      `${fin.toLocaleDateString(
        "es-MX",
        {
          month: "long",
          year: "numeric",
        }
      )}`
    );
  }

  return (
    `${inicio.toLocaleDateString(
      "es-MX"
    )} al ` +
    fin.toLocaleDateString(
      "es-MX"
    )
  );
}

function normalizarTexto(
  texto: string | null | undefined
) {
  return (
    texto
      ?.trim()
      .toUpperCase()
      .normalize("NFD")
      .replace(
        /[\u0300-\u036f]/g,
        ""
      ) ?? ""
  );
}

function obtenerMensajeError(
  error: unknown,
  mensajePredeterminado: string
) {
  if (axios.isAxiosError(error)) {
    const mensaje =
      error.response
        ?.data?.mensaje;

    if (
      typeof mensaje === "string"
    ) {
      return mensaje;
    }

    const detalle =
      error.response
        ?.data?.detail;

    if (
      typeof detalle === "string"
    ) {
      return detalle;
    }

    if (
      error.response?.status === 401
    ) {
      return "La sesión no es válida.";
    }

    if (
      error.response?.status === 403
    ) {
      return "No tienes permiso para realizar esta operación.";
    }
  }

  return mensajePredeterminado;
}

const pageContainerStyle = {
  width: "100%",
  maxWidth: "1450px",
  margin: "0 auto",
};

const cardStyle = {
  padding: "28px",
  borderRadius: "16px",
  background: "#ffffff",
  boxShadow:
    "0 4px 18px rgba(15, 23, 42, 0.08)",
};

const headerStyle = {
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  flexWrap: "wrap" as const,
  gap: "18px",
  marginBottom: "22px",
};

const eyebrowStyle = {
  display: "block",
  marginBottom: "6px",
  color: "#2563eb",
  fontSize: "12px",
  fontWeight: "900",
  letterSpacing: "0.08em",
  textTransform: "uppercase" as const,
};

const titleStyle = {
  margin: 0,
  color: "#102957",
  fontSize: "30px",
};

const descriptionStyle = {
  maxWidth: "620px",
  margin: "8px 0 0",
  color: "#64748b",
  lineHeight: 1.55,
};

const primaryButtonStyle = {
  minHeight: "44px",
  padding: "10px 18px",
  border: "none",
  borderRadius: "9px",
  background: "#102957",
  color: "#ffffff",
  fontWeight: "800",
};

const successStyle = {
  marginBottom: "16px",
  padding: "13px 15px",
  border: "1px solid #bbf7d0",
  borderRadius: "9px",
  background: "#f0fdf4",
  color: "#166534",
  fontWeight: "700",
};

const errorStyle = {
  marginBottom: "16px",
  padding: "13px 15px",
  border: "1px solid #fecaca",
  borderRadius: "9px",
  background: "#fef2f2",
  color: "#991b1b",
  fontWeight: "700",
};

const emptyStyle = {
  padding: "50px 24px",
  border: "1px dashed #cbd5e1",
  borderRadius: "12px",
  background: "#f8fafc",
  color: "#64748b",
  textAlign: "center" as const,
};

const periodBannerStyle = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  flexWrap: "wrap" as const,
  gap: "14px",
  marginBottom: "18px",
  padding: "18px 20px",
  border: "1px solid #bfdbfe",
  borderRadius: "12px",
  background:
    "linear-gradient(135deg, #eff6ff 0%, #ffffff 100%)",
};

const periodCaptionStyle = {
  display: "block",
  marginBottom: "4px",
  color: "#64748b",
  fontSize: "12px",
  fontWeight: "800",
  textTransform: "uppercase" as const,
};

const periodTitleStyle = {
  display: "block",
  color: "#102957",
  fontSize: "23px",
  textTransform: "capitalize" as const,
};

const currentBadgeStyle = {
  padding: "8px 13px",
  borderRadius: "999px",
  background: "#dcfce7",
  color: "#166534",
  fontSize: "12px",
  fontWeight: "900",
};

const summaryGridStyle = {
  display: "grid",
  gridTemplateColumns:
    "repeat(auto-fit, minmax(190px, 1fr))",
  gap: "13px",
  marginBottom: "28px",
};

const summaryCardStyle = {
  display: "flex",
  flexDirection: "column" as const,
  minHeight: "125px",
  boxSizing: "border-box" as const,
  padding: "17px",
  borderRadius: "12px",
};

const summaryLabelStyle = {
  fontSize: "12px",
  fontWeight: "900",
  textTransform: "uppercase" as const,
};

const summaryValueStyle = {
  marginTop: "8px",
  fontSize: "29px",
  lineHeight: 1,
};

const summaryDetailStyle = {
  marginTop: "10px",
  color: "#64748b",
  fontSize: "12px",
  lineHeight: 1.4,
};

const calendarSectionStyle = {
  marginTop: "4px",
};

const sectionHeaderStyle = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  flexWrap: "wrap" as const,
  gap: "12px",
  marginBottom: "14px",
};

const sectionTitleStyle = {
  margin: 0,
  color: "#102957",
  fontSize: "21px",
};

const sectionDescriptionStyle = {
  margin: "5px 0 0",
  color: "#64748b",
  fontSize: "13px",
};

const daysBadgeStyle = {
  padding: "7px 12px",
  borderRadius: "999px",
  background: "#f1f5f9",
  color: "#475569",
  fontSize: "12px",
  fontWeight: "800",
};

const daysGridStyle = {
  display: "grid",
  gridTemplateColumns:
    "repeat(auto-fit, minmax(230px, 1fr))",
  gap: "15px",
};

const dayCardStyle = {
  padding: "18px",
  border: "2px solid",
  borderRadius: "14px",
  cursor: "pointer",
  transition:
    "border-color 0.15s ease, box-shadow 0.15s ease, transform 0.15s ease",
};

const dayHeadingStyle = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "8px",
};

const weekdayStyle = {
  fontSize: "12px",
  fontWeight: "900",
  letterSpacing: "0.07em",
};

const selectedBadgeStyle = {
  padding: "5px 8px",
  borderRadius: "999px",
  background: "#dbeafe",
  color: "#1d4ed8",
  fontSize: "10px",
  fontWeight: "900",
};

const dateBlockStyle = {
  display: "flex",
  alignItems: "baseline",
  gap: "9px",
  margin: "15px 0 18px",
};

const dayNumberStyle = {
  color: "#102957",
  fontSize: "44px",
  lineHeight: 1,
};

const monthStyle = {
  color: "#64748b",
  fontSize: "13px",
  fontWeight: "900",
};

const dayMetricsStyle = {
  display: "flex",
  flexDirection: "column" as const,
  gap: "9px",
  marginBottom: "17px",
};

const metricRowStyle = {
  display: "flex",
  justifyContent: "space-between",
  gap: "12px",
  paddingBottom: "8px",
  borderBottom: "1px solid #e2e8f0",
  color: "#475569",
  fontSize: "13px",
};

const dayButtonStyle = {
  width: "100%",
  minHeight: "40px",
  padding: "9px 12px",
  border: "none",
  borderRadius: "8px",
  color: "#ffffff",
  fontWeight: "800",
  cursor: "pointer",
};

const selectedDayStyle = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  flexWrap: "wrap" as const,
  gap: "18px",
  marginTop: "22px",
  padding: "20px",
  borderRadius: "13px",
  background: "#102957",
};

const selectedCaptionStyle = {
  display: "block",
  color: "#bfdbfe",
  fontSize: "11px",
  fontWeight: "900",
  textTransform: "uppercase" as const,
};

const selectedTitleStyle = {
  margin: "5px 0 0",
  color: "#ffffff",
  fontSize: "21px",
  textTransform: "capitalize" as const,
};

const selectedDescriptionStyle = {
  margin: "6px 0 0",
  color: "#cbd5e1",
  fontSize: "13px",
};

const openPlanButtonStyle = {
  minHeight: "44px",
  padding: "10px 18px",
  border: "none",
  borderRadius: "9px",
  background: "#ffffff",
  color: "#102957",
  fontWeight: "900",
  cursor: "pointer",
};