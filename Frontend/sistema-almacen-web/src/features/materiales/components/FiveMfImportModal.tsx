import type {
  ChangeEvent,
  FormEvent,
} from "react";

import type {
  ResultadoImportacionFiveMf,
} from "../../../services/fiveMfImportService";

interface FiveMfImportModalProps {
  archivo: File | null;
  resultado:
    ResultadoImportacionFiveMf | null;
  importando: boolean;
  error: string;
  onArchivoChange: (
    archivo: File | null
  ) => void;
  onCerrar: () => void;
  onSubmit: (
    event: FormEvent<HTMLFormElement>
  ) => void;
}

// Modal para seleccionar e importar
// el archivo de planeación 5MF.
export function FiveMfImportModal({
  archivo,
  resultado,
  importando,
  error,
  onArchivoChange,
  onCerrar,
  onSubmit,
}: FiveMfImportModalProps) {
  const manejarArchivo = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    onArchivoChange(
      event.target.files?.[0] ??
        null
    );
  };

  return (
    <div style={modalOverlayStyle}>
      <section style={modalStyle}>
        <div style={modalHeaderStyle}>
          <div>
            <h2 style={modalTitleStyle}>
              Importar 5MF
            </h2>

            <p style={modalDescriptionStyle}>
              Selecciona el archivo 5MF.
            </p>
          </div>

          <button
            type="button"
            onClick={onCerrar}
            disabled={importando}
            aria-label="Cerrar"
            style={{
              ...closeButtonStyle,
              opacity:
                importando
                  ? 0.6
                  : 1,
              cursor:
                importando
                  ? "not-allowed"
                  : "pointer",
            }}
          >
            ×
          </button>
        </div>

        <form onSubmit={onSubmit}>
          <div style={formGroupStyle}>
            <label
              htmlFor="archivoFiveMf"
              style={labelStyle}
            >
              Archivo 5MF *
            </label>

            <input
              id="archivoFiveMf"
              type="file"
              accept=".xlsx"
              disabled={importando}
              style={inputStyle}
              onChange={manejarArchivo}
            />
          </div>

          {archivo && (
            <div style={selectedFileStyle}>
              Archivo seleccionado:{" "}
              <strong>
                {archivo.name}
              </strong>
            </div>
          )}

          {error && (
            <div style={errorStyle}>
              {error}
            </div>
          )}

          {resultado && (
            <div style={importResultStyle}>
              <h3 style={resultTitleStyle}>
                Resultado del 5MF
              </h3>

              <div style={summaryStyle}>
                <SummaryItem
                  label="Total"
                  value={
                    resultado.totalFilas
                  }
                />

                <SummaryItem
                  label="Correctas"
                  value={
                    resultado
                      .filasCorrectas
                  }
                />

                <SummaryItem
                  label="Advertencias"
                  value={
                    resultado
                      .filasConAdvertencia
                  }
                />

                <SummaryItem
                  label="Errores"
                  value={
                    resultado
                      .filasConError
                  }
                />

                <SummaryItem
                  label="Familias"
                  value={
                    resultado
                      .familiasEncontradas
                  }
                />

                <SummaryItem
                  label="Arneses creados"
                  value={
                    resultado
                      .arnesesCreados
                  }
                />

                <SummaryItem
                  label="Planes"
                  value={
                    resultado
                      .planesSemanalesGuardados
                  }
                />
              </div>
            </div>
          )}

          <div style={modalActionsStyle}>
            <button
              type="button"
              onClick={onCerrar}
              disabled={importando}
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
                    ? 0.65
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
                : "Importar 5MF"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

interface SummaryItemProps {
  label: string;
  value: number;
}

function SummaryItem({
  label,
  value,
}: SummaryItemProps) {
  return (
    <span>
      {label}:{" "}
      <strong>
        {value}
      </strong>
    </span>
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
  maxWidth: "720px",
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

const formGroupStyle = {
  display: "flex",
  flexDirection: "column" as const,
  gap: "7px",
};

const labelStyle = {
  color: "#17335f",
  fontSize: "13px",
  fontWeight: "700",
};

const inputStyle = {
  width: "100%",
  minHeight: "43px",
  boxSizing: "border-box" as const,
  padding: "9px 12px",
  border: "1px solid #cbd5e1",
  borderRadius: "8px",
  background: "#ffffff",
  color: "#102957",
  fontFamily: "inherit",
  fontSize: "14px",
};

const selectedFileStyle = {
  marginTop: "18px",
  padding: "12px 14px",
  border: "1px solid #bfdbfe",
  borderRadius: "9px",
  background: "#eff6ff",
  color: "#1e40af",
  fontSize: "13px",
};

const errorStyle = {
  marginTop: "18px",
  marginBottom: "16px",
  padding: "14px 16px",
  border: "1px solid #fecaca",
  borderRadius: "10px",
  background: "#fef2f2",
  color: "#991b1b",
  fontSize: "14px",
};

const importResultStyle = {
  marginTop: "18px",
  padding: "16px",
  border: "1px solid #cbd5e1",
  borderRadius: "10px",
  background: "#f8fafc",
};

const resultTitleStyle = {
  margin: "0 0 13px",
  color: "#102957",
  fontSize: "16px",
};

const summaryStyle = {
  display: "flex",
  flexWrap: "wrap" as const,
  gap: "10px 20px",
  color: "#334155",
  fontSize: "13px",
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
  cursor: "pointer",
};

const primaryButtonStyle = {
  minHeight: "43px",
  padding: "10px 18px",
  border: "none",
  borderRadius: "9px",
  background: "#1c4e9c",
  color: "#ffffff",
  fontSize: "14px",
  fontWeight: "700",
};