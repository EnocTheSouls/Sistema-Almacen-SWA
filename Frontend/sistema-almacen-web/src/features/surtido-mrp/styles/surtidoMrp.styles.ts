import type {
    CSSProperties,
} from "react";

export const pageContainerStyle = {
    width: "100%",
    maxWidth: "1500px",
    margin: "0 auto",
};

export const cardStyle = {
    padding: "28px",
    borderRadius: "16px",
    background: "#ffffff",
    boxShadow:
        "0 4px 18px rgba(15, 23, 42, 0.08)",
};

export const headerStyle = {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    flexWrap: "wrap" as const,
    gap: "16px",
    marginBottom: "20px",
};

export const titleStyle = {
    margin: 0,
    color: "#102957",
    fontSize: "29px",
};

export const descriptionStyle = {
    maxWidth: "720px",
    margin: "7px 0 0",
    color: "#64748b",
    lineHeight: 1.5,


};

export const consultaBadgeStyle = {
    padding: "8px 13px",
    borderRadius: "999px",
    background: "#e0f2fe",
    color: "#0369a1",
    fontSize: "15px",
    fontWeight: "900",
};

export const errorStyle = {
    marginBottom: "16px",
    padding: "13px 15px",
    border: "1px solid #fecaca",
    borderRadius: "9px",
    background: "#fef2f2",
    color: "#991b1b",
    fontWeight: "700",
};

export const filtersStyle = {
    display: "grid",
    gridTemplateColumns:
        "repeat(auto-fit, minmax(190px, 1fr))",
    alignItems: "end",
    gap: "12px",
    marginBottom: "20px",
    padding: "16px",
    border: "1px solid #e2e8f0",
    borderRadius: "11px",
    background: "#f8fafc",
};

export const formGroupStyle = {
    display: "flex",
    flexDirection: "column" as const,
    gap: "6px",
    minWidth: 0,
};

export const labelStyle = {
    color: "#17335f",
    fontSize: "16px",
    fontWeight: "800",
};

export const inputStyle = {
    width: "100%",
    minWidth: 0,
    minHeight: "42px",
    boxSizing: "border-box" as const,
    padding: "8px 10px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    background: "#ffffff",
    color: "#102957",
    fontSize: "14px",
};

export const filterActionsStyle = {
    display: "flex",
    alignItems: "flex-end",
};

export const secondaryButtonStyle = {
    width: "100%",
    minHeight: "42px",
    padding: "8px 15px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    background: "#ffffff",
    color: "#334155",
    fontWeight: "800",
    cursor: "pointer",
};

export const selectionStyle = {
    flex: "1 1 auto",

    display: "flex",
    alignItems: "center",
    flexWrap: "wrap" as const,

    gap: "26px",

    margin: 0,
    padding: "6px 8px",

    boxSizing: "border-box" as const,

    border: "none",
    borderRadius: 0,
    background: "transparent",

    color: "#1e3a8a",
};
export const selectionLabelStyle = {
    display: "block",
    marginBottom: "5px",

    color: "#64748b",
    fontSize: "11px",
    fontWeight: "800",

    letterSpacing: "0.04em",
    textTransform: "uppercase" as const,
};

export const resultsHeaderStyle = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap" as const,
    gap: "12px",
    marginBottom: "12px",
};

export const sectionTitleStyle = {
    margin: 0,
    color: "#102957",
    fontSize: "18px",
};

export const resultsDescriptionStyle = {
    margin: "4px 0 0",
    color: "#64748b",
    fontSize: "13px",
};

export const counterStyle = {
    padding: "7px 12px",
    borderRadius: "999px",
    background: "#dbeafe",
    color: "#1d4ed8",
    fontSize: "12px",
    fontWeight: "800",
};

export const tableContainerStyle = {
    width: "100%",
    overflowX: "auto" as const,
    border: "1px solid #e2e8f0",
    borderRadius: "10px",
};

export const tableHeaderStyle = {
    background: "#f1f5f9",
};

export const statusBadgeStyle = {
    display: "inline-block",
    minWidth: "92px",
    boxSizing: "border-box" as const,
    padding: "6px 9px",
    borderRadius: "999px",
    fontSize: "12px",
    fontWeight: "900",
    textAlign: "center" as const,
    whiteSpace: "nowrap" as const,
};

