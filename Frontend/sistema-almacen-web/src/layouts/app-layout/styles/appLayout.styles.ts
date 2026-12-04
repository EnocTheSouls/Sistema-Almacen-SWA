
export const layoutStyle = {
  width: "100%",

  minHeight: "calc(100vh - 58px)",

  display: "flex",
  
  alignItems: "stretch",

  overflowX: "hidden" as const,

  background: "#f1f5f9",
};
export const contentContainerStyle = {
  flex: "1 1 auto",

  display: "flex",
  flexDirection: "column" as const,

  width: "100%",
  minWidth: 0,
  minHeight: "calc(100vh - 58px)",

  alignSelf: "stretch",

  overflowX: "hidden" as const,
};

export const headerStyle = {
  height: "70px",
  flexShrink: 0,
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  padding: "0 30px",
  // Fondo con leve degradado y linea de marca abajo.
  background:
    "linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)",
  boxShadow: "0 2px 8px rgba(16, 41, 87, 0.08)",
};

export const systemNameStyle = {
  color: "#102957",
  fontSize: "22px",
  fontWeight: "700",
};

export const profileAreaStyle = {
  display: "flex",
  alignItems: "center",
  gap: "10px",
};

export const roleStyle = {
  color: "#102957",
  fontSize: "14px",
  fontWeight: "700",
  letterSpacing: "0.5px",
};

export const settingsButtonStyle = {
  width: "38px",
  height: "38px",
  flexShrink: 0,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: 0,
  border: "1px solid #cbd5e1",
  borderRadius: "9px",
  background: "#ffffff",
  color: "#102957",
  cursor: "pointer",
};

export const mainStyle = {
  flex: "1 1 auto",

  width: "100%",
  minWidth: 0,

  padding: "30px",
  boxSizing: "border-box" as const,

  // Degradado muy sutil: evita el fondo plano sin distraer.
  background:
    "linear-gradient(180deg, #f8fafc 0%, #f1f5f9 260px)",
};

export const modalOverlayStyle = {
  position: "fixed" as const,
  inset: 0,
  zIndex: 2000,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "24px",
  background:
    "rgba(15, 23, 42, 0.62)",
  backdropFilter: "blur(2px)",
  WebkitBackdropFilter: "blur(2px)",
};

export const profileModalStyle = {
  width: "100%",
  maxWidth: "470px",
  padding: "27px",
  boxSizing: "border-box" as const,
  borderRadius: "16px",
  background: "#ffffff",
  color: "#102957",
  boxShadow:
    "0 25px 70px rgba(15, 23, 42, 0.35)",
};

export const modalHeaderStyle = {
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: "18px",
  marginBottom: "22px",
};

export const modalTitleStyle = {
  margin: 0,
  color: "#102957",
  fontSize: "24px",
};

export const modalDescriptionStyle = {
  margin: "6px 0 0",
  color: "#64748b",
  fontSize: "14px",
  lineHeight: 1.5,
};

export const modalCloseButtonStyle = {
  width: "37px",
  height: "37px",
  flexShrink: 0,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: 0,
  border: "1px solid #cbd5e1",
  borderRadius: "8px",
  background: "#ffffff",
  color: "#475569",
  fontSize: "24px",
  cursor: "pointer",
};

export const profileInformationStyle = {
  marginBottom: "14px",
  padding: "14px",
  border: "1px solid #e2e8f0",
  borderRadius: "9px",
  background: "#f8fafc",
};

export const profileLabelStyle = {
  display: "block",
  marginBottom: "5px",
  color: "#64748b",
  fontSize: "12px",
  fontWeight: "700",
};

export const profileValueStyle = {
  color: "#102957",
  fontSize: "15px",
};

export const profileNoticeStyle = {
  marginTop: "18px",
  padding: "12px 14px",
  borderRadius: "9px",
  background: "#eff6ff",
  color: "#1d4ed8",
  fontSize: "13px",
  lineHeight: 1.5,
};

export const modalActionsStyle = {
  display: "flex",
  justifyContent: "flex-end",
  marginTop: "22px",
};

export const primaryButtonStyle = {
  minHeight: "42px",
  padding: "10px 18px",
  border: "none",
  borderRadius: "8px",
  background: "#102957",
  color: "#ffffff",
  fontSize: "14px",
  fontWeight: "700",
  cursor: "pointer",
};

export const headerLeftStyle = {
  display: "flex",
  alignItems: "center",
  gap: "10px",
};

export const menuButtonStyle = {
  width: "40px",
  height: "40px",
  flexShrink: 0,
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  padding: 0,
  border: "1px solid #cbd5e1",
  borderRadius: "9px",
  background: "#ffffff",
  color: "#102957",
  cursor: "pointer",
};

export const mobileOverlayStyle = {
  position: "fixed" as const,
  inset: 0,
  zIndex: 2990,
  padding: 0,
  border: "none",
  background:
    "rgba(15, 23, 42, 0.58)",
  cursor: "pointer",
};
