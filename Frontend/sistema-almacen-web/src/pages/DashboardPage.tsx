import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { Layout } from "../layouts/app-layout/AppLayout";

import {
  EncabezadoDashboard,
} from "../features/dashboard/components/EncabezadoDashboard";

import {
  ResumenDashboard,
} from "../features/dashboard/components/ResumenDashboard";

import {
  TablaRequisicionesPendientes,
} from "../features/dashboard/components/TablaRequisicionesPendientes";

import {
  ResumenAlertasDiseno,
} from "../features/dashboard/components/ResumenAlertasDiseno";

import {
  ModalAlertasDiseno,
} from "../features/dashboard/components/ModalAlertasDiseno";

import {
  AvisoNuevoDashboard,
} from "../features/dashboard/components/AvisoNuevoDashboard";

import {
  dashboardErrorStyle,
  dashboardLoadingStyle,
  dashboardMainContainerStyle,
  dashboardPageContainerStyle,
} from "../features/dashboard/styles/dashboard.styles";

import {
  useNotifications,
} from "../notifications/hooks/useNotifications";
import {
  SolicitudDetalleModal,
} from "../features/solicitudes/components/SolicitudDetalleModal";

import {
  obtenerDashboard,
} from "../services/dashboardService";

import {
  obtenerAlertasDiseno,
} from "../services/alertaCambioDisenoService";

import type {
  AlertaCambioDiseno,
} from "../types/alertaCambioDiseno";

import {
  obtenerSolicitudes,
} from "../services/solicitudService";

import {
  obtenerUsuarioActual,
} from "../auth/userSession";

import type {
  DashboardSolicitudes,
} from "../types/dashboard";

import type {
  Solicitud,
} from "../types/solicitud";


interface ConfiguracionDashboard {
  actualizacionAutomatica: boolean;
  segundosActualizacion: number;
  limiteAmarillo: number;
  limiteNaranja: number;
  limiteRojo: number;
  solicitudesVisibles: number;
}

const configuracionInicial: ConfiguracionDashboard = {
  actualizacionAutomatica: true,
  segundosActualizacion: 30,
  limiteAmarillo: 10,
  limiteNaranja: 20,
  limiteRojo: 30,
  solicitudesVisibles: 50,
};

