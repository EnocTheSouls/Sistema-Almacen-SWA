export const dashboardHeaderStyle = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "20px",
    marginBottom: "12px",
};

export const dashboardTitleStyle = {
    margin: 0,
    color: "#102957",
    fontSize: "30px",
};

export const dashboardWelcomeStyle = {
    margin: "7px 0 0",
    color: "#64748b",
    fontSize: "15px",
};

export const dashboardHeaderActionsStyle = {
    display: "flex",
    alignItems: "center",
    gap: "10px",
};

export const dashboardClockStyle = {
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "flex-end",
    marginRight: "10px",
};

export const dashboardTimeStyle = {
    color: "#102957",
    fontSize: "27px",
    fontWeight: "800",
    lineHeight: 1,
};

export const dashboardDateStyle = {
    marginTop: "6px",
    color: "#64748b",
    fontSize: "13px",
    textTransform:
        "capitalize" as const,
};

export const dashboardIconButtonStyle = {
    width: "44px",
    height: "44px",
    border: "1px solid #dbe3ee",
    borderRadius: "9px",
    background: "#ffffff",
    color: "#102957",
    fontSize: "22px",
    cursor: "pointer",
};


export const dashboardKpiGridStyle = {
    display: "grid",
    gridTemplateColumns:
        "repeat(3, minmax(220px, 1fr))",
    gap: "18px",
    marginBottom: "28px",
};

export const dashboardKpiCardStyle = {
    minHeight: "155px",
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "center",
    justifyContent: "center",
    padding: "22px",
    borderRadius: "12px",
    textAlign: "center" as const,
    boxShadow: "0 8px 24px rgba(16, 41, 87, 0.1)",
    transition:
        "box-shadow 160ms cubic-bezier(0.4, 0, 0.2, 1), transform 160ms cubic-bezier(0.4, 0, 0.2, 1)",
};

export const dashboardKpiNumberStyle = {
    fontSize: "52px",
    fontWeight: "800",
    lineHeight: 1,
    letterSpacing: "-0.02em",
};

export const dashboardKpiTitleStyle = {
    margin: "10px 0 5px",
    fontSize: "21px",
};

export const dashboardKpiDescriptionStyle = {
    fontSize: "14px",
    opacity: 0.9,
};

export const dashboardKpiTooltipStyle = {
    position: "absolute" as const,
    bottom: "calc(100% + 2px)",
    left: "50%",
    transform: "translateX(-50%)",
    zIndex: 5,
    width: "max-content",
    maxWidth: "140px",
    padding: "5px 8px",
    borderRadius: "7px",
    background: "#475569",
    color: "#ffffff",
    fontSize: "11px",
    fontWeight: "600",
    lineHeight: 1.3,
    textAlign: "center" as const,
    pointerEvents: "none" as const,
    boxShadow: "0 4px 12px rgba(71, 85, 105, 0.25)",
};

export const dashboardKpiTooltipArrowStyle = {
    position: "absolute" as const,
    top: "100%",
    left: "50%",
    width: "8px",
    height: "8px",
    marginLeft: "-4px",
    marginTop: "-4px",
    background: "#475569",
    transform: "rotate(45deg)",
};

export const pendingSectionStyle = {
    flex: 1,
    display: "flex",
    flexDirection: "column" as const,
    width: "100%",
    minWidth: 0,
    minHeight: "260px",
    padding: "22px",
    boxSizing: "border-box" as const,
    border: "1px solid #dbe3ee",
    borderRadius: "12px",
    background: "#f5f7fb",
    boxShadow: "0 8px 24px rgba(16, 41, 87, 0.1)",
};

export const pendingHeaderStyle = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "10px",
    marginBottom: "18px",
};

export const pendingSectionTitleStyle = {
    margin: 0,
    color: "#102957",
    fontSize: "22px",
};

export const pendingSectionDescriptionStyle = {
    margin: "5px 0 0",
    color: "#64748b",
    fontSize: "15px",
};

export const pendingCounterStyle = {
    padding: "9px 14px",
    borderRadius: "999px",
    background: "#fee2e2",
    color: "#b91c1c",
    fontSize: "15px",
    fontWeight: "800",
};

export const pendingEmptyStyle = {
    flex: 1,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    minWidth: 0,
    minHeight: "180px",
    padding: "38px",
    boxSizing: "border-box" as const,
    border: "1px dashed #cbd5e1",
    borderRadius: "8px",
    background: "#f8fafc",
    color: "#64748b",
    fontSize: "15px",
    textAlign: "center" as const,
};

