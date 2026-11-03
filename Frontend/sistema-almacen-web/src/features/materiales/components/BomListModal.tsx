export type ProyectoBom =
  | "RIV"
  | "WL"
  | "DT"
  | "WS"
  | "KM";

interface BomListModalProps {
  descargando:
  ProyectoBom | null;

  onDescargar: (
    proyecto: ProyectoBom
  ) => Promise<void>;

  onCerrar: () => void;
}

// Permite seleccionar el proyecto
// del BOM List que se exportará.
export function BomListModal({
  descargando,
  onDescargar,
  onCerrar,
}: BomListModalProps) {
  const estaDescargando =
    descargando !== null;

  const proyectos: ProyectoBom[] = [
    "RIV",
    "WL",
    "DT",
    "WS",
    "KM",
  ];

  return (
    <div style={modalOverlayStyle}>
      <section style={modalStyle}>
        <div style={modalHeaderStyle}>
          <div>
            <h2 style={modalTitleStyle}>
              Generar BOM List
            </h2>

            <p style={modalDescriptionStyle}>
              Selecciona el proyecto que
              deseas exportar.
            </p>
          </div>

          <button
            type="button"
            onClick={onCerrar}
            disabled={estaDescargando}
            aria-label="Cerrar"
            style={{
              ...closeButtonStyle,
              opacity:
                estaDescargando
                  ? 0.6
                  : 1,
              cursor:
                estaDescargando
                  ? "not-allowed"
                  : "pointer",
            }}
          >
            ×
          </button>
        </div>

        <div style={bomListOptionsStyle}>
          {proyectos.map(
            (proyecto) => (
              <button
                key={proyecto}
                type="button"
                disabled={
                  estaDescargando
                }
                onClick={() => {
                  void onDescargar(
                    proyecto
                  );
                }}
                style={{
                  ...projectButtonStyle,
                  opacity:
                    estaDescargando
                      ? 0.65
                      : 1,
                  cursor:
                    estaDescargando
                      ? "not-allowed"
                      : "pointer",
                }}
              >
                {descargando === proyecto
                  ? `Generando ${proyecto}...`
                  : `BOM List ${proyecto}`}
              </button>
            )
          )}
        </div>

        <div style={modalActionsStyle}>
          <button
            type="button"
            disabled={estaDescargando}
            onClick={onCerrar}
            style={{
              ...secondaryButtonStyle,
              opacity:
                estaDescargando
                  ? 0.65
                  : 1,
              cursor:
                estaDescargando
                  ? "not-allowed"
                  : "pointer",
            }}
          >
            Cancelar
          </button>
        </div>
      </section>
    </div>
  );
}

const modalOverlayStyle = {
  position: "fixed" as const,
  inset: 0,
  zIndex: 2000,

  display: "flex",
  alignItems: "center",
  justifyContent: "center",

  padding: "24px",

  background:
    "rgba(15, 23, 42, 0.62)",
};

const modalStyle = {
  width: "100%",
  maxWidth: "500px",
  maxHeight: "92vh",

  overflowY: "auto" as const,

  padding: "28px",
  boxSizing: "border-box" as const,

  borderRadius: "16px",
  background: "#ffffff",

  boxShadow:
    "0 25px 70px rgba(15, 23, 42, 0.35)",
};

const modalHeaderStyle = {
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",

  gap: "20px",
  marginBottom: "22px",
};

const modalTitleStyle = {
  margin: 0,
  color: "#102957",
  fontSize: "24px",
};

const modalDescriptionStyle = {
  margin: "7px 0 0",
  color: "#64748b",
  fontSize: "14px",
  lineHeight: 1.5,
};

const closeButtonStyle = {
  width: "38px",
  height: "38px",
  flexShrink: 0,

  padding: 0,

  border: "1px solid #cbd5e1",
  borderRadius: "8px",

  background: "#ffffff",
  color: "#475569",

  fontSize: "24px",
};

const bomListOptionsStyle = {
  display: "grid",

  gridTemplateColumns:
    "repeat(3, minmax(0, 1fr))",

  gap: "12px",
};

const projectButtonStyle = {
  minHeight: "90px",
  padding: "16px 10px",

  border: "1px solid #bfdbfe",
  borderRadius: "10px",

  background: "#eff6ff",
  color: "#1d4ed8",

  fontSize: "15px",
  fontWeight: "800",
};

const modalActionsStyle = {
  display: "flex",
  justifyContent: "flex-end",

  gap: "10px",
  marginTop: "24px",
};

const secondaryButtonStyle = {
  minHeight: "43px",
  padding: "10px 17px",

  border: "1px solid #cbd5e1",
  borderRadius: "9px",

  background: "#ffffff",
  color: "#334155",

  fontSize: "14px",
  fontWeight: "700",

  whiteSpace: "nowrap" as const,
};