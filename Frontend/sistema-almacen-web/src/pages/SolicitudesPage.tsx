import {
  useEffect,
  useMemo,
  useState,
} from "react";

import axios from "axios";

import { Layout } from "../layouts/app-layout/AppLayout";

import {
  NuevaSolicitudModal,
} from "../features/solicitudes/components/NuevaSolicitudModal";

import {
  SolicitudDetalleModal,
} from "../features/solicitudes/components/SolicitudDetalleModal";

import {
  ListaPeticionesActivas,
} from "../features/solicitudes/components/ListaPeticionesActivas";

import {
  ResumenSolicitudes,
} from "../features/solicitudes/components/ResumenSolicitudes";

import {
  FiltrosSolicitudes,
} from "../features/solicitudes/components/FiltrosSolicitudes";

import {
  EncabezadoSolicitudes,
} from "../features/solicitudes/components/EncabezadoSolicitudes";

import {
  PeticionesProduccion,
} from "../features/solicitudes/components/PeticionesProduccion";

import {
  SolicitudesRecibidas,
} from "../features/solicitudes/components/SolicitudesRecibidas";

import {
  solicitudesCardStyle,
  solicitudesErrorStyle,
  solicitudesPageContainerStyle,
  solicitudesSuccessStyle,
} from "../features/solicitudes/styles/solicitudes.styles";

import {
  obtenerSolicitudes,
} from "../services/solicitudService";

import type {
  Solicitud,
} from "../types/solicitud";

import {
  obtenerUsuarioActual,
} from "../auth/userSession";

