
import {
  useEffect,
  useMemo,
  useState,
} from "react";

import type {
  FormEvent,
} from "react";

import axios from "axios";

import { obtenerToken } from "../auth/authService";

import { apiBaseUrl } from "../api/apiClient";

import { Layout } from "../layouts/app-layout/AppLayout";

import {
  MaterialesTable,
} from "../features/materiales/components/MaterialesTable";

import {
  obtenerMateriales,
  regenerarCodigosQr,
} from "../services/materialService";

import type {
  MaterialCatalogo,
} from "../types/material";

import {
  FamiliaFormModal,
} from "../features/proyectos/components/FamiliaFormModal";

import "../features/proyectos/styles/proyectos.css";

import {
  ProyectosTable,
} from "../features/proyectos/components/ProyectosTable";

import {
  EstacionesTable,
} from "../features/proyectos/components/EstacionesTable";

import {
  PaginacionProyectos,
} from "../features/proyectos/components/PaginacionProyectos";

import {
  MensajesProyectos,
} from "../features/proyectos/components/MensajesProyectos";

import {
  ResumenResultadosProyectos,
} from "../features/proyectos/components/ResumenResultadosProyectos";

import {
  ProyectoFormModal,
} from "../features/proyectos/components/ProyectoFormModal";

import {
  ConfirmacionEliminarModal,
} from "../features/proyectos/components/ConfirmacionEliminarModal";

import {
  MaterialEstacionSection,
} from "../features/catalogos/components/MaterialEstacionSection";


import {
  actualizarProyecto,
  crearProyecto,
  eliminarProyecto,
  obtenerProyectos,
} from "../services/proyectoService";

import {
  actualizarFamilia,
  crearFamilia,
  eliminarFamilia,
  obtenerFamilias,
} from "../services/familiaService";

import {
  actualizarEstacion,
  cambiarEstadoEstacion,
  crearEstacion,
  eliminarEstacion,
  obtenerEstaciones,
} from "../services/estacionService";


import {
  importarEstacionesMateriales,
} from "../services/materialStationImportService";

import type {
  ResultadoImportacionEstaciones as ResultadoAsignacionMateriales,
} from "../services/materialStationImportService";

import {
  EncabezadoProyectos,
} from "../features/proyectos/components/EncabezadoProyectos";

import {
  NavegacionProyectos,
} from "../features/proyectos/components/NavegacionProyectos";

import {
  EstacionFormModal,
} from "../features/proyectos/components/EstacionFormModal";

import {
  FiltrosProyectos,
} from "../features/proyectos/components/FiltrosProyectos";

import type {
  FiltroEstadoProyecto,
  TabProyectos,
} from "../features/proyectos/types/proyectos.types";

import {
  FamiliasTable,
} from "../features/proyectos/components/FamiliasTable";

import {
  AsignacionMaterialesModal,
} from "../features/proyectos/components/AsignacionMaterialesModal";


import type {
  Proyecto,
} from "../types/proyecto";


import type {
  Familia,
} from "../types/familia";

import type {
  Estacion,
} from "../types/estacion";


const REGISTROS_POR_PAGINA = 10;

