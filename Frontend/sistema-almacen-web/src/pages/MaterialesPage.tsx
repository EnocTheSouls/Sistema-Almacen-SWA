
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
  obtenerDetalleCambio5Mf,
} from "../services/cambio5MfDetalleService";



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



import {
  obtenerCambios5Mf,
} from "../services/cambio5MfService";



import {
  apiBaseUrl,
} from "../api/apiClient";



const MATERIALES_POR_PAGINA = 10;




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
    cambios5Mf,
    setCambios5Mf,
  ] = useState<any[]>([]);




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



  const [
    cambioSeleccionado,
    setCambioSeleccionado,
  ] = useState<any | null>(
    null
  );



  const [
    detalleCambio,
    setDetalleCambio,
  ] = useState<any | null>(null);




  const [
    cargandoDetalleCambio,
    setCargandoDetalleCambio,
  ] = useState(false);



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



    void cargarMateriales();



    const cargarCambios =
      async () => {
        try {

        } catch (error) {



          console.error(
            "Error cargando cambios 5MF",
            error
          );



          setCambios5Mf([]);



        }
      };



    void cargarCambios();



  }, []);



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




  const cambiosPendientes: any[] =
    Object.values(
      [...cambios5Mf]
        .filter(
          cambio =>
            cambio.diasRestantes >= 0
        )
        .sort(
          (a, b) =>
            a.diasRestantes -
            b.diasRestantes
        )
        .reduce(
          (acumulado, actual) => {



            const arnes =
              actual.numeroParteNuevo ||
              actual.numeroParteAnterior;



            if (
              !acumulado[arnes]
            ) {
              acumulado[arnes] =
                actual;
            }



            return acumulado;



          },
          {} as Record<
            string,
            any
          >
        )
    );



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




  // Descarga el BOM List actualizado
  // directamente desde MySQL.










  const mostrarAvisoEscaneo = () => {
    window.alert(
      "La funcion para escanear el material se habilitara en una siguiente etapa."
    );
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



          <div
            style={{
              marginTop: "24px",
              marginBottom: "18px",
            }}
          >
            <h2
              style={{
                margin: 0,
                color: "#102957",
                fontSize: "28px",
                fontWeight: 700,
              }}
            >
              Cambios Detectados 5MF
            </h2>



            <p
              style={{
                marginTop: "8px",
                color: "#64748b",
                fontSize: "14px",
              }}
            >
              Cambios detectados entre importaciones 5MF.
            </p>
          </div>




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



          {
            <div
              style={{
                border: "1px solid #e2e8f0",
                borderRadius: "12px",
                overflow: "hidden",
                marginTop: "12px",
              }}
            >
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                }}
              >
                <thead>
                  <tr
                    style={{
                      background: "#f8fafc",
                    }}
                  >
                    <th style={tablaHeader}>Proyecto</th>
                    <th style={tablaHeader}>Familia</th>
                    <th style={tablaHeader}>Arnés</th>
                    <th style={tablaHeader}>Diseño Actual</th>
                    <th style={tablaHeader}>Diseño Nuevo</th>
                    <th style={tablaHeader}>
                      Fecha Cambio
                    </th>



                    <th style={tablaHeader}>
                      Faltan
                    </th>



                  </tr>
                </thead>



                <tbody>



                  {
                    cambiosPendientes.map(
                      (
                        cambio: any,
                        index: number
                      ) => (
                        <tr
                          key={index}
                          onClick={async () => {



                            setCambioSeleccionado(cambio);



                            setCargandoDetalleCambio(true);



                            try {



                              const numeroParte =
                                cambio.numeroParteNuevo ??
                                cambio.numeroParteAnterior
                                

                              setDetalleCambio(detalle);



                            } finally {



                              setCargandoDetalleCambio(false);



                            }
                          }}
                          style={{
                            cursor: "pointer"
                          }}
                        >



                          <td style={tablaCelda}>
                            {cambio.proyecto}
                          </td>



                          <td style={tablaCelda}>
                            {cambio.familia}
                          </td>



                          <td style={tablaCelda}>



                            {
                              cambio.numeroParteAnterior &&
                                cambio.numeroParteNuevo &&
                                cambio.numeroParteAnterior !==
                                cambio.numeroParteNuevo
                                ? (
                                  <>
                                    <span
                                      style={{
                                        color: "#94a3b8"
                                      }}
                                    >
                                      {cambio.numeroParteAnterior}
                                    </span>



                                    <span
                                      style={{
                                        margin: "0 8px",
                                        fontWeight: 700
                                      }}
                                    >
                                      →
                                    </span>



                                    <span
                                      style={{
                                        color: "#102957",
                                        fontWeight: 700
                                      }}
                                    >
                                      {cambio.numeroParteNuevo}
                                    </span>
                                  </>
                                )
                                : (
                                  cambio.numeroParteAnterior ||
                                  cambio.numeroParteNuevo
                                )
                            }



                          </td>



                          <td style={tablaCelda}>
                            {cambio.disenoAnterior || "-"}
                          </td>



                          <td style={tablaCelda}>
                            {cambio.disenoNuevo || "-"}
                          </td>



                          <td style={tablaCelda}>
                            {
                              cambio.fechaInicio
                                ? new Date(
                                  cambio.fechaInicio
                                ).toLocaleDateString(
                                  "es-MX"
                                )
                                : "-"
                            }
                          </td>



                          <td style={tablaCelda}>
                            <span
                              style={{
                                fontWeight: 700,
                                color:
                                  cambio.diasRestantes <= 7
                                    ? "#dc2626"
                                    : cambio.diasRestantes <= 30
                                      ? "#f59e0b"
                                      : "#16a34a"
                              }}
                            >
                              {
                                cambio.diasRestantes === 0
                                  ? "Hoy"
                                  : cambio.diasRestantes === 1
                                    ? "1 día"
                                    : `${cambio.diasRestantes} días`
                              }
                            </span>
                          </td>




                        </tr>



                      )
                    )
                  }



                  {
                    cambios5Mf.length === 0 && (
                      <tr>
                        <td
                          colSpan={7}
                          style={{
                            padding: "24px",
                            textAlign: "center",
                            color: "#64748b",
                          }}
                        >
                          No se encontraron cambios entre las últimas importaciones 5MF.
                        </td>
                      </tr>
                    )
                  }
                </tbody>
              </table>
            </div>
          }
        </section>
      </div >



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
      )
      }



      {
        mostrarFormulario &&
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
        )
      }
      {
        mostrarBomList &&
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
        )
      }
      {
        mostrarImportacionFiveMf &&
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
        )
      }
      {
        mostrarImportacionBom &&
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
        )
      }



      {
        mostrarConfirmacionEliminar &&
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
        )
      }



      {
        cambioSeleccionado && (
          <div
            onClick={() =>
              setCambioSeleccionado(null)
            }
            style={{
              position: "fixed",
              inset: 0,
              background:
                "rgba(0,0,0,0.45)",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              zIndex: 9999
            }}
          >
            <div
              onClick={(e) =>
                e.stopPropagation()
              }
              style={{
                width: "900px",
                maxWidth: "95%",
                background: "#ffffff",
                borderRadius: "12px",
                padding: "24px",
                boxShadow:
                  "0 10px 30px rgba(0,0,0,.2)"
              }}
            >
              <h2>
                {
                  cambioSeleccionado.numeroParteNuevo ||
                  cambioSeleccionado.numeroParteAnterior
                }
              </h2>



              <div
                style={{
                  display: "grid",
                  gridTemplateColumns:
                    "repeat(2,1fr)",
                  gap: "12px",
                  marginTop: "20px"
                }}
              >
                <div>
                  <strong>Proyecto</strong>
                  <div>
                    {cambioSeleccionado.proyecto}
                  </div>
                </div>



                <div>
                  <strong>Familia</strong>
                  <div>
                    {cambioSeleccionado.familia}
                  </div>
                </div>



                <div>
                  <strong>
                    Diseño Actual
                  </strong>
                  <div>
                    {
                      cambioSeleccionado.disenoAnterior
                    }
                  </div>
                </div>



                <div>
                  <strong>
                    Diseño Nuevo
                  </strong>
                  <div>
                    {
                      cambioSeleccionado.disenoNuevo
                    }
                  </div>
                </div>
              </div>



              <hr
                style={{
                  margin:
                    "20px 0"
                }}
              />



              <h3>
                Materiales agregados
              </h3>



              <div
                style={{
                  color:
                    "#64748b"
                }}
              >
                {
                  cargandoDetalleCambio
                    ? "Cargando..."
                    : detalleCambio?.materialesAgregados?.length
                      ? detalleCambio.materialesAgregados.map(
                        (material: any) => (
                          <div
                            key={material.numeroParte}
                          >
                            {material.numeroParte}
                            {" - "}
                            {material.descripcion}
                          </div>
                        )
                      )
                      : "Sin materiales agregados"
                }
              </div>



              <h3
                style={{
                  marginTop: "20px"
                }}
              >
                Materiales obsoletos
              </h3>



              <div
                style={{
                  color: "#64748b"
                }}
              >
                {
                  cargandoDetalleCambio
                    ? "Cargando..."
                    : detalleCambio?.materialesObsoletos?.length
                      ? detalleCambio.materialesObsoletos.map(
                        (material: any) => (
                          <div
                            key={material.numeroParte}
                          >
                            {material.numeroParte}
                            {" - "}
                            {material.descripcion}
                          </div>
                        )
                      )
                      : "Sin materiales obsoletos"
                }
              </div>



              <div
                style={{
                  marginTop: "24px",
                  textAlign:
                    "right"
                }}
              >
                <button
                  style={botonAzul}
                  onClick={() =>
                    setCambioSeleccionado(
                      null
                    )
                  }
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        )
      }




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


