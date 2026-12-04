import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./index.css";
import ErrorBoundary from "./app/components/ErrorBoundary";
import { ToastProvider } from "./app/components/Toast";
import { skeletonKeyframes } from "./app/components/Skeleton";
import {
  NotificationProvider,
} from "./notifications/providers/NotificationProvider";

const styleEl = document.createElement("style");
styleEl.textContent = skeletonKeyframes;
document.head.appendChild(styleEl);

// En produccion no se registra detalle de errores en consola:
// evita exponer tokens, rutas o datos de negocio al usuario final.
if (import.meta.env.PROD) {
  console.error = () => {};
  console.warn = () => {};
}

createRoot(
  document.getElementById("root")!,
).render(
  <BrowserRouter>
    <ErrorBoundary>
      <ToastProvider>
        <NotificationProvider>
          <App />
        </NotificationProvider>
      </ToastProvider>
    </ErrorBoundary>
  </BrowserRouter>
);