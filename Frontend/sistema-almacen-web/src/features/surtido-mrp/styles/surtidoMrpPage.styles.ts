// Estilos locales de la pagina de surtido MRP.

export const filaResumenProgresoStyle = {
    width: "100%",

    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",

    gap: "14px",
    padding: "8px 16px",

    marginTop: "14px",
    marginBottom: "14px",

    boxSizing: "border-box" as const,

    border: "1px solid #dbeafe",
    borderRadius: "10px",

    background:
        "linear-gradient(135deg, #eff6ff 0%, #f5f9ff 100%)",

    boxShadow:
        "0 2px 8px rgba(30, 64, 175, 0.05)",
};

export const resumenPrincipalStyle = {
    flex: "1 1 auto",
    minWidth: 0,

    display: "flex",
    alignItems: "center",
};

// Layout movil compacto para los filtros.
export const filtersStyleMovil = {
    display: "grid",
    gridTemplateColumns: "1fr 1fr 1fr",
    gap: "6px",
    padding: "6px 8px",
    marginBottom: "6px",
    boxSizing: "border-box" as const,
    border: "1px solid #dbeafe",
    borderRadius: "8px",
    background: "#f5f9ff",
};

// Layout movil: resumen y dona apilados a lo ancho.
export const filaResumenProgresoStyleMovil = {
    width: "100%",
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "stretch",
    gap: "8px",
    padding: "6px 8px",
    margin: "6px 0",
    boxSizing: "border-box" as const,
};