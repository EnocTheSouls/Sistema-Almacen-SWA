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
} from "../../../services/planDiarioService";

type ModalEscaneoPlanDiarioProps = {
    abierto: boolean;

    material:
    MaterialPlanDiario | null;

    procesando: boolean;

    resultado:
    ResultadoEscaneoPlanDiario | null;

    error: string;

    onCerrar: () => void;

    onEscanear: (
        serial: string
    ) => Promise<boolean>;

    onSinKitPics: () => Promise<void>;
};

export function ModalEscaneoPlanDiario({
    abierto,
    material,
    procesando,
    resultado,
    error,
    onCerrar,
    onEscanear,
    onSinKitPics,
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
            !material ||
            procesando
        ) {
            return;
        }

        const temporizador =
            window.setTimeout(() => {
                inputRef.current?.focus();
                inputRef.current?.select();
            }, 100);

        return () => {
            window.clearTimeout(
                temporizador
            );
        };
    }, [
        abierto,
        material?.idBomDetalle,
        procesando,
    ]);

    // Evita registrar dos veces la incidencia
    // cuando React ejecuta efectos en desarrollo.
    const incidenciaRegistradaRef =
        useRef<number | null>(
            null
        );

    useEffect(() => {
        if (
            !abierto ||
            !material
        ) {
            setSerial("");
            setDisponibilidad(null);
            setErrorDisponibilidad("");

            incidenciaRegistradaRef.current =
                null;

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
                        resultadoPics.disponible
                    ) {
                        window.setTimeout(
                            () => {
                                inputRef.current
                                    ?.focus();
                            },
                            0
                        );

                        return;
                    }

                    if (
                        incidenciaRegistradaRef
                            .current ===
                        material.idBomDetalle
                    ) {
                        return;
                    }

                    incidenciaRegistradaRef.current =
                        material.idBomDetalle;

                    // Si PICS no tiene existencia,
                    // registra automáticamente la incidencia.
                    await onSinKitPics();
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
        onSinKitPics,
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
        serialCapturado: string
    ) => {
        const serialLimpio =
            serialCapturado
                .trim()
                .toUpperCase();

        if (
            !serialLimpio ||
            !material ||
            procesando ||
            enviandoRef.current ||
            !disponibilidad?.disponible
        ) {
            return;
        }

        enviandoRef.current = true;

        try {
            const exitoso =
                await onEscanear(
                    serialLimpio
                );

            if (exitoso) {
                setSerial("");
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
                            material.planDiario
                        }
                    />

                    <Dato
                        etiqueta="Consumido"
                        valor={
                            material.consumido
                        }
                    />

                    <Dato
                        etiqueta="Pendiente"
                        valor={
                            material.pendiente
                        }
                    />

                    <Dato
                        etiqueta="Restante en Linea"
                        valor={
                            material.enLinea ?? 0
                        }
                    />
                </div>



                {consultandoPics && (
                    <div
                        style={consultandoStyle}
                        role="status"
                    >
                        Consultando disponibilidad
                        en PICS...
                    </div>
                )}

                {!consultandoPics &&
                    disponibilidad
                        ?.disponible && (
                        <>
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
                                    Serial de caja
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
                                        disabled={
                                            procesando
                                        }
                                        placeholder="Escanea el serial"
                                        style={
                                            inputStyle
                                        }
                                        onChange={(event) => {
                                            const nuevoSerial =
                                                event.target.value
                                                    .toUpperCase();

                                            setSerial(
                                                nuevoSerial
                                            );

                                            if (
                                                temporizadorEscaneoRef.current !==
                                                null
                                            ) {
                                                window.clearTimeout(
                                                    temporizadorEscaneoRef.current
                                                );
                                            }

                                            if (!nuevoSerial.trim()) {
                                                temporizadorEscaneoRef.current =
                                                    null;

                                                return;
                                            }

                                            temporizadorEscaneoRef.current =
                                                window.setTimeout(() => {
                                                    temporizadorEscaneoRef.current =
                                                        null;

                                                    void procesarSerial(
                                                        nuevoSerial
                                                    );
                                                }, 250);
                                        }}
                                    />


                                </div>
                            </form>
                        </>
                    )}

                {!consultandoPics &&
                    disponibilidad &&
                    !disponibilidad.disponible && (
                        <div
                            style={
                                noDisponibleStyle
                            }
                            role="alert"
                        >
                            <strong>
                                Material no disponible
                                en PICS
                            </strong>

                            <span>
                                Se registró la incidencia
                                automáticamente para no
                                perder la trazabilidad.
                            </span>

                            <span>
                                El sistema continuará con
                                el siguiente número de
                                parte.
                            </span>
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

                <footer style={pieStyle}>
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
    gridTemplateColumns:
        "repeat(4, minmax(120px, 1fr))",
    gap: "10px",
    marginTop: "20px",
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
} as const;

const inputStyle = {
    width: "100%",
    minHeight: "48px",
    padding: "0 13px",
    border: "2px solid #2563eb",
    borderRadius: "9px",
    fontSize: "16px",
    outline: "none",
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