export function ProyectosPage() {
  const [tabActiva, setTabActiva] =
    useState<TabProyectos>("proyectos");


  const [
    paginaProyectos,
    setPaginaProyectos,
  ] = useState(1);

  const [
    paginaFamilias,
    setPaginaFamilias,
  ] = useState(1);

  const [
    paginaEstaciones,
    setPaginaEstaciones,
  ] = useState(1);

  const [
    paginaMateriales,
    setPaginaMateriales,
  ] = useState(1);


  // Texto general para buscar en la pestaña activa.
  const [
    textoFiltro,
    setTextoFiltro,
  ] = useState("");

  // Filtra registros activos o inactivos.
  const [
    filtroEstado,
    setFiltroEstado,
  ] = useState<FiltroEstadoProyecto>(
    "todos"
  );
  // Proyecto seleccionado para Familias y Estaciones.
  const [
    filtroProyecto,
    setFiltroProyecto,
  ] = useState(0);

  // Familia seleccionada para Estaciones.
  const [
    filtroFamilia,
    setFiltroFamilia,
  ] = useState(0);

  const API_URL = apiBaseUrl;

  const [proyectos, setProyectos] =
    useState<Proyecto[]>([]);

  const [familias, setFamilias] =
    useState<Familia[]>([]);

  // Controla el formulario de familias.
  const [
    mostrarFormularioFamilia,
    setMostrarFormularioFamilia,
  ] = useState(false);


  const [estaciones, setEstaciones] =
    useState<Estacion[]>([]);


  const [materiales, setMateriales] =
    useState<MaterialCatalogo[]>([]);

  // Controla la importacion que asigna
  // materiales del BOM a estaciones existentes.
  const [
    mostrarAsignacionMateriales,
    setMostrarAsignacionMateriales,
  ] = useState(false);

  const [
    archivoAsignacionMateriales,
    setArchivoAsignacionMateriales,
  ] = useState<File | null>(
    null
  );

  const [
    asignandoMateriales,
    setAsignandoMateriales,
  ] = useState(false);

  const [
    resultadoAsignacionMateriales,
    setResultadoAsignacionMateriales,
  ] = useState<
    ResultadoAsignacionMateriales | null
  >(null);

  const [
    mostrarFormularioEstacion,
    setMostrarFormularioEstacion,
  ] = useState(false);

  const [
    idProyectoEstacion,
    setIdProyectoEstacion,
  ] = useState(0);

  const [
    idFamiliaEstacion,
    setIdFamiliaEstacion,
  ] = useState(0);

  const [
    nombreEstacion,
    setNombreEstacion,
  ] = useState("");

  const [
    estacionEnEdicion,
    setEstacionEnEdicion,
  ] = useState<Estacion | null>(null);

  const [
    estacionAEliminar,
    setEstacionAEliminar,
  ] = useState<Estacion | null>(null);

  const [
    mostrarConfirmacionEliminarEstacion,
    setMostrarConfirmacionEliminarEstacion,
  ] = useState(false);


  const [
    idProyectoFamilia,
    setIdProyectoFamilia,
  ] = useState(0);

  const [
    nombreFamilia,
    setNombreFamilia,
  ] = useState("");

  const [
    descripcionFamilia,
    setDescripcionFamilia,
  ] = useState("");

  const [
    familiaEnEdicion,
    setFamiliaEnEdicion,
  ] = useState<Familia | null>(null);

  const [
    familiaAEliminar,
    setFamiliaAEliminar,
  ] = useState<Familia | null>(null);

  const [
    mostrarConfirmacionEliminarFamilia,
    setMostrarConfirmacionEliminarFamilia,
  ] = useState(false);

  const [cargando, setCargando] =
    useState(true);

  const [guardando, setGuardando] =
    useState(false);

  const [errorCarga, setErrorCarga] =
    useState("");

  const [errorFormulario, setErrorFormulario] =
    useState("");

  const [mensajeExito, setMensajeExito] =
    useState("");

  const [
    mostrarFormularioProyecto,
    setMostrarFormularioProyecto,
  ] = useState(false);

  const [
    nombreProyecto,
    setNombreProyecto,
  ] = useState("");

  const [
    descripcionProyecto,
    setDescripcionProyecto,
  ] = useState("");

  const [
    proyectoEnEdicion,
    setProyectoEnEdicion,
  ] = useState<Proyecto | null>(null);

  const [
    proyectoAEliminar,
    setProyectoAEliminar,
  ] = useState<Proyecto | null>(null);

  const [
    mostrarConfirmacionEliminar,
    setMostrarConfirmacionEliminar,
  ] = useState(false);


  const cargarCatalogosProyectos =
    async () => {
      try {
        setCargando(true);
        setErrorCarga("");

        const [
          proyectosData,
          familiasData,
          estacionesData,
          materialesData,
        ] = await Promise.all([
          obtenerProyectos(),
          obtenerFamilias(),
          obtenerEstaciones(),
          obtenerMateriales(),
        ]);

        setProyectos(
          proyectosData
        );

        setFamilias(
          familiasData
        );

        setEstaciones(
          estacionesData
        );

        setMateriales(materialesData);


      } catch (error) {
        console.error(
          "Error al cargar los catalogos de proyectos:",
          error
        );

        setErrorCarga(
          "No se pudo cargar la informacion."
        );
      } finally {
        setCargando(false);
      }
    };

  useEffect(() => {
    void cargarCatalogosProyectos();
  }, []);

  useEffect(() => {
    setPaginaProyectos(1);
    setPaginaFamilias(1);
    setPaginaEstaciones(1);
    setPaginaMateriales(1);

  }, [
    textoFiltro,
    filtroEstado,
    filtroProyecto,
    filtroFamilia,
  ]);

  // Normaliza texto para busquedas sin distinguir mayusculas.
  const normalizarTexto = (
    valor: string | null | undefined
  ) => {
    return (
      valor
        ?.trim()
        .toLocaleLowerCase("es-MX") ??
      ""
    );
  };

  // Comprueba si un registro coincide con el estado elegido.
  const coincideConEstado = (
    activo: boolean
  ) => {
    if (filtroEstado === "activos") {
      return activo;
    }

    if (filtroEstado === "inactivos") {
      return !activo;
    }

    return true;
  };

  // Familias disponibles en el filtro de estaciones.
  const familiasDisponiblesFiltro =
    useMemo(() => {
      if (filtroProyecto <= 0) {
        return familias;
      }

      return familias.filter(
        (familia) =>
          familia.idProyecto ===
          filtroProyecto
      );
    }, [
      familias,
      filtroProyecto,
    ]);

  // Proyectos que coinciden con la busqueda y el estado.
  const proyectosFiltrados =
    useMemo(() => {
      const texto =
        normalizarTexto(
          textoFiltro
        );

      return proyectos
        .filter(
          (proyecto) => {
            const coincideTexto =
              !texto ||
              normalizarTexto(
                proyecto.nombre
              ).includes(texto) ||
              normalizarTexto(
                proyecto.descripcion
              ).includes(texto);

            return (
              coincideTexto &&
              coincideConEstado(
                proyecto.activo
              )
            );
          }
        )
        .sort(
          (proyectoA, proyectoB) =>
            proyectoA.idProyecto -
            proyectoB.idProyecto
        );
    }, [
      proyectos,
      textoFiltro,
      filtroEstado,
    ]);

  const familiasFiltradas =
    useMemo(() => {
      const texto =
        normalizarTexto(
          textoFiltro
        );

      return familias
        .filter(
          (familia) => {
            const coincideTexto =
              !texto ||
              normalizarTexto(
                familia.nombre
              ).includes(texto) ||
              normalizarTexto(
                familia.nombreProyecto
              ).includes(texto) ||
              normalizarTexto(
                familia.descripcion
              ).includes(texto);

            const coincideProyecto =
              filtroProyecto <= 0 ||
              familia.idProyecto ===
              filtroProyecto;

            return (
              coincideTexto &&
              coincideProyecto &&
              coincideConEstado(
                familia.activo
              )
            );
          }
        )
        .sort(
          (familiaA, familiaB) =>
            familiaA.idFamilia -
            familiaB.idFamilia
        );
    }, [
      familias,
      textoFiltro,
      filtroProyecto,
      filtroEstado,
    ]);

  const estacionesFiltradas =
    useMemo(() => {
      const texto =
        normalizarTexto(
          textoFiltro
        );

      return estaciones
        .filter(
          (estacion) => {
            const coincideTexto =
              !texto ||
              normalizarTexto(
                estacion.nombre
              ).includes(texto) ||
              normalizarTexto(
                estacion.nombreProyecto
              ).includes(texto) ||
              normalizarTexto(
                estacion.nombreFamilia
              ).includes(texto);

            const coincideProyecto =
              filtroProyecto <= 0 ||
              estacion.idProyecto ===
              filtroProyecto;

            const coincideFamilia =
              filtroFamilia <= 0 ||
              estacion.idFamilia ===
              filtroFamilia;

            return (
              coincideTexto &&
              coincideProyecto &&
              coincideFamilia &&
              coincideConEstado(
                estacion.activo
              )
            );
          }
        )
        .sort(
          (estacionA, estacionB) =>
            estacionA.idEstacion -
            estacionB.idEstacion
        );
    }, [
      estaciones,
      textoFiltro,
      filtroProyecto,
      filtroFamilia,
      filtroEstado,
    ]);






  const totalPaginasProyectos =
    Math.max(
      1,
      Math.ceil(
        proyectosFiltrados.length /
        REGISTROS_POR_PAGINA
      )
    );

  const totalPaginasFamilias =
    Math.max(
      1,
      Math.ceil(
        familiasFiltradas.length /
        REGISTROS_POR_PAGINA
      )
    );

  const totalPaginasEstaciones =
    Math.max(
      1,
      Math.ceil(
        estacionesFiltradas.length /
        REGISTROS_POR_PAGINA
      )
    );

  const proyectosPaginados =
    useMemo(() => {
      const inicio =
        (paginaProyectos - 1) *
        REGISTROS_POR_PAGINA;

      return proyectosFiltrados.slice(
        inicio,
        inicio + REGISTROS_POR_PAGINA
      );
    }, [
      proyectosFiltrados,
      paginaProyectos,
    ]);

  const familiasPaginadas =
    useMemo(() => {
      const inicio =
        (paginaFamilias - 1) *
        REGISTROS_POR_PAGINA;

      return familiasFiltradas.slice(
        inicio,
        inicio + REGISTROS_POR_PAGINA
      );
    }, [
      familiasFiltradas,
      paginaFamilias,
    ]);

  const estacionesPaginadas =
    useMemo(() => {
      const inicio =
        (paginaEstaciones - 1) *
        REGISTROS_POR_PAGINA;

      return estacionesFiltradas.slice(
        inicio,
        inicio + REGISTROS_POR_PAGINA
      );
    }, [
      estacionesFiltradas,
      paginaEstaciones,
    ]);

  const totalPaginasMateriales =
    Math.max(
      1,
      Math.ceil(
        materiales.length /
        REGISTROS_POR_PAGINA
      )
    );

  const materialesPaginados =
    useMemo(() => {
      const inicio =
        (paginaMateriales - 1) *
        REGISTROS_POR_PAGINA;

      return materiales.slice(
        inicio,
        inicio + REGISTROS_POR_PAGINA
      );
    }, [
      materiales,
      paginaMateriales,
    ]);


  // Reinicia todos los filtros.
  const limpiarFiltros = () => {
    setTextoFiltro("");
    setFiltroEstado("todos");
    setFiltroProyecto(0);
    setFiltroFamilia(0);
  };

  // Cambia de pestaña y limpia filtros anteriores.
  const cambiarPestana = (
    nuevaPestana: TabProyectos
  ) => {
    setTabActiva(
      nuevaPestana
    );

    limpiarFiltros();
  };

  // Al cambiar proyecto, reinicia la familia.
  const cambiarProyectoFiltro = (
    idProyecto: number
  ) => {
    setFiltroProyecto(
      idProyecto
    );

    setFiltroFamilia(0);
  };

  const cantidadTotalActual =
    tabActiva === "proyectos"
      ? proyectos.length
      : tabActiva === "familias"
        ? familias.length
        : tabActiva === "estaciones"
          ? estaciones.length
          : tabActiva === "materiales"
            ? materiales.length
            : 0;

  const cantidadFiltradaActual =
    tabActiva === "proyectos"
      ? proyectosFiltrados.length
      : tabActiva === "familias"
        ? familiasFiltradas.length
        : tabActiva === "estaciones"
          ? estacionesFiltradas.length
          : tabActiva === "materiales"
            ? materiales.length
            : 0;

  const tituloResultados =
    tabActiva === "proyectos"
      ? "Proyectos registrados"
      : tabActiva === "familias"
        ? "Familias registradas"
        : tabActiva === "estaciones"
          ? "Estaciones registradas"
          : tabActiva === "materiales"
            ? "Materiales registrados"
            : "Relación Material - Estación";


  const limpiarMensajes = () => {
    setMensajeExito("");
    setErrorFormulario("");
  };

  // Abre el formulario para registrar una familia.
  const abrirNuevaFamilia = () => {
    limpiarMensajes();

    setFamiliaEnEdicion(null);
    setIdProyectoFamilia(0);
    setNombreFamilia("");
    setDescripcionFamilia("");
    setMostrarFormularioFamilia(true);
  };

  // Cierra y limpia el formulario de familia.
  const cerrarFormularioFamilia = () => {
    if (guardando) {
      return;
    }

    setMostrarFormularioFamilia(false);
    setFamiliaEnEdicion(null);
    setIdProyectoFamilia(0);
    setNombreFamilia("");
    setDescripcionFamilia("");
    setErrorFormulario("");
  };
  const guardarFamilia = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    const nombreLimpio =
      nombreFamilia.trim();

    const descripcionLimpia =
      descripcionFamilia.trim();

    if (idProyectoFamilia <= 0) {
      setErrorFormulario(
        "Debes seleccionar un proyecto."
      );

      return;
    }

    if (!nombreLimpio) {
      setErrorFormulario(
        "El nombre de la familia es obligatorio."
      );

      return;
    }

    if (nombreLimpio.length > 100) {
      setErrorFormulario(
        "El nombre no puede exceder 100 caracteres."
      );

      return;
    }

    if (descripcionLimpia.length > 255) {
      setErrorFormulario(
        "La descripcion no puede exceder 255 caracteres."
      );

      return;
    }

    try {
      setGuardando(true);
      limpiarMensajes();

      if (familiaEnEdicion) {
        const familiaActualizada =
          await actualizarFamilia(
            familiaEnEdicion.idFamilia,
            {
              idProyecto:
                idProyectoFamilia,

              nombre:
                nombreLimpio,

              descripcion:
                descripcionLimpia || null,

              activo:
                familiaEnEdicion.activo,
            }
          );

        setFamilias(
          (familiasActuales) =>
            familiasActuales.map(
              (familia) =>
                familia.idFamilia ===
                  familiaActualizada.idFamilia
                  ? familiaActualizada
                  : familia
            )
        );

        setMensajeExito(
          `La familia "${familiaActualizada.nombre}" se actualizo correctamente.`
        );
      } else {
        const familiaCreada =
          await crearFamilia({
            idProyecto:
              idProyectoFamilia,

            nombre:
              nombreLimpio,

            descripcion:
              descripcionLimpia || null,
          });

        setFamilias(
          (familiasActuales) => [
            ...familiasActuales,
            familiaCreada,
          ]
        );

        setMensajeExito(
          `La familia "${familiaCreada.nombre}" se registro correctamente.`
        );
      }

      setMostrarFormularioFamilia(false);
      setFamiliaEnEdicion(null);
      setIdProyectoFamilia(0);
      setNombreFamilia("");
      setDescripcionFamilia("");
    } catch (error) {
      mostrarErrorBackend(
        error,
        familiaEnEdicion
          ? "No se pudo actualizar la familia."
          : "No se pudo registrar la familia."
      );
    } finally {
      setGuardando(false);
    }
  };
  // Abre el formulario con la informacion de la familia.
  const abrirEdicionFamilia = (
    familia: Familia
  ) => {
    limpiarMensajes();

    setFamiliaEnEdicion(familia);
    setIdProyectoFamilia(
      familia.idProyecto
    );
    setNombreFamilia(
      familia.nombre
    );
    setDescripcionFamilia(
      familia.descripcion ?? ""
    );
    setMostrarFormularioFamilia(true);
  };

  // Cambia una familia entre Activa e Inactiva.
  const cambiarEstadoFamilia = async (
    familia: Familia
  ) => {
    try {
      setGuardando(true);
      limpiarMensajes();

      const familiaActualizada =
        await actualizarFamilia(
          familia.idFamilia,
          {
            idProyecto:
              familia.idProyecto,

            nombre:
              familia.nombre,

            descripcion:
              familia.descripcion ?? null,

            activo:
              !familia.activo,
          }
        );

      setFamilias(
        (familiasActuales) =>
          familiasActuales.map(
            (familiaActual) =>
              familiaActual.idFamilia ===
                familiaActualizada.idFamilia
                ? familiaActualizada
                : familiaActual
          )
      );

      setMensajeExito(
        familiaActualizada.activo
          ? `La familia "${familiaActualizada.nombre}" fue activada.`
          : `La familia "${familiaActualizada.nombre}" fue marcada como inactiva.`
      );
    } catch (error) {
      mostrarErrorBackend(
        error,
        "No se pudo cambiar el estado de la familia."
      );
    } finally {
      setGuardando(false);
    }
  };

  // Abre la confirmacion antes de eliminar.
  const solicitarEliminacionFamilia = (
    familia: Familia
  ) => {
    limpiarMensajes();

    setFamiliaAEliminar(familia);

    setMostrarConfirmacionEliminarFamilia(
      true
    );
  };

  // Cierra la confirmacion de eliminacion.
  const cancelarEliminacionFamilia = () => {
    if (guardando) {
      return;
    }

    setFamiliaAEliminar(null);

    setMostrarConfirmacionEliminarFamilia(
      false
    );

    setErrorFormulario("");
  };

  // Elimina una familia sin relaciones.
  const confirmarEliminacionFamilia =
    async () => {
      if (!familiaAEliminar) {
        return;
      }

      try {
        setGuardando(true);
        setErrorFormulario("");

        await eliminarFamilia(
          familiaAEliminar.idFamilia
        );

        setFamilias(
          (familiasActuales) =>
            familiasActuales.filter(
              (familia) =>
                familia.idFamilia !==
                familiaAEliminar.idFamilia
            )
        );

        setMensajeExito(
          `La familia "${familiaAEliminar.nombre}" fue eliminada.`
        );

        setFamiliaAEliminar(null);

        setMostrarConfirmacionEliminarFamilia(
          false
        );
      } catch (error) {
        mostrarErrorBackend(
          error,
          "No se puede eliminar la familia porque tiene estaciones, arneses o solicitudes asociadas. Puedes marcarla como inactiva."
        );
      } finally {
        setGuardando(false);
      }
    };




  // Abre la asignacion de materiales a estaciones.
  const abrirAsignacionMateriales = () => {
    limpiarMensajes();

    setArchivoAsignacionMateriales(
      null
    );

    setResultadoAsignacionMateriales(
      null
    );

    setMostrarAsignacionMateriales(
      true
    );
  };

  // Cierra la ventana de asignacion.
  const cerrarAsignacionMateriales = () => {
    if (asignandoMateriales) {
      return;
    }

    setMostrarAsignacionMateriales(
      false
    );

    setArchivoAsignacionMateriales(
      null
    );

    setResultadoAsignacionMateriales(
      null
    );

    setErrorFormulario("");
  };

  // Importa el Excel que relaciona
  // arnes, material y estacion.
  const ejecutarAsignacionMateriales =
    async (
      event: FormEvent<HTMLFormElement>
    ) => {
      event.preventDefault();

      if (!archivoAsignacionMateriales) {
        setErrorFormulario(
          "Selecciona el archivo de asignacion de materiales."
        );

        return;
      }

      try {
        setAsignandoMateriales(true);
        setErrorFormulario("");

        setResultadoAsignacionMateriales(
          null
        );

        const respuesta =
          await importarEstacionesMateriales({
            archivo:
              archivoAsignacionMateriales,
          });

        setResultadoAsignacionMateriales(
          respuesta.resultado
        );

        setMensajeExito(
          respuesta.mensaje
        );

        // Actualiza la informacion visible
        // despues de realizar las relaciones.
        await cargarCatalogosProyectos();
      } catch (error) {
        mostrarErrorBackend(
          error,
          "No se pudieron asignar los materiales a las estaciones."
        );
      } finally {
        setAsignandoMateriales(false);
      }
    };


  const abrirNuevaEstacion = () => {
    limpiarMensajes();

    setEstacionEnEdicion(null);
    setIdProyectoEstacion(0);
    setIdFamiliaEstacion(0);
    setNombreEstacion("");
    setMostrarFormularioEstacion(true);
  };

  const cerrarFormularioEstacion = () => {
    if (guardando) {
      return;
    }

    setMostrarFormularioEstacion(false);
    setEstacionEnEdicion(null);
    setIdProyectoEstacion(0);
    setIdFamiliaEstacion(0);
    setNombreEstacion("");
    setErrorFormulario("");
  };

  const guardarEstacion = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    const nombreLimpio =
      nombreEstacion.trim();

    if (idProyectoEstacion <= 0) {
      setErrorFormulario(
        "Debes seleccionar un proyecto."
      );

      return;
    }

    if (idFamiliaEstacion <= 0) {
      setErrorFormulario(
        "Debes seleccionar una familia."
      );

      return;
    }

    if (!nombreLimpio) {
      setErrorFormulario(
        "El nombre de la estacion es obligatorio."
      );

      return;
    }

    if (nombreLimpio.length > 100) {
      setErrorFormulario(
        "El nombre no puede exceder 100 caracteres."
      );

      return;
    }

    try {
      setGuardando(true);
      limpiarMensajes();

      if (estacionEnEdicion) {
        const estacionActualizada =
          await actualizarEstacion(
            estacionEnEdicion.idEstacion,
            {
              idFamilia:
                idFamiliaEstacion,
              nombre:
                nombreLimpio,
              activo:
                estacionEnEdicion.activo,
            }
          );

        setEstaciones(
          (estacionesActuales) =>
            estacionesActuales.map(
              (estacion) =>
                estacion.idEstacion ===
                  estacionActualizada.idEstacion
                  ? estacionActualizada
                  : estacion
            )
        );

        setMensajeExito(
          `La estacion "${estacionActualizada.nombre}" se actualizo correctamente.`
        );
      } else {
        const estacionCreada =
          await crearEstacion({
            idFamilia:
              idFamiliaEstacion,
            nombre:
              nombreLimpio,
          });

        setEstaciones(
          (estacionesActuales) => [
            ...estacionesActuales,
            estacionCreada,
          ]
        );

        setMensajeExito(
          `La estacion "${estacionCreada.nombre}" se registro correctamente.`
        );
      }

      setMostrarFormularioEstacion(false);
      setEstacionEnEdicion(null);
      setIdProyectoEstacion(0);
      setIdFamiliaEstacion(0);
      setNombreEstacion("");
    } catch (error) {
      mostrarErrorBackend(
        error,
        estacionEnEdicion
          ? "No se pudo actualizar la estacion."
          : "No se pudo registrar la estacion."
      );
    } finally {
      setGuardando(false);
    }
  };

  const abrirEdicionEstacion = (
    estacion: Estacion
  ) => {
    limpiarMensajes();

    setEstacionEnEdicion(estacion);
    setIdProyectoEstacion(
      estacion.idProyecto
    );
    setIdFamiliaEstacion(
      estacion.idFamilia
    );
    setNombreEstacion(
      estacion.nombre
    );
    setMostrarFormularioEstacion(true);
  };

  const cambiarEstadoDeEstacion = async (
    estacion: Estacion
  ) => {
    try {
      setGuardando(true);
      limpiarMensajes();

      const nuevoEstado =
        !estacion.activo;

      await cambiarEstadoEstacion(
        estacion.idEstacion,
        nuevoEstado
      );

      setEstaciones(
        (estacionesActuales) =>
          estacionesActuales.map(
            (estacionActual) =>
              estacionActual.idEstacion ===
                estacion.idEstacion
                ? {
                  ...estacionActual,
                  activo: nuevoEstado,
                }
                : estacionActual
          )
      );

      setMensajeExito(
        nuevoEstado
          ? `La estacion "${estacion.nombre}" fue activada.`
          : `La estacion "${estacion.nombre}" fue marcada como inactiva.`
      );
    } catch (error) {
      mostrarErrorBackend(
        error,
        "No se pudo cambiar el estado de la estacion."
      );
    } finally {
      setGuardando(false);
    }
  };

  const solicitarEliminacionEstacion = (
    estacion: Estacion
  ) => {
    limpiarMensajes();

    setEstacionAEliminar(estacion);

    setMostrarConfirmacionEliminarEstacion(
      true
    );
  };

  const cancelarEliminacionEstacion = () => {
    if (guardando) {
      return;
    }

    setEstacionAEliminar(null);

    setMostrarConfirmacionEliminarEstacion(
      false
    );

    setErrorFormulario("");
  };

  const confirmarEliminacionEstacion =
    async () => {
      if (!estacionAEliminar) {
        return;
      }

      try {
        setGuardando(true);
        setErrorFormulario("");

        await eliminarEstacion(
          estacionAEliminar.idEstacion
        );

        setEstaciones(
          (estacionesActuales) =>
            estacionesActuales.filter(
              (estacion) =>
                estacion.idEstacion !==
                estacionAEliminar.idEstacion
            )
        );

        setMensajeExito(
          `La estacion "${estacionAEliminar.nombre}" fue eliminada.`
        );

        setEstacionAEliminar(null);

        setMostrarConfirmacionEliminarEstacion(
          false
        );
      } catch (error) {
        mostrarErrorBackend(
          error,
          "No se pudo eliminar la estacion del catalogo."
        );
      } finally {
        setGuardando(false);
      }
    };




  const abrirNuevoProyecto = () => {
    limpiarMensajes();

    setProyectoEnEdicion(null);
    setNombreProyecto("");
    setDescripcionProyecto("");
    setMostrarFormularioProyecto(true);
  };

  const abrirEdicionProyecto = (
    proyecto: Proyecto
  ) => {
    limpiarMensajes();

    setProyectoEnEdicion(proyecto);
    setNombreProyecto(proyecto.nombre);

    setDescripcionProyecto(
      proyecto.descripcion ?? ""
    );

    setMostrarFormularioProyecto(true);
  };

  const cerrarFormularioProyecto = () => {
    if (guardando) {
      return;
    }

    setMostrarFormularioProyecto(false);
    setProyectoEnEdicion(null);
    setNombreProyecto("");
    setDescripcionProyecto("");
    setErrorFormulario("");
  };

  const guardarProyecto = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    const nombreLimpio =
      nombreProyecto.trim();

    const descripcionLimpia =
      descripcionProyecto.trim();

    if (!nombreLimpio) {
      setErrorFormulario(
        "El nombre del proyecto es obligatorio."
      );

      return;
    }

    if (nombreLimpio.length > 50) {
      setErrorFormulario(
        "El nombre no puede exceder 50 caracteres."
      );

      return;
    }

    if (descripcionLimpia.length > 255) {
      setErrorFormulario(
        "La descripcion no puede exceder 255 caracteres."
      );

      return;
    }

    try {
      setGuardando(true);
      limpiarMensajes();

      if (proyectoEnEdicion) {
        const proyectoActualizado =
          await actualizarProyecto(
            proyectoEnEdicion.idProyecto,
            {
              nombre: nombreLimpio,
              descripcion:
                descripcionLimpia || null,
              activo:
                proyectoEnEdicion.activo,
            }
          );

        setProyectos(
          (proyectosActuales) =>
            proyectosActuales.map(
              (proyecto) =>
                proyecto.idProyecto ===
                  proyectoActualizado.idProyecto
                  ? proyectoActualizado
                  : proyecto
            )
        );

        setMensajeExito(
          `El proyecto "${proyectoActualizado.nombre}" se actualizo correctamente.`
        );
      } else {
        const proyectoCreado =
          await crearProyecto({
            nombre: nombreLimpio,
            descripcion:
              descripcionLimpia || null,
          });

        setProyectos(
          (proyectosActuales) => [
            ...proyectosActuales,
            proyectoCreado,
          ]
        );

        setMensajeExito(
          `El proyecto "${proyectoCreado.nombre}" se registro correctamente.`
        );
      }

      setMostrarFormularioProyecto(false);
      setProyectoEnEdicion(null);
      setNombreProyecto("");
      setDescripcionProyecto("");
    } catch (error) {
      mostrarErrorBackend(
        error,
        "No se pudo guardar el proyecto."
      );
    } finally {
      setGuardando(false);
    }
  };

  const cambiarEstadoProyecto = async (
    proyecto: Proyecto
  ) => {
    try {
      setGuardando(true);
      limpiarMensajes();

      const proyectoActualizado =
        await actualizarProyecto(
          proyecto.idProyecto,
          {
            nombre: proyecto.nombre,
            descripcion:
              proyecto.descripcion ?? null,
            activo: !proyecto.activo,
          }
        );

      setProyectos(
        (proyectosActuales) =>
          proyectosActuales.map(
            (proyectoActual) =>
              proyectoActual.idProyecto ===
                proyectoActualizado.idProyecto
                ? proyectoActualizado
                : proyectoActual
          )
      );

      setMensajeExito(
        proyectoActualizado.activo
          ? `El proyecto "${proyectoActualizado.nombre}" fue activado.`
          : `El proyecto "${proyectoActualizado.nombre}" fue marcado como inactivo.`
      );
    } catch (error) {
      mostrarErrorBackend(
        error,
        "No se pudo cambiar el estado del proyecto."
      );
    } finally {
      setGuardando(false);
    }
  };

  const solicitarEliminacion = (
    proyecto: Proyecto
  ) => {
    limpiarMensajes();

    setProyectoAEliminar(proyecto);
    setMostrarConfirmacionEliminar(true);
  };

  const cancelarEliminacion = () => {
    if (guardando) {
      return;
    }

    setProyectoAEliminar(null);
    setMostrarConfirmacionEliminar(false);
    setErrorFormulario("");
  };

  const confirmarEliminacion = async () => {
    if (!proyectoAEliminar) {
      return;
    }

    try {
      setGuardando(true);
      setErrorFormulario("");

      await eliminarProyecto(
        proyectoAEliminar.idProyecto
      );

      setProyectos(
        (proyectosActuales) =>
          proyectosActuales.filter(
            (proyecto) =>
              proyecto.idProyecto !==
              proyectoAEliminar.idProyecto
          )
      );

      setMensajeExito(
        `El proyecto "${proyectoAEliminar.nombre}" fue eliminado.`
      );

      setProyectoAEliminar(null);
      setMostrarConfirmacionEliminar(false);
    } catch (error) {
      mostrarErrorBackend(
        error,
        "No se puede eliminar el proyecto con familias o estaciones asociadas."
      );
    } finally {
      setGuardando(false);
    }
  };

  const mostrarErrorBackend = (
    error: unknown,
    mensajePredeterminado: string
  ) => {
    console.error(error);

    if (axios.isAxiosError(error)) {
      const mensajeBackend =
        error.response?.data?.mensaje;

      if (
        typeof mensajeBackend === "string"
      ) {
        setErrorFormulario(
          mensajeBackend
        );

        return;
      }
    }

    setErrorFormulario(
      mensajePredeterminado
    );
  };

  const manejarNuevoRegistro = () => {
    if (tabActiva === "proyectos") {
      abrirNuevoProyecto();
      return;
    }

    if (tabActiva === "familias") {
      abrirNuevaFamilia();
      return;
    }

    if (tabActiva === "estaciones") {
      abrirNuevaEstacion();
      return;
    }
  };


  const exportarCodigosCsv = async () => {
    try {
      setErrorCarga("");
      setMensajeExito("");

      const token =
        obtenerToken();

      const respuesta =
        await fetch(
          `${API_URL}/api/materiales/exportar-codigos-qr`,
          {
            method: "GET",
            headers: token
              ? {
                Authorization: `Bearer ${token}`,
              }
              : undefined,
          }
        );

      if (!respuesta.ok) {
        const contenido =
          await respuesta.text();

        throw new Error(
          contenido ||
          `No fue posible generar el Excel. Codigo ${respuesta.status}.`
        );
      }

      const archivo =
        await respuesta.blob();

      if (archivo.size === 0) {
        throw new Error(
          "El archivo generado esta vacio. Intente nuevamente."
        );
      }

      // Un XLSX real es un ZIP y comienza con la firma "PK".
      // Si no la tiene, el servidor devolvio otro contenido
      // (error JSON/HTML) y se muestra su detalle en vez
      // de guardar un archivo con extension incorrecta.
      const firma =
        new Uint8Array(
          await archivo.slice(0, 2).arrayBuffer()
        );

      const esXlsx =
        firma[0] === 0x50 &&
        firma[1] === 0x4b;

      if (!esXlsx) {
        const detalle =
          await archivo.text();

        throw new Error(
          detalle ||
          "El servidor no devolvio un archivo Excel valido."
        );
      }

      const nombreDesdeServidor =
        respuesta.headers
          .get("Content-Disposition")
          ?.match(/filename="?([^"]+)"?/)?.[1];

      const nombreArchivo =
        nombreDesdeServidor ??
        `CODIGOS_BARRAS_MATERIALES_${new Date()
          .toISOString()
          .slice(0, 10)}.xlsx`;

      const url =
        window.URL.createObjectURL(
          archivo
        );

      const enlace =
        document.createElement("a");

      enlace.href = url;

      enlace.download =
        nombreArchivo;

      document.body.appendChild(
        enlace
      );

      enlace.click();

      enlace.remove();

      // Se difiere la liberacion del URL para no truncar
      // la descarga (el navegador la procesa de forma asincrona).
      window.setTimeout(() => {
        window.URL.revokeObjectURL(
          url
        );
      }, 1000);
    } catch (error) {
      console.error(
        "Error al exportar codigos QR:",
        error
      );

      setErrorCarga(
        error instanceof Error
          ? error.message
          : "No fue posible exportar los codigos QR."
      );
    }
  };

  const regenerarCodigos = async () => {
    try {
      setErrorCarga("");
      setMensajeExito("");

      const resultado =
        await regenerarCodigosQr();

      setMensajeExito(
        resultado.mensaje ||
        "Codigos QR regenerados correctamente."
      );

      await cargarCatalogosProyectos();
    } catch (error) {
      console.error(
        "Error al regenerar codigos QR:",
        error
      );

      setErrorCarga(
        "No fue posible regenerar los codigos QR."
      );
    }
  };

  const mostrarErrorGeneral =
    !mostrarFormularioProyecto &&
    !mostrarFormularioFamilia &&
    !mostrarFormularioEstacion &&
    !mostrarAsignacionMateriales &&
    !mostrarConfirmacionEliminar &&
    !mostrarConfirmacionEliminarFamilia &&
    !mostrarConfirmacionEliminarEstacion;



  return (
    <Layout>
      <div className="proyectos-page">
        <section className="proyectos-card">
          <EncabezadoProyectos
            tabActiva={
              tabActiva
            }
            onNuevoRegistro={
              manejarNuevoRegistro
            }
          />
          <MensajesProyectos
            cargando={
              cargando
            }
            mensajeExito={
              mensajeExito
            }
            error={
              errorFormulario
            }
            mostrarErrorGeneral={
              mostrarErrorGeneral
            }
          />


          <NavegacionProyectos
            tabActiva={
              tabActiva
            }
            onCambiarTab={
              cambiarPestana
            }
            onAsignarEstaciones={
              abrirAsignacionMateriales
            }
          />


          <FiltrosProyectos
            tabActiva={
              tabActiva
            }
            textoFiltro={
              textoFiltro
            }
            filtroEstado={
              filtroEstado
            }
            filtroProyecto={
              filtroProyecto
            }
            filtroFamilia={
              filtroFamilia
            }
            proyectos={
              proyectos
            }
            familiasDisponibles={
              familiasDisponiblesFiltro
            }
            onCambiarTexto={
              setTextoFiltro
            }
            onCambiarEstado={
              setFiltroEstado
            }
            onCambiarProyecto={
              cambiarProyectoFiltro
            }
            onCambiarFamilia={
              setFiltroFamilia
            }
            onLimpiar={
              limpiarFiltros
            }
          />

          <ResumenResultadosProyectos
            titulo={
              tituloResultados
            }
            cantidadFiltrada={
              cantidadFiltradaActual
            }
            cantidadTotal={
              cantidadTotalActual
            }
          />

          {!cargando && errorCarga && (
            <div
              className="proyectos-error"
              role="alert"
            >
              {errorCarga}
            </div>
          )}

          {!cargando &&
            !errorCarga &&
            tabActiva === "proyectos" && (
              <ProyectosTable
                proyectos={
                  proyectosPaginados
                }
                guardando={guardando}
                onEditar={
                  abrirEdicionProyecto
                }
                onEliminar={
                  solicitarEliminacion
                }
                onCambiarEstado={
                  cambiarEstadoProyecto
                }

                numeroInicial={
                  (paginaProyectos - 1) *
                  REGISTROS_POR_PAGINA +
                  1
                }
              />
            )}

          {!cargando &&
            !errorCarga &&
            tabActiva === "familias" && (

              <FamiliasTable
                familias={
                  familiasPaginadas
                }
                guardando={guardando}
                onEditar={
                  abrirEdicionFamilia
                }
                onEliminar={
                  solicitarEliminacionFamilia
                }
                onCambiarEstado={
                  cambiarEstadoFamilia
                }

                numeroInicial={
                  (paginaFamilias - 1) *
                  REGISTROS_POR_PAGINA +
                  1
                }
              />

            )}
          {!cargando &&
            !errorCarga &&
            tabActiva === "estaciones" && (
              <EstacionesTable
                estaciones={
                  estacionesPaginadas
                }
                guardando={guardando}
                onEditar={
                  abrirEdicionEstacion
                }
                onEliminar={
                  solicitarEliminacionEstacion
                }
                onCambiarEstado={
                  cambiarEstadoDeEstacion
                }
                numeroInicial={
                  (paginaEstaciones - 1) *
                  REGISTROS_POR_PAGINA +
                  1
                }
              />
            )}

          {tabActiva === "materiales" && (
            <MaterialesTable
              materiales={materialesPaginados}
              totalMateriales={materiales.length}
              primerRegistro={
                materiales.length === 0
                  ? 0
                  : (
                    (paginaMateriales - 1) *
                    REGISTROS_POR_PAGINA
                  ) + 1
              }
              ultimoRegistro={
                Math.min(
                  paginaMateriales *
                  REGISTROS_POR_PAGINA,
                  materiales.length
                )
              }
              paginaActual={paginaMateriales}
              totalPaginas={totalPaginasMateriales}
              materialesPorPagina={
                REGISTROS_POR_PAGINA
              }
              cargando={cargando}
              puedeAdministrar={true}
              onAbrirDetalle={() => { }}
              onModificar={() => { }}
              onEliminar={() => { }}
              onCambiarEstado={() => { }}
              onExportarCodigos={() => {
                void exportarCodigosCsv();
              }}
              onRegenerarCodigos={() => {
                void regenerarCodigos();
              }}

              onPaginaChange={
                setPaginaMateriales
              }
            />
          )}

          {tabActiva === "relaciones" && (
            <MaterialEstacionSection />
          )}

          {tabActiva === "proyectos" &&
            totalPaginasProyectos > 1 && (

              <PaginacionProyectos
                paginaActual={
                  paginaProyectos
                }
                totalPaginas={
                  totalPaginasProyectos
                }
                onCambiar={
                  setPaginaProyectos
                }
              />
            )}

          {tabActiva === "familias" &&
            totalPaginasFamilias > 1 && (
              <PaginacionProyectos
                paginaActual={
                  paginaFamilias
                }
                totalPaginas={
                  totalPaginasFamilias
                }
                onCambiar={
                  setPaginaFamilias
                }
              />
            )}

          {tabActiva === "estaciones" &&
            totalPaginasEstaciones > 1 && (
              <PaginacionProyectos
                paginaActual={
                  paginaEstaciones
                }
                totalPaginas={
                  totalPaginasEstaciones
                }
                onCambiar={
                  setPaginaEstaciones
                }
              />

            )}
        </section>
      </div>
      {mostrarFormularioProyecto && (
        <ProyectoFormModal
          nombre={
            nombreProyecto
          }
          descripcion={
            descripcionProyecto
          }
          guardando={
            guardando
          }
          error={
            errorFormulario
          }
          esEdicion={
            proyectoEnEdicion !== null
          }
          onCambiarNombre={
            setNombreProyecto
          }
          onCambiarDescripcion={
            setDescripcionProyecto
          }
          onGuardar={
            guardarProyecto
          }
          onCancelar={
            cerrarFormularioProyecto
          }
        />
      )}


      {
        mostrarFormularioFamilia && (
          <FamiliaFormModal
            proyectos={proyectos}
            idProyecto={idProyectoFamilia}
            nombre={nombreFamilia}
            descripcion={descripcionFamilia}
            guardando={guardando}
            error={errorFormulario}
            esEdicion={
              familiaEnEdicion !== null
            }
            onCambiarProyecto={
              setIdProyectoFamilia
            }
            onCambiarNombre={
              setNombreFamilia
            }
            onCambiarDescripcion={
              setDescripcionFamilia
            }
            onGuardar={guardarFamilia}
            onCancelar={
              cerrarFormularioFamilia
            }
          />
        )
      }
      {mostrarAsignacionMateriales && (
        <AsignacionMaterialesModal
          archivo={
            archivoAsignacionMateriales
          }
          resultado={
            resultadoAsignacionMateriales
          }
          asignando={
            asignandoMateriales
          }
          error={
            errorFormulario
          }
          onCambiarArchivo={(
            archivo
          ) => {
            setArchivoAsignacionMateriales(
              archivo
            );

            setResultadoAsignacionMateriales(
              null
            );

            setErrorFormulario(
              ""
            );
          }}
          onGuardar={
            ejecutarAsignacionMateriales
          }
          onCerrar={
            cerrarAsignacionMateriales
          }
        />
      )}
      {mostrarFormularioEstacion && (
        <EstacionFormModal
          proyectos={proyectos}
          familias={familias}
          idProyecto={idProyectoEstacion}
          idFamilia={idFamiliaEstacion}
          nombre={nombreEstacion}
          guardando={guardando}
          error={errorFormulario}
          esEdicion={
            estacionEnEdicion !== null
          }
          onCambiarProyecto={
            setIdProyectoEstacion
          }
          onCambiarFamilia={
            setIdFamiliaEstacion
          }
          onCambiarNombre={
            setNombreEstacion
          }
          onGuardar={guardarEstacion}
          onCancelar={
            cerrarFormularioEstacion
          }
        />
      )
      }
      <ConfirmacionEliminarModal
        abierto={
          mostrarConfirmacionEliminar &&
          proyectoAEliminar !== null
        }
        titulo="Eliminar proyecto"
        nombreRegistro={
          proyectoAEliminar?.nombre ?? ""
        }
        descripcion="Â¿Estas seguro de que deseas eliminar el proyecto"
        advertencia="Solo podra eliminarse si no tiene familias ni estaciones asociadas."
        guardando={
          guardando
        }
        error={
          errorFormulario
        }
        onConfirmar={() => {
          void confirmarEliminacion();
        }}
        onCancelar={
          cancelarEliminacion
        }
      />

      <ConfirmacionEliminarModal
        abierto={
          mostrarConfirmacionEliminarFamilia &&
          familiaAEliminar !== null
        }
        titulo="Eliminar familia"
        nombreRegistro={
          familiaAEliminar?.nombre ?? ""
        }
        descripcion="Â¿Estas seguro de que deseas eliminar la familia"
        advertencia="Solo podra eliminarse si no tiene estaciones, arneses ni solicitudes asociadas."
        guardando={
          guardando
        }
        error={
          errorFormulario
        }
        onConfirmar={() => {
          void confirmarEliminacionFamilia();
        }}
        onCancelar={
          cancelarEliminacionFamilia
        }
      />

      <ConfirmacionEliminarModal
        abierto={
          mostrarConfirmacionEliminarEstacion &&
          estacionAEliminar !== null
        }
        titulo="Eliminar estacion"
        nombreRegistro={
          estacionAEliminar?.nombre ?? ""
        }
        descripcion="¿Estas seguro de que deseas eliminar la estacion"
        advertencia="La estacion se eliminara del catalogo."
        guardando={
          guardando
        }
        error={
          errorFormulario
        }
        onConfirmar={() => {
          void confirmarEliminacionEstacion();
        }}
        onCancelar={
          cancelarEliminacionEstacion
        }
      />
    </Layout >
  );
}