export const emptyStyle = {
    padding: "35px",
    border: "1px dashed #cbd5e1",
    borderRadius: "10px",
    background: "#f8fafc",
    color: "#64748b",
    textAlign: "center" as const,
};


export const materialNumberStyle = {
    color: "#102957",
    fontSize: "13.5px",
};

export const typeBadgeStyle = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    minWidth: "27px",
    height: "27px",
    padding: "0 7px",
    borderRadius: "999px",
    fontSize: "12px",
    fontWeight: "900",
};



export const modalOverlayStyle = {
    position: "fixed" as const,
    inset: 0,
    zIndex: 2000,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "20px",
    background:
        "rgba(15, 23, 42, 0.6)",
};

export const modalStyle = {
    width: "100%",
    maxWidth: "780px",
    maxHeight: "92vh",
    overflowY: "auto" as const,
    boxSizing: "border-box" as const,
    padding: "25px",
    borderRadius: "16px",
    background: "#ffffff",
    boxShadow:
        "0 25px 70px rgba(15, 23, 42, 0.35)",
};

export const modalHeaderStyle = {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: "16px",
    marginBottom: "20px",
};

export const modalEyebrowStyle = {
    display: "block",
    marginBottom: "5px",
    color: "#1d4ed8",
    fontSize: "11px",
    fontWeight: "900",
    textTransform: "uppercase" as const,
};

export const modalTitleStyle = {
    margin: 0,
    color: "#102957",
    fontSize: "25px",
};

export const modalDescriptionStyle = {
    margin: "6px 0 0",
    color: "#64748b",
    lineHeight: 1.45,
};

export const modalCloseStyle = {
    width: "38px",
    height: "38px",
    flexShrink: 0,
    padding: 0,
    border: "1px solid #cbd5e1",
    borderRadius: "9px",
    background: "#ffffff",
    color: "#475569",
    fontSize: "24px",
    lineHeight: 1,
    cursor: "pointer",
};

export const modalGeneralGridStyle = {
    display: "grid",
    gridTemplateColumns:
        "repeat(auto-fit, minmax(150px, 1fr))",
    gap: "11px",
    marginBottom: "18px",
};

export const modalQuantityGridStyle = {
    display: "grid",
    gridTemplateColumns:
        "repeat(auto-fit, minmax(170px, 1fr))",
    gap: "11px",
    marginBottom: "18px",
};

export const modalDetailCardStyle = {
    minWidth: 0,
    padding: "13px",
    border: "1px solid #e2e8f0",
    borderRadius: "9px",
    background: "#f8fafc",
};

export const modalLabelStyle = {
    display: "block",
    marginBottom: "6px",
    color: "#64748b",
    fontSize: "11px",
    fontWeight: "800",
    textTransform: "uppercase" as const,
};

export const modalTextValueStyle = {
    display: "block",
    color: "#102957",
    fontSize: "14px",
    overflowWrap: "anywhere" as const,
};

export const modalQuantityValueStyle = {
    display: "block",
    fontSize: "20px",
};

export const modalKitSectionStyle = {
    marginTop: "4px",
    marginBottom: "18px",
    padding: "16px",
    border: "1px solid #e2e8f0",
    borderRadius: "11px",
    background: "#ffffff",
};

export const modalSectionTitleStyle = {
    margin: "0 0 13px",
    color: "#102957",
    fontSize: "16px",
};

export const modalNoticeStyle = {
    padding: "14px 16px",
    borderRadius: "10px",
    fontSize: "13px",
    fontWeight: "700",
    lineHeight: 1.5,
};

export const modalActionsStyle = {
    display: "flex",
    justifyContent: "flex-end",
    marginTop: "20px",
};

export const modalActionStyle = {
    minHeight: "42px",
    padding: "9px 18px",
    border: "none",
    borderRadius: "8px",
    background: "#102957",
    color: "#ffffff",
    fontSize: "13px",
    fontWeight: "800",
    cursor: "pointer",
};


export const multiSelectContainerStyle = {
    position: "relative" as const,
    display: "flex",
    flexDirection: "column" as const,
    gap: "6px",
    minWidth: 0,
};

export const multiSelectButtonStyle = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "10px",
    width: "100%",
    minHeight: "42px",
    boxSizing: "border-box" as const,
    padding: "8px 10px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    background: "#ffffff",
    color: "#102957",
    fontSize: "13px",
    textAlign: "left" as const,
};

