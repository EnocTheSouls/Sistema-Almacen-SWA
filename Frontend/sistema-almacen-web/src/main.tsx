import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./index.css";
import ErrorBoundary from "./app/components/ErrorBoundary";
import {
  NotificationProvider,
} from "./notifications/providers/NotificationProvider";


createRoot(
  document.getElementById("root")!,
).render(
  <BrowserRouter>
    <ErrorBoundary>
      <NotificationProvider>
        <App />
      </NotificationProvider>
    </ErrorBoundary>
  </BrowserRouter>
);