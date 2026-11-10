interface MaterialesHeaderProps {
  puedeAdministrar: boolean;
  puedeImportar: boolean;
  onImportarFiveMf: () => void;
  onImportarBom: () => void;
  onGenerarBomList: () => void;
  onNuevoMaterial: () => void;
}

// Encabezado y acciones del catálogo de materiales.
export function MaterialesHeader({
  puedeAdministrar,
  puedeImportar,
  onImportarFiveMf,
  onImportarBom,
  onGenerarBomList,
  onNuevoMaterial,
}: MaterialesHeaderProps) {
  const mostrarAcciones =
    puedeAdministrar ||
    puedeImportar;

  return (
    <div style={headerStyle}>
      <div>
        <h1 style={titleStyle}>
          Cambios de Diseño 5MF

        </h1>

        {mostrarAcciones && (
          <div style={headerActionsStyle}>
            {puedeImportar && (
              <div style={importActionsStyle}>
                <button
                  type="button"
                  onClick={onImportarFiveMf}
                  style={importButtonStyle}
                >
                  Importar 5MF
                </button>

                <button
                  type="button"
                  onClick={onImportarBom}
                  style={importButtonStyle}
                >
                  Importar BOM
                </button>

                <button
                  type="button"
                  onClick={onGenerarBomList}
                  style={importButtonStyle}
                >
                  Generar BOM List
                </button>
              </div>
            )}

            {puedeAdministrar && (
              <button
                type="button"
                onClick={onNuevoMaterial}
                style={primaryButtonStyle}
              >
                + Nuevo material
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

const headerStyle = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "20px",
  marginBottom: "24px",
};

const titleStyle = {
  margin: 0,
  color: "#102957",
  fontSize: "30px",
};

const headerActionsStyle = {
  width: "100%",

  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",

  gap: "20px",
  marginTop: "18px",

  flexWrap: "wrap" as const,
};

const importActionsStyle = {
  display: "flex",
  alignItems: "center",
  gap: "10px",
  flexWrap: "wrap" as const,
};

const importButtonStyle = {
  minHeight: "43px",
  padding: "10px 18px",

  border:
    "1px solid #1c4e9c",

  borderRadius: "9px",
  background: "#ffffff",
  color: "#1c4e9c",

  fontSize: "14px",
  fontWeight: "700",

  cursor: "pointer",
  whiteSpace: "nowrap" as const,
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

  cursor: "pointer",
  whiteSpace: "nowrap" as const,
};