export const multiSelectArrowStyle = {
    display: "inline-block",
    color: "#475569",
    fontSize: "10px",
    transition:
        "transform 0.15s ease",
};

export const multiSelectMenuStyle = {
    position: "absolute" as const,
    top: "calc(100% + 5px)",
    left: 0,
    zIndex: 100,
    width: "100%",
    minWidth: "175px",
    boxSizing: "border-box" as const,
    padding: "7px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    background: "#ffffff",
    boxShadow:
        "0 10px 24px rgba(15, 23, 42, 0.16)",
};

export const multiSelectOptionStyle = {
    display: "flex",
    alignItems: "center",
    gap: "9px",
    width: "100%",
    boxSizing: "border-box" as const,
    padding: "8px",
    borderRadius: "6px",
    color: "#102957",
    fontSize: "13px",
    cursor: "pointer",
};

export const multiSelectSeparatorStyle = {
    height: "1px",
    margin: "4px 0",
    background: "#e2e8f0",
};

export const paginationStyle = {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexWrap: "wrap" as const,
    gap: "12px",
    marginTop: "18px",
    paddingTop: "15px",
    borderTop: "1px solid #e2e8f0",
};

export const paginationButtonStyle = {
    minHeight: "40px",
    padding: "8px 16px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    background: "#ffffff",
    color: "#102957",
    fontSize: "13px",
    fontWeight: "800",
};

export const paginationTextStyle = {
    color: "#102957",
    fontSize: "13px",
    fontWeight: "800",
};

export const kitsAvailableStyle = {
    display: "inline-block",
    padding: "5px 8px",
    borderRadius: "999px",
    background: "#f0fdf4",
    color: "#166534",
    fontSize: "13.5px",
    fontWeight: "900",
    whiteSpace: "nowrap" as const,
};


export const headerActionsStyle = {
    display: "flex",
    alignItems: "center",
    justifyContent: "flex-end",
    flexWrap: "wrap" as const,
    gap: "10px",
};

export const importKitsButtonStyle = {
    minHeight: "40px",
    padding: "8px 15px",
    border: "1px solid #1d4ed8",
    borderRadius: "8px",
    background: "#1d4ed8",
    color: "#ffffff",
    fontSize: "13.5px",
    fontWeight: "800",
    cursor: "pointer",
};
export const importButtonStyle = {
    minHeight: "40px",
    padding: "8px 15px",
    border: "1px solid #102957",
    borderRadius: "8px",
    background: "#102957",
    color: "#ffffff",
    fontSize: "13.5px",
    fontWeight: "800",
    cursor: "pointer",
};


export const formGroupFullStyle = {
    display: "flex",
    flexDirection: "column" as const,
    gap: "7px",
    width: "100%",
};

export const helpTextStyle = {
    color: "#64748b",
    fontSize: "12px",
};

export const selectedFileStyle = {
    marginTop: "18px",
    padding: "12px 14px",
    border: "1px solid #bfdbfe",
    borderRadius: "9px",
    background: "#eff6ff",
    color: "#1e40af",
    fontSize: "13px",
};

export const importMessageStyle = {
    marginTop: "16px",
    padding: "14px",
    borderRadius: "9px",
    background: "#f8fafc",
    color: "#64748b",
    textAlign: "center" as const,
};

export const successImportStyle = {
    marginTop: "16px",
    padding: "13px 15px",
    border: "1px solid #bbf7d0",
    borderRadius: "9px",
    background: "#f0fdf4",
    color: "#166534",
    fontSize: "13px",
    fontWeight: "700",
};

export const importResultStyle = {
    marginTop: "18px",
    padding: "16px",
    border: "1px solid #cbd5e1",
    borderRadius: "10px",
    background: "#f8fafc",
};

export const importResultTitleStyle = {
    margin: "0 0 13px",
    color: "#102957",
    fontSize: "16px",
};

export const importSummaryStyle = {
    display: "flex",
    flexWrap: "wrap" as const,
    gap: "10px 20px",
    color: "#334155",
    fontSize: "13.5px",
};

export const importDetailsErrorStyle = {
    marginTop: "14px",
    border: "1px solid #fecaca",
    borderRadius: "9px",
    background: "#fef2f2",
    color: "#991b1b",
};

export const importDetailsSummaryStyle = {
    padding: "12px 14px",
    fontSize: "13px",
    fontWeight: "700",
    cursor: "pointer",
};