export const operationalTableContainerStyle = {
    width: "100%",
    maxWidth: "100%",
    minWidth: 0,
    overflowX: "auto" as const,
    border: "1px solid #dbe3ee",
    borderRadius: "8px",
    background: "#ffffff",
    boxSizing: "border-box" as const,
};

export const operationalTableStyle = {
    width: "100%",
    minWidth: "900px",
    borderCollapse: "separate" as const,
    borderSpacing: "0 15px",
};

export const operationalTableHeaderStyle = {
    background: "#dfe7f1",
};

export const operationalThStyle = {
    padding: "12px 14px",
    borderBottom: "2px solid #cbd5e1",
    color: "#102957",
    fontSize: "14px",
    fontWeight: "800",
    textAlign: "center" as const,
    whiteSpace: "nowrap" as const,
    textTransform: "uppercase" as const,
};

export const operationalRowStyle = {
    background: "#ffffff",
    cursor: "pointer",
    outline: "none",
    boxShadow:
        "0 2px 7px rgba(15, 23, 42, 0.10)",
    transition:
        "background 150ms ease, box-shadow 150ms ease, transform 150ms ease",
};

export const operationalTdStyle = {
    padding: "14px",
    borderTop: "1px solid #d8e0eb",
    borderBottom: "1px solid #d8e0eb",
    color: "#334155",
    fontSize: "15px",
    verticalAlign: "middle" as const,
    whiteSpace: "nowrap" as const,
    background: "#ffffff",
    textAlign: "center" as const,
};

export const operationalTimeStyle = {
    display: "inline-block",
    minWidth: "76px",
    padding: "5px 9px",
    borderRadius: "999px",
    fontSize: "16px",
    fontWeight: "800",
    textAlign: "center" as const,
    whiteSpace: "nowrap" as const,
};

export const operationalOpenButtonStyle = {
    border: "1px solid #102957",
    background: "#102957",
    color: "#ffffff",
    fontWeight: "800",
    whiteSpace: "nowrap" as const,
    cursor: "pointer",
    boxShadow:
        "0 2px 5px rgba(15, 41, 87, 0.18)",
    transition:
        "background 150ms ease, transform 150ms ease",
};

export const pendingSectionActionsStyle = {
    display: "flex",
    justifyContent: "flex-end",
    marginTop: "18px",
};

export const pendingViewAllButtonStyle = {
    minHeight: "42px",
    padding: "10px 17px",
    border: "1px solid #102957",
    borderRadius: "8px",
    background: "#ffffff",
    color: "#102957",
    fontSize: "15px",
    fontWeight: "700",
    cursor: "pointer",
};

export const designAlertsSectionStyle = {
    flex: 1,
    display: "flex",
    flexDirection: "column" as const,
    width: "100%",
    minWidth: 0,
    minHeight: "260px",
    marginTop: "20px",
    padding: "22px",
    boxSizing: "border-box" as const,
    border: "1px solid #dbe3ee",
    borderRadius: "12px",
    background: "#f5f7fb",
    boxShadow:
        "0 6px 20px rgba(15, 23, 42, 0.07)",
};

export const designAlertsHeaderStyle = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap" as const,
    gap: "10px",
    marginBottom: "18px",
};

export const designAlertsTitleStyle = {
    margin: 0,
    color: "#102957",
    fontSize: "22px",
};

export const designAlertsDescriptionStyle = {
    margin: "5px 0 0",
    color: "#64748b",
    fontSize: "15px",
};

export const designAlertsViewAllButtonStyle = {
    minHeight: "42px",
    padding: "10px 17px",
    border: "1px solid #102957",
    borderRadius: "8px",
    background: "#ffffff",
    color: "#102957",
    fontSize: "15px",
    fontWeight: "700",
    cursor: "pointer",
};

export const designAlertsEmptyStyle = {
    flex: 1,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    minWidth: 0,
    minHeight: "180px",
    padding: "38px",
    boxSizing: "border-box" as const,
    border: "1px dashed #cbd5e1",
    borderRadius: "8px",
    background: "#f8fafc",
    color: "#64748b",
    fontSize: "15px",
    textAlign: "center" as const,
};

export const designAlertsTableContainerStyle = {
    width: "100%",
    maxWidth: "100%",
    minWidth: 0,
    overflowX: "auto" as const,
    overflowY: "hidden" as const,
    border: "1px solid #e2e8f0",
    borderRadius: "8px",
    boxSizing: "border-box" as const,
};

