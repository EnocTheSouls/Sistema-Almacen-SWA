import {
    useEffect,
    useRef,
    useState,
} from "react";

import type {
    FormEvent,
} from "react";

import type {
    DisponibilidadPics,
    MaterialPlanDiario,
    ResultadoEscaneoPlanDiario,
} from "../../../services/planDiarioService";

import {
    obtenerDisponibilidadPics,
    obtenerKitsAnteriores,
    obtenerSerialesSurtidos,
    type KitAnterior,
    type SerialSurtido,
} from "../../../services/planDiarioService";

type ModalEscaneoPlanDiarioProps = {
    abierto: boolean;
    material: MaterialPlanDiario | null;
    procesando: boolean;
    puedeSolicitarOmision: boolean;
    fechaSurtido: string;
    resultado: ResultadoEscaneoPlanDiario | null;
    error: string;


    onCerrar: () => void;

    onEscanear: (
        serial: string
    ) => Promise<boolean>;

    onSurtirTape: (
        numeroParte: string
    ) => Promise<boolean>;

    onSinKitPics: () => Promise<void>;


    onSolicitarOmision: () => Promise<void>;

    onSiguiente: () => void;

    onDeshacerEscaneo: (serialKit?: string) => Promise<void>;


};

export function ModalEscaneoPlanDiario({
    abierto,
    fechaSurtido,
    material,
    procesando,
    puedeSolicitarOmision,
    resultado,
    error,
    onCerrar,
    onEscanear,
    onSurtirTape,
    onSinKitPics,
    onSolicitarOmision,
    onSiguiente,
    onDeshacerEscaneo,
}: ModalEscaneoPlanDiarioProps) {
    const [
        serial,
        setSerial,
    ] = useState("");

    // En movil el foco automatico no debe abrir el teclado:
    // se enfoca con el input en readOnly y el teclado se abre
    // hasta que el usuario toca el input.
    const [
        tecladoActivo,
        setTecladoActivo,
    ] = useState(false);

    const esMovil =
        typeof window !== "undefined" &&
        typeof window.matchMedia === "function" &&
        window.matchMedia("(pointer: coarse)").matches;

    const [
        consultandoPics,
        setConsultandoPics,
    ] = useState(false);

    const [
        disponibilidad,
        setDisponibilidad,
    ] =
        useState<DisponibilidadPics | null>(
            null
        );

    const [
        errorDisponibilidad,
        setErrorDisponibilidad,
    ] = useState("");

    const [
        seriales,
        setSeriales,
    ] = useState<SerialSurtido[]>([]);

    const [
        cargandoSeriales,
        setCargandoSeriales,
    ] = useState(false);

    const [
        errorSeriales,
        setErrorSeriales,
    ] = useState("");

    const [
        kitsAnteriores,
        setKitsAnteriores,
    ] = useState<KitAnterior[]>([]);

    // Palomita verde de confirmacion tras surtir correctamente.
    const [
        mostrarExito,
        setMostrarExito,
    ] = useState(false);

    const temporizadorExitoRef =
        useRef<number | null>(
            null
        );

    const inputRef =
        useRef<HTMLInputElement | null>(
            null
        );

    // Referencia con el material mas reciente (incluye el
    // pendiente actualizado tras cada escaneo).
    const materialRef =
        useRef(material);

    useEffect(() => {
        materialRef.current = material;
    }, [material]);


    const enviandoRef =
        useRef(false);

    const temporizadorEscaneoRef =
        useRef<number | null>(
            null
        );

    const inicioCapturaRef =
        useRef<number | null>(
            null
        );

    const ultimaCapturaRef =
        useRef<number | null>(
            null
        );
    useEffect(() => {
        return () => {
            if (
                temporizadorEscaneoRef.current !==
                null
            ) {
                window.clearTimeout(
                    temporizadorEscaneoRef.current
                );
            }

            if (
                temporizadorExitoRef.current !==
                null
            ) {
                window.clearTimeout(
                    temporizadorExitoRef.current
                );
            }
        };
    }, []);

    // Al cerrar o cambiar de material, reinicia la palomita.
    useEffect(() => {
        setMostrarExito(false);

        if (
            temporizadorExitoRef.current !==
            null
        ) {
            window.clearTimeout(
                temporizadorExitoRef.current
            );

            temporizadorExitoRef.current =
                null;
        }
    }, [
        abierto,
        material?.idBomDetalle,
    ]);

    useEffect(() => {
        if (
            !abierto ||
            !material
        ) {
            setSerial("");
            setDisponibilidad(null);
            setErrorDisponibilidad("");

            return;
        }

        // Los Tape no requieren consulta PICS.
        // Una incidencia ya confirmada tampoco
        // necesita volver a consultarse.
        if (
            material.esTape ||
            material.sinKitPics ||
            material.pendiente <= 0
        ) {
            setSerial("");
            setDisponibilidad(null);
            setErrorDisponibilidad("");
            setConsultandoPics(false);

            return;
        }

        let cancelado = false;

        const consultarDisponibilidad =
            async () => {
                try {
                    setConsultandoPics(true);
                    setDisponibilidad(null);
                    setErrorDisponibilidad("");

                    const resultadoPics =
                        await obtenerDisponibilidadPics(
                            material.idBomDetalle
                        );

                    if (cancelado) {
                        return;
                    }

                    setDisponibilidad(
                        resultadoPics
                    );

                    if (
                        resultadoPics.estado ===
                        "DISPONIBLE"
                    ) {
                        return;
                    }

                    // POR RECIBIR no se registra como agotado.
                    // El operador debe esperar la recepción física.
                    if (
                        resultadoPics.estado ===
                        "POR_RECIBIR"
                    ) {
                        return;
                    }

                    // AGOTADO no se registra automáticamente.
                    // El operador puede capturar un código alterno
                    // o confirmar manualmente el agotado.
                    return;




                } catch (errorActual) {
                    if (cancelado) {
                        return;
                    }

                    const mensaje =
                        errorActual instanceof Error
                            ? errorActual.message
                            : "No se pudo consultar la disponibilidad en PICS.";

                    setErrorDisponibilidad(
                        mensaje
                    );
                } finally {
                    if (!cancelado) {
                        setConsultandoPics(
                            false
                        );
                    }
                }
            };

        void consultarDisponibilidad();

        return () => {
            cancelado = true;
        };
    }, [
        abierto,
        material?.idBomDetalle,
        material?.sinKitPics,
    ]);

    // Enfoca automaticamente el input de serial al abrir el modal
    // o al cambiar de material (surtido completado -> siguiente).
    useEffect(() => {
        if (
            !abierto ||
            procesando ||
            consultandoPics ||
            mostrarExito
        ) {
            return;
        }

        const temporizador = window.setTimeout(
            () => {
                const input = inputRef.current;

                if (
                    input &&
                    !input.disabled &&
                    document.activeElement !== input
                ) {
                    input.focus();
                    input.select();
                }
            },
            60
        );

        return () => {
            window.clearTimeout(temporizador);
        };
    }, [
        abierto,
        procesando,
        consultandoPics,
        mostrarExito,
        material?.idBomDetalle,
        disponibilidad?.estado,
    ]);

    // Al abrir o cambiar de material, reinicia el bloqueo del teclado
    // para que el foco automatico no lo abra en movil.
    useEffect(() => {
        setTecladoActivo(false);
    }, [
        abierto,
        material?.idBomDetalle,
    ]);

    useEffect(() => {
        if (
            !abierto ||
            !material ||
            !fechaSurtido
        ) {
            setSeriales([]);
            setKitsAnteriores([]);
            setErrorSeriales("");
            setCargandoSeriales(false);

            return;
        }

        let cancelado = false;

        const cargarSeriales =
            async () => {
                try {
                    setCargandoSeriales(true);
                    setErrorSeriales("");

                    const datos =
                        await obtenerSerialesSurtidos(
                            material.idBomDetalle,
                            fechaSurtido
                        );

                    if (cancelado) {
                        return;
                    }
                    setSeriales(datos);

                    const datosKitsAnteriores =
                        await obtenerKitsAnteriores(
                            material.idBomDetalle,
                            fechaSurtido
                        );

                    if (cancelado) {
                        return;
                    }

                    setKitsAnteriores(datosKitsAnteriores);


                } catch (errorActual) {
                    if (cancelado) {
                        return;
                    }

                    console.error(
                        "Error al cargar seriales surtidos:",
                        errorActual
                    );

                    setSeriales([]);
                    setKitsAnteriores([]);

                    setErrorSeriales(
                        "No se pudo cargar la lista de seriales."
                    );
                } finally {
                    if (!cancelado) {
                        setCargandoSeriales(false);
                    }
                }
            };

        void cargarSeriales();

        return () => {
            cancelado = true;
        };
    }, [
        abierto,
        material?.idBomDetalle,
        fechaSurtido,
        resultado
    ]);

    useEffect(() => {
        if (!abierto) {
            return;
        }

        const manejarTecla = (
            event: KeyboardEvent
        ) => {
            if (
                event.key === "Escape" &&
                !procesando
            ) {
                onCerrar();
            }
        };

        window.addEventListener(
            "keydown",
            manejarTecla
        );

        return () => {
            window.removeEventListener(
                "keydown",
                manejarTecla
            );
        };
    }, [
        abierto,
        procesando,
        onCerrar,
    ]);



    const procesarSerial = async (
        valorCapturado: string
    ) => {

        const valorLimpio =
            valorCapturado
                .trim()
                .toUpperCase()
                .replace(/^P(?=\d+$)/, "");

        if (
            !valorLimpio ||
            !material ||
            procesando ||
            enviandoRef.current
        ) {
            return;
        }

        // Los materiales normales requieren
        // disponibilidad PICS.
        if (
            !material.esTape &&
            !disponibilidad?.disponible
        ) {

            alert(
                "BLOQUEADO POR DISPONIBILIDAD PICS"
            );

            return;
        }

        enviandoRef.current = true;

        let exito = false;

        try {
            // Oculta el resultado anterior.
            if (resultado) {
                setSerial("");
            }
            exito = await (
                material.esTape
                    ? onSurtirTape(
                        valorLimpio
                    )
                    : onEscanear(
                        valorLimpio
                    )
            );



        } finally {

            setSerial("");

            inicioCapturaRef.current =
                null;

            ultimaCapturaRef.current =
                null;


            enviandoRef.current = false;

            if (exito) {

                setMostrarExito(true);

                if (
                    temporizadorExitoRef.current !==
                    null
                ) {
                    window.clearTimeout(
                        temporizadorExitoRef.current
                    );
                }

                temporizadorExitoRef.current =
                    window.setTimeout(() => {
                        temporizadorExitoRef.current =
                            null;

                        setMostrarExito(false);

                        const pendienteActual =
                            materialRef.current?.pendiente ??
                            0;

                        if (pendienteActual > 0) {

                            // Sigue pendiente: permanece en el
                            // mismo material y enfoca el input.
                            window.setTimeout(() => {
                                inputRef.current?.focus();
                                inputRef.current?.select();
                            }, 50);

                        }
                        else {

                            // Completado al 100%: avanza al
                            // siguiente material pendiente.
                            onSiguiente();

                        }
                    }, 600);

            }
            else {

                window.setTimeout(() => {
                    inputRef.current?.focus();
                    inputRef.current?.select();
                }, 100);

            }
        }
    };
    const manejarEnvio = (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        if (
            temporizadorEscaneoRef.current !==
            null
        ) {
            window.clearTimeout(
                temporizadorEscaneoRef.current
            );

            temporizadorEscaneoRef.current =
                null;
        }

        void procesarSerial(
            serial
        );
    };

    const manejarDeshacer = async () => {
        if (procesando) {
            return;
        }

        try {
            const ultimoSerial =
                seriales.length > 0
                    ? seriales[seriales.length - 1].serialKit
                    : undefined;

            await onDeshacerEscaneo(ultimoSerial);
        } catch {
            // El error ya se maneja en el padre o se muestra via resultado.
        }
    };
    if (
        !abierto ||
        !material
    ) {
        return null;
    }
    const materialAgotadoPics =
        !material.esTape &&
        (
            material.sinKitPics ||
            disponibilidad?.estado ===
            "AGOTADO"
        );

    return (
        <div
            style={fondoStyle}
            role="presentation"
            onMouseDown={(event) => {
                if (
                    event.target ===
                    event.currentTarget &&
                    !procesando
                ) {
                    onCerrar();
                }
            }}
        >
            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="titulo-modal-plan"
                style={modalStyle}
            >
                {mostrarExito && (
                    <div
                        style={exitoOverlayStyle}
                        role="status"
                        aria-live="assertive"
                    >
                        <div style={exitoCheckStyle}>
                            ✓
                        </div>

                        <span style={exitoTextStyle}>
                            Surtido correctamente
                        </span>
                    </div>
                )}

                <header style={encabezadoStyle}>
                    <div>
                        <span style={etiquetaStyle}>
                            Material Seleccionado
                        </span>

                        <h2
                            id="titulo-modal-plan"
                            style={tituloStyle}
                        >
                            {
                                material
                                    .numeroParte
                            }
                        </h2>

                        <p style={descripcionStyle}>
                            {
                                material
                                    .descripcion
                            }
                        </p>
                    </div>

                    <button
                        type="button"
                        aria-label="Cerrar modal"
                        disabled={procesando}
                        onClick={onCerrar}
                        style={cerrarStyle}
                    >
                        ×
                    </button>
                </header>
                <div style={resumenStyle}>
                    <Dato
                        etiqueta="Plan Diario"
                        valor={
                            resultado?.planDiario ??
                            material.planDiario
                        }
                    />
                    <Dato
                        etiqueta="Pendiente"
                        valor={
                            (() => {
                                const consumidoTotal =
                                    seriales.reduce(
                                        (acc, s) =>
                                            acc + (s.cantidadConsumida ?? 0),
                                        0
                                    );
                                const plan =
                                    resultado?.planDiario ??
                                    material.planDiario ??
                                    0;
                                const sobranteAnterior =
                                    resultado?.sobranteAnterior ??
                                    material.sobranteAnterior ??
                                    0;
                                return Math.max(
                                    0,
                                    plan - sobranteAnterior - consumidoTotal
                                );
                            })()
                        }
                    />

                    <Dato
                        etiqueta="Aplicado"
                        valor={
                            (() => {
                                const consumidoTotal =
                                    seriales.reduce(
                                        (acc, s) =>
                                            acc + (s.cantidadConsumida ?? 0),
                                        0
                                    );
                                const plan =
                                    resultado?.planDiario ?? material.planDiario ?? 0;
                                const sobranteAnterior =
                                    resultado?.sobranteAnterior ??
                                    material.sobranteAnterior ??
                                    0;
                                if (sobranteAnterior >= plan) {
                                    return plan;
                                }
                                const pendienteAntesDeKits = Math.max(
                                    plan - sobranteAnterior,
                                    0
                                );
                                return Math.min(
                                    consumidoTotal,
                                    pendienteAntesDeKits
                                );
                            })()
                        }
                    />


                    <Dato
                        etiqueta={
                            ((resultado?.sobranteAnterior ??
                                material.sobranteAnterior ??
                                0) >
                                0 &&
                                ((resultado?.pendiente ??
                                    material.pendiente ??
                                    0) <=
                                    0))
                                ? "Saldo Anterior"
                                : "Saldo Anterior"
                        }
                        valor={
                            resultado?.sobranteAnterior ??
                            material.sobranteAnterior ??
                            0
                        }
                    />

                    <Dato
                        etiqueta="Excedente Total"
                        valor={
                            (() => {
                                const consumidoTotal =
                                    seriales.reduce(
                                        (acc, s) =>
                                            acc + (s.cantidadConsumida ?? 0),
                                        0
                                    );
                                const plan =
                                    resultado?.planDiario ??
                                    material.planDiario ??
                                    0;
                                const sobranteAnterior =
                                    resultado?.sobranteAnterior ??
                                    material.sobranteAnterior ??
                                    0;
                                return Math.max(
                                    0,
                                    sobranteAnterior + consumidoTotal - plan
                                );
                            })()
                        }
                    />


                </div>

                <section style={serialesSeccionStyle}>
                    <div style={serialesEncabezadoStyle}>
                            <h3 style={serialesTituloStyle}>
                                Seriales escaneados
                            </h3>

                        {!cargandoSeriales &&
                            seriales.length > 0 && (
                                <span style={serialesContadorStyle}>
                                    {seriales.length}
                                </span>
                            )}
                    </div>

                    {cargandoSeriales && (
                        <div style={mensajeSerialesStyle}>
                            Cargando seriales...
                        </div>
                    )}

                    {!cargandoSeriales &&
                        errorSeriales && (
                            <div
                                style={errorSerialesStyle}
                                role="alert"
                            >
                                {errorSeriales}
                            </div>
                        )}

                    {!cargandoSeriales &&
                        !errorSeriales &&
                        seriales.length === 0 && (
                            <>
                                <div style={mensajeSerialesStyle}>
                                    No hay seriales registrados
                                    para esta fecha.
                                </div>

                                {(material.sobranteAnterior ?? 0) > 0 && (
                                    <div style={kitsAnteriorStyle}>
                                            <span style={kitsAnteriorEtiquetaStyle}>
                                                Seriales Anteriores
                                            </span>
                                        {kitsAnteriores.length > 0 ? (
                                            kitsAnteriores.map(
                                                (kit, indice) => (
                                                    <div
                                                        key={
                                                            `kit-anterior-${indice}`
                                                        }
                                                        style={{
                                                            display: "flex",
                                                            justifyContent:
                                                                "space-between",
                                                            gap: "8px",
                                                            fontSize: "13px",
                                                            color: "#64748b",
                                                            marginTop: "2px",
                                                        }}
                                                    >
                                                        <span>
                                                            {kit.serialKit ??
                                                                "Kit anterior"}
                                                        </span>
                                                        <strong>
                                                            {kit.cantidadExcedente
                                                                .toLocaleString(
                                                                    "es-MX"
                                                                )}
                                                        </strong>
                                                    </div>
                                                )
                                            )
                                        ) : (
                                            <>
                                                <span
                                                    style={
                                                        kitsAnteriorEtiquetaStyle
                                                    }
                                                >
                                                    Saldo Anterior
                                                </span>
                                                <strong
                                                    style={
                                                        kitsAnteriorValorStyle
                                                    }
                                                >
                                                    {(material.sobranteAnterior ??
                                                        0).toLocaleString(
                                                        "es-MX"
                                                    )}
                                                </strong>
                                            </>
                                        )}
                                    </div>
                                )}
                            </>
                        )}

                    {!cargandoSeriales &&
                        !errorSeriales &&
                        seriales.length > 0 && (
                            <div style={listaSerialesStyle}>
                                {seriales.map(
                                    (
                                        item,
                                        indice
                                    ) => (
                                        <div
                                            key={
                                                `${item.serialKit}-${indice}`
                                            }
                                            style={filaSerialStyle}
                                        >
                                            <div style={serialInfoStyle}>
                                                <strong style={serialCodigoStyle}>
                                                    {item.serialKit}
                                                </strong>

                                                <span style={serialFechaStyle}>
                                                    {new Date(
                                                        item.fechaSurtido
                                                    ).toLocaleDateString(
                                                        "es-MX"
                                                    )}
                                                </span>
                                            </div>

                                            <div style={detalleCantidadesStyle}>
                                                <div style={cantidadDetalleStyle}>
                                                    <span style={cantidadEtiquetaStyle}>
                                                        Std. Pack
                                                    </span>

                                                    <strong>
                                                        {item.cantidadEntregada
                                                            .toLocaleString(
                                                                "es-MX"
                                                            )}
                                                    </strong>
                                                </div>

                                                <div style={cantidadDetalleStyle}>
                                                    <span style={cantidadEtiquetaStyle}>
                                                        Aplicado
                                                    </span>

                                                    <strong style={aplicadoValorStyle}>
                                                        {(() => {
                                                            const consumido =
                                                                item.cantidadConsumida;
                                                            const plan =
                                                                (resultado?.planDiario ??
                                                                    material.planDiario ??
                                                                    0);
                                                            const sobranteAnterior =
                                                                (resultado?.sobranteAnterior ??
                                                                    material.sobranteAnterior ??
                                                                    0);
                                                            if (
                                                                sobranteAnterior >=
                                                                plan
                                                            ) {
                                                                return plan
                                                                    .toLocaleString(
                                                                        "es-MX"
                                                                    );
                                                            }
                                                            const pendienteAntesDeKit =
                                                                Math.max(
                                                                    plan -
                                                                    sobranteAnterior,
                                                                    0
                                                                );
                                                            return Math.min(
                                                                consumido,
                                                                pendienteAntesDeKit
                                                            )
                                                                .toLocaleString(
                                                                    "es-MX"
                                                                );
                                                        })()}
                                                    </strong>
                                                </div>

                                                <div style={cantidadDetalleStyle}>
                                                    <span style={cantidadEtiquetaStyle}>
                                                        Excedente
                                                    </span>

                                                    <strong
                                                        style={
                                                            (() => {
                                                                const consumido =
                                                                    item.cantidadConsumida;
                                                                const plan =
                                                                    (resultado?.planDiario ??
                                                                        material.planDiario ??
                                                                        0);
                                                                const sobranteAnterior =
                                                                    (resultado?.sobranteAnterior ??
                                                                        material.sobranteAnterior ??
                                                                        0);
                                                                let aplicadoAlPlan;
                                                                if (
                                                                    sobranteAnterior >=
                                                                    plan
                                                                ) {
                                                                    aplicadoAlPlan =
                                                                        plan;
                                                                } else {
                                                                    const pendienteAntesDeKit =
                                                                        Math.max(
                                                                            plan -
                                                                            sobranteAnterior,
                                                                            0
                                                                        );
                                                                    aplicadoAlPlan =
                                                                        Math.min(
                                                                            consumido,
                                                                            pendienteAntesDeKit
                                                                        );
                                                                }
                                                                const excedenteKit = Math.max(
                                                                    0,
                                                                    consumido -
                                                                    aplicadoAlPlan
                                                                );
                                                                return excedenteKit > 0
                                                                    ? excedenteValorStyle
                                                                    : cantidadCeroStyle;
                                                            })()
                                                        }
                                                    >
                                                        {(() => {
                                                            const consumido =
                                                                item.cantidadConsumida;
                                                            const plan =
                                                                (resultado?.planDiario ??
                                                                    material.planDiario ??
                                                                    0);
                                                            const sobranteAnterior =
                                                                (resultado?.sobranteAnterior ??
                                                                    material.sobranteAnterior ??
                                                                    0);
                                                            let aplicadoAlPlan;
                                                            if (
                                                                sobranteAnterior >=
                                                                plan
                                                            ) {
                                                                aplicadoAlPlan =
                                                                    plan;
                                                            } else {
                                                                const pendienteAntesDeKit =
                                                                    Math.max(
                                                                        plan -
                                                                        sobranteAnterior,
                                                                        0
                                                                    );
                                                                aplicadoAlPlan =
                                                                    Math.min(
                                                                        consumido,
                                                                        pendienteAntesDeKit
                                                                    );
                                                            }
                                                            const excedenteKit = Math.max(
                                                                0,
                                                                consumido -
                                                                aplicadoAlPlan
                                                            );
                                                            return excedenteKit
                                                                .toLocaleString(
                                                                    "es-MX"
                                                                );
                                                        })()}
                                                    </strong>
                                                </div>
                                            </div>
                                        </div>
                                    )
                                )}
                            </div>
                        )}

                    {!cargandoSeriales &&
                        seriales.length > 0 && (
                            <div style={totalSerialesStyle}>
                                <span>
                                    Total aplicado
                                </span>

                                <strong>
                                    {seriales
                                        .reduce(
                                            (
                                                total,
                                                item
                                            ) =>
                                                total +
                                                item.cantidadConsumida,
                                            0
                                        )
                                        .toLocaleString(
                                            "es-MX"
                                        )}
                                </strong>
                            </div>
                        )}
                </section>





                {material.sinKitPics && (
                    <div
                        style={omitidoStyle}
                        role="status"
                    >
                        <strong>
                            Material omitido
                        </strong>
                        <span>
                            Este material fue confirmado
                            como agotado y omitido del plan.
                        </span>
                    </div>
                )}
                {consultandoPics && (
                    <div
                        style={consultandoStyle}
                        role="status"
                    >
                        Consultando disponibilidad
                        en PICS...
                    </div>
                )}

                {material.pendiente > 0 &&
                    !material.sinKitPics &&
                    !consultandoPics &&
                    (
                        material.esTape ||
                        disponibilidad?.estado ===
                        "DISPONIBLE"
                    ) && (
                        <form
                            onSubmit={
                                manejarEnvio
                            }
                            style={
                                formularioStyle
                            }
                        >
                            <label
                                htmlFor="serial-kit-modal"
                                style={
                                    labelStyle
                                }
                            >
                                {material.esTape
                                    ? "Número de parte Tape"
                                    : "Serial KITS o SAMP"}
                            </label>

                            <div
                                style={
                                    entradaGrupoStyle
                                }
                            >
                                <input
                                    ref={inputRef}
                                    id="serial-kit-modal"
                                    type="text"
                                    value={serial}
                                    autoComplete="off"
                                    disabled={procesando}
                                    readOnly={false}
                                    onTouchStart={() => {
                                        if (
                                            esMovil &&
                                            !tecladoActivo
                                        ) {
                                            setTecladoActivo(
                                                true
                                            );

                                            window.setTimeout(
                                                () => {
                                                    inputRef.current?.focus();
                                                },
                                                0
                                            );
                                        }
                                    }}
                                    onClick={() => {
                                        if (
                                            esMovil &&
                                            !tecladoActivo
                                        ) {
                                            setTecladoActivo(
                                                true
                                            );

                                            window.setTimeout(
                                                () => {
                                                    inputRef.current?.focus();
                                                },
                                                0
                                            );
                                        }
                                    }}
                                    placeholder={
                                        material.esTape
                                            ? "Escanea o captura el número de parte"
                                            : "Escanea o captura el serial"
                                    }
                                    style={inputStyle}
                                    onChange={(event) => {
                                        const nuevoSerial =
                                            event.target.value
                                                .toUpperCase();

                                        const ahora =
                                            Date.now();

                                        const valorAnterior =
                                            serial;

                                        setSerial(
                                            nuevoSerial
                                        );

                                        if (
                                            temporizadorEscaneoRef
                                                .current !==
                                            null
                                        ) {
                                            window.clearTimeout(
                                                temporizadorEscaneoRef
                                                    .current
                                            );

                                            temporizadorEscaneoRef
                                                .current =
                                                null;
                                        }

                                        if (
                                            nuevoSerial.length <=
                                            valorAnterior.length
                                        ) {
                                            inicioCapturaRef.current =
                                                nuevoSerial
                                                    ? ahora
                                                    : null;

                                            ultimaCapturaRef.current =
                                                nuevoSerial
                                                    ? ahora
                                                    : null;

                                            return;
                                        }

                                        if (
                                            inicioCapturaRef.current ===
                                            null
                                        ) {
                                            inicioCapturaRef.current =
                                                ahora;
                                        }

                                        const tiempoEntreCaracteres =
                                            ultimaCapturaRef.current ===
                                                null
                                                ? 0
                                                : ahora -
                                                ultimaCapturaRef.current;

                                        ultimaCapturaRef.current =
                                            ahora;

                                        const serialLimpio =
                                            nuevoSerial.trim();

                                        const formatoValido =
                                            material.esTape
                                                ? serialLimpio ===
                                                material.numeroParte
                                                    .trim()
                                                    .toUpperCase()
                                                : /^[A-Z0-9-]{8,}$/
                                                    .test(
                                                        serialLimpio
                                                    );

                                        const caracterRapido =
                                            tiempoEntreCaracteres ===
                                            0 ||
                                            tiempoEntreCaracteres <=
                                            80;

                                        const tiempoTotal =
                                            ahora -
                                            inicioCapturaRef.current;

                                        const capturaRapida =
                                            caracterRapido &&
                                            tiempoTotal <= 1500;

                                        if (
                                            !formatoValido ||
                                            !capturaRapida
                                        ) {
                                            return;
                                        }

                                        temporizadorEscaneoRef
                                            .current =
                                            window.setTimeout(
                                                () => {
                                                    temporizadorEscaneoRef
                                                        .current =
                                                        null;

                                                    void procesarSerial(
                                                        serialLimpio
                                                    );
                                                },
                                                180
                                            );
                                    }}
                                />

                                <button
                                    type="submit"
                                    disabled={
                                        procesando ||
                                        !serial.trim()
                                    }
                                    style={{
                                        ...botonEnviarStyle,

                                        opacity:
                                            procesando ||
                                                !serial.trim()
                                                ? 0.6
                                                : 1,

                                        cursor:
                                            procesando ||
                                                !serial.trim()
                                                ? "not-allowed"
                                                : "pointer",
                                    }}
                                >
                                    {procesando
                                        ? "Procesando..."
                                        : material.esTape
                                            ? "Surtir Tape"
                                            : "Enviar"}
                                </button>
                            </div>
                        </form>
                    )}
                {!material.esTape &&
                    !consultandoPics &&
                    disponibilidad &&
                    !disponibilidad.disponible && (
                        <div
                            style={
                                disponibilidad.estado ===
                                    "POR_RECIBIR"
                                    ? porRecibirStyle
                                    : noDisponibleStyle
                            }
                            role="alert"
                        >
                            <strong>
                                {disponibilidad.estado ===
                                    "POR_RECIBIR"
                                    ? "Material por recibir"
                                    : "Material agotado"}
                            </strong>

                            <span>
                                {disponibilidad.mensaje}
                            </span>

                            {disponibilidad.estado ===
                                "POR_RECIBIR" && (
                                    <span>
                                        Confirma la recepción
                                        física del material antes
                                        de intentar surtirlo.
                                    </span>
                                )}

                            {disponibilidad.estado ===
                                "AGOTADO" &&
                                !material.sinKitPics && (
                                    <>
                                        <span>
                                            Si no existe material
                                            alterno, confirma el
                                            agotado para continuar
                                            con el siguiente número
                                            de parte.
                                        </span>

                                        <button
                                            type="button"
                                            disabled={procesando}
                                            onClick={() => {
                                                void onSinKitPics();
                                            }}
                                            style={{
                                                ...botonAgotadoStyle,

                                                opacity:
                                                    procesando
                                                        ? 0.6
                                                        : 1,

                                                cursor:
                                                    procesando
                                                        ? "not-allowed"
                                                        : "pointer",
                                            }}
                                        >
                                            {procesando
                                                ? "Registrando..."
                                                : "Confirmar agotado"}
                                        </button>
                                    </>
                                )}
                        </div>
                    )}

                {resultado && (
                    <div
                        style={resultadoStyle}
                        role="status"
                    >
                        <strong>
                            {resultado.mensaje}
                        </strong>
                    </div>
                )}
                {(error ||
                    errorDisponibilidad) && (
                        <div
                            style={errorStyle}
                            role="alert"
                        >
                            {error ||
                                errorDisponibilidad}
                        </div>
                    )}

                <footer
                    style={{
                        ...pieStyle,
                        justifyContent:
                            "space-between",
                        gap:
                            "10px",
                    }}
                >
                    {puedeSolicitarOmision &&
                        material.pendiente > 0 &&
                        !material.pospuesto &&
                        !material.posposicionPendiente && (
                            <button
                                type="button"
                                disabled={procesando}
                                onClick={() => {
                                    void onSolicitarOmision();
                                }}
                                style={{
                                    ...botonPasarSiguienteStyle,

                                    opacity:
                                        procesando
                                            ? 0.6
                                            : 1,

                                    cursor:
                                        procesando
                                            ? "not-allowed"
                                            : "pointer",
                                }}
                            >
                                {procesando
                                    ? "Procesando..."
                                    : materialAgotadoPics
                                        ? "Pasar al siguiente"
                                        : "Solicitar pasar al siguiente"}
                            </button>
                        )}

                    {!material.esTape &&
                        seriales.length > 0 &&
                        !procesando && (
                            <button
                                type="button"
                                disabled={procesando}
                                onClick={() => {
                                    void manejarDeshacer();
                                }}
                                style={{
                                    ...botonDeshacerStyle,

                                    opacity:
                                        procesando
                                            ? 0.6
                                            : 1,

                                    cursor:
                                        procesando
                                            ? "not-allowed"
                                            : "pointer",
                                }}
                            >
                                {procesando
                                    ? "Revirtiendo..."
                                    : "Deshacer ultimo escaneo"}
                            </button>
                        )}

                    <button
                        type="button"
                        disabled={procesando}
                        onClick={onCerrar}
                        style={botonCerrarStyle}
                    >
                        Cerrar
                    </button>
                </footer>
            </section>
        </div>
    );
}

