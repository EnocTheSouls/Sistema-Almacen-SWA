import {
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";

import type {
    FormEvent,
} from "react";

import type {
    ResultadoImportacionMaterialKit,
} from "../services/materialKitService";

import {
    Layout,
} from "../layouts/app-layout/AppLayout";

import {
    obtenerFamiliasSurtidoMrp,
    obtenerFechasSurtidoMrp,
    obtenerProyectosSurtidoMrp,
} from "../services/surtidoMrpService";

import type {
    KitNoRecibidoMrp,
} from "../services/surtidoMrpService";

import {
    importarMaterialKits,
} from "../services/materialKitService";

import {
    ImportarPicsModal,
} from "../features/surtido-mrp/components/ImportarPicsModal";

import {
    ImportarMrpModal,
} from "../features/surtido-mrp/components/ImportarMrpModal";

import {
    GraficaAvancePlan,
} from "../features/surtido-mrp/components/GraficaAvancePlan";

import {
    obtenerMensajeError,
} from "../features/surtido-mrp/utils/obtenerMensajeError";

import {
    ResumenSeleccionSurtido,
} from "../features/surtido-mrp/components/ResumenSeleccionSurtido";

import {
    EncabezadoSurtidoMrp,
} from "../features/surtido-mrp/components/EncabezadoSurtidoMrp";
import {
    FiltrosBasicosSurtido,
} from "../features/surtido-mrp/components/FiltrosBasicosSurtido";

import {
    useToast,
} from "../app/components/Toast";

import {
    obtenerFiltrosGuardados,
    obtenerMaterialPendienteEscaneo,
    limpiarMaterialPendienteEscaneo,
    SURTIDO_MRP_FILTROS_KEY,
} from "../features/surtido-mrp/utils/filtrosGuardadosSurtidoMrp";

import type {
    FiltrosGuardadosSurtidoMrp,
} from "../features/surtido-mrp/utils/filtrosGuardadosSurtidoMrp";

import {
    pageContainerStyle,
    cardStyle,
    errorStyle,
    successStyle,
    filtersStyle,
    filterActionsStyle,
    secondaryButtonStyle,
} from "../features/surtido-mrp/styles/surtidoMrp.styles";

import {
    obtenerUsuarioActual,
} from "../auth/userSession";

import {
    importarArchivoMrp,
} from "../services/mrpService";

import {
    normalizarRol,
    ROLES_IMPORTACION,
} from "../auth/config/roles.config";

import {
    escanearPlanDiario,
    obtenerPlanDiario,
    obtenerArnesesPlan,
    registrarSinKitPics,
    surtirTapePlanDiario,
    resolverPosposicion,
    solicitarPosposicion,
    cerrarPlanDiario,
    deshacerUltimoEscaneo,
} from "../services/planDiarioService";

import type {
    MaterialPlanDiario,
    ResultadoEscaneoPlanDiario,
} from "../services/planDiarioService";

import {
    ModalEscaneoPlanDiario,
} from "../features/surtido-mrp/components/ModalEscaneoPlanDiario";

import {
    TablaPlanDiario,
} from "../features/surtido-mrp/components/TablaPlanDiario";
import {
    esDiaLaboral,
    esFechaFutura,
    obtenerFechaActualLocal,
    obtenerFechasVisiblesSegunRol,
    ordenarMaterialesPlan,
} from "../features/surtido-mrp/utils/surtidoMrpHelpers";
import {
    filaResumenProgresoStyle,
    resumenPrincipalStyle,
    filtersStyleMovil,
    filaResumenProgresoStyleMovil,
} from "../features/surtido-mrp/styles/surtidoMrpPage.styles";






export function SurtidoMrpPage() {
    const usuarioActual =
        obtenerUsuarioActual();

    // Detecta modo movil para compactar el layout.
    const [modoMovil, setModoMovil] =
        useState(
            () =>
                typeof window !== "undefined" &&
                window.matchMedia(
                    "(max-width: 1024px)"
                ).matches
        );

    useEffect(() => {
        const media =
            window.matchMedia(
                "(max-width: 1024px)"
            );

        const manejador = (
            evento: MediaQueryListEvent
        ) => {
            setModoMovil(evento.matches);
        };

        media.addEventListener(
            "change",
            manejador
        );

        return () => {
            media.removeEventListener(
                "change",
                manejador
            );
        };
    }, []);

    // En movil los filtros se expanden/contraen con un boton
    // para reducir el espacio vertical.
    const [filtrosExpandidos, setFiltrosExpandidos] =
        useState(false);

    const idUsuarioActual =
        Number(
            (
                usuarioActual as {
                    idUsuario?: number;
                    userId?: number;
                    id?: number;
                } | null
            )?.idUsuario ??
            (
                usuarioActual as {
                    userId?: number;
                } | null
            )?.userId ??
            (
                usuarioActual as {
                    id?: number;
                } | null
            )?.id ??
            0
        );

    const rolActual =
        normalizarRol(
            usuarioActual?.role
        );

    // Admin y Supervisor pueden autorizar
    // o reactivar una omision.
    const puedeSolicitarPosposicion =
        rolActual === "MATERIALISTA" ||
        rolActual === "SURTIDOR";

    // Solo Admin puede omitir el orden
    // mediante el modo de prueba.
    const puedeEscanearLibre =
        rolActual === "ADMINISTRADOR" ||
        rolActual === "ADMIN" ||
        rolActual === "SUPERVISOR";

    const puedeVerTodosLosDias =
        (rolActual === "ADMINISTRADOR" ||
            rolActual === "ADMIN" ||
            rolActual === "SUPERVISOR") &&
        !modoMovil;

    const puedeImportar =
        ROLES_IMPORTACION.includes(
            rolActual as
            typeof ROLES_IMPORTACION[number]
        );

    const toast = useToast();


    const temporizadorCierreModalRef =
        useRef<number | null>(
            null
        );


    const filtrosGuardadosRef =
        useRef(
            obtenerFiltrosGuardados()
        );

    const filtrosGuardados =
        filtrosGuardadosRef.current;


    const [
        proyectos,
        setProyectos,
    ] = useState<string[]>([]);

    const [
        familias,
        setFamilias,
    ] = useState<string[]>([]);

    const [
        arneses,
        setArneses,
    ] = useState<any[]>([]);

    const [
        idArnes,
        setIdArnes,
    ] = useState(
        filtrosGuardados.idArnes ?? ""
    );
    const [
        proyecto,
        setProyecto,
    ] = useState(
        filtrosGuardados.proyecto
    );

    const [
        familia,
        setFamilia,
    ] = useState(
        filtrosGuardados.familia
    );
   

    const [
        busqueda,
        setBusqueda,
    ] = useState(
        filtrosGuardados.busqueda
    );

    const [
        ,
        setPagina,
    ] = useState(1);

    const [
        cargandoProyectos,
        setCargandoProyectos,
    ] = useState(true);

    const [
        cargandoFamilias,
        setCargandoFamilias,
    ] = useState(false);

    const [
        cargandoArneses,
        setCargandoArneses,
    ] = useState(false);

    const [
        error,
        setError,
    ] = useState("");

    const [
        fechas,
        setFechas,
    ] = useState<string[]>([]);

    const [
        fecha,
        setFecha,
    ] = useState(
        filtrosGuardados.fecha
    );

    const [
        importandoMrp,
        setImportandoMrp,
    ] = useState(false);

    const [
        mostrarImportacionMrp,
        setMostrarImportacionMrp,
    ] = useState(false);


    const [
        archivoMrp,
        setArchivoMrp,
    ] = useState<File | null>(null);

    const [
        mensajeImportacionMrp,
        setMensajeImportacionMrp,
    ] = useState("");

    const [
        errorImportacionMrp,
        setErrorImportacionMrp,
    ] = useState("");

    const [
        cargandoFechas,
        setCargandoFechas,
    ] = useState(true);

    const [
        mostrarImportacionKits,
        setMostrarImportacionKits,
    ] = useState(false);

    const [
        archivoKits,
        setArchivoKits,
    ] = useState<File | null>(null);

    const [
        importandoKits,
        setImportandoKits,
    ] = useState(false);

    const [
        resultadoImportacionKits,
        setResultadoImportacionKits,
    ] = useState<
        ResultadoImportacionMaterialKit | null
    >(null);

    const [
        errorImportacionKits,
        setErrorImportacionKits,
    ] = useState("");

    const [
        mensajeImportacionKits,
        setMensajeImportacionKits,
    ] = useState("");

    const [
        recepcionPics,
        setRecepcionPics,
    ] = useState(
        filtrosGuardados.recepcionPics
    );


    const [
        ,
        setKitNoRecibidoSeleccionado,
    ] = useState<KitNoRecibidoMrp | null>(
        null
    );


    const [
        materialesPlanDiario,
        setMaterialesPlanDiario,
    ] = useState<
        MaterialPlanDiario[]
    >([]);

    // Referencia con la ultima lista para calcular el
    // siguiente material sin closures obsoletos.
    const materialesPlanDiarioRef =
        useRef<MaterialPlanDiario[]>([]);

    useEffect(() => {
        materialesPlanDiarioRef.current =
            materialesPlanDiario;
    }, [
        materialesPlanDiario,
    ]);

    const [
        arnesHabilitadoMrp,
        setArnesHabilitadoMrp,
    ] = useState(true);




    const [
        materialPlanSeleccionado,
        setMaterialPlanSeleccionado,
    ] = useState<
        MaterialPlanDiario | null
    >(null);

    const [
        cargandoPlanDiario,
        setCargandoPlanDiario,
    ] = useState(false);

    const [
        procesandoEscaneo,
        setProcesandoEscaneo,
    ] = useState(false);

    const [
        resultadoEscaneo,
        setResultadoEscaneo,
    ] = useState<
        ResultadoEscaneoPlanDiario | null
    >(null);

    const [
        errorEscaneo,
        setErrorEscaneo,
    ] = useState("");


    const [
        modalEscaneoAbierto,
        setModalEscaneoAbierto,
    ] = useState(false);

    const abrirImportacionMrp = () => {
        if (!puedeImportar) {
            return;
        }

        setArchivoMrp(null);
        setErrorImportacionMrp("");
        setMensajeImportacionMrp("");
        setMostrarImportacionMrp(true);
    };

    const cerrarImportacionMrp = () => {
        if (importandoMrp) {
            return;
        }

        setMostrarImportacionMrp(false);
        setArchivoMrp(null);
        setErrorImportacionMrp("");
    };

    const puedeAutorizarPosposiciones =
        rolActual === "ADMINISTRADOR" ||
        rolActual === "ADMIN" ||
        rolActual === "SUPERVISOR";



    // Importa el archivo semanal MRP
    // seleccionado desde el modal.
    const manejarArchivoMrp = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        if (!puedeImportar) {
            setErrorImportacionMrp(
                "Solo Administrador o Supervisor puede importar el archivo."
            );

            return;
        }

        if (!archivoMrp) {
            setErrorImportacionMrp(
                "Selecciona el archivo semanal MRP."
            );

            return;
        }

        const extension =
            archivoMrp.name
                .split(".")
                .pop()
                ?.toLowerCase();

        if (extension !== "xlsx") {
            setErrorImportacionMrp(
                "Selecciona un archivo Excel con extensi�n .xlsx."
            );

            return;
        }

        try {
            setImportandoMrp(true);
            setErrorImportacionMrp("");
            setMensajeImportacionMrp("");
            setError("");

            const resultado =
                await importarArchivoMrp(
                    archivoMrp
                );

            setMensajeImportacionMrp(
                `${resultado.mensaje} ` +
                `${resultado.registrosImportados.toLocaleString(
                    "es-MX"
                )} registros importados, ` +
                `${resultado.registrosRechazados.toLocaleString(
                    "es-MX"
                )} rechazados.`
            );

            toast.show(
                "Archivo MRP importado correctamente.",
                "success"
            );

            const fechasActualizadas =
                await obtenerFechasSurtidoMrp();

            const fechasOrdenadas =
                obtenerFechasVisiblesSegunRol(
                    fechasActualizadas,
                    puedeVerTodosLosDias
                );

            setFechas(
                fechasOrdenadas
            );

            setFecha(
                (fechaActual) => {
                    if (
                        fechaActual &&
                        fechasOrdenadas.includes(
                            fechaActual
                        )
                    ) {
                        return fechaActual;
                    }

                    return (
                        fechasOrdenadas[0] ?? ""
                    );
                }
            );

            setProyecto("");
            setFamilia("");
            setFamilias([]);
            setBusqueda("");
            setRecepcionPics("")
            setPagina(1);
            setMaterialesPlanDiario([]);
            setMaterialPlanSeleccionado(null);
            setResultadoEscaneo(null);
            setErrorEscaneo("");

            // Cierra y limpia el modal
            // despu�s de una importaci�n exitosa.
            setMostrarImportacionMrp(false);
            setArchivoMrp(null);
        } catch (errorImportacion) {
            console.error(
                "Error al importar MRP:",
                errorImportacion
            );

            setErrorImportacionMrp(
                obtenerMensajeError(
                    errorImportacion,
                    "No se pudo importar el archivo MRP."
                )
            );

            toast.show(
                "No se pudo importar el archivo MRP.",
                "error"
            );
        } finally {
            setImportandoMrp(false);
        }
    };

    const abrirImportacionKits = () => {
        if (!puedeImportar) {
            return;
        }

        // Reinicia el estado por si una importacion
        // anterior quedo a medias (backend cerrado).
        setImportandoKits(false);
        setArchivoKits(null);
        setResultadoImportacionKits(null);
        setErrorImportacionKits("");
        setMensajeImportacionKits("");
        setMostrarImportacionKits(true);
    };

    const cerrarImportacionKits = () => {
        // Siempre permite cerrar y reinicia el estado
        // para no quedar bloqueado.
        setImportandoKits(false);
        setMostrarImportacionKits(false);
        setArchivoKits(null);
        setResultadoImportacionKits(null);
        setErrorImportacionKits("");
        setMensajeImportacionKits("");
    };
    // Envi�a el reporte PICSFR010 al backend.
    const ejecutarImportacionKits = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();
        if (!puedeImportar) {
            setErrorImportacionKits(
                "Solo Administrador o Supervisor puede importar PICS."
            );

            return;
        }

        if (!archivoKits) {
            setErrorImportacionKits(
                "Selecciona el archivo PICSFR010."
            );

            return;
        }

        try {
            setImportandoKits(true);
            setErrorImportacionKits("");
            setMensajeImportacionKits("");
            setResultadoImportacionKits(null);

            const respuesta =
                await importarMaterialKits(
                    archivoKits
                );

            setResultadoImportacionKits(
                respuesta.resultado
            );

            setMensajeImportacionKits(
                respuesta.mensaje
            );

            // Actualiza las fechas permitidas
            // despu�s de importar PICS.
            const fechasActualizadas =
                await obtenerFechasSurtidoMrp();

            const fechasOrdenadas =
                obtenerFechasVisiblesSegunRol(
                    fechasActualizadas,
                    puedeVerTodosLosDias
                );

            setFechas(
                fechasOrdenadas
            );

            const fechaActual =
                obtenerFechaActualLocal();

            const fechaSeleccionada =
                fechasOrdenadas.includes(
                    fechaActual
                )
                    ? fechaActual
                    : fechasOrdenadas.includes(
                        fecha
                    )
                        ? fecha
                        : fechasOrdenadas[0] ?? "";

            setFecha(
                fechaSeleccionada
            );


            // Actualiza la consulta seleccionada.
            if (
                fechaSeleccionada &&
                proyecto &&
                familia
            ) {

                const planActualizado =
                    await obtenerPlanDiario(
                        fechaSeleccionada,
                        proyecto,
                        familia,
                        idArnes
                    );

                const materialesCP =
                    planActualizado.filter(
                        material =>
                            material.genericCode?.trim().toUpperCase() === "C" ||
                            material.genericCode?.trim().toUpperCase() === "P"
                    );

                const materialesOrdenados = ordenarMaterialesPlan(materialesCP);

                setMaterialesPlanDiario(
                    materialesOrdenados
                );

                setMaterialPlanSeleccionado(
                    null
                );

                setResultadoEscaneo(
                    null
                );

                setErrorEscaneo(
                    ""
                );

                setPagina(1);
            }
        } catch (errorImportacion) {
            console.error(
                "Error al importar kits:",
                errorImportacion
            );

            setErrorImportacionKits(
                obtenerMensajeError(
                    errorImportacion,
                    "No se pudo importar la lista de kits."
                )
            );
        } finally {
            setImportandoKits(false);
        }
    };

    const cargarPlanDiario = async (
        fechaConsulta: string,
        proyectoConsulta: string,
        familiaConsulta: string
    ) => {
        if (
            !fechaConsulta ||
            !proyectoConsulta ||
            !familiaConsulta
        ) {
            setMaterialesPlanDiario([]);
            setMaterialPlanSeleccionado(null);

            return;
        }

        try {
            setCargandoPlanDiario(true);
            setError("");
            setErrorEscaneo("");


            const datos =
                await obtenerPlanDiario(
                    fechaConsulta,
                    proyectoConsulta,
                    familiaConsulta,
                    idArnes
                );


            const arnesSeleccionado =
                arneses.find(
                    x => String(x.idArnes) === idArnes
                );

            setArnesHabilitadoMrp(
                arnesSeleccionado?.mostrarMrp ?? false
            );

            const materialesCP = datos.filter(
                material =>
                    material.genericCode?.trim().toUpperCase() === "C" ||
                    material.genericCode?.trim().toUpperCase() === "P"
            );

            const materialesOrdenados = ordenarMaterialesPlan(materialesCP);

            setMaterialesPlanDiario(
                materialesOrdenados
            );


            setMaterialPlanSeleccionado(
                seleccionActual => {
                    if (!seleccionActual) {
                        return null;
                    }

                    return (
                        materialesCP.find(
                            material =>
                                material.idBomDetalle ===
                                seleccionActual.idBomDetalle
                        ) ?? null
                    );
                }
            );


        } catch (errorCarga) {
            console.error(
                "Error al cargar el plan diario:",
                errorCarga
            );

            setMaterialesPlanDiario([]);
            setMaterialPlanSeleccionado(null);

            setError(
                obtenerMensajeError(
                    errorCarga,
                    "No se pudo cargar el plan diario."
                )
            );
        } finally {
            setCargandoPlanDiario(false);
        }
    };

    // Guarda autom�ticamente un registro (snapshot)
    // cuando el surtido llega al 100% (transici�n a
    // completo). No guarda en la carga inicial.
    const estadoCompletoRef =
        useRef<boolean | null>(null);

    const ultimoCierreRef =
        useRef<string>("");

    useEffect(() => {
        const conPlan =
            materialesPlanDiario.filter(
                (material) =>
                    material.planDiario > 0
            );

        if (conPlan.length === 0) {
            estadoCompletoRef.current =
                false;

            return;
        }

        const completados =
            conPlan.filter(
                (material) =>
                    material.pendiente <= 0
            ).length;

        const estaCompleto =
            completados === conPlan.length;

        const previo =
            estadoCompletoRef.current;

        estadoCompletoRef.current =
            estaCompleto;

        if (previo === false && estaCompleto) {
            const clave =
                `${fecha}|${proyecto}|${familia}|${idArnes}`;

            if (
                ultimoCierreRef.current ===
                clave
            ) {
                return;
            }

            ultimoCierreRef.current =
                clave;

            void cerrarPlanDiario({
                idArnes: Number(idArnes),
                fechaSurtido: fecha,
                proyecto,
                familia,
                idUsuario: idUsuarioActual,
            }).catch(() => {
                // El guardado autom�tico no interrumpe
                // el flujo del usuario.
            });
        }
    }, [
        materialesPlanDiario,
        fecha,
        proyecto,
        familia,
        idArnes,
        idUsuarioActual,
    ]);

    // Filtra la tabla por la busqueda (numero de parte,
    // descripcion, arnes o diseno).
    const materialesFiltrados =
        useMemo(() => {
            // TEMPORAL: la tabla del plan muestra solo
            // materiales tipo C (se ocultan P, cintas y demas).
            const soloTipoC =
                materialesPlanDiario.filter(
                    (material) =>
                        (material.genericCode ?? "")
                            .trim()
                            .toUpperCase() === "C" &&
                        !(material.descripcion ?? "")
                            .trim()
                            .toUpperCase()
                            .startsWith("TP")
                );

            const consulta =
                busqueda.trim().toUpperCase();

            if (!consulta) {
                return soloTipoC;
            }

            return soloTipoC.filter(
                (material) =>
                    (material.numeroParte ?? "")
                        .toUpperCase()
                        .includes(consulta) ||
                    (material.descripcion ?? "")
                        .toUpperCase()
                        .includes(consulta) ||
                    (material.numeroArnes ?? "")
                        .toUpperCase()
                        .includes(consulta) ||
                    (material.nivelDiseno ?? "")
                        .toUpperCase()
                        .includes(consulta)
            );
        }, [materialesPlanDiario, busqueda]);



    // Abre el modal de escaneo del material indicado
    // desde la bitacora al cargar el plan diario.
    useEffect(() => {
        if (materialesPlanDiario.length === 0) {
            return;
        }

        const numeroPartePendiente =
            obtenerMaterialPendienteEscaneo();

        if (!numeroPartePendiente) {
            return;
        }

        const material =
            materialesPlanDiario.find(
                (materialActual) =>
                    (materialActual.numeroParte ?? "")
                        .trim()
                        .toUpperCase() ===
                    numeroPartePendiente
            );

        limpiarMaterialPendienteEscaneo();

        if (!material) {
            return;
        }

        setMaterialPlanSeleccionado(material);
        setResultadoEscaneo(null);
        setErrorEscaneo("");
        setModalEscaneoAbierto(true);
    }, [materialesPlanDiario]);




    // Conserva los filtros al navegar
    // entre paginas del sistema.
    useEffect(() => {
        const filtros: FiltrosGuardadosSurtidoMrp = {
            fecha,
            proyecto,
            familia,
            idArnes,
            busqueda,
            recepcionPics,
        };
        localStorage.setItem(
            SURTIDO_MRP_FILTROS_KEY,
            JSON.stringify(
                filtros
            )
        );
    }, [
        fecha,
        proyecto,
        familia,
        idArnes,
        busqueda,
        recepcionPics,
    ]);

    // Carga las fechas disponibles
    // de la importaci�n vigente.
    useEffect(() => {
        const cargarFechas =
            async () => {
                try {
                    setCargandoFechas(
                        true
                    );

                    setError("");

                    const datos =
                        await obtenerFechasSurtidoMrp();

                    const fechasOrdenadas =
                        obtenerFechasVisiblesSegunRol(
                            datos,
                            puedeVerTodosLosDias
                        );

                    setFechas(
                        fechasOrdenadas
                    );

                    if (
                        fechasOrdenadas.length ===
                        0
                    ) {
                        setFecha("");

                        return;
                    }

                    const fechaActual =
                        obtenerFechaActualLocal();

                    setFecha((fechaGuardada) => {
                        if (
                            fechaGuardada &&
                            fechasOrdenadas.includes(
                                fechaGuardada
                            )
                        ) {
                            return fechaGuardada;
                        }

                        return fechasOrdenadas.includes(
                            fechaActual
                        )
                            ? fechaActual
                            : fechasOrdenadas[0];
                    });


                } catch (errorCarga) {
                    console.error(
                        "Error al cargar fechas:",
                        errorCarga
                    );

                    setFechas([]);
                    setFecha("");

                    setError(
                        obtenerMensajeError(
                            errorCarga,
                            "No se pudieron cargar las fechas disponibles."
                        )
                    );
                } finally {
                    setCargandoFechas(
                        false
                    );
                }
            };

        void cargarFechas();
    }, []);

    // Carga los proyectos correspondientes
    // a la fecha seleccionada.
    useEffect(() => {
        if (!fecha) {
            setProyectos([]);
            setProyecto("");
            setFamilias([]);
            setFamilia("");

            return;
        }

        const cargarProyectos =
            async () => {
                try {

                    setCargandoProyectos(true);
                    setError("");

                    setPagina(1);

                    const datos =
                        await obtenerProyectosSurtidoMrp(
                            fecha
                        );

                    setProyectos(datos);

                    setProyecto(
                        (proyectoActual) => {
                            if (
                                proyectoActual &&
                                datos.includes(
                                    proyectoActual
                                )
                            ) {
                                return proyectoActual;
                            }

                            return "";
                        }
                    );
                } catch (errorCarga) {
                    console.error(
                        "Error al cargar proyectos:",
                        errorCarga
                    );

                    setProyectos([]);

                    setError(
                        obtenerMensajeError(
                            errorCarga,
                            "No se pudieron cargar los proyectos."
                        )
                    );
                } finally {
                    setCargandoProyectos(false);
                }
            };

        void cargarProyectos();
    }, [
        fecha,
    ]);
    
    // Carga las familias cuando
    // cambia el proyecto.
    useEffect(() => {
        // En las vistas normales se requiere
        // fecha y proyecto seleccionados.
        //
        // En No recibido, proyecto vaci�o
        // significa Todos los proyectos.
        if (
            !fecha ||
            !proyecto
        ) {
            setFamilias([]);
            setFamilia("");
            return;
        }
        const cargarFamilias =
            async () => {
                try {
                    setCargandoFamilias(true);
                    setError("");

                    const datos =
                        await obtenerFamiliasSurtidoMrp(
                            fecha,
                            proyecto
                        );

                    setFamilias(datos);

                    setFamilia(
                        (familiaActual) => {
                            if (
                                familiaActual &&
                                datos.includes(
                                    familiaActual
                                )
                            ) {
                                return familiaActual;
                            }

                            return "";
                        }
                    );
                } catch (errorCarga) {
                    console.error(
                        "Error al cargar familias:",
                        errorCarga
                    );

                    setFamilias([]);
                    setFamilia("");

                    setError(
                        obtenerMensajeError(
                            errorCarga,
                            "No se pudieron cargar las familias."
                        )
                    );
                } finally {
                    setCargandoFamilias(false);
                }
            };



        void cargarFamilias();
    }, [
        fecha,
        proyecto,
    ]);
    useEffect(() => {

        if (
            !fecha ||
            !proyecto ||
            !familia
        ) {
            setArneses([]);
            setIdArnes("");

            return;
        }

        const cargarArneses =
            async () => {

                try {

                    setCargandoArneses(
                        true
                    );




                    const datos =
                        await obtenerArnesesPlan(
                            fecha,
                            proyecto,
                            familia,


                        );



                    setArneses(datos);

                    setIdArnes(
                        idActual => {
                            const existe =
                                datos.some(
                                    arnes =>
                                        String(arnes.idArnes) ===
                                        idActual
                                );

                            if (existe) {
                                return idActual;
                            }

                            if (datos.length === 1) {
                                return String(
                                    datos[0].idArnes
                                );
                            }

                            return "";
                        }
                    );

                } catch (errorCarga) {

                    console.error(
                        "Error al cargar arneses:",
                        errorCarga
                    );

                    setArneses([]);

                } finally {

                    setCargandoArneses(
                        false
                    );

                }
            };

        void cargarArneses();

    }, [
        fecha,
        proyecto,
        familia
    ]);


    useEffect(() => {


        setResultadoEscaneo(null);
        setErrorEscaneo("");
        setMaterialPlanSeleccionado(null);

        if (
            !fecha ||
            !proyecto ||
            !familia
        ) {
            setMaterialesPlanDiario([]);

            return;
        }

        void cargarPlanDiario(
            fecha,
            proyecto,
            familia
        );
    }, [
        fecha,
        proyecto,
        familia,
        idArnes
    ]);

        // Auto-refresco inteligente: recarga el plan diario
    // peri�dicamente solo cuando hay materiales pendientes,
    // para que el estado COMPLETADO (verde) se refleje
    // autom�ticamente sin recargar la p�gina manualmente.
    useEffect(() => {
        if (
            !fecha ||
            !proyecto ||
            !familia ||
            modalEscaneoAbierto
        ) {
            return;
        }

        const tienePendientes =
            materialesPlanDiario.some(
                (material) =>
                    material.pendiente > 0 &&
                    !material.sinKitPics &&
                    !material.pospuesto &&
                    !material.posposicionPendiente
            );

        if (!tienePendientes) {
            return;
        }

        const intervalo =
            window.setInterval(() => {
                // No sondear con la pestana oculta:
                // evita descargar el plan completo en segundo plano.
                if (
                    document.visibilityState !==
                    "visible"
                ) {
                    return;
                }

                void cargarPlanDiario(
                    fecha,
                    proyecto,
                    familia
                );
            },
            30000
        );

        return () => {
            window.clearInterval(
                intervalo
            );
        };
    }, [
        fecha,
        proyecto,
        familia,
        materialesPlanDiario,
        modalEscaneoAbierto,
    ]);

    /*  // Conserva el material seleccionado despu�s
     // de actualizar el plan. Si no existe una
     // selecci�n, toma el primer material pendiente.
     useEffect(() => {
         if (materialesPlanDiario.length === 0) {
             setMaterialPlanSeleccionado(null);
             return;
         }
 
         setMaterialPlanSeleccionado(
             (seleccionActual) => {
                 if (seleccionActual) {
                     const materialActualizado =
                         materialesPlanDiario.find(
                             (material) =>
                                 material.idBomDetalle ===
                                 seleccionActual.idBomDetalle
                         );
 
                     if (materialActualizado) {
                         return materialActualizado;
                     }
                 }
 
                 return (
                     materialesPlanDiario.find(
                         (material) =>
                             material.pendiente > 0 &&
                             !material.sinKitPics &&
                             !material.pospuesto
                     ) ?? null
                 );
             }
         );
     }, [
         materialesPlanDiario,
     ]);
  */
    useEffect(() => {
        setPagina(1);
    }, [
        proyecto,
        familia,
        idArnes,
        fecha,
        busqueda,
        recepcionPics,

    ]);


    useEffect(() => {
        return () => {
            if (
                temporizadorCierreModalRef.current !==
                null
            ) {
                window.clearTimeout(
                    temporizadorCierreModalRef.current
                );
            }
        };
    }, []);

    const limpiarFiltros = () => {
        setBusqueda("");
        setRecepcionPics("");

        setKitNoRecibidoSeleccionado(
            null
        );

        setPagina(1);
        setError("");
    };

    const manejarSolicitudOmision =
        async () => {
            if (
                !materialPlanSeleccionado ||
                !fecha ||
                !proyecto ||
                !familia
            ) {
                setErrorEscaneo(
                    "No se pudo identificar el material seleccionado."
                );

                return;
            }

            if (idUsuarioActual <= 0) {
                setErrorEscaneo(
                    "No se pudo identificar al usuario actual."
                );

                return;
            }

            try {
                setProcesandoEscaneo(true);
                setErrorEscaneo("");

                await solicitarPosposicion({
                    idBomDetalle:
                        materialPlanSeleccionado
                            .idBomDetalle,

                    fechaSurtido:
                        fecha,

                    proyecto,

                    familia,

                    causa:
                        "PENDIENTE_VALIDACION",

                    prioridad:
                        "NORMAL",

                    observaciones:
                        "Solicitud para omitir temporalmente el material actual.",

                    idUsuario:
                        idUsuarioActual,
                });

                setModalEscaneoAbierto(
                    false
                );

                setMaterialPlanSeleccionado(
                    null
                );

                await cargarPlanDiario(
                    fecha,
                    proyecto,
                    familia
                );
            } catch (errorActual) {
                setErrorEscaneo(
                    obtenerMensajeError(
                        errorActual,
                        "No se pudo solicitar la omisi�n."
                    )
                );
            } finally {
                setProcesandoEscaneo(false);
            }
        };


    const manejarSinKitPics = async () => {
        if (
            !materialPlanSeleccionado ||
            !fecha ||
            !proyecto ||
            !familia
        ) {
            setErrorEscaneo(
                "Selecciona fecha, proyecto, familia y material."
            );

            return;
        }

        if (esFechaFutura(fecha)) {
            setErrorEscaneo(
                "No se permite registrar incidencias "
                + "en una fecha posterior al dia actual."
            );

            return;
        }

        if (idUsuarioActual <= 0) {
            setErrorEscaneo(
                "No se pudo identificar al usuario actual."
            );

            return;
        }

        try {
            setProcesandoEscaneo(true);
            setErrorEscaneo("");
            setResultadoEscaneo(null);

            const resultado =
                await registrarSinKitPics({
                    idBomDetalle:
                        materialPlanSeleccionado.idBomDetalle,

                    proyecto,

                    familia,

                    fechaSurtido: fecha,

                    fechaProduccion: fecha,

                    idUsuario:
                        idUsuarioActual,

                    observaciones:
                        "No se encontr� kit disponible durante el surtido.",
                });

            setResultadoEscaneo(
                resultado
            );

            if (!resultado.exitoso) {
                setErrorEscaneo(
                    resultado.mensaje ||
                    "No se pudo registrar la incidencia."
                );

                return;
            }

            await new Promise(resolve =>
                setTimeout(resolve, 1000)
            );

            const materialesActualizados =
                await obtenerPlanDiario(
                    fecha,
                    proyecto,
                    familia,
                    idArnes
                );

            const materialesOrdenados =
                ordenarMaterialesPlan(
                    materialesActualizados
                );

            setMaterialesPlanDiario(
                materialesOrdenados
            );

            const siguienteMaterial =
                materialesOrdenados.find(
                    material =>
                        material.pendiente > 0 &&
                        !material.sinKitPics &&
                        !material.pospuesto &&
                        !material.posposicionPendiente
                ) ?? null;
            setModalEscaneoAbierto(
                false
            );

            setMaterialPlanSeleccionado(
                siguienteMaterial
            );

            setResultadoEscaneo(
                null
            );
        } catch (errorActual) {
            setErrorEscaneo(
                obtenerMensajeError(
                    errorActual,
                    "No se pudo registrar la incidencia SIN KIT PICS."
                )
            );
        } finally {
            setProcesandoEscaneo(false);
        }
    };

    // Surte un Tape confirmando �nicamente
    const manejarSurtidoTape =
        async (
            numeroParte: string
        ) => {
            if (!materialPlanSeleccionado) {
                setErrorEscaneo(
                    "Selecciona un material Tape."
                );

                return false;
            }

            if (!materialPlanSeleccionado.esTape) {
                setErrorEscaneo(
                    "El material seleccionado no es Tape."
                );

                return false;
            }

            if (
                !fecha ||
                !proyecto ||
                !familia
            ) {
                setErrorEscaneo(
                    "Selecciona fecha, proyecto y familia."
                );

                return false;
            }

            if (idUsuarioActual <= 0) {
                setErrorEscaneo(
                    "No se pudo identificar al usuario actual."
                );

                return false;
            }
            /* if (esFechaFutura(fecha)) {
                setErrorEscaneo(
                    "No se permite surtir Tape "
                    + "de una fecha posterior al d�a actual."
                );

                return false;
            } */

            const numeroParteLimpio =
                numeroParte
                    .trim()
                    .toUpperCase();

            if (
                numeroParteLimpio !==
                materialPlanSeleccionado.numeroParte
                    .trim()
                    .toUpperCase()
            ) {
                setErrorEscaneo(
                    "El numero de parte capturado "
                    + "no corresponde al Tape actual."
                );

                return false;
            }

            const idTapeSeleccionado =
                materialPlanSeleccionado.idBomDetalle;

            try {
                setProcesandoEscaneo(true);
                setErrorEscaneo("");
                setResultadoEscaneo(null);

                const resultado =
                    await surtirTapePlanDiario({
                        idBomDetalle:
                            idTapeSeleccionado,
                        numeroParte:
                            numeroParteLimpio,

                        proyecto,

                        familia,

                        fechaSurtido:
                            fecha,

                        idUsuario:
                            idUsuarioActual,

                        modoPrueba:
                            puedeEscanearLibre,
                    });

                setResultadoEscaneo(
                    resultado
                );

                setMaterialesPlanDiario(
                    (materialesActuales) =>
                        materialesActuales.map(
                            (materialActual) => {
                                if (
                                    materialActual.idBomDetalle !==
                                    idTapeSeleccionado
                                ) {
                                    return materialActual;
                                }

                                return {
                                    ...materialActual,

                                    consumido:
                                        resultado.consumido ??
                                        materialActual.consumido,

                                    pendiente:
                                        resultado.pendiente ??
                                        materialActual.pendiente,

                                    enLinea:
                                        resultado.enLinea ??
                                        materialActual.enLinea,
                                };
                            }
                        )
                );
                setMaterialPlanSeleccionado(
                    (materialActual) => {
                        if (
                            !materialActual ||
                            materialActual.idBomDetalle !==
                            idTapeSeleccionado
                        ) {
                            return materialActual;
                        }

                        return {
                            ...materialActual,

                            consumido:
                                resultado.consumido ??
                                materialActual.consumido,

                            pendiente:
                                resultado.pendiente ??
                                materialActual.pendiente,

                            enLinea:
                                resultado.enLinea ??
                                materialActual.enLinea,
                        };
                    }
                );

                if (!resultado.exitoso) {
                    setErrorEscaneo(
                        resultado.mensaje ||
                        "No fue posible surtir el Tape."
                    );

                    return false;
                }
                const materialesActualizados =
                    await obtenerPlanDiario(
                        fecha,
                        proyecto,
                        familia,
                        idArnes
                    );

                const materialesCP =
                    materialesActualizados.filter(
                        material =>
                            material.genericCode?.trim().toUpperCase() === "C" ||
                            material.genericCode?.trim().toUpperCase() === "P"
                    );

                const materialesOrdenados = ordenarMaterialesPlan(materialesCP);


                setMaterialesPlanDiario(
                    materialesOrdenados
                );

                const materialTapeActualizado =
                    materialesCP.find(
                        (material) =>
                            material.idBomDetalle ===
                            idTapeSeleccionado
                    ) ?? null;

                setMaterialPlanSeleccionado(
                    materialTapeActualizado
                );

                // Conserva visible el resultado del Tape
                // durante 1.5 segundos antes de cerrar.
                if (
                    temporizadorCierreModalRef.current !==
                    null
                ) {
                    window.clearTimeout(
                        temporizadorCierreModalRef.current
                    );
                }


                return true;

            } catch (errorActual) {
                console.error(
                    "Error al surtir Tape:",
                    errorActual
                );

                setErrorEscaneo(
                    obtenerMensajeError(
                        errorActual,
                        "No se pudo registrar el surtido Tape."
                    )
                );

                return false;
            } finally {
                setProcesandoEscaneo(false);
            }
        };

    const manejarSiguienteMaterial = () => {
        setResultadoEscaneo(null);
        setErrorEscaneo("");

        // Al terminar un material se regresa solo a la tabla
        // conservando la página/posición actual.
        setMaterialPlanSeleccionado(null);
        setModalEscaneoAbierto(false);
    };

    const manejarDeshacerEscaneo = async (
        serialKit?: string
    ) => {
        if (
            !materialPlanSeleccionado ||
            !fecha ||
            !proyecto ||
            !familia
        ) {
            setErrorEscaneo(
                "No se pudo identificar el material para deshacer."
            );
            return;
        }

        if (idUsuarioActual <= 0) {
            setErrorEscaneo(
                "No se pudo identificar al usuario actual."
            );
            return;
        }

        try {
            setProcesandoEscaneo(true);
            setErrorEscaneo("");

            const resultado =
                await deshacerUltimoEscaneo({
                    idBomDetalle:
                        materialPlanSeleccionado.idBomDetalle,
                    fechaSurtido: fecha,
                    idUsuario: idUsuarioActual,
                    serialKit,
                });

            setResultadoEscaneo(null);

            if (!resultado.exitoso) {
                setErrorEscaneo(
                    resultado.mensaje ||
                    "No se pudo deshacer el ltimo escaneo."
                );
                return;
            }

            // Recarga el plan para reflejar el nuevo pendiente y saldo.
            await cargarPlanDiario(
                fecha,
                proyecto,
                familia
            );

            setErrorEscaneo(
                resultado.mensaje ||
                "ltimo escaneo deshacido correctamente."
            );
        } catch (errorActual) {
            setErrorEscaneo(
                obtenerMensajeError(
                    errorActual,
                    "No se pudo deshacer el ltimo escaneo."
                )
            );
        } finally {
            setProcesandoEscaneo(false);
        }
    };

    const manejarEscaneoPlanDiario =
        async (
            serial: string
        ) => {

            if (!materialPlanSeleccionado) {
                setErrorEscaneo(
                    "Selecciona un material antes de escanear."
                );

                return false;
            }

            if (
                !fecha ||
                !proyecto ||
                !familia
            ) {
                setErrorEscaneo(
                    "Selecciona fecha, proyecto y familia."
                );

                return false;
            }
            /* if (esFechaFutura(fecha)) {
                setErrorEscaneo(
                    "No se permite surtir material "
                    + "de una fecha posterior al d�a actual."
                );

                return false;
            } */

            if (idUsuarioActual <= 0) {
                setErrorEscaneo(
                    "No se pudo identificar al usuario actual."
                );

                return false;
            }
            if (
                materialPlanSeleccionado.pendiente <= 0
            ) {
                setErrorEscaneo(
                    "El plan diario de este material "
                    + "ya fue completado."
                );

                return false;
            }

            try {
                setProcesandoEscaneo(true);
                setErrorEscaneo("");
                setResultadoEscaneo(null);

                const idMaterialEscaneado =
                    materialPlanSeleccionado
                        .idBomDetalle;

                const resultado =
                    await escanearPlanDiario({

                        idBomDetalle:
                            idMaterialEscaneado,

                        serialKit:
                            serial.trim().toUpperCase(),

                        proyecto,

                        familia,

                        fechaSurtido:
                            fecha,

                        idUsuario:
                            idUsuarioActual,

                        modoPrueba:
                            puedeEscanearLibre,

                        numeroParte:
                            materialPlanSeleccionado
                                .numeroParte,

                        idArnes:
                            materialPlanSeleccionado
                                .idArnes,
                    });



                setResultadoEscaneo(
                    resultado
                );

                if (!resultado.exitoso) {
                    setErrorEscaneo(
                        resultado.mensaje ||
                        "No se pudo registrar el consumo."
                    );

                    return false;
                }

                // Actualiza inmediatamente el resumen
                // mostrado dentro del modal.
                setMaterialPlanSeleccionado(
                    (materialActual) => {
                        if (
                            !materialActual ||
                            materialActual.idBomDetalle !==
                            idMaterialEscaneado
                        ) {
                            return materialActual;
                        }

                        return {
                            ...materialActual,

                            consumido:
                                resultado.consumido ??
                                materialActual.consumido,

                            pendiente:
                                resultado.pendiente ??
                                materialActual.pendiente,

                            enLinea:
                                resultado.enLinea ??
                                materialActual.enLinea,
                        };
                    }
                );
                // Actualiza inmediatamente la fila y conserva
                // la lista resultante para calcular el avance.
                const listaActualizada =
                    materialesPlanDiario.map(
                        (materialActual) => {
                            if (
                                materialActual
                                    .idBomDetalle !==
                                idMaterialEscaneado
                            ) {
                                return materialActual;
                            }

                            return {
                                ...materialActual,

                                consumido:
                                    resultado.consumido ??
                                    materialActual.consumido,

                                pendiente:
                                    resultado.pendiente ??
                                    materialActual.pendiente,

                                enLinea:
                                    resultado.enLinea ??
                                    materialActual.enLinea,
                            };
                        }
                    );

                setMaterialesPlanDiario(
                    ordenarMaterialesPlan(listaActualizada)
                );

                // El modal muestra la palomita verde y luego
                // avanza al siguiente material (onSiguiente).
                return true;
            } catch (errorEscaneoActual) {
                console.error(
                    "Error al escanear serial:",
                    errorEscaneoActual
                );

                setErrorEscaneo(
                    obtenerMensajeError(
                        errorEscaneoActual,
                        "No se pudo registrar el consumo."
                    )
                );

                return false;
            } finally {
                setProcesandoEscaneo(false);
            }
        };

    return (

        <Layout>

            <div style={pageContainerStyle}>
                <section style={cardStyle}>


                    <EncabezadoSurtidoMrp
                        onImportarPics={
                            abrirImportacionKits
                        }
                        onImportarMrp={
                            abrirImportacionMrp
                        }
                        puedeImportarPics={
                            puedeImportar
                        }
                        puedeImportarMrp={
                            puedeImportar
                        }
                        importandoMrp={
                            importandoMrp
                        }
                        modoMovil={
                            modoMovil
                        }
                    />

                    {mensajeImportacionMrp && (
                        <div style={successStyle}>
                            {mensajeImportacionMrp}
                        </div>
                    )}

                    {errorImportacionMrp && (
                        <div
                            style={errorStyle}
                            role="alert"
                        >
                            {errorImportacionMrp}
                        </div>
                    )}
                    {error && (
                        <div
                            style={errorStyle}
                            role="alert"
                        >
                            {error}
                        </div>
                    )}


                    {modoMovil && (
                        <div style={filaResumenProgresoStyleMovil}>
                            <GraficaAvancePlan
                                materiales={
                                    materialesFiltrados
                                }
                                onRefrescar={
                                    modalEscaneoAbierto
                                        ? undefined
                                        : () =>
                                              void cargarPlanDiario(
                                                  fecha,
                                                  proyecto,
                                                  familia
                                              )
                                }
                            />
                        </div>
                    )}

                    {modoMovil && (
                        <button
                            type="button"
                            onClick={() =>
                                setFiltrosExpandidos(
                                    (actual) => !actual
                                )
                            }
                            style={{
                                ...secondaryButtonStyle,
                                marginBottom: "8px",
                            }}
                        >
                            {filtrosExpandidos
                                ? "Ocultar filtros"
                                : "Mostrar filtros"}
                        </button>
                    )}

                    <div
                        style={
                            modoMovil
                                ? filtrosExpandidos
                                    ? filtersStyleMovil
                                    : {
                                          ...filtersStyleMovil,
                                          display: "none" as const,
                                      }
                                : filtersStyle
                        }
                    >


                        <FiltrosBasicosSurtido
                            fechas={
                                fechas
                            }
                            permitirFinDeSemana={
                                puedeVerTodosLosDias
                            }
                            fecha={
                                fecha
                            }
                            proyectos={
                                proyectos
                            }
                            proyecto={
                                proyecto
                            }
                            familias={
                                familias
                            }
                            familia={
                                familia
                            }
                            busqueda={
                                busqueda
                            }
                            cargandoFechas={
                                cargandoFechas
                            }
                            cargandoProyectos={
                                cargandoProyectos
                            }
                            cargandoFamilias={
                                cargandoFamilias
                            }
                            onCambiarFecha={(nuevaFecha) => {
                                if (
                                    !puedeVerTodosLosDias &&
                                    !esDiaLaboral(nuevaFecha)
                                ) {
                                    return;
                                }

                                setFecha(nuevaFecha);

                                setProyecto("");
                                setFamilia("");
                                setFamilias([]);

                                setArneses([]);
                                setIdArnes("");

                                setBusqueda("");
                                setRecepcionPics("");
                                setKitNoRecibidoSeleccionado(null);

                                setPagina(1);
                                setError("");
                            }}
                            onCambiarBusqueda={(
                                nuevaBusqueda
                            ) => {
                                setBusqueda(
                                    nuevaBusqueda
                                );

                                setPagina(1);
                            }}
                            onCambiarProyecto={(nuevoProyecto) => {
                                setProyecto(nuevoProyecto);

                                setFamilia("");
                                setFamilias([]);

                                setArneses([]);
                                setIdArnes("");

                                setBusqueda("");
                                setPagina(1);
                            }}
                            onCambiarFamilia={(
                                nuevaFamilia
                            ) => {
                                setFamilia(
                                    nuevaFamilia
                                );

                                setBusqueda("");

                                setRecepcionPics("");

                                setPagina(1);
                            }}
                            arneses={arneses}

                            idArnes={idArnes}

                            cargandoArneses={
                                cargandoArneses
                            }

                            onCambiarArnes={(
                                nuevoArnes
                            ) => {

                                setIdArnes(
                                    nuevoArnes
                                );
                            }}
                        />

                        <div
                            style={
                                modoMovil
                                    ? {
                                          ...filterActionsStyle,
                                          gridColumn: "1 / -1",
                                      }
                                    : {
                                          ...filterActionsStyle,
                                          justifyContent: "center",
                                      }
                            }
                        >
                            <button
                                type="button"
                                onClick={limpiarFiltros}
                                style={
                                    modoMovil
                                        ? secondaryButtonStyle
                                        : {
                                              ...secondaryButtonStyle,
                                              width: "auto",
                                              minWidth: "180px",
                                              padding: "8px 28px",
                                          }
                                }
                            >
                                Limpiar
                            </button>
                        </div>
                    </div>
                    {!modoMovil && (
                        <div style={filaResumenProgresoStyle}>
                            <div style={resumenPrincipalStyle}>
                                <ResumenSeleccionSurtido
                                    fecha={
                                        fecha
                                    }
                                    proyecto={
                                        proyecto
                                    }
                                    familia={
                                        familia
                                    }
                                    totalMateriales={
                                        materialesFiltrados.length
                                    }
                                />
                            </div>

                            <GraficaAvancePlan
                                materiales={
                                    materialesFiltrados
                                }
                                onRefrescar={
                                    modalEscaneoAbierto
                                        ? undefined
                                        : () =>
                                              void cargarPlanDiario(
                                                  fecha,
                                                  proyecto,
                                                  familia
                                              )
                                }
                            />
                        </div>
                    )}
                    <TablaPlanDiario
                        materiales={materialesFiltrados}
                        proyecto={proyecto}
                        familia={familia}
                        idArnes={idArnes}
                        arnesHabilitadoMrp={arnesHabilitadoMrp}
                        materialSeleccionado={materialPlanSeleccionado}
                        cargando={cargandoPlanDiario}
                        puedeEscanearLibre={puedeEscanearLibre}
                        puedeAutorizarPosposiciones={puedeAutorizarPosposiciones}
                        onAutorizar={async (material) => {
                            try {
                                setError("");

                                await resolverPosposicion({
                                    idPosposicion:
                                        material.idPosposicion ?? 0,

                                    accion:
                                        "AUTORIZAR",

                                    idUsuario:
                                        idUsuarioActual,

                                    comentario:
                                        "Omisi�n temporal autorizada.",
                                });


                                // Actualiza solo la fila afectada
                                // (sin recargar la tabla ni mover
                                // el scroll en movil).
                                setMaterialesPlanDiario(
                                    (actuales) =>
                                        actuales.map(
                                            (item) =>
                                                item.idBomDetalle ===
                                                    material.idBomDetalle
                                                    ? {
                                                        ...item,
                                                        pospuesto:
                                                            false,
                                                        posposicionPendiente:
                                                            false,
                                                        idPosposicion:
                                                            null,
                                                        estadoPosposicion:
                                                            null,
                                                        causaPosposicion:
                                                            null,
                                                        prioridadPosposicion:
                                                            null,
                                                        fechaAutorizacion:
                                                            new Date()
                                                                .toISOString(),
                                                    }
                                                    : item
                                        )
                                );

                            } catch (errorActual) {

                                console.error(
                                    "ERROR AUTORIZAR",
                                    errorActual
                                );

                                setError(
                                    obtenerMensajeError(
                                        errorActual,
                                        "No se pudo autorizar la omisi�n."
                                    )
                                );
                            }
                        }}

                        onEscanear={(material) => {


                            setMaterialPlanSeleccionado(material);

                            setResultadoEscaneo(null);

                            setErrorEscaneo("");

                            setModalEscaneoAbierto(true);
                        }}
                        onConfirmarEntregaParcial={async () => {
                            try {
                                const resultado =
                                    await cerrarPlanDiario({
                                        idArnes: Number(idArnes),
                                        fechaSurtido: fecha,
                                        proyecto,
                                        familia,
                                        idUsuario: idUsuarioActual,
                                        tipo: "PARCIAL",
                                    });

                                return {
                                    exitoso:
                                        resultado.exitoso,
                                    mensaje:
                                        resultado.mensaje ||
                                        (resultado.exitoso
                                            ? "Entrega parcial registrada."
                                            : "No se pudo registrar la entrega parcial."),
                                };
                            } catch (errorActual) {
                                console.error(
                                    "ERROR ENTREGA PARCIAL",
                                    errorActual
                                );

                                return {
                                    exitoso: false,
                                    mensaje:
                                        "No se pudo registrar la entrega parcial.",
                                };
                            }
                        }}
                    />

                    <ModalEscaneoPlanDiario
                        abierto={
                            modalEscaneoAbierto
                        }
                        material={
                            materialPlanSeleccionado
                        }
                        procesando={
                            procesandoEscaneo
                        }
                        puedeSolicitarOmision={
                            puedeSolicitarPosposicion
                        }
                        fechaSurtido={
                            fecha
                        }
                        resultado={
                            resultadoEscaneo
                        }
                        error={
                            errorEscaneo
                        }
                        onCerrar={() => {
                            if (procesandoEscaneo) {
                                return;
                            }

                            setModalEscaneoAbierto(
                                false
                            );

                            setResultadoEscaneo(
                                null
                            );

                            setErrorEscaneo(
                                ""
                            );
                        }}
                        onEscanear={
                            manejarEscaneoPlanDiario
                        }
                        onSurtirTape={
                            manejarSurtidoTape
                        }
                        onSinKitPics={
                            manejarSinKitPics
                        }

                        onSolicitarOmision={
                            manejarSolicitudOmision
                        }

                        onSiguiente={
                            manejarSiguienteMaterial
                        }

                        onDeshacerEscaneo={
                            manejarDeshacerEscaneo
                        }
                    />
                </section>
                {puedeImportar && (
                    <ImportarPicsModal
                        abierto={
                            mostrarImportacionKits
                        }
                        archivo={
                            archivoKits
                        }
                        importando={
                            importandoKits
                        }
                        mensaje={
                            mensajeImportacionKits
                        }
                        error={
                            errorImportacionKits
                        }
                        resultado={
                            resultadoImportacionKits
                        }
                        onArchivoChange={(archivo) => {
                            setArchivoKits(
                                archivo
                            );

                            setResultadoImportacionKits(
                                null
                            );

                            setErrorImportacionKits(
                                ""
                            );

                            setMensajeImportacionKits(
                                ""
                            );
                        }}
                        onCerrar={
                            cerrarImportacionKits
                        }
                        onImportar={
                            ejecutarImportacionKits
                        }
                    />
                )}
                {puedeImportar && (
                    <ImportarMrpModal
                        abierto={
                            mostrarImportacionMrp
                        }
                        archivo={
                            archivoMrp
                        }
                        importando={
                            importandoMrp
                        }
                        error={
                            errorImportacionMrp
                        }
                        onArchivoChange={(archivo) => {
                            setArchivoMrp(
                                archivo
                            );

                            setErrorImportacionMrp("");
                            setMensajeImportacionMrp("");
                        }}
                        onCerrar={
                            cerrarImportacionMrp
                        }
                        onImportar={
                            manejarArchivoMrp
                        }
                    />
                )}


            </div>
        </Layout>
    );
}
