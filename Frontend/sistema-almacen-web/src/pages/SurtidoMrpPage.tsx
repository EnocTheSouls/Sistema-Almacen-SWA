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
    obtenerKitsIndividualesMrp,
    obtenerKitsNoRecibidosMrp,
    obtenerMaterialesSurtidoMrp,
    obtenerProyectosSurtidoMrp,
    obtenerSecuenciaSurtidoMrp,
    iniciarSecuenciaSurtidoMrp,
} from "../services/surtidoMrpService";

import type {
    EstadoAbastecimiento,
    KitIndividualMrp,
    KitNoRecibidoMrp,
    MaterialSurtidoMrp,
    SecuenciaSurtidoMrp,
    SesionSurtidoMrp,
} from "../services/surtidoMrpService";

import {
    importarMaterialKits,
} from "../services/materialKitService";

import {
    ImportarPicsModal,
} from "../features/surtido-mrp/components/ImportarPicsModal";

import {
    normalizarTexto,
} from "../features/surtido-mrp/utils/formatosSurtidoMrp";

import {
    obtenerMensajeError,
} from "../features/surtido-mrp/utils/obtenerMensajeError";

import {
    DetalleKitModal,
} from "../features/surtido-mrp/components/DetalleKitModal";

import {
    DetalleMaterialModal,
} from "../features/surtido-mrp/components/DetalleMaterialModal";

import {
    TablaKitsIndividuales,
} from "../features/surtido-mrp/components/TablaKitsIndividuales";

import {
    TablaKitsNoRecibidos,
} from "../features/surtido-mrp/components/TablaKitsNoRecibidos";

import type {
    MaterialNoRecibidoAgrupado,
} from "../features/surtido-mrp/components/TablaKitsNoRecibidos";


import {
    TablaMaterialesSurtido,
} from "../features/surtido-mrp/components/TablaMaterialesSurtido";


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
    sequenceActionsStyle,
    startSequenceButtonStyle,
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
    ListaSecuenciaSurtido,
} from "../features/surtido-mrp/components/ListaSecuenciaSurtido";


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


