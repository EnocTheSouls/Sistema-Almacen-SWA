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
    obtenerSerialesSurtidos,
    type SerialSurtido,
} from "../../../services/planDiarioService";

type ModalEscaneoPlanDiarioProps = {
    abierto: boolean;

    material: MaterialPlanDiario | null;

    procesando: boolean;

    resultado: ResultadoEscaneoPlanDiario | null;

    error: string;

    puedeSolicitarOmision: boolean;

    fechaSurtido: string;

    onCerrar: () => void;

    onEscanear: (
        serial: string
    ) => Promise<boolean>;

    onSurtirTape: (
        numeroParte: string
    ) => Promise<boolean>;

    onSinKitPics: () => Promise<void>;


    onSolicitarOmision: () => Promise<void>;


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
}: ModalEscaneoPlanDiarioProps) {
    const [
        serial,
        setSerial,
    ] = useState("");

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

    const inputRef =
        useRef<HTMLInputElement | null>(
            null
        );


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
        };
    }, []);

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
            material.sinKitPics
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

    useEffect(() => {
        if (
            !abierto ||
            !material ||
            !fechaSurtido
        ) {
            setSeriales([]);
            return;
        }

        const cargarSeriales =
            async () => {
                try {
                    const datos =
                        await obtenerSerialesSurtidos(
                            material.idBomDetalle,
                            fechaSurtido
                        );

                    setSeriales(
                        datos
                    );
                } catch {
                    setSeriales([]);
                }
            };

        void cargarSeriales();
    }, [
        abierto,
        material?.idBomDetalle,
        fechaSurtido,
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

            console.log(
                "DISPONIBILIDAD",
                disponibilidad
            );

            return;
        }

        enviandoRef.current = true;

        try {
            // Oculta el resultado anterior.
            if (resultado) {
                setSerial("");
            }


            const exitoso =
                material.esTape
                    ? await onSurtirTape(
                        valorLimpio
                    )
                    : await onEscanear(
                        valorLimpio
                    );

            if (exitoso) {
                setSerial("");

                inicioCapturaRef.current =
                    null;

                ultimaCapturaRef.current =
                    null;
            }
        } finally {
            enviandoRef.current = false;

            window.setTimeout(() => {
                inputRef.current?.focus();
                inputRef.current?.select();
            }, 100);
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
                        etiqueta="Plan diario"
                        valor={
                            resultado?.planDiario ??
                            material.planDiario
                        }
                    />
                    <Dato
                        etiqueta="Entregado"
                        valor={
                            resultado?.consumido ??
                            material.consumido
                        }
                    />
                    <Dato
                        etiqueta="Restante por surtir"
                        valor={
                            resultado?.pendiente ??
                            material.pendiente
                        }
                    />

                    <Dato
                        etiqueta="Restante en línea"
                        valor={
                            resultado?.enLinea ??
                            material.enLinea ??
                            0
                        }
                    />
                </div>{seriales.length > 0 && (
                    <>
                        <h3
                            style={{
                                marginTop: "20px",
                                marginBottom: "10px",
                            }}
                        >
                            Seriales surtidos
                        </h3>

                        <table
                            style={{
                                width: "100%",
                                borderCollapse: "collapse",
                            }}
                        >
                            <tbody>
                                {seriales.map((serial) => (
                                    <tr key={serial.serialKit}>
                                        <td>
                                            {serial.serialKit}
                                        </td>

                                        <td>
                                            {serial.cantidadConsumida}
                                        </td>

                                        <td>
                                            {new Date(
                                                serial.fechaSurtido
                                            ).toLocaleDateString(
                                                "es-MX"
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </>
                )}

                {material.sinKitPics && (
                    <div
                        style={noDisponibleStyle}
                        role="status"
                    >
                        <strong>
                            Incidencia confirmada
                        </strong>

                        <span>
                            Este material fue confirmado
                            como agotado en PICS.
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

                {!material.sinKitPics &&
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
                        !materialAgotadoPics &&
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
                                    ...botonAgotadoStyle,
                                    marginTop: 0,
                                    background:
                                        "#c2410c",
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
                                    : "Solicitar pasar al siguiente"}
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
    width: "min(680px, 100%)",
    maxHeight: "calc(100vh - 40px)",
    overflowY: "auto",
    padding: "22px",
    borderRadius: "16px",
    background: "#ffffff",
    boxShadow:
        "0 24px 70px rgba(15, 23, 42, 0.28)",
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
    gridTemplateColumns: "repeat(4, 1fr)",
    gap: "10px",
    marginTop: "20px",
    width: "100%",
} as const;
const datoStyle = {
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