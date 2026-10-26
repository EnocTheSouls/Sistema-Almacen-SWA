import {
  HubConnectionBuilder,
  HubConnectionState,
  LogLevel,
} from "@microsoft/signalr";

import {
  apiBaseUrl,
} from "../api/apiClient";

export interface SolicitudNotificacion {
  tipo: string;
  titulo: string;
  mensaje: string;
  idSolicitud: number;
  proyecto: string;
  familia: string;
  estacion: string;
  fecha: string;
}

const hubUrl =
  `${apiBaseUrl}/hubs/notificaciones`;


// Crea la conexión en tiempo real.
export function crearConexionNotificaciones(
  token: string,
  alRecibirSolicitud: (
    notificacion:
      SolicitudNotificacion
  ) => void
) {
  const conexion =
    new HubConnectionBuilder()
      .withUrl(
        hubUrl,
        {
          accessTokenFactory:
            () => token,
        }
      )
      .withAutomaticReconnect([
        0,
        2000,
        5000,
        10000,
      ])
      .configureLogging(
        LogLevel.Warning
      )
      .build();

  conexion.on(
    "SolicitudCreada",
    alRecibirSolicitud
  );

  return conexion;
}

// Inicia la conexión si está desconectada.
export async function iniciarConexion(
  conexion: ReturnType<
    typeof crearConexionNotificaciones
  >
) {
  if (
    conexion.state !==
    HubConnectionState.Disconnected
  ) {
    return;
  }

  await conexion.start();
}