function Dato({
    etiqueta,
    valor,
}: {
    etiqueta: string;
    valor: number;
}) {
    return (
        <div style={datoStyle}>
            <span style={datoEtiquetaStyle}>
                {etiqueta}
            </span>
            <strong style={datoValorStyle}>
                {Math.round(
                    valor
                ).toLocaleString(
                    "es-MX",
                    {
                        maximumFractionDigits: 0,
                    }
                )}
            </strong>
        </div>
    );
}

const fondoStyle = {
    position: "fixed",
    inset: 0,
    zIndex: 1200,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "20px",
    background: "rgba(15, 23, 42, 0.62)",
} as const;

const modalStyle = {
    position: "relative",
    width: "min(680px, 100%)",
    maxHeight: "calc(100vh - 40px)",
    overflowY: "auto",
    padding: "22px",
    borderRadius: "16px",
    background: "#ffffff",
    boxShadow:
        "0 24px 70px rgba(15, 23, 42, 0.28)",
} as const;

const exitoOverlayStyle = {
    position: "absolute",
    inset: 0,
    zIndex: 5,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "12px",
    borderRadius: "16px",
    background: "rgba(220, 252, 231, 0.92)",
} as const;

const exitoCheckStyle = {
    width: "72px",
    height: "72px",
    borderRadius: "999px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#16a34a",
    color: "#ffffff",
    fontSize: "40px",
    fontWeight: 900,
    lineHeight: 1,
} as const;

