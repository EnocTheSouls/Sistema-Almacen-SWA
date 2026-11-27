import type { CSSProperties, ReactNode } from "react";
import { SkeletonTable } from "./Skeleton";
import { EmptyState } from "./EmptyState";

type AsyncViewProps = {
  loading?: boolean;
  error?: string | null;
  empty?: boolean;
  onRetry?: () => void;
  emptyTitle?: string;
  emptyMessage?: string;
  loadingRows?: number;
  children: ReactNode;
};

// Envuelve contenido con estados de carga, error (con reintento) y vacío.
export function AsyncView({
  loading = false,
  error = null,
  empty = false,
  onRetry,
  emptyTitle = "Sin resultados",
  emptyMessage,
  loadingRows = 5,
  children,
}: AsyncViewProps) {
  if (loading) {
    return (
      <div style={{ padding: "18px 4px" }}>
        <SkeletonTable rows={loadingRows} />
      </div>
    );
  }

  if (error) {
    return (
      <EmptyState
        title="Algo salio mal"
        message={error}
        action={
          onRetry ? (
            <button style={retryButtonStyle} onClick={onRetry}>
              Reintentar
            </button>
          ) : undefined
        }
      />
    );
  }

  if (empty) {
    return <EmptyState title={emptyTitle} message={emptyMessage} />;
  }

  return <>{children}</>;
}

const retryButtonStyle: CSSProperties = {
  padding: "9px 16px",
  border: "none",
  borderRadius: 8,
  background: "#1c4e9c",
  color: "#ffffff",
  fontWeight: 600,
  cursor: "pointer",
};