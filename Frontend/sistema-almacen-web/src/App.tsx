import {
  AppRoutes,
} from "./app/routes/AppRoutes";

export default function App() {
  return (
    <div style={appStyle}>
      <main style={mainStyle}>
        <AppRoutes />
      </main>

      <footer style={footerStyle}>
        <span>
          © {new Date().getFullYear()} Sistema Web de Almacén (SWA)
        </span>

        <span style={footerSeparatorStyle}>
          |
        </span>

        <span>
          Control y trazabilidad de materiales
        </span>

        <span style={footerBadgeStyle}>
          Uso interno
        </span>
      </footer>
    </div>
  );
}

const appStyle = {
  minHeight: "100vh",
  display: "flex",
  flexDirection: "column" as const,
  background: "#f8fafc",
};

const mainStyle = {
  flex: 1,
  width: "100%",
};

const footerStyle = {
  width: "100%",
  minHeight: "58px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  flexWrap: "wrap" as const,
  gap: "8px",
  padding: "14px 20px",
  boxSizing: "border-box" as const,
  borderTop: "1px solid #dbe3ee",
  background: "#ffffff",
  color: "#64748b",
  fontSize: "12px",
  textAlign: "center" as const,
};

const footerSeparatorStyle = {
  color: "#cbd5e1",
};

const footerBadgeStyle = {
  padding: "4px 9px",
  borderRadius: "999px",
  background: "#eaf0f8",
  color: "#17335f",
  fontSize: "11px",
  fontWeight: "700",
};