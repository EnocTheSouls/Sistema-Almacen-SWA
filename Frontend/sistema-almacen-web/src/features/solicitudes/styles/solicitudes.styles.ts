export const activeRequestsSectionStyle = {
    marginBottom: "24px",
    padding: "18px",
    border: "1px solid #cbd5e1",
    borderRadius: "12px",
    background: "#f8fafc",
};

export const activeRequestsHeaderStyle = {
    display: "flex",
    justifyContent: "space-between",
    gap: "14px",
    marginBottom: "14px",
};

export const activeRequestsTitleStyle = {
    margin: 0,
    color: "#102957",
    fontSize: "23px",
};

export const activeRequestsDescriptionStyle = {
    margin: "5px 0 0",
    color: "#64748b",
    fontSize: "15px",
    lineHeight: 1.4,
};

export const activeRequestsCounterStyle = {
    alignSelf: "flex-start",
    padding: "7px 12px",
    borderRadius: "999px",
    background: "#fee2e2",
    color: "#b91c1c",
    fontSize: "14px",
    fontWeight: "800",
    whiteSpace: "nowrap" as const,
};

export const activeRequestsListStyle = {
    width: "100%",
    maxHeight: "475px",
    paddingRight: "6px",
    overflowY: "auto" as const,
    overflowX: "hidden" as const,
    boxSizing: "border-box" as const,
};

export const activeRequestsColumnsHeaderStyle = {
    position: "sticky" as const,
    top: 0,
    zIndex: 2,

    display: "grid",
    gridTemplateColumns:
        "45px minmax(100px, 0.8fr) minmax(110px, 1fr) minmax(120px, 1fr) minmax(140px, 1.2fr) minmax(260px, 2fr) 80px",

    alignItems: "center",
    gap: "12px",

    marginBottom: "6px",
    padding: "8px 12px",

    borderBottom: "2px solid #cbd5e1",
    borderRadius: "6px 6px 0 0",
    background: "#e9eff7",

    color: "#475569",
    fontSize: "14px",
    fontWeight: "900",
    textTransform: "uppercase" as const,

    boxSizing: "border-box" as const,
};

export const activeRequestRowStyle = {
    width: "100%",
    minHeight: "62px",
    display: "grid",
    alignItems: "center",
    gap: "12px",
    marginBottom: "7px",
    padding: "9px 12px",
    borderTop: "1px solid #d8e0eb",
    borderRight: "1px solid #d8e0eb",
    borderBottom: "1px solid #d8e0eb",
    borderRadius: "8px",
    background: "#ffffff",
    color: "#102957",
    cursor: "pointer",
    boxSizing: "border-box" as const,
    boxShadow:
        "0 1px 3px rgba(15, 23, 42, 0.06)",
};

export const activeRequestIndexStyle = {
    color: "#64748b",
    fontSize: "14px",
    fontWeight: "900",
    textAlign: "center" as const,
};

export const activeRequestColumnStyle = {
    minWidth: 0,
    display: "flex",
    flexDirection: "column" as const,
    justifyContent: "center",
    gap: "3px",
    overflow: "hidden",
};

export const activeRequestNumberStyle = {
    display: "block",
    color: "#102957",
    fontSize: "16px",
    fontWeight: "900",
    whiteSpace: "nowrap" as const,
};

export const activeRequestMaterialStyle = {
    width: "100%",
    minWidth: 0,
    display: "flex",
    flexDirection: "column" as const,
    gap: "3px",
};

export const activeRequestMaterialNameStyle = {
    display: "block",
    width: "100%",
    minWidth: 0,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap" as const,
    color: "#102957",
    fontSize: "14px",
    fontWeight: "800",
    lineHeight: 1.2,
};

export const activeRequestMaterialNumberRowStyle = {
    minWidth: 0,
    display: "flex",
    alignItems: "center",
    gap: "7px",
};

export const activeRequestMaterialNumberStyle = {
    minWidth: 0,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap" as const,
    color: "#475569",
    fontSize: "13px",
    fontWeight: "700",
    lineHeight: 1.2,
};

export const additionalMaterialsStyle = {
    minWidth: "27px",
    height: "23px",
    flexShrink: 0,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "0 6px",
    border: "1px solid #ec4899",
    borderRadius: "999px",
    background: "#fdf2f8",
    color: "#be185d",
    fontSize: "12px",
    fontWeight: "900",
    boxSizing: "border-box" as const,
};

export const emptyMaterialStyle = {
    color: "#94a3b8",
    fontSize: "13px",
    fontWeight: "600",
};

export const activeRequestOpenButtonStyle = {
    minWidth: "72px",
    minHeight: "36px",
    padding: "6px 11px",
    border: "1px solid #102957",
    borderRadius: "7px",
    background: "#ffffff",
    color: "#102957",
    fontSize: "14px",
    fontWeight: "800",
    cursor: "pointer",
    whiteSpace: "nowrap" as const,
};

export const activeRequestsEmptyStyle = {
    padding: "22px",
    border: "1px dashed #cbd5e1",
    borderRadius: "9px",
    background: "#ffffff",
    color: "#64748b",
    fontSize: "15px",
    textAlign: "center" as const,
};