const exitoTextStyle = {
    color: "#166534",
    fontSize: "18px",
    fontWeight: 800,
} as const;

const encabezadoStyle = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: "16px",
} as const;

const etiquetaStyle = {
    display: "inline-block",
    marginBottom: "5px",
    color: "#2563eb",
    fontSize: "12px",
    fontWeight: 800,
    textTransform: "uppercase",
    letterSpacing: "0.06em",
} as const;

const tituloStyle = {
    margin: 0,
    color: "#17335f",
    fontSize: "24px",
} as const;

const descripcionStyle = {
    margin: "5px 0 0",
    color: "#64748b",
} as const;

const cerrarStyle = {
    width: "36px",
    height: "36px",
    border: "none",
    borderRadius: "9px",
    background: "#f1f5f9",
    color: "#475569",
    fontSize: "25px",
    lineHeight: 1,
    cursor: "pointer",
} as const;

const resumenStyle = {
    display: "grid",

    gridTemplateColumns:
        "repeat(5, minmax(0, 1fr))",

    gap: "10px",
    width: "100%",
    marginTop: "20px",
} as const;

const datoStyle = {
    minWidth: 0,
    padding: "12px",

    border: "1px solid #dbe3ee",
    borderRadius: "10px",

    background: "#f8fafc",
} as const;

