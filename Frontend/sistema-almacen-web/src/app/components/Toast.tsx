import {
  createContext,
  useCallback,
  useContext,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

type ToastType = "success" | "error" | "info";

type ToastItem = {
  id: number;
  type: ToastType;
  message: string;
};

type ToastContextValue = {
  show: (message: string, type?: ToastType) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast debe usarse dentro de <ToastProvider>.");
  }
  return ctx;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const show = useCallback((message: string, type: ToastType = "info") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, type, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  return (
    <ToastContext.Provider value={{ show }}>
      {children}
      <div style={containerStyle} aria-live="polite" aria-atomic="false">
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            style={{ ...toastBaseStyle, ...variantStyle(t.type) }}
          >
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

const containerStyle: CSSProperties = {
  position: "fixed",
  top: 16,
  right: 16,
  display: "flex",
  flexDirection: "column",
  gap: 10,
  zIndex: 9999,
  maxWidth: 360,
};

const toastBaseStyle: CSSProperties = {
  padding: "12px 16px",
  borderRadius: 10,
  color: "#ffffff",
  fontSize: 14,
  fontWeight: 600,
  boxShadow: "0 8px 24px rgba(15, 23, 42, 0.25)",
  animation: "swaToastIn 0.18s ease-out",
};

function variantStyle(type: ToastType): CSSProperties {
  if (type === "success") return { background: "#16a34a" };
  if (type === "error") return { background: "#dc2626" };
  return { background: "#2563eb" };
}