export const importTableContainerStyle = {
    maxHeight: "260px",
    overflowY: "auto" as const,
    borderTop: "1px solid #e2e8f0",
};

export const importTableStyle = {
    width: "100%",
    borderCollapse: "collapse" as const,
    background: "#ffffff",
};

export const importTableHeaderStyle = {
    position: "sticky" as const,
    top: 0,
    padding: "9px 10px",
    borderBottom: "1px solid #e2e8f0",
    background: "#f8fafc",
    color: "#334155",
    fontSize: "12px",
    textAlign: "left" as const,
};

export const importTableCellStyle = {
    padding: "8px 10px",
    borderBottom: "1px solid #e2e8f0",
    color: "#475569",
    fontSize: "12px",
    verticalAlign: "top" as const,
};
export const kitsMissingTableStyle = {
    width: "100%",
    minWidth: "1000px",
    tableLayout: "fixed" as const,
    borderCollapse: "collapse" as const,
};


export const kitsIndividualTableStyle:
    CSSProperties = {
    width: "100%",
    minWidth: "1000px",
    tableLayout: "fixed",
    borderCollapse: "collapse",
};

export const kitHeaderBaseStyle = {
    padding: "10px 8px",
    borderBottom:
        "2px solid #cbd5e1",
    color: "#102957",
    fontSize: "12px",
    fontWeight: "800",
    textAlign: "left" as const,
    verticalAlign: "middle" as const,
    whiteSpace: "nowrap" as const,
};

export const materialKitThStyle = {
    ...kitHeaderBaseStyle,
    width: "11%",
};

export const descriptionKitThStyle = {
    ...kitHeaderBaseStyle,
    width: "24%",

};

export const typeKitThStyle = {
    ...kitHeaderBaseStyle,
    width: "6%",
    textAlign: "center" as const,
};

export const serialKitThStyle = {
    ...kitHeaderBaseStyle,
    width: "23%",
};

export const quantityKitThStyle = {
    ...kitHeaderBaseStyle,
    width: "13%",
    textAlign: "center" as const,
};

export const statusKitThStyle = {
    ...kitHeaderBaseStyle,
    width: "10%",
    textAlign: "center" as const,
};

export const kitCellBaseStyle = {
    padding: "8px",
    height: "44px",
    boxSizing: "border-box" as const,
    borderBottom:
        "1px solid #e2e8f0",
    color: "#334155",
    fontSize: "13px",
    verticalAlign: "middle" as const,
};

export const materialKitTdStyle = {
    ...kitCellBaseStyle,
    whiteSpace: "nowrap" as const,
};

export const descriptionKitTdStyle = {
    ...kitCellBaseStyle,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap" as const,

};



export const typeKitTdStyle = {
    ...kitCellBaseStyle,
    textAlign: "center" as const,
    whiteSpace: "nowrap" as const,
};

export const serialKitTdStyle = {
    ...kitCellBaseStyle,
    color: "#17335f",
    whiteSpace: "nowrap" as const,
};

export const quantityKitTdStyle = {
    ...kitCellBaseStyle,
    width: "13%",
    textAlign: "center" as const,
    whiteSpace: "nowrap" as const,
    fontVariantNumeric:
        "tabular-nums",
};

export const quantityAvailableKitTdStyle = {
    ...quantityKitTdStyle,
    color: "#102957",
    fontWeight: "800",
};


export const statusKitTdStyle = {
    ...kitCellBaseStyle,
    textAlign: "center" as const,
    whiteSpace: "nowrap" as const,
};
export const kitRowStyle = {
    cursor: "pointer",
    transition:
        "background-color 0.15s ease",
};

export const materialTotalTableStyle = {
    width: "100%",
    minWidth: "1000px",
    tableLayout: "fixed" as const,
    borderCollapse: "collapse" as const,
};

export const materialTotalHeaderBaseStyle = {
    padding: "10px 9px",
    borderBottom:
        "2px solid #cbd5e1",
    color: "#102957",
    fontSize: "14px",
    fontWeight: "800",
    verticalAlign: "middle" as const,
    whiteSpace: "nowrap" as const,
};

export const materialTotalThStyle = {
    ...materialTotalHeaderBaseStyle,
    width: "13%",
    textAlign: "left" as const,
};

export const descriptionTotalThStyle = {
    ...materialTotalHeaderBaseStyle,
    width: "27%",
    textAlign: "left" as const,
};