const datoEtiquetaStyle = {
    display: "block",
    color: "#64748b",
    fontSize: "12px",
} as const;

const datoValorStyle = {
    display: "block",
    marginTop: "5px",
    color: "#17335f",
    fontSize: "20px",
} as const;

const consultandoStyle = {
    marginTop: "18px",
    padding: "15px",
    borderRadius: "10px",
    background: "#eff6ff",
    color: "#1d4ed8",
    fontWeight: 700,
} as const;

const kitSobranteStyle = {
    marginTop: "14px",
    padding: "12px 14px",
    borderRadius: "10px",
    border: "1px solid #dbe3ee",
    background: "#f8fafc",
    display: "flex",
    flexDirection: "column",
    gap: "3px",
} as const;

const kitSobranteLabelStyle = {
    color: "#64748b",
    fontSize: "12px",
    fontWeight: 600,
} as const;

const kitSobranteValorStyle = {
    color: "#17335f",
    fontSize: "16px",
    fontWeight: 800,
} as const;

const noDisponibleStyle = {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
    marginTop: "18px",
    padding: "16px",
    border: "1px solid #f59e0b",
    borderRadius: "10px",
    background: "#fffbeb",
    color: "#92400e",
} as const;

const omitidoStyle = {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
    marginTop: "18px",
    padding: "16px",
    border: "1px solid #475569",
    borderRadius: "10px",
    background: "#e2e8f0",
    color: "#1e293b",
} as const;