export const summaryGridStyle = {
    display: "grid",
    gridTemplateColumns:
        "repeat(auto-fit, minmax(145px, 1fr))",
    gap: "12px",
    marginBottom: "23px",
};

export const summaryCardStyle = {
    minHeight: "84px",
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "center",
    justifyContent: "center",
    padding: "14px 17px",
    borderRadius: "10px",
    textAlign: "center" as const,
};

export const summaryNumberStyle = {
    display: "block",
    fontSize: "27px",
    fontWeight: "800",
    lineHeight: 1,
    letterSpacing: "-0.5px",
};

export const summaryLabelStyle = {
    display: "block",
    marginTop: "12px",
    fontSize: "20px",
    fontWeight: "700",
    lineHeight: 1.2,
    letterSpacing: "0.2px",
    textAlign: "center" as const,
};

export const solicitudesHeaderStyle = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "20px",
    marginBottom: "24px",
};

export const solicitudesTitleStyle = {
    margin: 0,
    color: "#102957",
    fontSize: "30px",
};

export const solicitudesDescriptionStyle = {
    margin: "7px 0 0",
    color: "#64748b",
    fontSize: "16px",
    lineHeight: 1.5,
};

export const solicitudesPrimaryButtonStyle = {
    minHeight: "46px",
    padding: "11px 18px",
    border: "none",
    borderRadius: "9px",
    background: "#102957",
    color: "#ffffff",
    fontSize: "15px",
    fontWeight: "700",
    cursor: "pointer",
    whiteSpace: "nowrap" as const,
};
export const solicitudesFiltersStyle = {
    display: "grid",
    alignItems: "end",
    gap: "13px",
    marginBottom: "25px",
    padding: "17px",
    border: "1px solid #e2e8f0",
    borderRadius: "10px",
    background: "#f8fafc",
    width: "100%",
    maxWidth: "100%",
    minWidth: 0,
    overflow: "hidden",
    boxSizing: "border-box" as const,
};

export const solicitudesFilterGroupStyle = {
    display: "flex",
    flexDirection: "column" as const,
    gap: "7px",
    minWidth: 0,
};

export const solicitudesFilterLabelStyle = {
    color: "#17335f",
    fontSize: "15px",
    fontWeight: "700",
};

export const solicitudesFilterInputStyle = {
    width: "100%",
    minWidth: 0,
    minHeight: "46px",
    boxSizing: "border-box" as const,
    padding: "9px 12px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    background: "#ffffff",
    color: "#102957",
    fontSize: "15px",
    outline: "none",
};

export const solicitudesSecondaryButtonStyle = {
    minHeight: "46px",
    alignSelf: "flex-end",
    padding: "10px 16px",
    border: "1px solid #cbd5e1",
    borderRadius: "9px",
    background: "#ffffff",
    color: "#334155",
    fontSize: "15px",
    fontWeight: "700",
    cursor: "pointer",
    whiteSpace: "nowrap" as const,
};

export const productionActiveSectionStyle = {
    marginBottom: "24px",
    padding: "18px",
    border: "1px solid #cbd5e1",
    borderRadius: "12px",
    background: "#f8fafc",
};

export const productionResultsHeaderStyle = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "15px",
    marginBottom: "14px",
};

export const productionSectionTitleStyle = {
    margin: 0,
    color: "#102957",
    fontSize: "22px",
};

export const productionDescriptionStyle = {
    margin: "5px 0 0",
    color: "#64748b",
    fontSize: "15px",
    lineHeight: 1.4,
};

export const productionCounterStyle = {
    alignSelf: "flex-start",
    padding: "8px 13px",
    borderRadius: "999px",
    background: "#fee2e2",
    color: "#b91c1c",
    fontSize: "14px",
    fontWeight: "800",
    whiteSpace: "nowrap" as const,
};


export const receivedResultsHeaderStyle = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap" as const,
    gap: "15px",
    marginBottom: "14px",
};

export const receivedSectionTitleStyle = {
    margin: 0,
    color: "#102957",
    fontSize: "22px",
};

export const receivedCounterStyle = {
    padding: "8px 13px",
    borderRadius: "999px",
    background: "#eff6ff",
    color: "#1d4ed8",
    fontSize: "14px",
    fontWeight: "700",
    whiteSpace: "nowrap" as const,
};


export const solicitudesPageContainerStyle = {
    width: "100%",
    maxWidth: "1300px",
    margin: "0 auto",
};

export const solicitudesCardStyle = {
    padding: "30px",
    borderRadius: "16px",
    background: "#ffffff",
    boxShadow:
        "0 4px 15px rgba(0, 0, 0, 0.08)",
};

export const solicitudesErrorStyle = {
    marginBottom: "18px",
    padding: "14px 16px",
    border: "1px solid #fecaca",
    borderRadius: "10px",
    background: "#fef2f2",
    color: "#991b1b",
    fontSize: "15px",
    fontWeight: "700",
};

export const solicitudesSuccessStyle = {
    marginBottom: "18px",
    padding: "14px 16px",
    border: "1px solid #bbf7d0",
    borderRadius: "10px",
    background: "#f0fdf4",
    color: "#166534",
    fontSize: "15px",
    fontWeight: "700",
};