export const typeTotalThStyle = {
    ...materialTotalHeaderBaseStyle,
    width: "7%",
    textAlign: "center" as const,
};

export const quantityTotalThStyle = {
    ...materialTotalHeaderBaseStyle,
    width: "14%",
    textAlign: "center" as const,
};

export const statusTotalThStyle = {
    ...materialTotalHeaderBaseStyle,
    width: "11%",
    textAlign: "center" as const,
};

export const materialTotalCellBaseStyle = {
    height: "46px",
    boxSizing: "border-box" as const,
    padding: "8px 9px",
    borderBottom:
        "1px solid #e2e8f0",
    color: "#334155",
    fontSize: "13px",
    verticalAlign: "middle" as const,
};

export const materialTotalTdStyle = {
    ...materialTotalCellBaseStyle,
    whiteSpace: "nowrap" as const,
};

export const descriptionTotalTdStyle = {
    ...materialTotalCellBaseStyle,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap" as const,
};

export const typeTotalTdStyle = {
    ...materialTotalCellBaseStyle,
    textAlign: "center" as const,
};

export const quantityTotalTdStyle = {
    ...materialTotalCellBaseStyle,
    textAlign: "center" as const,
    whiteSpace: "nowrap" as const,
    fontVariantNumeric:
        "tabular-nums",
};

export const physicalTotalTdStyle = {
    ...quantityTotalTdStyle,
    color: "#166534",
    fontWeight: "800",
};

export const statusTotalTdStyle = {
    ...materialTotalCellBaseStyle,
    textAlign: "center" as const,
    whiteSpace: "nowrap" as const,
};

export const materialTotalRowStyle = {
    cursor: "pointer",
    transition:
        "background-color 0.15s ease",
};


export const kitDetailsToggleStyle = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "12px",
    width: "100%",
    minHeight: "44px",
    marginTop: "4px",
    padding: "10px 13px",
    border: "1px solid #cbd5e1",
    borderRadius: "9px",
    background: "#f8fafc",
    color: "#102957",
    fontSize: "13px",
    fontWeight: "800",
    textAlign: "left" as const,
    cursor: "pointer",
};

export const kitDetailsCountStyle = {
    marginLeft: "auto",
    padding: "4px 9px",
    borderRadius: "999px",
    background: "#dbeafe",
    color: "#1d4ed8",
    fontSize: "13px",
    fontWeight: "600",
};

export const kitDetailsArrowStyle = {
    display: "inline-block",
    color: "#475569",
    fontSize: "10px",
    transition:
        "transform 0.15s ease",
};

export const kitDetailsContainerStyle = {
    marginTop: "10px",
};

export const kitDetailsLoadingStyle = {
    padding: "20px",
    border: "1px dashed #cbd5e1",
    borderRadius: "9px",
    background: "#f8fafc",
    color: "#64748b",
    textAlign: "center" as const,
    fontSize: "13px",
};

export const kitDetailsTableContainerStyle = {
    width: "100%",
    maxHeight: "350px",
    overflowX: "auto" as const,
    overflowY: "auto" as const,
    border: "1px solid #e2e8f0",
    borderRadius: "9px",
};

export const kitDetailsTableStyle = {
    width: "100%",
    minWidth: "650px",
    tableLayout: "fixed" as const,
    borderCollapse: "collapse" as const,
    background: "#ffffff",
};

export const kitDetailHeaderBaseStyle = {
    position: "sticky" as const,
    top: 0,
    zIndex: 1,
    padding: "10px",
    borderBottom:
        "2px solid #cbd5e1",
    background: "#f1f5f9",
    color: "#102957",
    fontSize: "11px",
    fontWeight: "900",
    textTransform: "uppercase" as const,
    whiteSpace: "nowrap" as const,
};

export const kitDetailSerialThStyle = {
    ...kitDetailHeaderBaseStyle,
    width: "42%",
    textAlign: "left" as const,
};

export const kitDetailQuantityThStyle = {
    ...kitDetailHeaderBaseStyle,
    width: "19%",
    textAlign: "center" as const,
};

export const kitDetailStatusThStyle = {
    ...kitDetailHeaderBaseStyle,
    width: "20%",
    textAlign: "center" as const,
};

export const kitDetailCellBaseStyle = {
    height: "46px",
    boxSizing: "border-box" as const,
    padding: "8px 10px",
    borderBottom:
        "1px solid #e2e8f0",
    color: "#334155",
    fontSize: "12px",
    verticalAlign: "middle" as const,
};