const formularioStyle = {
    marginTop: "18px",
} as const;

const labelStyle = {
    display: "block",
    marginBottom: "7px",
    color: "#334155",
    fontWeight: 700,
} as const;

const entradaGrupoStyle = {
    display: "flex",
    width: "100%",
    gap: "10px",
    alignItems: "stretch",
    flexWrap: "wrap",
} as const;

const inputStyle = {
    flex: "1 1 300px",
    minWidth: 0,
    minHeight: "48px",
    padding: "0 13px",
    border: "2px solid #2563eb",
    borderRadius: "9px",
    fontSize: "16px",
    outline: "none",
    boxSizing: "border-box",
} as const;



const resultadoStyle = {
    marginTop: "15px",
    padding: "13px",
    borderRadius: "9px",
    background: "#dcfce7",
    color: "#166534",
} as const;

const errorStyle = {
    marginTop: "15px",
    padding: "13px",
    borderRadius: "9px",
    background: "#fee2e2",
    color: "#991b1b",
} as const;

const pieStyle = {
    display: "flex",
    justifyContent: "flex-end",
    marginTop: "20px",
    paddingTop: "16px",
    borderTop: "1px solid #e2e8f0",
} as const;

const botonCerrarStyle = {
    minHeight: "40px",
    padding: "0 18px",
    border: "1px solid #cbd5e1",
    borderRadius: "9px",
    background: "#ffffff",
    color: "#334155",
    fontWeight: 700,
    cursor: "pointer",
} as const;