export const designAlertsTableStyle = {
    width: "100%",
    minWidth: "700px",
    borderCollapse: "collapse" as const,
};

export const designAlertsTableHeaderStyle = {
    background: "#f1f5f9",
};

export const designAlertsThStyle = {
    padding: "13px",
    borderBottom: "2px solid #cbd5e1",
    color: "#102957",
    fontSize: "14px",
    fontWeight: "800",
    textAlign: "left" as const,
    whiteSpace: "nowrap" as const,
};

export const designAlertsTdStyle = {
    padding: "14px 13px",
    borderBottom: "1px solid #e2e8f0",
    color: "#334155",
    fontSize: "15px",
};

export const designAlertDaysBadgeStyle = {
    display: "inline-block",
    padding: "6px 10px",
    borderRadius: "999px",
    fontSize: "14px",
    fontWeight: "800",
    whiteSpace: "nowrap" as const,
};

export const designModalOverlayStyle = {
    position: "fixed" as const,
    inset: 0,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "20px",
    boxSizing: "border-box" as const,
    background:
        "rgba(15, 23, 42, 0.60)",
    zIndex: 3000,
};

export const designModalStyle = {
    width: "100%",
    maxWidth: "1400px",
    maxHeight: "90vh",
    overflowY: "auto" as const,
    padding: "24px",
    boxSizing: "border-box" as const,
    borderRadius: "16px",
    background: "#ffffff",
};

export const designModalHeaderStyle = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "16px",
    marginBottom: "20px",
};

export const designModalTitleStyle = {
    margin: 0,
    color: "#102957",
    fontSize: "30px",
};

export const designModalDescriptionStyle = {
    margin: "6px 0 0",
    color: "#64748b",
    fontSize: "15px",
    lineHeight: 1.5,
};

export const designModalCloseButtonStyle = {
    width: "42px",
    height: "42px",
    flexShrink: 0,
    border: "none",
    borderRadius: "8px",
    background: "#e2e8f0",
    color: "#102957",
    cursor: "pointer",
    fontSize: "25px",
};

export const designModalPaginationStyle = {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexWrap: "wrap" as const,
    gap: "12px",
    marginTop: "20px",
};

export const designModalPaginationButtonStyle = {
    minHeight: "42px",
    padding: "8px 16px",
    border: "1px solid #dbe3ee",
    borderRadius: "8px",
    background: "#ffffff",
    color: "#102957",
    fontSize: "14px",
    fontWeight: "700",
};

export const designModalPaginationInfoStyle = {
    color: "#475569",
    fontSize: "14px",
    fontWeight: "700",
};

export const dashboardNotificationStyle = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "12px",
    marginBottom: "18px",
    padding: "13px 15px",
    border: "1px solid #bbf7d0",
    borderRadius: "9px",
    background: "#f0fdf4",
    color: "#166534",
    fontSize: "15px",
    fontWeight: "700",
};

export const dashboardDismissNotificationStyle = {
    minHeight: "34px",
    flexShrink: 0,
    padding: "6px 11px",
    border: "1px solid #86efac",
    borderRadius: "7px",
    background: "#ffffff",
    color: "#166534",
    fontSize: "13px",
    fontWeight: "800",
    cursor: "pointer",
    whiteSpace: "nowrap" as const,
};


export const dashboardPageContainerStyle = {
    width: "100%",
    maxWidth: "100%",
    minWidth: 0,
    margin: 0,
    padding: "0",
    boxSizing: "border-box" as const,
    overflowX: "hidden" as const,
    display: "flex",
    flexDirection: "column" as const,
};

export const dashboardMainContainerStyle = {
    display: "flex",
    flexDirection: "column" as const,

    width: "100%",
    minWidth: 0,

    minHeight:
        "calc(100dvh - 145px)",

    padding: "30px",
    boxSizing: "border-box" as const,

    borderRadius: "16px",
    background: "#ffffff",

    boxShadow:
        "0 4px 15px rgba(0, 0, 0, 0.08)",
};

export const dashboardLoadingStyle = {
    padding: "45px",
    borderRadius: "8px",
    background: "#f8fafc",
    color: "#64748b",
    fontSize: "16px",
    fontWeight: "700",
    textAlign: "center" as const,
};

export const dashboardErrorStyle = {
    marginBottom: "18px",
    padding: "13px 15px",
    border: "1px solid #fecaca",
    borderRadius: "9px",
    background: "#fef2f2",
    color: "#991b1b",
    fontSize: "15px",
    fontWeight: "700",
};