export const kitDetailSerialTdStyle = {
    ...kitDetailCellBaseStyle,
    color: "#102957",
    textAlign: "left" as const,
    whiteSpace: "nowrap" as const,
};

export const kitDetailQuantityTdStyle = {
    ...kitDetailCellBaseStyle,
    textAlign: "center" as const,
    whiteSpace: "nowrap" as const,
    fontVariantNumeric:
        "tabular-nums",
};

export const kitDetailStatusTdStyle = {
    ...kitDetailCellBaseStyle,
    textAlign: "center" as const,
    whiteSpace: "nowrap" as const,
};

export const kitDetailTableRowStyle = {
    cursor: "pointer",
    background: "#ffffff",
    transition:
        "background-color 0.15s ease",
};



export const miniModalOverlayStyle = {
    position: "fixed" as const,
    inset: 0,
    zIndex: 3000,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "20px",
    background:
        "rgba(15, 23, 42, 0.45)",
};

export const miniModalStyle = {
    width: "100%",
    maxWidth: "650px",
    maxHeight: "85vh",
    overflowY: "auto" as const,
    boxSizing: "border-box" as const,
    padding: "22px",
    border: "1px solid #cbd5e1",
    borderRadius: "14px",
    background: "#ffffff",
    boxShadow:
        "0 25px 65px rgba(15, 23, 42, 0.4)",
};

export const miniModalTitleStyle = {
    margin: 0,
    color: "#102957",
    fontSize: "21px",
    overflowWrap: "anywhere" as const,
};

export const miniModalSummaryStyle = {
    display: "grid",
    gridTemplateColumns:
        "repeat(2, minmax(0, 1fr))",
    gap: "10px",
    marginBottom: "12px",
};

export const miniModalStatusStyle = {
    display: "flex",
    justifyContent: "flex-end",
    marginBottom: "14px",
};

export const miniModalSectionStyle = {
    padding: "15px",
    border: "1px solid #e2e8f0",
    borderRadius: "10px",
    background: "#ffffff",
};

export const miniModalDetailsGridStyle = {
    display: "grid",
    gridTemplateColumns:
        "repeat(auto-fit, minmax(140px, 1fr))",
    gap: "9px",
};

// Total de kits pendientes de recepción.
export const kitsPendingStyle = {
    display: "inline-block",
    minWidth: "60px",
    padding: "5px 8px",
    borderRadius: "999px",
    background: "#fff7ed",
    color: "#c2410c",
    fontSize: "11px",
    fontWeight: "900",
    textAlign: "center" as const,
    whiteSpace: "nowrap" as const,
};

// Cantidad documentada aún no recibida.
export const pendingQuantityTdStyle = {
    ...quantityTotalTdStyle,
    color: "#c2410c",
    fontWeight: "800",
};

// Estado fijo para material no recibido.
export const unavailableBadgeStyle = {
    display: "inline-block",
    minWidth: "100px",
    padding: "6px 10px",
    borderRadius: "999px",
    background: "#fee2e2",
    color: "#b91c1c",
    fontSize: "11px",
    fontWeight: "900",
    textAlign: "center" as const,
    whiteSpace: "nowrap" as const,
};

export const successStyle:
    CSSProperties = {
    marginBottom: "16px",
    padding: "13px 15px",
    border: "1px solid #bbf7d0",
    borderRadius: "9px",
    background: "#f0fdf4",
    color: "#166534",
    fontWeight: "700",
};


export const sequenceActionsStyle = {
    width: "100%",
    marginTop: "16px",
    marginBottom: "16px",
};

export const startSequenceButtonStyle = {
    width: "100%",
    minHeight: "44px",

    display: "flex",
    alignItems: "center",
    justifyContent: "center",

    padding: "10px 16px",

    border: "1px solid #cbd5e1",
    borderRadius: "8px",

    background: "#ffffff",
    color: "#17335f",

    fontFamily: "inherit",
    fontSize: "13px",
    fontWeight: "800",

    lineHeight: 1.2,
    textAlign: "center" as const,
    whiteSpace: "nowrap" as const,

    boxSizing: "border-box" as const,
    boxShadow: "none",

    transition:
        "border-color 160ms ease, background-color 160ms ease, color 160ms ease, opacity 160ms ease",

    cursor: "pointer",
};