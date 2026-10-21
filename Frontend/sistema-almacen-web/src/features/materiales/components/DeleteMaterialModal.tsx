import type {
  MaterialCatalogo,
} from "../../../types/material";

interface DeleteMaterialModalProps {
  material: MaterialCatalogo;
  guardando: boolean;
  error: string;
  onCancelar: () => void;
  onConfirmar: () => void;
}

// Confirmación para eliminar un material.
export function DeleteMaterialModal({
  material,
  guardando,
  error,
  onCancelar,
  onConfirmar,
}: DeleteMaterialModalProps) {
  return (
    <div style={modalOverlayStyle}>
      <section style={modalStyle}>
        <div style={warningCircleStyle}>
          !
        </div>

        <h2 style={modalTitleStyle}>
          Eliminar material
        </h2>

        <p style={modalDescriptionStyle}>
          ¿Estás seguro de eliminar el material{" "}
          <strong>
            {material.numeroParteMaterial}
          </strong>
          ?
        </p>

        <p style={warningTextStyle}>
          Solo podrá eliminarse si no tiene
          inventario, historial, movimientos
          o BOM relacionados. En caso
          contrario, deberás marcarlo como
          inactivo.
        </p>

        {error && (
          <div style={errorStyle}>
            {error}
          </div>
        )}

        <div style={modalActionsStyle}>
          <button
            type="button"
            onClick={onCancelar}
            disabled={guardando}
            style={secondaryButtonStyle}
          >
            Cancelar
          </button>

          <button
            type="button"
            onClick={onConfirmar}
            disabled={guardando}
            style={{
              ...confirmDeleteButtonStyle,
              opacity:
                guardando
                  ? 0.65
                  : 1,
              cursor:
                guardando
                  ? "not-allowed"
                  : "pointer",
            }}
          >
            {guardando
              ? "Eliminando..."
              : "Eliminar"}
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
  maxWidth: "470px",
  maxHeight: "92vh",

  overflowY: "auto" as const,

  padding: "28px",
  boxSizing: "border-box" as const,

  borderRadius: "16px",
  background: "#ffffff",

  boxShadow:
    "0 25px 70px rgba(15, 23, 42, 0.35)",

  textAlign: "center" as const,
};

const warningCircleStyle = {
  width: "56px",
  height: "56px",

  display: "flex",
  alignItems: "center",
  justifyContent: "center",

  margin: "0 auto 18px",

  borderRadius: "50%",
  background: "#fef2f2",
  color: "#b91c1c",

  fontSize: "30px",
  fontWeight: "800",
};

const modalTitleStyle = {
  margin: 0,
  color: "#102957",
  fontSize: "24px",
};

const modalDescriptionStyle = {
  margin: "12px 0 0",
  color: "#64748b",
  fontSize: "14px",
  lineHeight: 1.5,
};

const warningTextStyle = {
  margin: "18px 0 22px",
  padding: "12px",

  borderRadius: "9px",

  background: "#fff7ed",
  color: "#9a3412",

  fontSize: "13px",
  lineHeight: 1.5,
};

const errorStyle = {
  marginBottom: "16px",
  padding: "14px 16px",

  border: "1px solid #fecaca",
  borderRadius: "10px",

  background: "#fef2f2",
  color: "#991b1b",

  fontSize: "14px",
  textAlign: "left" as const,
};

const modalActionsStyle = {
  display: "flex",
  justifyContent: "center",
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
  whiteSpace: "nowrap" as const,
};

const confirmDeleteButtonStyle = {
  minHeight: "43px",
  padding: "10px 18px",

  border: "none",
  borderRadius: "9px",

  background: "#b91c1c",
  color: "#ffffff",

  fontSize: "14px",
  fontWeight: "700",
};