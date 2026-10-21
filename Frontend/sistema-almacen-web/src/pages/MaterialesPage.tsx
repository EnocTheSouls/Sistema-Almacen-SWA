
import {
  useEffect,
  useMemo,
  useState,
} from "react";

import type {
  FormEvent,
} from "react";


import {
  Layout as AppLayout,
} from "../layouts/app-layout/AppLayout";

import {
  obtenerToken,
} from "../auth/authService";

import {
  actualizarMaterial,
  cambiarEstadoMaterial,
  crearMaterial,
  eliminarMaterial,
  obtenerMateriales,
} from "../services/materialService";

import {
  obtenerMaterialesPorEstacion,
} from "../services/materialEstacionService";

import {
  agregarEstacionAMaterial,
  obtenerEstacionesDeMaterial,
  quitarEstacionDeMaterial,
} from "../services/materialEstacionRelacionService";

import type {
  MaterialEstacionRelacion,
} from "../services/materialEstacionRelacionService";


import {
  obtenerEstaciones,
} from "../services/estacionService";

import type {
  Estacion,
} from "../types/estacion";

import type {
  MaterialEstacion,
} from "../types/materialEstacion";

import {
  importarBom,
} from "../services/bomImportService";

import type {
  ResultadoImportacionBom,
} from "../services/bomImportService";



import {
  importarFiveMf,
} from "../services/fiveMfImportService";

import type {
  ResultadoImportacionFiveMf,
} from "../services/fiveMfImportService";

import type {
  ActualizarMaterialRequest,
  CrearMaterialRequest,
  MaterialCatalogo,
} from "../types/material";

import {
  descargarBomList,
} from "../services/bomListService";

import {
  useMaterialPermissions,
} from "../features/materiales/hooks/useMaterialPermissions";

import {
  crearFormularioVacio,
} from "../features/materiales/types/materiales.types";

import type {
  FiltroEstado,
  FormularioMaterial,
} from "../features/materiales/types/materiales.types";

import {
  obtenerMensajeError,
} from "../features/materiales/utils/materialError.utils";

import {
  MaterialesHeader,
} from "../features/materiales/components/MaterialesHeader";

import {
  MaterialesTable,
} from "../features/materiales/components/MaterialesTable";


import {
  MaterialesFilters,
} from "../features/materiales/components/MaterialesFilters";

import {
  DeleteMaterialModal,
} from "../features/materiales/components/DeleteMaterialModal";

import {
  BomListModal,
} from "../features/materiales/components/BomListModal";

import type {
  ProyectoBom,
} from "../features/materiales/components/BomListModal";

import {
  FiveMfImportModal,
} from "../features/materiales/components/FiveMfImportModal";

import {
  BomImportModal,
} from "../features/materiales/components/BomImportModal";

import {
  MaterialFormModal,
} from "../features/materiales/components/MaterialFormModal";

import {
  MaterialDetailModal,
} from "../features/materiales/components/MaterialDetailModal";



const MATERIALES_POR_PAGINA = 10;

const API_URL =
  import.meta.env.VITE_API_URL;

if (!API_URL) {
  throw new Error(
    "La variable VITE_API_URL no está configurada."
  );
}