export function SurtidoMrpPage() {
    const usuarioActual =
        obtenerUsuarioActual();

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
        materiales,
        setMateriales,
    ] = useState<
        MaterialSurtidoMrp[]
    >([]);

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
        pagina,
        setPagina,
    ] = useState(1);

    const filtroTiposRef =
        useRef<HTMLDivElement | null>(
            null
        );

    const tamanoPagina = 15;

    const tamanoPaginaKits = 20;

    const [
        paginaKitsIndividuales,
        setPaginaKitsIndividuales,
    ] = useState(1);

    const [
        paginaKitsNoRecibidos,
        setPaginaKitsNoRecibidos,
    ] = useState(1);

    const [
        materialSeleccionado,
        setMaterialSeleccionado,
    ] = useState<
        MaterialSurtidoMrp | null
    >(null);

    const [
        mostrarDetalleKits,
        setMostrarDetalleKits,
    ] = useState(false);

    const [
        kitsDetalleMaterial,
        setKitsDetalleMaterial,
    ] = useState<KitIndividualMrp[]>([]);

    const [
        cargandoDetalleKits,
        setCargandoDetalleKits,
    ] = useState(false);

    const [
        errorDetalleKits,
        setErrorDetalleKits,
    ] = useState("");

    const [
        kitDetalleSeleccionado,
        setKitDetalleSeleccionado,
    ] = useState<KitIndividualMrp | null>(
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
        cargandoMateriales,
        setCargandoMateriales,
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
        kitsNoRecibidos,
        setKitsNoRecibidos,
    ] = useState<KitNoRecibidoMrp[]>([]);

    const [
        ,
        setKitNoRecibidoSeleccionado,
    ] = useState<KitNoRecibidoMrp | null>(
        null
    );

    const [
        cargandoKitsNoRecibidos,
        setCargandoKitsNoRecibidos,
    ] = useState(false);


    const [
        kitsIndividuales,
        setKitsIndividuales,
    ] = useState<KitIndividualMrp[]>([]);

    const [
        cargandoKitsIndividuales,
        setCargandoKitsIndividuales,
    ] = useState(false);

    const [
        errorKitsIndividuales,
        setErrorKitsIndividuales,
    ] = useState("");


    const [
        errorKitsNoRecibidos,
        setErrorKitsNoRecibidos,
    ] = useState("");

    const [
        secuenciaSurtido,
        setSecuenciaSurtido,
    ] = useState<
        SecuenciaSurtidoMrp | null
    >(null);

    const [
        cargandoSecuencia,
        setCargandoSecuencia,
    ] = useState(false);

    const [
        errorSecuencia,
        setErrorSecuencia,
    ] = useState("");

    const [
        secuenciaExpandida,
        setSecuenciaExpandida,
    ] = useState(false);


    const [
        sesionSurtido,
        setSesionSurtido,
    ] = useState<
        SesionSurtidoMrp | null
    >(null);

    const [
        iniciandoSecuencia,
        setIniciandoSecuencia,
    ] = useState(false);

    const [
        errorInicioSecuencia,
        setErrorInicioSecuencia,
    ] = useState("");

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

            // Recupera las fechas del MRP recien importado.
            const fechasActualizadas =
                await obtenerFechasSurtidoMrp();

            setFechas(
                fechasActualizadas
            );

            // Conserva el di­a actual cuando esta disponible.
            // Si no existe, selecciona el primer di­a
            // de la semana mas reciente.
            const fechaActual =
                obtenerFechaActualLocal();

            const fechasOrdenadas =
                [...fechasActualizadas]
                    .sort();

            const nuevaFecha =
                fechasActualizadas.includes(
                    fechaActual
                )
                    ? fechaActual
                    : fechasOrdenadas[0] ?? "";

            setFecha(
                nuevaFecha
            );


            // Reinicia selecciones dependientes
            // para cargar los datos nuevos.
            setProyecto("");
            setFamilia("");
            setFamilias([]);
            setMateriales([]);
            setBusqueda("");
            setEstado("");
            setRecepcionPics("");
            setTiposMaterial([]);

            setKitsNoRecibidos([]);
            setKitsIndividuales([]);

            setMaterialSeleccionado(null);
            setKitDetalleSeleccionado(null);
            setMostrarDetalleKits(false);
            setKitsDetalleMaterial([]);

            setPagina(1);
            setPaginaKitsIndividuales(1);
            setPaginaKitsNoRecibidos(1);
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

            // Actualiza las fechas despues
            // de importar el PICS nuevo.
            const fechasActualizadas =
                await obtenerFechasSurtidoMrp();

            setFechas(
                fechasActualizadas
            );

            // Actualiza la consulta seleccionada.
            if (
                fecha &&
                proyecto &&
                familia
            ) {
                const materialesActualizados =
                    await obtenerMaterialesSurtidoMrp(
                        fecha,
                        proyecto,
                        familia
                    );

                setMateriales(
                    materialesActualizados
                );

                setMaterialSeleccionado(
                    null
                );

                setKitDetalleSeleccionado(
                    null
                );

                setMostrarDetalleKits(false);
                setKitsDetalleMaterial([]);
                setErrorDetalleKits("");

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





    // Carga las fechas cubiertas
    // por el PICS semanal activo.
    useEffect(() => {
        const cargarFechas =
            async () => {
                try {
                    setCargandoFechas(true);
                    setError("");

                    const datos =
                        await obtenerFechasSurtidoMrp();

                    setFechas(datos);

                    if (datos.length === 0) {
                        setFecha("");

                        return;
                    }
                    setFecha(
                        (fechaGuardada) => {
                            const fechaActual =
                                obtenerFechaActualLocal();

                            // Conserva la fecha guardada
                            // si todavi­a esta disponible.
                            if (
                                fechaGuardada &&
                                datos.includes(
                                    fechaGuardada
                                )
                            ) {
                                return fechaGuardada;
                            }

                            // En una sesion nueva selecciona
                            // automaticamente la fecha de hoy.
                            if (
                                datos.includes(
                                    fechaActual
                                )
                            ) {
                                return fechaActual;
                            }

                            // Si hoy no esta disponible,
                            // selecciona la primera fecha.
                            return [...datos].sort()[0];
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
                            "No se pudieron cargar las fechas de surtido."
                        )
                    );
                } finally {
                    setCargandoFechas(false);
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
            setMateriales([]);

            return;
        }

        const cargarProyectos =
            async () => {
                try {

                    setCargandoProyectos(true);
                    setError("");

                    setMateriales([]);
                    setMaterialSeleccionado(null);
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
    // Carga los materiales cuando
    // se completa proyecto y familia.
    useEffect(() => {
        if (
            estado === "NO_RECIBIDO"
        ) {
            return;
        }

        if (
            !fecha ||
            !proyecto ||
            !familia
        ) {
            setMateriales([]);

            return;
        }

        const cargarMateriales =
            async () => {
                try {
                    setCargandoMateriales(true);
                    setError("");

                    const datos =
                        await obtenerMaterialesSurtidoMrp(
                            fecha,
                            proyecto,
                            familia
                        );

                    setMateriales(datos);
                } catch (errorCarga) {
                    console.error(
                        "Error al cargar materiales:",
                        errorCarga
                    );

                    setMateriales([]);

                    setError(
                        obtenerMensajeError(
                            errorCarga,
                            "No se pudieron cargar los materiales."
                        )
                    );
                } finally {
                    setCargandoMateriales(false);
                }
            };

        void cargarMateriales();
    }, [
        fecha,
        proyecto,
        familia,
        estado,
    ]);

    // Carga el orden operativo de surtido.
    useEffect(() => {
        if (
            !fecha ||
            !proyecto ||
            !familia
        ) {
            setSecuenciaSurtido(null);
            setErrorSecuencia("");
            setSecuenciaExpandida(false);


            return;
        }

        const cargarSecuencia =
            async () => {
                try {
                    setCargandoSecuencia(true);
                    setErrorSecuencia("");

                    const datos =
                        await obtenerSecuenciaSurtidoMrp(
                            fecha,
                            proyecto,
                            familia
                        );

                    setSecuenciaSurtido(
                        datos
                    );
                } catch (errorCarga) {
                    console.error(
                        "Error al cargar la secuencia:",
                        errorCarga
                    );

                    setSecuenciaSurtido(null);

                    setErrorSecuencia(
                        obtenerMensajeError(
                            errorCarga,
                            "No se pudo cargar la secuencia de surtido."
                        )
                    );
                } finally {
                    setCargandoSecuencia(false);
                }
            };

        void cargarSecuencia();
    }, [
        fecha,
        proyecto,
        familia,
    ]);

    // Limpia la sesión visual cuando cambia
    // la fecha, proyecto o familia.
    useEffect(() => {
        setSecuenciaExpandida(false);
        setSesionSurtido(null);
        setErrorInicioSecuencia("");
    }, [
        fecha,
        proyecto,
        familia,
    ]);




    // Carga unicamente los seriales que PICS
    // todavi­a marca como no recibidos.
    useEffect(() => {
        if (
            estado !== "NO_RECIBIDO" ||
            !fecha
        ) {
            setKitsNoRecibidos([]);
            setErrorKitsNoRecibidos("");

            return;
        }
        const cargarKitsNoRecibidos =
            async () => {
                try {
                    setCargandoKitsNoRecibidos(
                        true
                    );

                    setErrorKitsNoRecibidos("");

                    const datos =
                        await obtenerKitsNoRecibidosMrp(
                            fecha,
                            proyecto,
                            familia
                        );

                    setKitsNoRecibidos(
                        datos
                    );
                } catch (errorCarga) {
                    console.error(
                        "Error al cargar kits no recibidos:",
                        errorCarga
                    );

                    setKitsNoRecibidos([]);

                    setErrorKitsNoRecibidos(
                        obtenerMensajeError(
                            errorCarga,
                            "No se pudieron cargar los kits no recibidos."
                        )
                    );
                } finally {
                    setCargandoKitsNoRecibidos(
                        false
                    );
                }
            };

        void cargarKitsNoRecibidos();
    }, [
        estado,
        fecha,
        proyecto,
        familia,
    ]);
    // Carga todos los kits PICS
    // separados por numero de serie.
    useEffect(() => {
        if (
            recepcionPics !==
            "KITS_INDIVIDUALES" ||
            !fecha ||
            !proyecto ||
            !familia
        ) {
            setKitsIndividuales([]);
            setErrorKitsIndividuales("");

            return;
        }

        const cargarKitsIndividuales =
            async () => {
                try {
                    setCargandoKitsIndividuales(
                        true
                    );

                    setErrorKitsIndividuales("");

                    const datos =
                        await obtenerKitsIndividualesMrp(
                            fecha,
                            proyecto,
                            familia
                        );

                    setKitsIndividuales(
                        datos
                    );
                } catch (errorCarga) {
                    console.error(
                        "Error al cargar kits individuales:",
                        errorCarga
                    );

                    setKitsIndividuales([]);

                    setErrorKitsIndividuales(
                        obtenerMensajeError(
                            errorCarga,
                            "No se pudieron cargar los kits individuales."
                        )
                    );
                } finally {
                    setCargandoKitsIndividuales(
                        false
                    );
                }
            };

        void cargarKitsIndividuales();
    }, [
        recepcionPics,
        fecha,
        proyecto,
        familia,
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

    const totalPaginasKitsIndividuales =
        Math.max(
            1,
            Math.ceil(
                kitsIndividuales.length /
                tamanoPaginaKits
            )
        );

    const kitsIndividualesPaginados =
        useMemo(() => {
            const inicio =
                (
                    paginaKitsIndividuales -
                    1
                ) *
                tamanoPaginaKits;

            return kitsIndividuales.slice(
                inicio,
                inicio + tamanoPaginaKits
            );
        }, [
            kitsIndividuales,
            paginaKitsIndividuales,
        ]);



    // Regresa a la primera pagina
    // cuando cambia la lista de kits.
    useEffect(() => {
        setPaginaKitsIndividuales(1);
    }, [
        fecha,
        proyecto,
        familia,
        kitsIndividuales.length,
    ]);

    useEffect(() => {
        setPaginaKitsNoRecibidos(1);
    }, [
        fecha,
        proyecto,
        familia,
        kitsNoRecibidos.length,
    ]);

    // Agrupa los kits no recibidos
    // por numero de material.
    const materialesNoRecibidos =
        useMemo<
            MaterialNoRecibidoAgrupado[]
        >(() => {
            const agrupados =
                new Map<
                    string,
                    MaterialNoRecibidoAgrupado
                >();

            kitsNoRecibidos.forEach(
                (kit) => {
                    const numeroNormalizado =
                        normalizarTexto(
                            kit.numeroMaterial
                        );

                    const materialMrp =
                        materiales.find(
                            (material) =>
                                normalizarTexto(
                                    material.numeroMaterial
                                ) === numeroNormalizado
                        );

                    const existente =
                        agrupados.get(
                            numeroNormalizado
                        );

                    if (existente) {
                        existente.totalKits += 1;

                        existente.cantidadTotal +=
                            kit.cantidad;

                        return;
                    }

                    agrupados.set(
                        numeroNormalizado,
                        {
                            numeroMaterial:
                                kit.numeroMaterial,

                            nombreMaterial:
                                materialMrp
                                    ?.nombreMaterial ??
                                null,

                            tipoMaterial:
                                materialMrp
                                    ?.tipoMaterial ??
                                null,

                            cantidadRequeridaDia:
                                materialMrp
                                    ?.cantidadRequeridaDia ??
                                0,

                            totalKits: 1,

                            cantidadTotal:
                                kit.cantidad,
                        }
                    );
                }
            );

            return Array.from(
                agrupados.values()
            ).sort(
                (
                    materialA,
                    materialB
                ) =>
                    materialA.numeroMaterial
                        .localeCompare(
                            materialB
                                .numeroMaterial
                        )
            );
        }, [
            kitsNoRecibidos,
            materiales,
        ]);

    // Filtra materiales no recibidos
    // por busqueda y tipo.
    const materialesNoRecibidosFiltrados =
        useMemo(() => {
            const texto =
                normalizarTexto(
                    busqueda
                );

            return materialesNoRecibidos.filter(
                (material) => {
                    const coincideBusqueda =
                        !texto ||
                        normalizarTexto(
                            material.numeroMaterial
                        ).includes(texto) ||
                        normalizarTexto(
                            material.nombreMaterial
                        ).includes(texto);

                    const coincideTipo =
                        tiposMaterial.length === 0 ||
                        (
                            material.tipoMaterial !==
                            null &&
                            tiposMaterial.includes(
                                material.tipoMaterial
                            )
                        );

                    return (
                        coincideBusqueda &&
                        coincideTipo
                    );
                }
            );
        }, [
            materialesNoRecibidos,
            busqueda,
            tiposMaterial,
        ]);






    const totalPaginasKitsNoRecibidos =
        Math.max(
            1,
            Math.ceil(
                materialesNoRecibidosFiltrados
                    .length /
                tamanoPaginaKits
            )
        );


    const materialesNoRecibidosPaginados =
        useMemo(() => {
            const inicio =
                (
                    paginaKitsNoRecibidos -
                    1
                ) *
                tamanoPaginaKits;

            return materialesNoRecibidosFiltrados.slice(
                inicio,
                inicio + tamanoPaginaKits
            );
        }, [
            materialesNoRecibidosFiltrados,
            paginaKitsNoRecibidos,
            tamanoPaginaKits,
        ]);






    const materialesFiltrados =
        useMemo(() => {
            const texto =
                normalizarTexto(
                    busqueda
                );

            return materiales.filter(
                (material) => {
                    const coincideBusqueda =
                        !texto ||
                        normalizarTexto(
                            material.numeroMaterial
                        ).includes(texto) ||
                        normalizarTexto(
                            material.nombreMaterial
                        ).includes(texto);

                    const coincideEstado =
                        !estado ||
                        material.estadoSurtido ===
                        estado;


                    const coincideTipo =
                        tiposMaterial.length === 0 ||
                        (
                            material.tipoMaterial !== null &&
                            tiposMaterial.includes(
                                material.tipoMaterial
                            )
                        );

                    return (
                        coincideBusqueda &&
                        coincideEstado &&
                        coincideTipo

                    );
                }
            );
        }, [
            materiales,
            busqueda,
            estado,
            tiposMaterial,

        ]);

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

    const totalPaginas =
        Math.max(
            1,
            Math.ceil(
                materialesFiltrados.length /
                tamanoPagina
            )
        );

    const materialesPaginados =
        useMemo(() => {
            const inicio =
                (pagina - 1) *
                tamanoPagina;

            return materialesFiltrados.slice(
                inicio,
                inicio + tamanoPagina
            );
        }, [
            materialesFiltrados,
            pagina,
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

    // Carga los kits asociados al material
    // seleccionado en el modal.
    const cargarDetalleKitsMaterial =
        async (
            material: MaterialSurtidoMrp
        ) => {
            if (mostrarDetalleKits) {
                setMostrarDetalleKits(false);
                setKitDetalleSeleccionado(null);

                return;
            }

            try {
                setMostrarDetalleKits(true);
                setCargandoDetalleKits(true);
                setErrorDetalleKits("");
                setKitDetalleSeleccionado(null);

                const kits =
                    await obtenerKitsIndividualesMrp(
                        fecha,
                        proyecto,
                        familia
                    );

                const numeroMaterial =
                    normalizarTexto(
                        material.numeroMaterial
                    );

                const kitsDelMaterial =
                    kits.filter(
                        (kit) =>
                            normalizarTexto(
                                kit.numeroMaterial
                            ) === numeroMaterial
                    );

                setKitsDetalleMaterial(
                    kitsDelMaterial
                );
            } catch (errorCarga) {
                console.error(
                    "Error al cargar el detalle de kits:",
                    errorCarga
                );

                setKitsDetalleMaterial([]);

                setErrorDetalleKits(
                    obtenerMensajeError(
                        errorCarga,
                        "No se pudieron cargar los kits del material."
                    )
                );
            } finally {
                setCargandoDetalleKits(false);
            }
        };





    const limpiarFiltros = () => {
        setBusqueda("");
        setEstado("");
        setRecepcionPics("");
        setTiposMaterial([]);

        setKitsNoRecibidos([]);
        setErrorKitsNoRecibidos("");
        setKitNoRecibidoSeleccionado(
            null
        );

        setKitsIndividuales([]);
        setErrorKitsIndividuales("");

        setPagina(1);
        setPaginaKitsIndividuales(1);
        setPaginaKitsNoRecibidos(1);

        setMaterialSeleccionado(null);
        setMostrarTiposMaterial(false);
        setError("");

        // Cierra y limpia la sesión visual.
        setSecuenciaExpandida(false);
        setSesionSurtido(null);
        setErrorInicioSecuencia("");
    };

    // Crea o recupera la sesión operativa
    // y muestra su secuencia de surtido.
    const iniciarSecuencia = async () => {
        // Si ya está visible, solamente
        // contrae la tabla.
        if (secuenciaExpandida) {
            setSecuenciaExpandida(false);

            return;
        }

        if (
            !fecha ||
            !proyecto ||
            !familia
        ) {
            setErrorInicioSecuencia(
                "Selecciona fecha, proyecto y familia."
            );

            return;
        }

        try {
            setIniciandoSecuencia(true);
            setErrorInicioSecuencia("");
            setErrorSecuencia("");

            const sesion =
                await iniciarSecuenciaSurtidoMrp(
                    fecha,
                    proyecto,
                    familia
                );

            setSesionSurtido(
                sesion
            );

            // Recupera la información actualizada
            // después de crear o reanudar la sesión.
            const secuencia =
                await obtenerSecuenciaSurtidoMrp(
                    fecha,
                    proyecto,
                    familia
                );

            setSecuenciaSurtido(
                secuencia
            );

            setSecuenciaExpandida(true);
        } catch (errorInicio) {
            console.error(
                "Error al iniciar la secuencia:",
                errorInicio
            );

            setSesionSurtido(null);
            setSecuenciaExpandida(false);

            setErrorInicioSecuencia(
                obtenerMensajeError(
                    errorInicio,
                    "No se pudo iniciar la secuencia de surtido."
                )
            );
        } finally {
            setIniciandoSecuencia(false);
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
                                setMateriales([]);
                                setBusqueda("");
                                setEstado("");
                                setRecepcionPics("");
                                setTiposMaterial([]);

                                setKitsNoRecibidos([]);
                                setErrorKitsNoRecibidos("");
                                setKitNoRecibidoSeleccionado(
                                    null
                                );

                                setKitsIndividuales([]);
                                setErrorKitsIndividuales("");

                                setMostrarTiposMaterial(false);
                                setMaterialSeleccionado(null);

                                setPagina(1);
                                setPaginaKitsIndividuales(1);
                                setPaginaKitsNoRecibidos(1);

                                setError("");
                            }}
                            onCambiarBusqueda={(
                                nuevaBusqueda
                            ) => {
                                setBusqueda(
                                    nuevaBusqueda
                                );

                                setPagina(1);
                                setPaginaKitsNoRecibidos(1);
                            }}
                            onCambiarProyecto={(
                                nuevoProyecto
                            ) => {
                                setProyecto(
                                    nuevoProyecto
                                );

                                setFamilia("");
                                setFamilias([]);
                                setMateriales([]);
                                setBusqueda("");
                                setTiposMaterial([]);
                                setKitsNoRecibidos([]);
                                setErrorKitsNoRecibidos("");
                                setPagina(1);
                                setPaginaKitsNoRecibidos(1);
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
                                setKitsNoRecibidos([]);
                                setErrorKitsNoRecibidos("");
                                setMostrarTiposMaterial(false);
                                setPagina(1);
                                setPaginaKitsNoRecibidos(1);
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

                                setKitsNoRecibidos([]);
                                setErrorKitsNoRecibidos("");

                                setMaterialSeleccionado(null);
                                setKitDetalleSeleccionado(null);

                                setPagina(1);
                                setPaginaKitsIndividuales(1);
                                setPaginaKitsNoRecibidos(1);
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
                                setPaginaKitsNoRecibidos(1);
                            }}
                            onAlternarTipo={(
                                tipo
                            ) => {
                                alternarTipoMaterial(
                                    tipo
                                );

                                setPaginaKitsNoRecibidos(
                                    1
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
                            materiales.length
                        }
                    />
                    <div style={sequenceActionsStyle}>
                        <button
                            type="button"
                            onClick={() => {
                                void iniciarSecuencia();
                            }}
                            disabled={
                                iniciandoSecuencia ||
                                (
                                    !secuenciaExpandida &&
                                    (
                                        !fecha ||
                                        !proyecto ||
                                        !familia ||
                                        cargandoSecuencia ||
                                        Boolean(errorSecuencia) ||
                                        !secuenciaSurtido ||
                                        secuenciaSurtido
                                            .totalMateriales === 0
                                    )
                                )
                            }
                            style={{
                                ...startSequenceButtonStyle,

                                background:
                                    secuenciaExpandida
                                        ? "#eff6ff"
                                        : "#ffffff",

                                borderColor:
                                    secuenciaExpandida
                                        ? "#93c5fd"
                                        : "#cbd5e1",

                                color:
                                    secuenciaExpandida
                                        ? "#1d4ed8"
                                        : "#17335f",

                                opacity:
                                    iniciandoSecuencia ||
                                        (
                                            !secuenciaExpandida &&
                                            (
                                                !fecha ||
                                                !proyecto ||
                                                !familia ||
                                                cargandoSecuencia ||
                                                Boolean(errorSecuencia) ||
                                                !secuenciaSurtido ||
                                                secuenciaSurtido
                                                    .totalMateriales === 0
                                            )
                                        )
                                        ? 0.6
                                        : 1,

                                cursor:
                                    iniciandoSecuencia ||
                                        (
                                            !secuenciaExpandida &&
                                            (
                                                !fecha ||
                                                !proyecto ||
                                                !familia ||
                                                cargandoSecuencia ||
                                                Boolean(errorSecuencia) ||
                                                !secuenciaSurtido ||
                                                secuenciaSurtido
                                                    .totalMateriales === 0
                                            )
                                        )
                                        ? "not-allowed"
                                        : "pointer",
                            }}
                        >
                            {iniciandoSecuencia
                                ? "Iniciando secuencia..."
                                : secuenciaExpandida
                                    ? "Ocultar secuencia de surtido"
                                    : sesionSurtido
                                        ? "Abrir secuencia de surtido"
                                        : "Abrir secuencia de surtido"}
                        </button>
                    </div>
                    {errorInicioSecuencia && (
                        <div
                            style={errorStyle}
                            role="alert"
                        >
                            {errorInicioSecuencia}
                        </div>
                    )}


                    {secuenciaExpandida && (
                        <ListaSecuenciaSurtido
                            secuencia={
                                secuenciaSurtido
                            }
                            cargando={
                                cargandoSecuencia
                            }
                            error={
                                errorSecuencia
                            }
                        />
                    )}
                    {!secuenciaExpandida &&
                        recepcionPics ===
                        "KITS_INDIVIDUALES" && (
                            <TablaKitsIndividuales
                                kits={
                                    kitsIndividuales
                                }
                                kitsPaginados={
                                    kitsIndividualesPaginados
                                }
                                cargando={
                                    cargandoKitsIndividuales
                                }
                                error={
                                    errorKitsIndividuales
                                }
                                pagina={
                                    paginaKitsIndividuales
                                }
                                totalPaginas={
                                    totalPaginasKitsIndividuales
                                }
                                onCambiarPagina={(
                                    nuevaPagina
                                ) => {
                                    setPaginaKitsIndividuales(
                                        nuevaPagina
                                    );
                                }}
                                onSeleccionarKit={(
                                    kit
                                ) => {

                                    setKitDetalleSeleccionado(
                                        kit
                                    );
                                }}
                            />
                        )}


                    {!secuenciaExpandida &&
                        estado === "NO_RECIBIDO" && (
                            <TablaKitsNoRecibidos
                                materiales={
                                    materialesNoRecibidosFiltrados
                                }
                                materialesPaginados={
                                    materialesNoRecibidosPaginados
                                }
                                cargando={
                                    cargandoKitsNoRecibidos
                                }
                                error={
                                    errorKitsNoRecibidos
                                }
                                hayFiltros={
                                    Boolean(
                                        busqueda ||
                                        tiposMaterial.length > 0
                                    )
                                }
                                pagina={
                                    paginaKitsNoRecibidos
                                }
                                totalPaginas={
                                    totalPaginasKitsNoRecibidos
                                }
                                onCambiarPagina={(
                                    nuevaPagina
                                ) => {
                                    setPaginaKitsNoRecibidos(
                                        nuevaPagina
                                    );
                                }}
                            />
                        )}
                    {!secuenciaExpandida &&
                        estado !== "NO_RECIBIDO" && (
                            <TablaMaterialesSurtido
                                proyecto={
                                    proyecto
                                }
                                familia={
                                    familia
                                }
                                materiales={
                                    materialesFiltrados
                                }
                                materialesPaginados={
                                    materialesPaginados
                                }
                                cargando={
                                    cargandoMateriales
                                }
                                pagina={
                                    pagina
                                }
                                totalPaginas={
                                    totalPaginas
                                }
                                onCambiarPagina={(
                                    nuevaPagina
                                ) => {
                                    setPagina(
                                        nuevaPagina
                                    );
                                }}
                                onSeleccionarMaterial={(
                                    material
                                ) => {
                                    setMaterialSeleccionado(
                                        material
                                    );

                                    setMostrarDetalleKits(
                                        false
                                    );

                                    setKitsDetalleMaterial(
                                        []
                                    );

                                    setKitDetalleSeleccionado(
                                        null
                                    );

                                    setErrorDetalleKits(
                                        ""
                                    );
                                }}
                            />
                        )}


                </section>

                <DetalleMaterialModal
                    material={materialSeleccionado}
                    kits={kitsDetalleMaterial}
                    mostrarDetalleKits={mostrarDetalleKits}
                    cargandoDetalleKits={cargandoDetalleKits}
                    errorDetalleKits={errorDetalleKits}
                    onAlternarDetalleKits={(material) => {
                        void cargarDetalleKitsMaterial(
                            material
                        );
                    }}
                    onSeleccionarKit={(kit) => {
                        setKitDetalleSeleccionado(
                            kit
                        );
                    }}
                    onCerrar={() => {
                        setMaterialSeleccionado(null);
                        setKitDetalleSeleccionado(null);
                        setMostrarDetalleKits(false);
                        setKitsDetalleMaterial([]);
                        setErrorDetalleKits("");
                    }}
                />
                <DetalleKitModal
                    kit={kitDetalleSeleccionado}
                    onCerrar={() => {
                        setKitDetalleSeleccionado(
                            null
                        );
                    }}
                />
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

