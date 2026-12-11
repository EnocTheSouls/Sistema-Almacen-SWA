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
};

export const modalStyle = {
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

export const modalHeaderStyle = {
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",

  gap: "20px",
  marginBottom: "22px",
};

export const modalTitleStyle = {
  margin: 0,
  color: "#102957",
  fontSize: "24px",
};

export const modalDescriptionStyle = {
  margin: "7px 0 0",
  color: "#64748b",
  fontSize: "14px",
  lineHeight: 1.5,
};

export const closeButtonStyle = {
  width: "38px",
  height: "38px",
  flexShrink: 0,

  padding: 0,

  border:
    "1px solid #cbd5e1",

  borderRadius: "8px",

  background: "#ffffff",
  color: "#475569",

  fontSize: "24px",
  cursor: "pointer",
};

export const formGroupStyle = {
  display: "flex",
  flexDirection: "column" as const,
  gap: "7px",
};

export const formGroupFullStyle = {
  ...formGroupStyle,
  gridColumn: "1 / -1",
};

export const labelStyle = {
  color: "#17335f",
  fontSize: "13px",
  fontWeight: "700",
};

export const inputStyle = {
  width: "100%",
  minHeight: "43px",

  boxSizing:
    "border-box" as const,

  padding: "9px 12px",

  border:
    "1px solid #cbd5e1",

  borderRadius: "8px",

  background: "#ffffff",
  color: "#102957",

  fontFamily: "inherit",
  fontSize: "14px",
  outline: "none",
};

export const helpTextStyle = {
  color: "#64748b",
  fontSize: "12px",
};

export const modalActionsStyle = {
  display: "flex",
  justifyContent: "flex-end",

  gap: "10px",
  marginTop: "24px",
};

export const primaryButtonStyle = {
  minHeight: "40px",
  padding: "8px 15px",

  border:
    "1px solid #cbd5e1",

  borderRadius: "8px",

  background: "#ffffff",
  color: "#1c4e9c",

  fontSize: "13.5px",
  fontWeight: "800",

  cursor: "pointer",
  whiteSpace: "nowrap" as const,
};

export const secondaryButtonStyle = {
  minHeight: "40px",
  padding: "8px 15px",

  border:
    "1px solid #cbd5e1",

  borderRadius: "8px",

  background: "#ffffff",
  color: "#1c4e9c",

  fontSize: "13.5px",
  fontWeight: "800",

  cursor: "pointer",
  whiteSpace: "nowrap" as const,
};

export const errorStyle = {
  marginTop: "18px",
  marginBottom: "16px",

  padding: "14px 16px",

  border:
    "1px solid #fecaca",

  borderRadius: "10px",

  background: "#fef2f2",
  color: "#991b1b",

  fontSize: "14px",
};

export const messageStyle = {
  padding: "40px",
  borderRadius: "10px",

  background: "#f8fafc",
  color: "#64748b",

  textAlign: "center" as const,
};

export const emptyStyle = {
  padding: "40px",

  border:
    "1px dashed #cbd5e1",

  borderRadius: "10px",

  background: "#f8fafc",
  color: "#64748b",

  textAlign: "center" as const,
};

export const successStyle = {
  marginBottom: "18px",

  padding: "14px 16px",

  border:
    "1px solid #bbf7d0",

  borderRadius: "10px",

  background: "#f0fdf4",
  color: "#166534",

  fontSize: "14px",
  fontWeight: "700",
};