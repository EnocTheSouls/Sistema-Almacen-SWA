import {
  useContext,
} from "react";

import {
  NotificationContext,
} from "../context/NotificationContext";

// Permite consumir las notificaciones
// desde componentes descendientes.
export function useNotifications() {
  const context =
    useContext(
      NotificationContext
    );

  if (!context) {
    throw new Error(
      "useNotifications debe utilizarse dentro de NotificationProvider."
    );
  }

  return context;
}