const botonEnviarStyle = {
    flex: "0 0 auto",
    minWidth: "175px",
    minHeight: "48px",
    padding: "0 18px",
    border: "none",
    borderRadius: "9px",
    background: "#2563eb",
    color: "#ffffff",
    fontWeight: 800,
} as const;

const porRecibirStyle = {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
    marginTop: "18px",
    padding: "16px",
    border: "1px solid #3b82f6",
    borderRadius: "10px",
    background: "#eff6ff",
    color: "#1d4ed8",
} as const;

const botonAgotadoStyle = {
    alignSelf: "flex-start",
    minHeight: "42px",
    marginTop: "8px",
    padding: "0 16px",
    border: "none",
    borderRadius: "8px",
    background: "#c2410c",
    color: "#ffffff",
    fontWeight: 800,
} as const;

const serialesSeccionStyle = {
    marginTop: "18px",
    paddingTop: "15px",
    borderTop: "1px solid #e2e8f0",
} as const;

const serialesEncabezadoStyle = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "10px",
    marginBottom: "10px",
} as const;

const serialesTituloStyle = {
    margin: 0,
    color: "#17335f",
    fontSize: "15px",
} as const;

const serialesContadorStyle = {
    minWidth: "26px",
    padding: "3px 8px",
    borderRadius: "999px",
    background: "#dbeafe",
    color: "#1d4ed8",
    fontSize: "12px",
    fontWeight: 800,
    textAlign: "center",
} as const;

