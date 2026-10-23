import {
    useEffect,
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
    EstadoAbastecimiento,
    KitNoRecibidoMrp,
} from "../services/surtidoMrpService";

import {
    importarMaterialKits,
} from "../services/materialKitService";

import {
    ImportarPicsModal,
} from "../features/surtido-mrp/components/ImportarPicsModal";

import {
    obtenerMensajeError,
} from "../features/surtido-mrp/utils/obtenerMensajeError";

import {
    ResumenSeleccionSurtido,
} from "../features/surtido-mrp/components/ResumenSeleccionSurtido";

import {
    SelectorTipoMaterial,
} from "../features/surtido-mrp/components/SelectorTipoMaterial";

import {
    EncabezadoSurtidoMrp,
} from "../features/surtido-mrp/components/EncabezadoSurtidoMrp";
import {
    FiltrosBasicosSurtido,
} from "../features/surtido-mrp/components/FiltrosBasicosSurtido";

import {
    obtenerFiltrosGuardados,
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
    registrarSinKitPics,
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


// Devuelve la fecha local en formato YYYY-MM-DD.
function obtenerFechaActualLocal() {
    const hoy = new Date();

    const anio =
        hoy.getFullYear();

    const mes =
        String(
            hoy.getMonth() + 1
        ).padStart(2, "0");

    const dia =
        String(
            hoy.getDate()
        ).padStart(2, "0");

    return `${anio}-${mes}-${dia}`;
}

// Conserva únicamente la semana laboral
// correspondiente a la fecha más reciente.
function obtenerSemanaMasVigente(
    fechas: string[]
) {
    const fechasValidas =
        [...new Set(fechas)]
            .filter(Boolean)
            .sort();

    if (fechasValidas.length === 0) {
        return [];
    }

    const fechaMasReciente =
        fechasValidas[
        fechasValidas.length - 1
        ];

    const [
        anio,
        mes,
        dia,
    ] =
        fechaMasReciente
            .split("-")
            .map(Number);

    const fechaLocal =
        new Date(
            anio,
            mes - 1,
            dia
        );

    const diaSemana =
        fechaLocal.getDay();

    const diferenciaLunes =
        diaSemana === 0
            ? -6
            : 1 - diaSemana;

    const lunes =
        new Date(fechaLocal);

    lunes.setDate(
        fechaLocal.getDate() +
        diferenciaLunes
    );

    const viernes =
        new Date(lunes);

    viernes.setDate(
        lunes.getDate() + 4
    );

    const convertirFecha = (
        valor: Date
    ) => {
        const anioValor =
            valor.getFullYear();

        const mesValor =
            String(
                valor.getMonth() + 1
            ).padStart(2, "0");

        const diaValor =
            String(
                valor.getDate()
            ).padStart(2, "0");

        return `${anioValor}-${mesValor}-${diaValor}`;
    };

    const fechaLunes =
        convertirFecha(lunes);

    const fechaViernes =
        convertirFecha(viernes);

    return fechasValidas.filter(
        (valor) =>
            valor >= fechaLunes &&
            valor <= fechaViernes
    );
}



export function SurtidoMrpPage() {
    const usuarioActual =
        obtenerUsuarioActual();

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

    const puedeImportar =
        ROLES_IMPORTACION.includes(
            rolActual as
            typeof ROLES_IMPORTACION[number]
        );

    const inputArchivoMrpRef =
        useRef<HTMLInputElement | null>(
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
        estado,
        setEstado,
    ] = useState<
        EstadoAbastecimiento | ""
    >(
        filtrosGuardados.estado
    );

    const [
        tiposMaterial,
        setTiposMaterial,
    ] = useState<string[]>(
        filtrosGuardados.tiposMaterial
    );

    const [
        mostrarTiposMaterial,
        setMostrarTiposMaterial,
    ] = useState(false);

    const [
        ,
        setPagina,
    ] = useState(1);

    const filtroTiposRef =
        useRef<HTMLDivElement | null>(
            null
        );

    const [
        cargandoProyectos,
        setCargandoProyectos,
    ] = useState(true);

    const [
        cargandoFamilias,
        setCargandoFamilias,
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

    // Importa el archivo MRP y actualiza
    // automaticamente la semana disponible.
    const manejarArchivoMrp = async (
        archivo: File
    ) => {
        if (!puedeImportar) {
            setErrorImportacionMrp(
                "Solo Administrador o Supervisor puede importar el archivo."
            );

            return;
        }

        const extension =
            archivo.name
                .split(".")
                .pop()
                ?.toLowerCase();

        if (extension !== "xlsx") {
            setErrorImportacionMrp(
                "Selecciona un archivo Excel con extension .xlsx."
            );

            if (inputArchivoMrpRef.current) {
                inputArchivoMrpRef.current.value =
                    "";
            }

            return;
        }

        const confirmar =
            window.confirm(
                `¿Importar el archivo ${archivo.name}?`
            );

        if (!confirmar) {
            if (inputArchivoMrpRef.current) {
                inputArchivoMrpRef.current.value =
                    "";
            }

            return;
        }

        try {
            setImportandoMrp(true);
            setErrorImportacionMrp("");
            setMensajeImportacionMrp("");
            setError("");

            const resultado =
                await importarArchivoMrp(
                    archivo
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

            // Conserva las fechas correspondientes
            // a la importación PICS vigente.
            const fechasActualizadas =
                await obtenerFechasSurtidoMrp();

            const fechasOrdenadas =
                obtenerSemanaMasVigente(
                    fechasActualizadas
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

                    return fechasOrdenadas[0] ?? "";
                }
            );
            // Reinicia selecciones dependientes
            // para cargar los datos nuevos.
            setProyecto("");
            setFamilia("");
            setFamilias([]);
            setBusqueda("");
            setEstado("");
            setRecepcionPics("");
            setTiposMaterial([]);
            setPagina(1);

            setMaterialesPlanDiario([]);

            setMaterialPlanSeleccionado(null);
            setResultadoEscaneo(null);
            setErrorEscaneo("");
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
        } finally {
            setImportandoMrp(false);

            if (inputArchivoMrpRef.current) {
                inputArchivoMrpRef.current.value =
                    "";
            }
        }
    };

    const abrirImportacionKits = () => {
        if (!puedeImportar) {
            return;
        }

        setArchivoKits(null);
        setResultadoImportacionKits(null);
        setErrorImportacionKits("");
        setMensajeImportacionKits("");
        setMostrarImportacionKits(true);
    };

    const cerrarImportacionKits = () => {
        if (importandoKits) {
            return;
        }

        setMostrarImportacionKits(false);
        setArchivoKits(null);
        setResultadoImportacionKits(null);
        setErrorImportacionKits("");
        setMensajeImportacionKits("");
    };
    // Envi­a el reporte PICSFR010 al backend.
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
            // después de importar PICS.
            const fechasActualizadas =
                await obtenerFechasSurtidoMrp();

            const fechasOrdenadas =
                obtenerSemanaMasVigente(
                    fechasActualizadas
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
                        familia
                    );

                setMaterialesPlanDiario(
                    planActualizado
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
                    familiaConsulta
                );

            setMaterialesPlanDiario(
                datos
            );

            setMaterialPlanSeleccionado(
                (seleccionActual) => {
                    if (!seleccionActual) {
                        return null;
                    }

                    return (
                        datos.find(
                            (material) =>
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




    // Conserva los filtros al navegar
    // entre paginas del sistema.
    useEffect(() => {
        const filtros:
            FiltrosGuardadosSurtidoMrp = {
            fecha,
            proyecto,
            familia,
            busqueda,
            estado,
            tiposMaterial,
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
        busqueda,
        estado,
        tiposMaterial,
        recepcionPics,
    ]);

    // Carga las fechas disponibles
    // de la importación vigente.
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
                        obtenerSemanaMasVigente(
                            datos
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

                    setFecha(
                        (fechaGuardada) => {
                            if (
                                fechaGuardada &&
                                fechasOrdenadas.includes(
                                    fechaGuardada
                                )
                            ) {
                                return fechaGuardada;
                            }

                            const fechaActual =
                                obtenerFechaActualLocal();

                            if (
                                fechasOrdenadas.includes(
                                    fechaActual
                                )
                            ) {
                                return fechaActual;
                            }

                            return fechasOrdenadas[0];
                        }
                    );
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
        // En No recibido, proyecto vaci­o
        // significa Todos los proyectos.
        if (
            !fecha ||
            (
                !proyecto &&
                estado !== "NO_RECIBIDO"
            )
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
                                estado === "NO_RECIBIDO" &&
                                !familiaActual
                            ) {
                                return "";
                            }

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
        estado,
    ]);

    // Efecto del plan diario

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
    ]);


    // Selecciona automáticamente el primer material
    // pendiente que no tenga incidencia SIN KIT PICS.
    useEffect(() => {
        if (materialesPlanDiario.length === 0) {
            setMaterialPlanSeleccionado(null);
            return;
        }

        const materialActual =
            materialesPlanDiario.find(
                (material) =>
                    material.pendiente > 0 &&
                    !material.sinKitPics
            ) ?? null;

        setMaterialPlanSeleccionado(
            materialActual
        );
    }, [
        materialesPlanDiario,
    ]);

    // Cierra el selector de tipos
    // al hacer clic fuera.
    useEffect(() => {
        const cerrarSelector = (
            event: MouseEvent
        ) => {
            const elemento =
                event.target as Node;

            if (
                filtroTiposRef.current &&
                !filtroTiposRef.current.contains(
                    elemento
                )
            ) {
                setMostrarTiposMaterial(
                    false
                );
            }
        };

        document.addEventListener(
            "mousedown",
            cerrarSelector
        );

        return () => {
            document.removeEventListener(
                "mousedown",
                cerrarSelector
            );
        };
    }, []);

    // Regresa a la primera pagina
    // cuando cambia un filtro.
    useEffect(() => {
        setPagina(1);
    }, [
        proyecto,
        familia,
        busqueda,
        estado,
        tiposMaterial,
        recepcionPics,

    ]);


    const alternarTipoMaterial = (
        tipo: string
    ) => {
        setTiposMaterial(
            (tiposActuales) => {
                if (
                    tiposActuales.includes(
                        tipo
                    )
                ) {
                    return tiposActuales.filter(
                        (valor) =>
                            valor !== tipo
                    );
                }

                return [
                    ...tiposActuales,
                    tipo,
                ];
            }
        );

        setPagina(1);
    };



    const limpiarFiltros = () => {
        setBusqueda("");
        setEstado("");
        setRecepcionPics("");
        setTiposMaterial([]);

        setKitNoRecibidoSeleccionado(
            null
        );


        setPagina(1);

        setMostrarTiposMaterial(false);
        setError("");

        // Cierra y limpia la sesión visual.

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

                    fechaSurtido:
                        fecha,

                    idUsuario:
                        idUsuarioActual,

                    observaciones:
                        "No se encontró kit disponible durante el surtido.",
                });


            setResultadoEscaneo(
                resultado
            );

            // Cierra el modal antes de seleccionar
            // el siguiente material.
            setModalEscaneoAbierto(
                false
            );

            const materialesActualizados =
                await obtenerPlanDiario(
                    fecha,
                    proyecto,
                    familia
                );

            setMaterialesPlanDiario(
                materialesActualizados
            );

            const siguienteMaterial =
                materialesActualizados.find(
                    (material) =>
                        material.pendiente > 0 &&
                        !material.sinKitPics
                ) ?? null;

            setMaterialPlanSeleccionado(
                siguienteMaterial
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

            if (idUsuarioActual <= 0) {
                setErrorEscaneo(
                    "No se pudo identificar al usuario actual."
                );

                return false;
            }

            try {
                setProcesandoEscaneo(true);
                setErrorEscaneo("");
                setResultadoEscaneo(null);

                const resultado =
                    await escanearPlanDiario(
                        {
                            idBomDetalle:
                                materialPlanSeleccionado
                                    .idBomDetalle,

                            serialKit:
                                serial,

                            proyecto,

                            familia,

                            fechaSurtido:
                                fecha,

                            idUsuario:
                                idUsuarioActual,
                        }
                    );

                setResultadoEscaneo(
                    resultado
                );

                // Actualiza inmediatamente el material
                // mostrado dentro del modal.
                setMaterialPlanSeleccionado(
                    (materialActual) => {
                        if (!materialActual) {
                            return null;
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

                // Actualiza inmediatamente la misma fila
                // dentro de la tabla del plan diario.
                setMaterialesPlanDiario(
                    (materialesActuales) =>
                        materialesActuales.map(
                            (materialActual) => {
                                if (
                                    materialActual
                                        .idBomDetalle !==
                                    materialPlanSeleccionado
                                        .idBomDetalle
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

                // Vuelve a consultar el backend para asegurar
                // que la pantalla coincida con la base de datos.
                const materialesActualizados =
                    await obtenerPlanDiario(
                        fecha,
                        proyecto,
                        familia
                    );

                setMaterialesPlanDiario(
                    materialesActualizados
                );

                setMaterialPlanSeleccionado(
                    materialesActualizados.find(
                        (material) =>
                            material.idBomDetalle ===
                            materialPlanSeleccionado
                                .idBomDetalle
                    ) ?? null
                );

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
                        onImportarMrp={() => {
                            if (!puedeImportar) {
                                return;
                            }

                            inputArchivoMrpRef.current
                                ?.click();
                        }}
                        puedeImportarPics={
                            puedeImportar
                        }
                        puedeImportarMrp={
                            puedeImportar
                        }
                        importandoMrp={
                            importandoMrp
                        }
                    />
                    {puedeImportar && (
                        <input
                            ref={inputArchivoMrpRef}
                            type="file"
                            accept=".xlsx"
                            hidden
                            onChange={(event) => {
                                const archivo =
                                    event.target.files?.[0];

                                if (archivo) {
                                    void manejarArchivoMrp(
                                        archivo
                                    );
                                }
                            }}
                        />
                    )}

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

                    <div style={filtersStyle}>


                        <FiltrosBasicosSurtido
                            fechas={
                                fechas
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
                            estado={
                                estado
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
                            onCambiarFecha={(
                                nuevaFecha
                            ) => {
                                setFecha(nuevaFecha);

                                setProyecto("");
                                setFamilia("");
                                setFamilias([]);
                                setBusqueda("");
                                setEstado("");
                                setRecepcionPics("");
                                setTiposMaterial([]);

                                setKitNoRecibidoSeleccionado(
                                    null
                                );


                                setMostrarTiposMaterial(false);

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
                            onCambiarProyecto={(
                                nuevoProyecto
                            ) => {
                                setProyecto(
                                    nuevoProyecto
                                );

                                setFamilia("");
                                setFamilias([]);
                                setBusqueda("");
                                setTiposMaterial([]);
                                setPagina(1);
                            }}
                            onCambiarFamilia={(
                                nuevaFamilia
                            ) => {
                                setFamilia(
                                    nuevaFamilia
                                );

                                setBusqueda("");
                                setTiposMaterial([]);
                                setRecepcionPics("");
                                setMostrarTiposMaterial(false);
                                setPagina(1);
                            }}
                            onCambiarEstado={(
                                nuevoEstado
                            ) => {
                                setEstado(
                                    nuevoEstado
                                );

                                setBusqueda("");
                                setTiposMaterial([]);
                                setMostrarTiposMaterial(false);

                                setPagina(1);
                            }}
                        />

                        <SelectorTipoMaterial
                            tiposSeleccionados={
                                tiposMaterial
                            }
                            abierto={
                                mostrarTiposMaterial
                            }
                            deshabilitado={
                                !familia &&
                                estado !== "NO_RECIBIDO"
                            }
                            contenedorRef={
                                filtroTiposRef
                            }
                            onAlternarMenu={() => {
                                setMostrarTiposMaterial(
                                    (valorActual) =>
                                        !valorActual
                                );
                            }}
                            onSeleccionarTodos={() => {
                                setTiposMaterial([]);
                                setPagina(1);
                            }}
                            onAlternarTipo={(
                                tipo
                            ) => {
                                alternarTipoMaterial(
                                    tipo
                                );

                            }}
                        />

                        <div style={filterActionsStyle}>
                            <button
                                type="button"
                                onClick={limpiarFiltros}
                                style={secondaryButtonStyle}
                            >
                                Limpiar
                            </button>
                        </div>
                    </div>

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
                            materialesPlanDiario.length
                        }
                    />


                    <TablaPlanDiario
                        materiales={
                            materialesPlanDiario
                        }
                        materialSeleccionado={
                            materialPlanSeleccionado
                        }
                        cargando={
                            cargandoPlanDiario
                        }
                        onSeleccionar={(material) => {
                            const esMaterialActual =
                                materialPlanSeleccionado
                                    ?.idBomDetalle ===
                                material.idBomDetalle;

                            if (!esMaterialActual) {
                                setErrorEscaneo(
                                    "Primero debe atender el número de parte actual."
                                );

                                return;
                            }

                            setResultadoEscaneo(
                                null
                            );

                            setErrorEscaneo(
                                ""
                            );

                            setModalEscaneoAbierto(
                                true
                            );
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
                        onSinKitPics={
                            manejarSinKitPics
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
            </div>
        </Layout>
    );
}

