import {
  createContext,
} from "react";

import type {
  SolicitudNotificacion,
} from "../../services/notificacionService";

export interface NotificationContextValue {
  notificaciones:
  SolicitudNotificacion[];

  totalNuevas: number;

  sonidoActivo: boolean;

  activarSonido:
  () => Promise<void>;

  limpiarNotificaciones:
  () => void;
}

export const NotificationContext =
  createContext<
    NotificationContextValue |
    undefined
  >(undefined);