export function MaterialesPage() {
  const [
    paginaActual,
    setPaginaActual,
  ] = useState(1);



  const [
    materiales,
    setMateriales,
  ] = useState<MaterialCatalogo[]>([]);

  const [
    cargando,
    setCargando,
  ] = useState(true);

  const [
    guardando,
    setGuardando,
  ] = useState(false);

  const [
    errorCarga,
    setErrorCarga,
  ] = useState("");

  const [
    errorFormulario,
    setErrorFormulario,
  ] = useState("");

  const [
    mensajeExito,
    setMensajeExito,
  ] = useState("");

  const [
    mostrarFormulario,
    setMostrarFormulario,
  ] = useState(false);


  // Material seleccionado para consultar
  // sus relaciones BOM y estaciones.
  const [
    materialDetalle,
    setMaterialDetalle,
  ] = useState<MaterialCatalogo | null>(
    null
  );

  // Estaciones relacionadas directamente
  // con el material seleccionado.
  const [
    estacionesMaterial,
    setEstacionesMaterial,
  ] = useState<MaterialEstacionRelacion[]>(
    []
  );

  const [
    cargandoRelaciones,
    setCargandoRelaciones,
  ] = useState(false);

  const [
    errorRelaciones,
    setErrorRelaciones,
  ] = useState("");

  const [
    mostrarAgregarEstacion,
    setMostrarAgregarEstacion,
  ] = useState(false);

  const [
    estacionesDisponiblesRelacion,
    setEstacionesDisponiblesRelacion,
  ] = useState<Estacion[]>(
    []
  );

  const [
    idEstacionNueva,
    setIdEstacionNueva,
  ] = useState(0);

  const [
    cargandoEstaciones,
    setCargandoEstaciones,
  ] = useState(false);

  const [
    guardandoEstacion,
    setGuardandoEstacion,
  ] = useState(false);

  const [
    errorCambioEstacion,
    setErrorCambioEstacion,
  ] = useState("");



  const [
    mostrarImportacionBom,
    setMostrarImportacionBom,
  ] = useState(false);

  const [
    importandoBom,
    setImportandoBom,
  ] = useState(false);

  const [
    archivoBom,
    setArchivoBom,
  ] = useState<File | null>(null);

  const [
    resultadoImportacion,
    setResultadoImportacion,
  ] = useState<ResultadoImportacionBom | null>(
    null
  );

  const [
    mostrarImportacionFiveMf,
    setMostrarImportacionFiveMf,
  ] = useState(false);

  const [
    importandoFiveMf,
    setImportandoFiveMf,
  ] = useState(false);

  const [
    archivoFiveMf,
    setArchivoFiveMf,
  ] = useState<File | null>(null);

  const [
    resultadoFiveMf,
    setResultadoFiveMf,
  ] = useState<
    ResultadoImportacionFiveMf | null
  >(null);


  const [
    materialEnEdicion,
    setMaterialEnEdicion,
  ] = useState<MaterialCatalogo | null>(
    null
  );

  const [
    materialAEliminar,
    setMaterialAEliminar,
  ] = useState<MaterialCatalogo | null>(
    null
  );

  const [
    mostrarConfirmacionEliminar,
    setMostrarConfirmacionEliminar,
  ] = useState(false);

  const [
    busqueda,
    setBusqueda,
  ] = useState("");

  const [
    filtroGenericCode,
    setFiltroGenericCode,
  ] = useState("Todos");

  const [
    filtroEstado,
    setFiltroEstado,
  ] = useState<FiltroEstado>(
    "todos"
  );
  const [
    filtroProyecto,
    setFiltroProyecto,
  ] = useState("");

  const [
    filtroFamilia,
    setFiltroFamilia,
  ] = useState("");

  const [
    filtroEstacion,
    setFiltroEstacion,
  ] = useState("");

  const [
    formulario,
    setFormulario,
  ] = useState<FormularioMaterial>(
    crearFormularioVacio
  );

  const {
    puedeAdministrarMateriales,
    puedeImportarMateriales,
  } = useMaterialPermissions();

  const [
    descargandoBomList,
    setDescargandoBomList,
  ] = useState<
    ProyectoBom | null
  >(null);

  const [
    mostrarBomList,
    setMostrarBomList,
  ] = useState(false);

  const [
    relacionesCatalogo,
    setRelacionesCatalogo,
  ] = useState<MaterialEstacion[]>(
    []
  );

  const cargarMateriales = async () => {
    try {
      setCargando(true);
      setErrorCarga("");

      // El catálogo principal es obligatorio.
      const materialesData =
        await obtenerMateriales();

      setMateriales(
        materialesData
      );

      // Las relaciones se consultan aparte.
      // Si el rol no tiene permiso, el catálogo
      // principal continúa funcionando.
      try {
        const relacionesData =
          await obtenerMaterialesPorEstacion();

        setRelacionesCatalogo(
          relacionesData
        );
      } catch (errorRelacionesCatalogo) {
        console.warn(
          "No se cargaron las relaciones de materiales:",
          errorRelacionesCatalogo
        );

        setRelacionesCatalogo([]);
      }
    } catch (error) {
      console.error(
        "Error al cargar materiales:",
        error
      );

      setMateriales([]);
      setRelacionesCatalogo([]);

      setErrorCarga(
        obtenerMensajeError(
          error,
          "No se pudieron cargar los materiales."
        )
      );
    } finally {
      setCargando(false);
    }
  };





  useEffect(() => {
    cargarMateriales();
  }, []);
  useEffect(() => {
    setPaginaActual(1);
  }, [
    busqueda,
    filtroGenericCode,
    filtroEstado,
    filtroProyecto,
    filtroFamilia,
    filtroEstacion,
  ]);


  const genericCodesDisponibles =
    useMemo(() => {
      const codigos =
        materiales
          .map(
            (material) =>
              material.genericCode
                .trim()
                .toUpperCase()
          )
          .filter(Boolean);

      return [
        "Todos",
        ...Array.from(
          new Set(codigos)
        ).sort(),
      ];
    }, [materiales]);
  const proyectosDisponibles =
    useMemo(() => {
      return Array.from(
        new Set(
          relacionesCatalogo
            .map(
              (relacion) =>
                relacion.proyecto.trim()
            )
            .filter(Boolean)
        )
      ).sort();
    }, [relacionesCatalogo]);

  const familiasDisponibles =
    useMemo(() => {
      const relacionesFiltradas =
        filtroProyecto
          ? relacionesCatalogo.filter(
            (relacion) =>
              relacion.proyecto ===
              filtroProyecto
          )
          : relacionesCatalogo;

      return Array.from(
        new Set(
          relacionesFiltradas
            .map(
              (relacion) =>
                relacion.familia.trim()
            )
            .filter(Boolean)
        )
      ).sort();
    }, [
      relacionesCatalogo,
      filtroProyecto,
    ]);

  const estacionesDisponibles =
    useMemo(() => {
      const relacionesFiltradas =
        relacionesCatalogo.filter(
          (relacion) => {
            const coincideProyecto =
              !filtroProyecto ||
              relacion.proyecto ===
              filtroProyecto;

            const coincideFamilia =
              !filtroFamilia ||
              relacion.familia ===
              filtroFamilia;

            return (
              coincideProyecto &&
              coincideFamilia
            );
          }
        );

      return Array.from(
        new Set(
          relacionesFiltradas
            .filter(
              (relacion) =>
                relacion.idEstacion !==
                null &&
                Boolean(
                  relacion.estacion?.trim()
                )
            )
            .map(
              (relacion) =>
                relacion.estacion.trim()
            )
        )
      ).sort();
    }, [
      relacionesCatalogo,
      filtroProyecto,
      filtroFamilia,
    ]);
  const materialesFiltrados =
    useMemo(() => {
      const texto =
        busqueda
          .trim()
          .toLocaleLowerCase("es-MX");

      return [...materiales]
        .filter((material) => {
          const numeroParte =
            material.numeroParteMaterial
              .toLocaleLowerCase("es-MX");

          const descripcion =
            material.descripcion
              .toLocaleLowerCase("es-MX");

          const codigoBarras =
            (
              material.codigoBarras ?? ""
            ).toLocaleLowerCase("es-MX");

          const serialKits =
            (
              material.serialKits ?? ""
            ).toLocaleLowerCase("es-MX");

          const coincideTexto =
            !texto ||
            numeroParte.includes(texto) ||
            descripcion.includes(texto) ||
            codigoBarras.includes(texto) ||
            serialKits.includes(texto);

          const coincideGeneric =
            filtroGenericCode === "Todos" ||
            material.genericCode
              .trim()
              .toUpperCase() ===
            filtroGenericCode;

          const coincideEstado =
            filtroEstado === "todos" ||
            (
              filtroEstado === "activos" &&
              material.activo
            ) ||
            (
              filtroEstado === "inactivos" &&
              !material.activo
            );

          const relacionesDelMaterial =
            relacionesCatalogo.filter(
              (relacion) =>
                relacion.idMaterial ===
                material.idMaterial
            );

          const coincideEstructura =
            !filtroProyecto &&
              !filtroFamilia &&
              !filtroEstacion
              ? true
              : relacionesDelMaterial.some(
                (relacion) => {
                  const coincideProyecto =
                    !filtroProyecto ||
                    relacion.proyecto ===
                    filtroProyecto;

                  const coincideFamilia =
                    !filtroFamilia ||
                    relacion.familia ===
                    filtroFamilia;

                  const coincideEstacion =
                    !filtroEstacion ||
                    (
                      filtroEstacion ===
                        "SIN ESTACION"
                        ? relacion.idEstacion === null
                        : relacion.estacion ===
                        filtroEstacion
                    );

                  return (
                    coincideProyecto &&
                    coincideFamilia &&
                    coincideEstacion
                  );
                }
              );

          return (
            coincideTexto &&
            coincideGeneric &&
            coincideEstado &&
            coincideEstructura
          );
        })
        .sort(
          (materialA, materialB) =>
            materialA.idMaterial -
            materialB.idMaterial
        );
    }, [
      materiales,
      relacionesCatalogo,
      busqueda,
      filtroGenericCode,
      filtroEstado,
      filtroProyecto,
      filtroFamilia,
      filtroEstacion,
    ]);
  const totalPaginas =
    Math.max(
      1,
      Math.ceil(
        materialesFiltrados.length /
        MATERIALES_POR_PAGINA
      )
    );

  useEffect(() => {
    if (paginaActual > totalPaginas) {
      setPaginaActual(totalPaginas);
    }
  }, [
    paginaActual,
    totalPaginas,
  ]);

  const materialesPaginados =
    useMemo(() => {
      const inicio =
        (paginaActual - 1) *
        MATERIALES_POR_PAGINA;

      return materialesFiltrados.slice(
        inicio,
        inicio +
        MATERIALES_POR_PAGINA
      );
    }, [
      materialesFiltrados,
      paginaActual,
    ]);

  const primerRegistro =
    materialesFiltrados.length === 0
      ? 0
      : (
        paginaActual - 1
      ) * MATERIALES_POR_PAGINA + 1;

  const ultimoRegistro =
    Math.min(
      paginaActual *
      MATERIALES_POR_PAGINA,
      materialesFiltrados.length
    );

  // Abre el detalle y consulta
  // las estaciones directas del material.
  const abrirDetalleMaterial = async (
    material: MaterialCatalogo
  ) => {
    try {
      setMaterialDetalle(material);
      setEstacionesMaterial([]);
      setErrorRelaciones("");
      setCargandoRelaciones(true);

      const estaciones =
        await obtenerEstacionesDeMaterial(
          material.idMaterial
        );

      setEstacionesMaterial(
        estaciones
      );
    } catch (error) {
      console.error(
        "Error al cargar estaciones:",
        error
      );

      setErrorRelaciones(
        obtenerMensajeError(
          error,
          "No se pudieron cargar las estaciones del material."
        )
      );
    } finally {
      setCargandoRelaciones(false);
    }
  };

  // Cierra el detalle del material.
  const cerrarDetalleMaterial = () => {
    if (
      cargandoRelaciones ||
      guardandoEstacion
    ) {
      return;
    }

    setMaterialDetalle(null);
    setEstacionesMaterial([]);
    setErrorRelaciones("");
    setMostrarAgregarEstacion(false);
    setIdEstacionNueva(0);
    setErrorCambioEstacion("");
  };

  // Abre el selector para agregar
  // una estacion al material.
  const abrirAgregarEstacion = async () => {
    if (!puedeAdministrarMateriales) {
      return;
    }

    try {
      setMostrarAgregarEstacion(true);
      setIdEstacionNueva(0);
      setErrorCambioEstacion("");
      setCargandoEstaciones(true);

      const estaciones =
        await obtenerEstaciones();

      setEstacionesDisponiblesRelacion(
        estaciones.filter(
          (estacion) =>
            estacion.activo &&
            !estacionesMaterial.some(
              (relacion) =>
                relacion.idEstacion ===
                estacion.idEstacion
            )
        )
      );
    } catch (error) {
      setErrorCambioEstacion(
        obtenerMensajeError(
          error,
          "No se pudieron cargar las estaciones disponibles."
        )
      );
    } finally {
      setCargandoEstaciones(false);
    }
  };

  // Relaciona la estacion seleccionada.
  const guardarEstacionMaterial = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (
      !puedeAdministrarMateriales ||
      !materialDetalle
    ) {
      return;
    }

    if (idEstacionNueva <= 0) {
      setErrorCambioEstacion(
        "Selecciona una estacion."
      );

      return;
    }

    try {
      setGuardandoEstacion(true);
      setErrorCambioEstacion("");

      const respuesta =
        await agregarEstacionAMaterial(
          materialDetalle.idMaterial,
          idEstacionNueva
        );

      setEstacionesMaterial(
        (actuales) => [
          ...actuales,
          respuesta.relacion,
        ].sort(
          (a, b) =>
            a.estacion.localeCompare(
              b.estacion,
              "es-MX"
            )
        )
      );

      setMensajeExito(
        respuesta.mensaje
      );

      setMostrarAgregarEstacion(false);
      setIdEstacionNueva(0);
    } catch (error) {
      setErrorCambioEstacion(
        obtenerMensajeError(
          error,
          "No se pudo relacionar la estacion."
        )
      );
    } finally {
      setGuardandoEstacion(false);
    }
  };

  // Quita una estacion del material.
  const quitarEstacionMaterial = async (
    relacion: MaterialEstacionRelacion
  ) => {
    if (
      !puedeAdministrarMateriales ||
      !materialDetalle
    ) {
      return;
    }

    const continuar =
      window.confirm(
        `¿Quitar la estación "${relacion.estacion}" del material?`
      );

    if (!continuar) {
      return;
    }

    try {
      setGuardandoEstacion(true);
      setErrorRelaciones("");

      await quitarEstacionDeMaterial(
        materialDetalle.idMaterial,
        relacion.idEstacion
      );

      setEstacionesMaterial(
        (actuales) =>
          actuales.filter(
            (actual) =>
              actual.idMaterialEstacion !==
              relacion.idMaterialEstacion
          )
      );

      setMensajeExito(
        `La estacion "${relacion.estacion}" fue retirada del material.`
      );
    } catch (error) {
      setErrorRelaciones(
        obtenerMensajeError(
          error,
          "No se pudo quitar la estacion."
        )
      );
    } finally {
      setGuardandoEstacion(false);
    }
  };

  const abrirNuevoMaterial = () => {
    if (!puedeAdministrarMateriales) {
      return;
    }

    setMaterialEnEdicion(null);

    setFormulario(
      crearFormularioVacio()
    );

    setMensajeExito("");
    setErrorFormulario("");
    setMostrarFormulario(true);
  };

  const abrirEdicionMaterial = (
    material: MaterialCatalogo
  ) => {
    if (!puedeAdministrarMateriales) {
      return;
    }

    setMaterialEnEdicion(material);

    setFormulario({
      numeroParteMaterial:
        material.numeroParteMaterial,

      descripcion:
        material.descripcion,

      unidadMedida:
        material.unidadMedida ?? "",

      // Estos datos no se modifican manualmente.
      codigoBarras:
        material.codigoBarras ?? "",

      serialKits:
        material.serialKits ?? "",

      genericCode:
        material.genericCode,

      tipoEmpaque:
        material.tipoEmpaque ?? "",

      stdPack:
        material.stdPack !== null
          ? String(material.stdPack)
          : "",
    });

    setMensajeExito("");
    setErrorFormulario("");
    setMostrarFormulario(true);
  };

  const cerrarFormulario = () => {
    if (guardando) {
      return;
    }

    setMostrarFormulario(false);
    setMaterialEnEdicion(null);

    setFormulario(
      crearFormularioVacio()
    );

    setErrorFormulario("");
  };

  const guardarMaterial = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!puedeAdministrarMateriales) {
      setErrorFormulario(
        "Solo un Administrador puede registrar o modificar materiales."
      );

      return;
    }

    const numeroParte =
      formulario.numeroParteMaterial
        .trim()
        .toUpperCase();

    const descripcion =
      formulario.descripcion.trim();

    const unidadMedida =
      formulario.unidadMedida
        .trim()
        .toUpperCase();

    const genericCode =
      formulario.genericCode
        .trim()
        .toUpperCase();

    const tipoEmpaque =
      formulario.tipoEmpaque
        .trim()
        .toUpperCase();



    if (!numeroParte) {
      setErrorFormulario(
        "El numero de parte es obligatorio."
      );

      return;
    }

    if (numeroParte.length > 100) {
      setErrorFormulario(
        "El numero de parte no puede exceder 100 caracteres."
      );

      return;
    }

    if (!descripcion) {
      setErrorFormulario(
        "La descripcion es obligatoria."
      );

      return;
    }

    if (descripcion.length > 255) {
      setErrorFormulario(
        "La descripcion no puede exceder 255 caracteres."
      );

      return;
    }

    if (
      ![
        "C",
        "P",
        "S",
        "W",
      ].includes(genericCode)
    ) {
      setErrorFormulario(
        "Selecciona un Generic Code valido."
      );

      return;
    }

    const stdPack =
      formulario.stdPack.trim()
        ? Number(
          formulario.stdPack
        )
        : null;

    if (
      stdPack !== null &&
      (
        !Number.isFinite(stdPack) ||
        stdPack <= 0
      )
    ) {
      setErrorFormulario(
        "El STD Pack debe ser un numero mayor que cero."
      );

      return;
    }

    if (
      Boolean(tipoEmpaque) !==
      (stdPack !== null)
    ) {
      setErrorFormulario(
        "El tipo de empaque y el STD Pack deben capturarse juntos."
      );

      return;
    }


    const datos:
      CrearMaterialRequest = {
      numeroParteMaterial:
        numeroParte,

      descripcion,

      unidadMedida:
        unidadMedida || null,

      // Se conservan al modificar.
      codigoBarras:
        materialEnEdicion
          ?.codigoBarras ?? null,

      serialKits:
        materialEnEdicion
          ?.serialKits ?? null,

      genericCode,

      tipoEmpaque:
        tipoEmpaque || null,

      stdPack,
    };

    try {
      setGuardando(true);
      setErrorFormulario("");

      if (materialEnEdicion) {
        const datosActualizacion:
          ActualizarMaterialRequest = {
          ...datos,
          activo:
            materialEnEdicion.activo,
        };

        const materialActualizado =
          await actualizarMaterial(
            materialEnEdicion.idMaterial,
            datosActualizacion
          );

        setMateriales(
          (materialesActuales) =>
            materialesActuales.map(
              (material) =>
                material.idMaterial ===
                  materialActualizado.idMaterial
                  ? materialActualizado
                  : material
            )
        );

        setMensajeExito(
          `El material "${materialActualizado.numeroParteMaterial}" se actualizo correctamente.`
        );
      } else {
        const materialCreado =
          await crearMaterial(
            datos
          );

        setMateriales(
          (materialesActuales) => [
            ...materialesActuales,
            materialCreado,
          ]
        );

        setMensajeExito(
          `El material "${materialCreado.numeroParteMaterial}" se registro correctamente.`
        );
      }

      setMostrarFormulario(false);
      setMaterialEnEdicion(null);

      setFormulario(
        crearFormularioVacio()
      );
    } catch (error) {
      console.error(
        "Error al guardar material:",
        error
      );

      setErrorFormulario(
        obtenerMensajeError(
          error,
          materialEnEdicion
            ? "No se pudo modificar el material."
            : "No se pudo registrar el material."
        )
      );
    } finally {
      setGuardando(false);
    }
  };

  const manejarCambioEstado = async (
    material: MaterialCatalogo
  ) => {
    if (!puedeAdministrarMateriales) {
      return;
    }

    try {
      setErrorCarga("");
      setMensajeExito("");

      const nuevoEstado =
        !material.activo;

      await cambiarEstadoMaterial(
        material.idMaterial,
        nuevoEstado
      );

      setMateriales(
        (materialesActuales) =>
          materialesActuales.map(
            (materialActual) =>
              materialActual.idMaterial ===
                material.idMaterial
                ? {
                  ...materialActual,
                  activo: nuevoEstado,
                }
                : materialActual
          )
      );

      setMensajeExito(
        nuevoEstado
          ? `El material "${material.numeroParteMaterial}" fue activado.`
          : `El material "${material.numeroParteMaterial}" fue marcado como inactivo.`
      );
    } catch (error) {
      setErrorCarga(
        obtenerMensajeError(
          error,
          "No se pudo cambiar el estado del material."
        )
      );
    }
  };

  const solicitarEliminacion = (
    material: MaterialCatalogo
  ) => {
    if (!puedeAdministrarMateriales) {
      return;
    }

    setMaterialAEliminar(material);
    setErrorFormulario("");
    setMensajeExito("");

    setMostrarConfirmacionEliminar(
      true
    );
  };

  const cancelarEliminacion = () => {
    if (guardando) {
      return;
    }

    setMaterialAEliminar(null);
    setErrorFormulario("");

    setMostrarConfirmacionEliminar(
      false
    );
  };

  const confirmarEliminacion =
    async () => {
      if (
        !puedeAdministrarMateriales ||
        !materialAEliminar
      ) {
        return;
      }

      try {
        setGuardando(true);
        setErrorFormulario("");

        await eliminarMaterial(
          materialAEliminar.idMaterial
        );

        setMateriales(
          (materialesActuales) =>
            materialesActuales.filter(
              (material) =>
                material.idMaterial !==
                materialAEliminar.idMaterial
            )
        );

        setMensajeExito(
          `El material "${materialAEliminar.numeroParteMaterial}" fue eliminado.`
        );

        setMaterialAEliminar(null);

        setMostrarConfirmacionEliminar(
          false
        );
      } catch (error) {
        setErrorFormulario(
          obtenerMensajeError(
            error,
            "No se pudo eliminar el material."
          )
        );
      } finally {
        setGuardando(false);
      }
    };

  const limpiarFiltros = () => {
    setBusqueda("");
    setFiltroGenericCode("Todos");
    setFiltroEstado("todos");
    setFiltroProyecto("");
    setFiltroFamilia("");
    setFiltroEstacion("");
  };


  const abrirImportacionFiveMf = () => {
    if (!puedeImportarMateriales) {
      return;
    }

    setArchivoFiveMf(null);
    setResultadoFiveMf(null);
    setErrorFormulario("");
    setMensajeExito("");

    setMostrarImportacionFiveMf(
      true
    );
  };

  const cerrarImportacionFiveMf = () => {
    if (importandoFiveMf) {
      return;
    }

    setMostrarImportacionFiveMf(
      false
    );

    setArchivoFiveMf(null);
    setResultadoFiveMf(null);
    setErrorFormulario("");
  };

  const ejecutarImportacionFiveMf =
    async (
      event: FormEvent<HTMLFormElement>
    ) => {
      event.preventDefault();

      if (!puedeImportarMateriales) {
        setErrorFormulario(
          "No tienes permiso para importar 5MF."
        );

        return;
      }

      if (!archivoFiveMf) {
        setErrorFormulario(
          "Selecciona el archivo 5MF."
        );

        return;
      }

      try {
        setImportandoFiveMf(true);
        setErrorFormulario("");
        setResultadoFiveMf(null);

        const respuesta =
          await importarFiveMf(
            archivoFiveMf
          );

        setResultadoFiveMf(
          respuesta.resultado
        );

        setMensajeExito(
          respuesta.mensaje
        );
      } catch (error) {
        setErrorFormulario(
          obtenerMensajeError(
            error,
            "No se pudo importar el archivo 5MF."
          )
        );
      } finally {
        setImportandoFiveMf(false);
      }
    };


  // Descarga el BOM List actualizado
  // directamente desde MySQL.
  const manejarDescargaBomList =
    async (
      proyecto: ProyectoBom
    ) => {
      if (!puedeImportarMateriales) {
        return;
      }
      try {
        setDescargandoBomList(
          proyecto
        );

        setErrorCarga("");
        setMensajeExito("");

        await descargarBomList(
          proyecto
        );

        setMensajeExito(
          `BOM_LIST_${proyecto}.csv se genero correctamente.`
        );
      } catch (error) {
        console.error(
          "No se descargo el BOM List:",
          error
        );

        setErrorCarga(
          obtenerMensajeError(
            error,
            `No fue posible generar BOM_LIST_${proyecto}.csv`
          )
        );
      } finally {
        setDescargandoBomList(
          null
        );
      }
    };




  const abrirImportacionBom = () => {

    if (!puedeImportarMateriales) {
      return;
    }

    setArchivoBom(null);
    setResultadoImportacion(null);
    setErrorFormulario("");
    setMensajeExito("");
    setMostrarImportacionBom(true);
  };

  const cerrarImportacionBom = () => {
    if (importandoBom) {
      return;
    }

    setMostrarImportacionBom(false);
    setArchivoBom(null);
    setResultadoImportacion(null);
    setErrorFormulario("");
  };


  const ejecutarImportacionBom = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!puedeImportarMateriales) {
      setErrorFormulario(
        "No tienes permiso para importar BOM."
      );

      return;
    }

    if (!archivoBom) {
      setErrorFormulario(
        "Selecciona un archivo Excel."
      );

      return;
    }

    try {
      setImportandoBom(true);
      setErrorFormulario("");
      setResultadoImportacion(null);

      const respuesta =
        await importarBom({
          archivo: archivoBom,
        });

      setResultadoImportacion(
        respuesta.resultado
      );

      await cargarMateriales();
    } catch (error) {
      setErrorFormulario(
        obtenerMensajeError(
          error,
          "No se pudo importar el BOM."
        )
      );
    } finally {
      setImportandoBom(false);
    }
  };


  const mostrarAvisoEscaneo = () => {
    window.alert(
      "La funcion para escanear el material se habilitara en una siguiente etapa."
    );
  };

  const exportarCodigosCsv = async () => {
    if (!puedeAdministrarMateriales) {
      return;
    }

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
                Authorization:
                  `Bearer ${token}`,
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
          "El archivo Excel generado está vacío."
        );
      }

      const url =
        window.URL.createObjectURL(
          archivo
        );

      const enlace =
        document.createElement("a");

      enlace.href = url;

      enlace.download =
        `CODIGOS_BARRAS_MATERIALES_${new Date()
          .toISOString()
          .slice(0, 10)}.xlsx`;

      enlace.style.display = "none";

      document.body.appendChild(
        enlace
      );

      enlace.click();

      setTimeout(() => {
        enlace.remove();

        window.URL.revokeObjectURL(
          url
        );
      }, 1000);

      setMensajeExito(
        "El Excel con los codigos de QR se genero correctamente."
      );
    } catch (error) {
      console.error(
        "Error al exportar codigos QR:",
        error
      );

      setErrorCarga(
        error instanceof Error
          ? error.message
          : "No fue posible exportar los codigos de QR."
      );
    }
  };



  return (
    <AppLayout>


      <div style={pageContainerStyle}>
        <section style={cardStyle}>
          <MaterialesHeader
            puedeAdministrar={
              puedeAdministrarMateriales
            }
            puedeImportar={
              puedeImportarMateriales
            }
            onImportarFiveMf={
              abrirImportacionFiveMf
            }
            onImportarBom={
              abrirImportacionBom
            }
            onGenerarBomList={() => {
              if (!puedeImportarMateriales) {
                return;
              }

              setMostrarBomList(true);
            }}
            onNuevoMaterial={
              abrirNuevoMaterial
            }
          />


          {mensajeExito && (
            <div style={successStyle}>
              {mensajeExito}
            </div>
          )}

          {errorCarga && (
            <div style={errorStyle}>
              {errorCarga}
            </div>
          )}
          <MaterialesFilters
            busqueda={busqueda}
            filtroGenericCode={
              filtroGenericCode
            }
            filtroEstado={filtroEstado}
            filtroProyecto={filtroProyecto}
            filtroFamilia={filtroFamilia}
            filtroEstacion={filtroEstacion}
            genericCodesDisponibles={
              genericCodesDisponibles
            }
            proyectosDisponibles={
              proyectosDisponibles
            }
            familiasDisponibles={
              familiasDisponibles
            }
            estacionesDisponibles={
              estacionesDisponibles
            }
            onBusquedaChange={
              setBusqueda
            }
            onGenericCodeChange={
              setFiltroGenericCode
            }
            onEstadoChange={
              setFiltroEstado
            }
            onProyectoChange={(valor) => {
              setFiltroProyecto(valor);
              setFiltroFamilia("");
              setFiltroEstacion("");
            }}
            onFamiliaChange={(valor) => {
              setFiltroFamilia(valor);
              setFiltroEstacion("");
            }}
            onEstacionChange={
              setFiltroEstacion
            }
            onLimpiar={limpiarFiltros}
          />

          <MaterialesTable
            materiales={
              materialesPaginados
            }
            totalMateriales={
              materialesFiltrados.length
            }
            primerRegistro={
              primerRegistro
            }
            ultimoRegistro={
              ultimoRegistro
            }
            paginaActual={
              paginaActual
            }
            totalPaginas={
              totalPaginas
            }
            materialesPorPagina={
              MATERIALES_POR_PAGINA
            }
            cargando={cargando}
            puedeAdministrar={
              puedeAdministrarMateriales
            }
            onAbrirDetalle={(material) => {
              void abrirDetalleMaterial(
                material
              );
            }}
            onModificar={
              abrirEdicionMaterial
            }
            onEliminar={
              solicitarEliminacion
            }
            onCambiarEstado={(material) => {
              void manejarCambioEstado(
                material
              );
            }}
            onExportarCodigos={() => {
              void exportarCodigosCsv();
            }}
            onPaginaChange={
              setPaginaActual
            }
          />
        </section>
      </div>

      {materialDetalle && (
        <MaterialDetailModal
          material={materialDetalle}
          estacionesMaterial={
            estacionesMaterial
          }
          estacionesDisponibles={
            estacionesDisponiblesRelacion
          }
          puedeAdministrar={
            puedeAdministrarMateriales
          }
          cargandoRelaciones={
            cargandoRelaciones
          }
          cargandoEstaciones={
            cargandoEstaciones
          }
          guardandoEstacion={
            guardandoEstacion
          }
          errorRelaciones={
            errorRelaciones
          }
          errorCambioEstacion={
            errorCambioEstacion
          }
          mostrarAgregarEstacion={
            mostrarAgregarEstacion
          }
          idEstacionNueva={
            idEstacionNueva
          }
          onCerrar={
            cerrarDetalleMaterial
          }
          onAbrirAgregarEstacion={() => {
            void abrirAgregarEstacion();
          }}
          onQuitarEstacion={(relacion) => {
            void quitarEstacionMaterial(
              relacion
            );
          }}
          onGuardarEstacion={
            guardarEstacionMaterial
          }
          onEstacionNuevaChange={(
            idEstacion
          ) => {
            setIdEstacionNueva(
              idEstacion
            );

            setErrorCambioEstacion("");
          }}
          onCancelarAgregarEstacion={() => {
            setMostrarAgregarEstacion(
              false
            );

            setIdEstacionNueva(0);
            setErrorCambioEstacion("");
          }}
        />
      )}

      {mostrarFormulario &&
        puedeAdministrarMateriales && (
          <MaterialFormModal
            materialEnEdicion={
              materialEnEdicion
            }
            formulario={formulario}
            guardando={guardando}
            error={errorFormulario}
            onFormularioChange={
              setFormulario
            }
            onCerrar={
              cerrarFormulario
            }
            onSubmit={
              guardarMaterial
            }
            onEscanear={
              mostrarAvisoEscaneo
            }
          />
        )}
      {mostrarBomList &&
        puedeImportarMateriales && (
          <BomListModal
            descargando={
              descargandoBomList
            }
            onCerrar={() => {
              if (
                descargandoBomList !== null
              ) {
                return;
              }

              setMostrarBomList(false);
            }}
            onDescargar={async (
              proyecto
            ) => {
              await manejarDescargaBomList(
                proyecto
              );

              setMostrarBomList(false);
            }}
          />
        )}
      {mostrarImportacionFiveMf &&
        puedeImportarMateriales && (
          <FiveMfImportModal
            archivo={archivoFiveMf}
            resultado={resultadoFiveMf}
            importando={importandoFiveMf}
            error={errorFormulario}
            onCerrar={
              cerrarImportacionFiveMf
            }
            onArchivoChange={(archivo) => {
              setArchivoFiveMf(archivo);
              setResultadoFiveMf(null);
              setErrorFormulario("");
            }}
            onSubmit={
              ejecutarImportacionFiveMf
            }
          />
        )}
      {mostrarImportacionBom &&
        puedeImportarMateriales && (
          <BomImportModal
            archivo={archivoBom}
            resultado={
              resultadoImportacion
            }
            importando={importandoBom}
            error={errorFormulario}
            onCerrar={
              cerrarImportacionBom
            }
            onArchivoChange={(archivo) => {
              setArchivoBom(archivo);
              setResultadoImportacion(null);
              setErrorFormulario("");
            }}
            onSubmit={
              ejecutarImportacionBom
            }
          />
        )}

      {mostrarConfirmacionEliminar &&
        materialAEliminar &&
        puedeAdministrarMateriales && (
          <DeleteMaterialModal
            material={materialAEliminar}
            guardando={guardando}
            error={errorFormulario}
            onCancelar={
              cancelarEliminacion
            }
            onConfirmar={() => {
              void confirmarEliminacion();
            }}
          />
        )}

    </AppLayout>
  );
}



const pageContainerStyle = {
  width: "100%",
  maxWidth: "1400px",
  minWidth: 0,
  margin: "0 auto",
  boxSizing: "border-box" as const,
  overflowX: "hidden" as const,
};

const cardStyle = {
  width: "100%",
  maxWidth: "100%",
  minWidth: 0,

  padding:
    "clamp(12px, 3vw, 30px)",

  boxSizing: "border-box" as const,
  overflowX: "hidden" as const,

  borderRadius: "16px",
  background: "#ffffff",

  boxShadow:
    "0 4px 15px rgba(0, 0, 0, 0.08)",
};




const errorStyle = {
  marginTop: "18px",
  marginBottom: "16px",
  padding: "14px 16px",
  border: "1px solid #fecaca",
  borderRadius: "10px",
  background: "#fef2f2",
  color: "#991b1b",
  fontSize: "14px",
};

const successStyle = {
  marginBottom: "18px",
  padding: "14px 16px",
  border: "1px solid #bbf7d0",
  borderRadius: "10px",
  background: "#f0fdf4",
  color: "#166534",
  fontSize: "14px",
  fontWeight: "700",
};
