import type {
  FormEvent,
} from "react";

interface ImportarMrpModalProps {
  abierto: boolean;
  archivo: File | null;
  importando: boolean;
  error: string;

  onArchivoChange: (
    archivo: File | null
  ) => void;

  onCerrar: () => void;

  onImportar: (
    event: FormEvent<HTMLFormElement>
  ) => Promise<void>;
}

export function ImportarMrpModal({
  abierto,
  archivo,
  importando,
  error,
  onArchivoChange,
  onCerrar,
  onImportar,
}: ImportarMrpModalProps) {
  if (!abierto) {
    return null;
  }

  return (
   <div
      style={overlayStyle}
      role="presentation"
      onMouseDown={(event) => {
        if (
          event.target ===
            event.currentTarget &&
          !importando
        ) {
          onCerrar();
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-importar-mrp"
        style={modalStyle}
      >
        <header style={headerStyle}>
          <div>
            <h2
              id="titulo-importar-mrp"
              style={titleStyle}
            >
              Importar Plan de Producción
            </h2>

            <p style={descriptionStyle}>
              Importa el archivo semanal MRP con los
              materiales, cantidades y fechas de surtido.
            </p>
          </div>

          <button
            type="button"
            aria-label="Cerrar importación"
            disabled={importando}
            onClick={onCerrar}
            style={closeButtonStyle}
          >
            ×
          </button>
        </header>

        <form onSubmit={onImportar}>
          <div style={fieldStyle}>
            <label
              htmlFor="archivo-mrp"
              style={labelStyle}
            >
              Archivo semanal MRP *
            </label>

            <input
              id="archivo-mrp"
              type="file"
              accept=".xlsx"
              disabled={importando}
              onChange={(event) => {
                onArchivoChange(
                  event.target.files?.[0] ??
                    null
                );
              }}
              style={inputStyle}
            />

            <small style={helpStyle}>
              El archivo debe tener formato .xlsx y
              contener la hoja MRPFI230.
            </small>

            {archivo && (
              <div style={selectedFileStyle}>
                Archivo seleccionado:{" "}
                <strong>
                  {archivo.name}
                </strong>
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
          </div>

          <footer style={actionsStyle}>
            <button
              type="button"
              disabled={importando}
              onClick={onCerrar}
              style={secondaryButtonStyle}
            >
              Cerrar
            </button>

            <button
              type="submit"
              disabled={
                importando ||
                !archivo
              }
              style={{
                ...primaryButtonStyle,

                opacity:
                  importando ||
                  !archivo
                    ? 0.6
                    : 1,

                cursor:
                  importando ||
                  !archivo
                    ? "not-allowed"
                    : "pointer",
              }}
            >
              {importando
                ? "Importando..."
                : "Importar Plan"}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}

const overlayStyle = {
  position: "fixed" as const,
  inset: 0,
  zIndex: 4000,

  display: "flex",
  alignItems: "center",
  justifyContent: "center",

  padding: "24px",
  boxSizing: "border-box" as const,

  background:
    "rgba(15, 23, 42, 0.62)",
};

const modalStyle = {
  width: "100%",
  maxWidth: "700px",

  padding: "22px",
  boxSizing: "border-box" as const,

  borderRadius: "16px",
  background: "#ffffff",

  boxShadow:
    "0 25px 70px rgba(15, 23, 42, 0.32)",
};

const headerStyle = {
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: "18px",
};

const titleStyle = {
  margin: 0,
  color: "#17335f",
  fontSize: "24px",
};

const descriptionStyle = {
  margin: "7px 0 0",
  color: "#64748b",
  fontSize: "14px",
  lineHeight: 1.5,
};

const closeButtonStyle = {
  width: "36px",
  height: "36px",
  flexShrink: 0,

  border: "1px solid #cbd5e1",
  borderRadius: "9px",

  background: "#ffffff",
  color: "#475569",

  fontSize: "23px",
  cursor: "pointer",
};

const fieldStyle = {
  display: "flex",
  flexDirection: "column" as const,
  gap: "8px",
  marginTop: "22px",
};

const labelStyle = {
  color: "#17335f",
  fontSize: "14px",
  fontWeight: 700,
};

const inputStyle = {
  width: "100%",
  minHeight: "42px",

  padding: "7px",
  boxSizing: "border-box" as const,

  border: "1px solid #cbd5e1",
  borderRadius: "8px",

  background: "#ffffff",
  color: "#334155",
};

const helpStyle = {
  color: "#64748b",
  fontSize: "12px",
};

const selectedFileStyle = {
  marginTop: "5px",
  padding: "10px 12px",

  borderRadius: "8px",
  background: "#eff6ff",
  color: "#1d4ed8",

  fontSize: "13px",
};

const errorStyle = {
  padding: "10px 12px",

  borderRadius: "8px",
  background: "#fee2e2",
  color: "#991b1b",

  fontSize: "13px",
  fontWeight: 700,
};

const actionsStyle = {
  display: "flex",
  justifyContent: "flex-end",
  flexWrap: "wrap" as const,
  gap: "10px",

  marginTop: "24px",
};

const secondaryButtonStyle = {
  minHeight: "40px",
  padding: "8px 16px",

  border: "1px solid #cbd5e1",
  borderRadius: "8px",

  background: "#ffffff",
  color: "#334155",

  fontWeight: 700,
  cursor: "pointer",
};

const primaryButtonStyle = {
  minHeight: "40px",
  padding: "8px 16px",

  border: "none",
  borderRadius: "8px",

  background: "#2563eb",
  color: "#ffffff",

  fontWeight: 700,
};