export function SolicitudesPage() {
  const currentUser =
    obtenerUsuarioActual();

  const rolActual =
    currentUser?.role
      ?.trim()
      .toUpperCase()
      .normalize("NFD")
      .replace(
        /[\u0300-\u036f]/g,
        ""
      ) ?? "";

  const esProduccion =
    rolActual === "PRODUCCION";

  const [
    solicitudes,
    setSolicitudes,
  ] = useState<Solicitud[]>([]);

  const [
    solicitudSeleccionada,
    setSolicitudSeleccionada,
  ] = useState<Solicitud | null>(
    null
  );

  const [
    mostrarNuevaSolicitud,
    setMostrarNuevaSolicitud,
  ] = useState(false);

  const [
    cargando,
    setCargando,
  ] = useState(true);

  const [
    errorCarga,
    setErrorCarga,
  ] = useState("");

  const [
    mensajeExito,
    setMensajeExito,
  ] = useState("");

  const [
    busqueda,
    setBusqueda,
  ] = useState("");

  const [
    filtroEstado,
    setFiltroEstado,
  ] = useState("Todos");

  // Detecta la vista movil para ajustar la pagina.
  const [
    modoMovil,
    setModoMovil,
  ] = useState(
    () =>
      window.matchMedia(
        "(max-width: 768px)"
      ).matches
  );

  // Carga todas las solicitudes registradas.
  const cargarSolicitudes = async () => {
    try {
      setCargando(true);
      setErrorCarga("");

      const solicitudesData =
        await obtenerSolicitudes();

      setSolicitudes(
        solicitudesData
      );
    } catch (error) {
      console.error(
        "Error al cargar solicitudes:",
        error
      );

      setErrorCarga(
        obtenerMensajeError(
          error,
          "No se pudieron cargar las solicitudes."
        )
      );
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarSolicitudes();
  }, []);


  useEffect(() => {
    const mediaQuery =
      window.matchMedia(
        "(max-width: 768px)"
      );

    const actualizarModoMovil = (
      event: MediaQueryListEvent
    ) => {
      setModoMovil(
        event.matches
      );
    };

    setModoMovil(
      mediaQuery.matches
    );

    mediaQuery.addEventListener(
      "change",
      actualizarModoMovil
    );

    return () => {
      mediaQuery.removeEventListener(
        "change",
        actualizarModoMovil
      );
    };
  }, []);
  
  // Obtiene los estados que existen actualmente.
  const estadosDisponibles =
    useMemo(() => {
      const estados =
        solicitudes
          .map(
            (solicitud) =>
              solicitud.nombreEstado
          )
          .filter(
            (estado) =>
              Boolean(estado)
          );

      return [
        "Todos",
        ...Array.from(
          new Set(estados)
        ),
      ];
    }, [solicitudes]);

  // Filtra solicitudes por texto y estado.
  const solicitudesFiltradas =
    useMemo(() => {
      const texto =
        busqueda
          .trim()
          .toLowerCase();

      return solicitudes.filter(
        (solicitud) => {
          const coincideEstado =
            filtroEstado === "Todos" ||
            solicitud.nombreEstado ===
            filtroEstado;

          if (!coincideEstado) {
            return false;
          }

          if (!texto) {
            return true;
          }

          const identificador =
            String(
              solicitud.idSolicitud
            );

          const proyecto =
            solicitud.nombreProyecto
              ?.toLowerCase() ?? "";

          const familia =
            solicitud.nombreFamilia
              ?.toLowerCase() ?? "";

          const estacion =
            solicitud.nombreEstacion
              ?.toLowerCase() ?? "";

          const solicitante =
            solicitud
              .nombreUsuarioSolicitud
              ?.toLowerCase() ?? "";

          const contieneMaterial =
            solicitud.materiales?.some(
              (material) => {
                const numeroParte =
                  material
                    .numeroParteMaterial
                    ?.toLowerCase() ?? "";

                const descripcion =
                  material
                    .descripcionMaterial
                    ?.toLowerCase() ?? "";

                return (
                  numeroParte.includes(
                    texto
                  ) ||
                  descripcion.includes(
                    texto
                  )
                );
              }
            ) ?? false;

          return (
            identificador.includes(
              texto
            ) ||
            proyecto.includes(texto) ||
            familia.includes(texto) ||
            estacion.includes(texto) ||
            solicitante.includes(
              texto
            ) ||
            contieneMaterial
          );
        }
      );
    }, [
      solicitudes,
      busqueda,
      filtroEstado,
    ]);
  // Obtiene todas las solicitudes pendientes y parciales,
  // ordenadas desde la mas antigua hasta la mas reciente.
  const peticionesActivas = useMemo(() => {
    return [...solicitudes]
      .filter((solicitud) => {
        const estado =
          solicitud.nombreEstado
            ?.trim()
            .toLowerCase() ?? "";

        return (
          estado === "pendiente" ||
          estado === "parcial"
        );
      })
      .sort((solicitudA, solicitudB) => {
        const fechaA =
          new Date(
            solicitudA.fechaSolicitud
          ).getTime();

        const fechaB =
          new Date(
            solicitudB.fechaSolicitud
          ).getTime();

        return fechaA - fechaB;
      });
  }, [solicitudes]);


  const abrirNuevaSolicitud = () => {
    setMensajeExito("");
    setErrorCarga("");
    setMostrarNuevaSolicitud(true);
  };

  const cerrarNuevaSolicitud = () => {
    setMostrarNuevaSolicitud(false);
  };

  // Agrega la solicitud creada al principio de la tabla.
  const manejarSolicitudCreada = (
    solicitud: Solicitud
  ) => {
    setSolicitudes(
      (solicitudesActuales) => [
        solicitud,
        ...solicitudesActuales,
      ]
    );

    setMostrarNuevaSolicitud(false);

    setMensajeExito(
      `La solicitud #${solicitud.idSolicitud} se registro correctamente con estado ${solicitud.nombreEstado}.`
    );
  };

  const abrirDetalle = (
    solicitud: Solicitud
  ) => {
    setSolicitudSeleccionada(
      solicitud
    );
  };

  const cerrarDetalle = () => {
    setSolicitudSeleccionada(
      null
    );
  };

  // Actualiza la solicitud en la tabla despues de cambiar su estado.
  const manejarSolicitudActualizada = (
    solicitudActualizada: Solicitud,
    mensaje: string
  ) => {
    setSolicitudes(
      (solicitudesActuales) =>
        solicitudesActuales.map(
          (solicitud) =>
            solicitud.idSolicitud ===
              solicitudActualizada.idSolicitud
              ? solicitudActualizada
              : solicitud
        )
    );

    setSolicitudSeleccionada(
      solicitudActualizada
    );

    setMensajeExito(mensaje);
  };

  const limpiarFiltros = () => {
    setBusqueda("");
    setFiltroEstado("Todos");
  };

  return (
    <Layout>
      <div style={solicitudesPageContainerStyle}>
        <section
          style={{
            ...solicitudesCardStyle,
            padding:
              modoMovil
                ? "16px"
                : "30px",
            borderRadius:
              modoMovil
                ? "12px"
                : "16px",
          }}
        >
          <EncabezadoSolicitudes
            modoMovil={
              modoMovil
            }
            onCrearNueva={
              abrirNuevaSolicitud
            }
          />
          {mensajeExito && (
            <div
              style={
                solicitudesSuccessStyle
              }
              role="status"
            >
              {mensajeExito}
            </div>
          )}

          {errorCarga && (
            <div
              style={
                solicitudesErrorStyle
              }
              role="alert"
            >
              {errorCarga}
            </div>
          )}

          {!esProduccion && (
            <ResumenSolicitudes
              solicitudes={
                solicitudes
              }
            />
          )}

          {!esProduccion && (
            <ListaPeticionesActivas
              solicitudes={
                peticionesActivas
              }
              modoMovil={
                modoMovil
              }
              onSeleccionar={
                abrirDetalle
              }
            />
          )}

          {esProduccion && (
            <PeticionesProduccion
              solicitudes={
                peticionesActivas
              }
              cargando={
                cargando
              }
              modoMovil={
                modoMovil
              }
              onSeleccionar={
                abrirDetalle
              }
            />
          )}
          {!esProduccion && (
            <FiltrosSolicitudes
              busqueda={
                busqueda
              }
              estado={
                filtroEstado
              }
              estadosDisponibles={
                estadosDisponibles
              }
              modoMovil={
                modoMovil
              }
              onCambiarBusqueda={(
                nuevaBusqueda
              ) => {
                setBusqueda(
                  nuevaBusqueda
                );
              }}
              onCambiarEstado={(
                nuevoEstado
              ) => {
                setFiltroEstado(
                  nuevoEstado
                );
              }}
              onLimpiar={
                limpiarFiltros
              }
            />
          )}

          {!esProduccion && (
            <SolicitudesRecibidas
              solicitudes={
                solicitudesFiltradas
              }
              cargando={
                cargando
              }
              onSeleccionar={
                abrirDetalle
              }
            />
          )}
        </section>
      </div>

      {mostrarNuevaSolicitud && (
        <NuevaSolicitudModal
          onCerrar={
            cerrarNuevaSolicitud
          }
          onSolicitudCreada={
            manejarSolicitudCreada
          }
        />
      )}

      {solicitudSeleccionada && (
        <SolicitudDetalleModal
          solicitud={
            solicitudSeleccionada
          }
          onCerrar={
            cerrarDetalle
          }
          onSolicitudActualizada={
            manejarSolicitudActualizada
          }
        />
      )}
    </Layout>
  );
}
function obtenerMensajeError(
  error: unknown,
  mensajePredeterminado: string
) {
  if (axios.isAxiosError(error)) {
    const mensajeBackend =
      error.response?.data?.mensaje;

    if (
      typeof mensajeBackend ===
      "string"
    ) {
      return mensajeBackend;
    }

    const detalleBackend =
      error.response?.data?.detail;

    if (
      typeof detalleBackend ===
      "string"
    ) {
      return detalleBackend;
    }
  }

  return mensajePredeterminado;
}