export function DashboardPage() {
  // Lee el usuario autenticado desde el JWT.
  const currentUser =
    obtenerUsuarioActual();


  const {
    notificaciones,
    totalNuevas,
    sonidoActivo,
    activarSonido,
    limpiarNotificaciones,
  } = useNotifications();

  const ultimaNotificacionProcesada =
    useRef<number | null>(
      null
    );




  const esAdministrador =
    currentUser?.role
      ?.toUpperCase()
      .includes("ADMIN") ?? false;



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



  // Evita ejecutar varias actualizaciones al mismo tiempo.
  const consultaEnProceso =
    useRef(false);

  // Elemento que entrara en modo de monitoreo.
  const dashboardRef =
    useRef<HTMLElement | null>(
      null
    );

  const [
    dashboard,
    setDashboard,
  ] = useState<DashboardSolicitudes | null>(
    null
  );

  const [
    solicitudes,
    setSolicitudes,
  ] = useState<Solicitud[]>([]);

  const [
    alertasDiseno,
    setAlertasDiseno,
  ] = useState<AlertaCambioDiseno[]>([]);

  const [
    totalAlertasDiseno,
    setTotalAlertasDiseno,
  ] = useState(0);

  const [
    mostrarAlertasDiseno,
    setMostrarAlertasDiseno,
  ] = useState(false);

  const [
    paginaAlertas,
    setPaginaAlertas,
  ] = useState(1);

  const [
    solicitudSeleccionada,
    setSolicitudSeleccionada,
  ] = useState<Solicitud | null>(
    null
  );

  const [
    cargando,
    setCargando,
  ] = useState(true);

  const [
    actualizando,
    setActualizando,
  ] = useState(false);

  const [
    errorCarga,
    setErrorCarga,
  ] = useState("");

  const [
    mensajeExito,
    setMensajeExito,
  ] = useState("");

  const [
    fechaHoraActual,
    setFechaHoraActual,
  ] = useState(new Date());

  // Controla la vista ampliada del Dashboard.
  const [
    esPantallaCompleta,
    setEsPantallaCompleta,
  ] = useState(
    Boolean(
      document.fullscreenElement
    )
  );



  // Detecta pantallas moviles.
  const [
    modoMovil,
    setModoMovil,
  ] = useState(
    () =>
      window.matchMedia(
        "(max-width: 768px)"
      ).matches
  );

  const configuracion =
    configuracionInicial;

  const ALERTAS_POR_PAGINA = 15;

  // Carga los KPI y las solicitudes sin acumular Requisiciones.
  const cargarDatos = useCallback(
    async (
      mostrarIndicadorPrincipal = false
    ) => {
      // No inicia otra consulta si todavi­a existe una activa.
      if (consultaEnProceso.current) {
        return;
      }

      consultaEnProceso.current = true;

      try {
        if (mostrarIndicadorPrincipal) {
          setCargando(true);
        } else {
          setActualizando(true);
        }

        setErrorCarga("");
        // Produccion no consulta indicadores administrativos.
        if (esProduccion) {
          const solicitudesData =
            await obtenerSolicitudes();

          setSolicitudes(
            solicitudesData
          );

          setAlertasDiseno([]);

          return;
        }

        const [
          dashboardData,
          solicitudesData,
          alertasData,
        ] = await Promise.all([
          obtenerDashboard(),
          obtenerSolicitudes(),
          obtenerAlertasDiseno(
            paginaAlertas,
            ALERTAS_POR_PAGINA
          ),
        ]);

        setDashboard(
          dashboardData
        );

        setSolicitudes(
          solicitudesData
        );

        setAlertasDiseno(
          alertasData.items
        );

        setTotalAlertasDiseno(
          alertasData.totalCount
        );

        console.log(
          "ALERTAS RECIBIDAS",
          alertasData
        );

        console.log(
          "TOTAL ALERTAS",
          alertasData.totalCount
        );


      } catch (error) {
        console.error(
          "Error al cargar el Dashboard:",
          error
        );

        setErrorCarga(
          esProduccion
            ? "No se pudieron cargar las Requisiciones."
            : "No se pudieron cargar los indicadores y las solicitudes."
        );
      } finally {
        consultaEnProceso.current = false;
        setCargando(false);
        setActualizando(false);
      }
    },
    [esProduccion]
  );

  // Realiza la primera carga.
  useEffect(() => {
    cargarDatos(true);
  }, [cargarDatos]);

  // Recarga el Dashboard cuando SignalR
  // informa que se creo una solicitud.
  useEffect(() => {
    const ultimaNotificacion =
      notificaciones[0];

    if (!ultimaNotificacion) {
      return;
    }

    if (
      ultimaNotificacionProcesada.current ===
      ultimaNotificacion.idSolicitud
    ) {
      return;
    }

    ultimaNotificacionProcesada.current =
      ultimaNotificacion.idSolicitud;

    setMensajeExito(
      `Nueva solicitud #${ultimaNotificacion.idSolicitud}: ` +
      `${ultimaNotificacion.proyecto} / ` +
      `${ultimaNotificacion.familia}.`
    );

    const temporizador =
      window.setTimeout(() => {
        cargarDatos(false);
      }, 250);

    return () => {
      window.clearTimeout(
        temporizador
      );
    };
  }, [
    notificaciones,
    cargarDatos,
  ]);

  // Oculta el aviso visual despues
  // de siete segundos.
  useEffect(() => {
    if (!mensajeExito) {
      return;
    }

    const temporizador =
      window.setTimeout(() => {
        setMensajeExito("");
      }, 1500);

    return () => {
      window.clearTimeout(
        temporizador
      );
    };
  }, [
    mensajeExito,
  ]);

  // Actualiza el reloj cada segundo.
  useEffect(() => {
    const intervaloReloj =
      window.setInterval(() => {
        setFechaHoraActual(
          new Date()
        );
      }, 1000);

    return () => {
      window.clearInterval(
        intervaloReloj
      );
    };
  }, []);
  // Detecta la entrada y salida de pantalla completa,
  // incluso cuando se utiliza la tecla Esc.
  useEffect(() => {
    const actualizarPantallaCompleta =
      () => {
        setEsPantallaCompleta(
          Boolean(
            document.fullscreenElement
          )
        );
      };

    document.addEventListener(
      "fullscreenchange",
      actualizarPantallaCompleta
    );

    return () => {
      document.removeEventListener(
        "fullscreenchange",
        actualizarPantallaCompleta
      );
    };
  }, []);




  // Actualiza el diseño al cambiar
  // el tamaño de la pantalla.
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

  // Actualiza automaticamente el Dashboard.
  useEffect(() => {
    if (
      !configuracion.actualizacionAutomatica
    ) {
      return;
    }

    const segundos =
      Math.max(
        5,
        configuracion.segundosActualizacion
      );

    const intervalo =
      window.setInterval(() => {
        cargarDatos(false);
      }, segundos * 1000);

    return () => {
      window.clearInterval(
        intervalo
      );
    };
  }, [
    cargarDatos,
    configuracion.actualizacionAutomatica,
    configuracion.segundosActualizacion,
  ]);



  const solicitudesPendientes =
    useMemo(() => {
      const prioridadEstado = (
        estado: string
      ) => {
        const estadoNormalizado =
          estado
            .trim()
            .toLowerCase();

        if (
          estadoNormalizado ===
          "pendiente"
        ) {
          return 1;
        }

        if (
          estadoNormalizado ===
          "parcial"
        ) {
          return 2;
        }

        return 3;
      };

      return solicitudes
        .filter((solicitud) => {
          const estado =
            solicitud.nombreEstado
              .trim()
              .toLowerCase();

          return (
            estado === "pendiente" ||
            estado === "parcial"
          );
        })
        .sort(
          (
            solicitudA,
            solicitudB
          ) => {
            const diferenciaEstado =
              prioridadEstado(
                solicitudA.nombreEstado
              ) -
              prioridadEstado(
                solicitudB.nombreEstado
              );

            if (diferenciaEstado !== 0) {
              return diferenciaEstado;
            }

            return (
              new Date(
                solicitudA.fechaSolicitud
              ).getTime() -
              new Date(
                solicitudB.fechaSolicitud
              ).getTime()
            );
          }
        )
        .slice(
          0,
          configuracion.solicitudesVisibles
        );
    }, [
      solicitudes,
      configuracion.solicitudesVisibles,
    ]);


  const totalSolicitudesPendientes =
    esProduccion
      ? solicitudes.filter(
        (solicitud) => {
          const estado =
            solicitud.nombreEstado
              .trim()
              .toLowerCase();

          return (
            estado === "pendiente" ||
            estado === "parcial"
          );
        }
      ).length
      : (dashboard?.pendientes ?? 0) +
      (dashboard?.parciales ?? 0);


  const solicitudesSurtidas =
    useMemo(() => {
      return solicitudes.filter(
        (solicitud) =>
          solicitud.nombreEstado
            .toLowerCase() ===
          "surtida"
      ).length;
    }, [solicitudes]);

  const alertasOrdenadas =
    [...alertasDiseno].sort(
      (a, b) =>
        a.diasRestantes -
        b.diasRestantes
    );

  const alertasResumen =
    alertasOrdenadas.slice(0, 3);

  const totalPaginasAlertas =
    Math.max(
      1,
      Math.ceil(
        totalAlertasDiseno /
        ALERTAS_POR_PAGINA
      )
    );

  const abrirDetalle = (
    solicitud: Solicitud
  ) => {
    setSolicitudSeleccionada(
      solicitud
    );

    setMensajeExito("");
  };

  const cerrarDetalle = () => {
    setSolicitudSeleccionada(
      null
    );
  };

  // Actualiza la solicitud despues de modificarla.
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

    setMensajeExito(
      mensaje
    );

    void cargarDatos(false);
  };

  const activarPantallaCompleta =
    async () => {
      try {
        if (
          !document.fullscreenElement
        ) {
          await dashboardRef.current
            ?.requestFullscreen();

          return;
        }

        await document.exitFullscreen();
      } catch (error) {
        console.error(
          "No se pudo cambiar a pantalla completa:",
          error
        );
      }
    };

  return (
    <Layout>
      <div
        style={
          dashboardPageContainerStyle
        }
      >
        <section
          ref={dashboardRef}
          style={{
            ...dashboardMainContainerStyle,

            padding:
              modoMovil
                ? "14px"
                : esPantallaCompleta
                  ? "24px 34px"
                  : "30px",

            borderRadius:
              modoMovil
                ? "10px"
                : esPantallaCompleta
                  ? 0
                  : "16px",

            minHeight:
              esPantallaCompleta
                ? "100dvh"
                : modoMovil
                  ? "auto"
                  : "calc(100dvh - 145px)",

            width: "100%",
            maxWidth: "100%",
            minWidth: 0,
            overflowX: "hidden",
            boxSizing: "border-box",

            overflowY:
              esPantallaCompleta
                ? "auto"
                : undefined,

            background:
              esPantallaCompleta
                ? "#f1f5f9"
                : "#ffffff",
          }}
        >

          <AvisoNuevoDashboard
            mensaje={
              mensajeExito
            }
            totalNuevas={
              totalNuevas
            }
            onMarcarVista={() => {
              limpiarNotificaciones();

              setMensajeExito(
                ""
              );
            }}
          />


          <EncabezadoDashboard
            nombreUsuario={
              currentUser?.nombre ??
              currentUser?.username ??
              "Usuario"
            }
            fechaHoraActual={
              fechaHoraActual
            }
            modoMovil={
              modoMovil
            }
            actualizando={
              actualizando
            }
            sonidoActivo={
              sonidoActivo
            }
            esPantallaCompleta={
              esPantallaCompleta
            }
            onAlternarSonido={() => {
              void activarSonido();
            }}
            onActualizar={() => {
              void cargarDatos(false);
            }}
            onAlternarPantallaCompleta={() => {
              void activarPantallaCompleta();
            }}
          />
          {errorCarga && (
            <div
              style={
                dashboardErrorStyle
              }
              role="alert"
            >
              {errorCarga}
            </div>
          )}
          {cargando ? (
            <div
              style={
                dashboardLoadingStyle
              }
              role="status"
            >
              Cargando Dashboard...
            </div>
          ) : (
            <>

              <ResumenDashboard
                pendientes={
                  totalSolicitudesPendientes
                }
                surtidas={
                  solicitudesSurtidas
                }
                total={
                  solicitudes.length
                }
                modoMovil={
                  modoMovil
                }
                pantallaCompleta={
                  esPantallaCompleta
                }
              />

              <TablaRequisicionesPendientes
                solicitudes={
                  solicitudesPendientes
                }
                totalPendientes={
                  totalSolicitudesPendientes
                }
                fechaActual={
                  fechaHoraActual
                }
                limites={{
                  limiteAmarillo:
                    configuracion.limiteAmarillo,

                  limiteNaranja:
                    configuracion.limiteNaranja,

                  limiteRojo:
                    configuracion.limiteRojo,
                }}
                modoMovil={
                  modoMovil
                }
                pantallaCompleta={
                  esPantallaCompleta
                }
                onSeleccionar={
                  abrirDetalle
                }
                onVerTodos={() => {
                  window.location.href =
                    "/solicitudes";
                }}
              />
              {esAdministrador &&
                !esPantallaCompleta && (
                  <ResumenAlertasDiseno
                    alertas={
                      alertasResumen
                    }
                    onVerTodos={() => {
                      setPaginaAlertas(1);
                      setMostrarAlertasDiseno(
                        true
                      );
                    }}
                  />
                )}
            </>
          )
          }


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
        </section>
      </div>
      {esAdministrador && (
        <ModalAlertasDiseno
          abierto={
            mostrarAlertasDiseno
          }
          alertas={
            alertasDiseno
          }
          pagina={
            paginaAlertas
          }
          totalPaginas={
            totalPaginasAlertas
          }
          onCambiarPagina={(
            nuevaPagina
          ) => {
            setPaginaAlertas(
              nuevaPagina
            );
          }}
          onCerrar={() => {
            setMostrarAlertasDiseno(
              false
            );
          }}
        />
      )}
    </Layout>
  );
}