const listaSerialesStyle = {
    display: "flex",
    flexDirection: "column",
    gap: "7px",
    maxHeight: "220px",
    overflowY: "auto",
} as const;

const filaSerialStyle = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "14px",
    padding: "10px 12px",
    border: "1px solid #dbe3ee",
    borderRadius: "9px",
    background: "#f8fafc",
} as const;

const serialInfoStyle = {
    display: "flex",
    flexDirection: "column",
    gap: "2px",
    minWidth: 0,
} as const;

const serialCodigoStyle = {
    overflow: "hidden",
    color: "#17335f",
    fontSize: "13px",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
} as const;

const serialFechaStyle = {
    color: "#64748b",
    fontSize: "11px",
} as const;

const totalSerialesStyle = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: "9px",
    padding: "10px 12px",
    borderRadius: "9px",
    background: "#eff6ff",
    color: "#17335f",
    fontSize: "13px",
} as const;

const mensajeSerialesStyle = {
    padding: "12px",
    borderRadius: "9px",
    background: "#f8fafc",
    color: "#64748b",
    fontSize: "13px",
} as const;

const kitsAnteriorStyle = {
    padding: "8px 10px",
    borderRadius: "8px",
    background: "#f1f5f9",
    border: "1px dashed #cbd5e1",
    marginTop: "8px",
    display: "flex",
    flexDirection: "column",
    gap: "3px",
} as const;

