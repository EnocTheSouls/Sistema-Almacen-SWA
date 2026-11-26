import { Component } from "react";
import type { ErrorInfo, ReactNode } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  tieneError: boolean;
  mensaje: string;
}

// Contiene la UI ante un error no controlado de React,
// evitando que la pantalla quede en blanco.
export default class ErrorBoundary extends Component<Props, State> {
  state: State = { tieneError: false, mensaje: "" };

  static getDerivedStateFromError(error: Error): State {
    return { tieneError: true, mensaje: error.message };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Error no controlado en la UI:", error, info);
  }

  render() {
    if (this.state.tieneError) {
      return (
        <div style={estilo}>
          <h1 style={titulo}>Ocurrió un error inesperado</h1>
          <p>Recarga la página o contacta al administrador.</p>
          <button style={boton} onClick={() => window.location.reload()}>
            Recargar
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

const estilo = {
  minHeight: "60vh",
  display: "flex",
  flexDirection: "column" as const,
  alignItems: "center",
  justifyContent: "center",
  gap: "12px",
  color: "#17335f",
  textAlign: "center" as const,
  padding: "24px",
};

const titulo = { fontSize: "20px", margin: 0 };

const boton = {
  padding: "10px 18px",
  borderRadius: "8px",
  border: "1px solid #17335f",
  background: "#17335f",
  color: "#fff",
  cursor: "pointer",
  fontWeight: 700,
};