const kitsAnteriorEtiquetaStyle = {
    color: "#94a3b8",
    fontSize: "11px",
    fontWeight: 600,
    letterSpacing: "0.5px",
} as const;

const kitsAnteriorValorStyle = {
    color: "#64748b",
    fontSize: "15px",
    fontWeight: 700,
} as const;

const errorSerialesStyle = {
    padding: "12px",
    borderRadius: "9px",
    background: "#fee2e2",
    color: "#991b1b",
    fontSize: "13px",
} as const;

const detalleCantidadesStyle = {
    display: "grid",

    gridTemplateColumns:
        "repeat(3, minmax(58px, auto))",

    alignItems: "center",
    gap: "16px",
} as const;

const cantidadDetalleStyle = {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",
    gap: "2px",
} as const;

const cantidadEtiquetaStyle = {
    color: "#64748b",
    fontSize: "11px",
    fontWeight: 600,
} as const;

const aplicadoValorStyle = {
    color: "#166534",
    fontSize: "14px",
} as const;

const excedenteValorStyle = {
    color: "#c2410c",
    fontSize: "14px",
} as const;

const cantidadCeroStyle = {
    color: "#94a3b8",
    fontSize: "14px",
} as const;

const botonPasarSiguienteStyle = {
    alignSelf: "flex-start",
    minHeight: "42px",
    padding: "0 16px",

    border: "1px solid #c2410c",
    borderRadius: "8px",

    background: "#ffffff",
    color: "#c2410c",

    fontWeight: 800,
} as const;

const botonDeshacerStyle = {
    alignSelf: "flex-start",
    minHeight: "42px",
    padding: "0 16px",

    border: "1px solid #b91c1c",
    borderRadius: "8px",

    background: "#ffffff",
    color: "#b91c1c",

    fontWeight: 800,
} as const;