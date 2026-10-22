import {
    useEffect,
    useRef,
    useState,
} from "react";

import type {
    FormEvent,
} from "react";

import type {
    MaterialPlanDiario,
    ResultadoEscaneoPlanDiario,
} from "../../../services/planDiarioService";

type EscanerPlanDiarioProps = {
    material:
    MaterialPlanDiario | null;

    procesando: boolean;

    resultado:
    ResultadoEscaneoPlanDiario | null;

    error: string;

    onEscanear: (
        serial: string
    ) => Promise<boolean>;

    onSinKitPics: () => Promise<void>;
};

export function EscanerPlanDiario({
    material,
    procesando,
    resultado,
    error,
    onEscanear,
    onSinKitPics,
}: EscanerPlanDiarioProps) {
    const [
        serial,
        setSerial,
    ] = useState("");

    const inputRef =
        useRef<HTMLInputElement | null>(
            null
        );

    useEffect(() => {
        if (
            material &&
            material.pendiente > 0
        ) {
            inputRef.current?.focus();
        }
    }, [
        material,
        procesando,
    ]);

    const manejarEnvio = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        const serialLimpio =
            serial
                .trim()
                .toUpperCase();

        if (
            !serialLimpio ||
            !material ||
            procesando
        ) {
            return;
        }

        const exitoso =
            await onEscanear(
                serialLimpio
            );

        if (exitoso) {
            setSerial("");
        }

        window.setTimeout(
            () => {
                inputRef.current
                    ?.focus();
            },
            0
        );
    };

    if (!material) {
        return (
            <section style={contenedorStyle}>
                <h3 style={tituloStyle}>
                    Escaneo de Serial Kit
                </h3>

                <p style={textoStyle}>
                    Selecciona un material de
                    la tabla para comenzar.
                </p>
            </section>
        );
    }

    const completado =
        material.pendiente <= 0;

    return (
        <section style={contenedorStyle}>
            <div style={encabezadoStyle}>
                <div>
                    <h3 style={tituloStyle}>
                        Escaneo de Serial Kit
                    </h3>

                    <p style={textoStyle}>
                        Material seleccionado:{" "}
                        <strong>
                            {material.numeroParte}
                        </strong>
                    </p>

                    <p style={descripcionStyle}>
                        {material.descripcion}
                    </p>
                </div>

                <div style={resumenStyle}>
                    <Dato
                        etiqueta="Plan"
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
                </div>
            </div>

            <form
                onSubmit={manejarEnvio}
                style={formularioStyle}
            >
                <label
                    htmlFor="serial-plan-diario"
                    style={labelStyle}
                >
                    Serial de caja
                </label>

                <div style={entradaGrupoStyle}>
                    <input
                        ref={inputRef}
                        id="serial-plan-diario"
                        value={serial}
                        type="text"
                        autoComplete="off"
                        disabled={
                            procesando ||
                            completado
                        }
                        placeholder={
                            completado
                                ? "Plan diario completado"
                                : "Escanea el serial y presiona Enter"
                        }
                        style={inputStyle}
                        onChange={(event) => {
                            setSerial(
                                event.target.value
                                    .toUpperCase()
                            );
                        }}
                    />

                    <button
                        type="submit"
                        disabled={
                            procesando ||
                            completado ||
                            !serial.trim()
                        }
                        style={{
                            ...botonStyle,

                            opacity:
                                procesando ||
                                    completado ||
                                    !serial.trim()
                                    ? 0.55
                                    : 1,
                        }}
                    >
                        {procesando
                            ? "Procesando..."
                            : "Escanear"}
                    </button>
                </div>
            </form>
            <button
                type="button"
                disabled={
                    procesando ||
                    completado
                }
                onClick={() => {
                    void onSinKitPics();
                }}
                style={{
                    ...botonSinKitStyle,
                    opacity:
                        procesando ||
                            completado
                            ? 0.55
                            : 1,
                }}
            >
                No se encontró kit en PICS
            </button>

            {resultado && (
                <div
                    style={resultadoStyle}
                    role="status"
                >
                    <strong>
                        {resultado.mensaje}
                    </strong>

                    <span>
                        Consumido:{" "}
                        {resultado
                            .cantidadConsumida ??
                            0}
                    </span>

                    <span>
                        Saldo del kit:{" "}
                        {resultado
                            .cantidadRestanteKit ??
                            0}
                    </span>

                    <span>
                        Requisición:{" "}
                        {resultado
                            .numeroRequisicion ??
                            "Sin requisición"}
                    </span>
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
        </section>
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
                {valor.toLocaleString(
                    "es-MX",
                    {
                        maximumFractionDigits:
                            4,
                    }
                )}
            </strong>
        </div>
    );
}

const contenedorStyle = {
    marginTop: "20px",
    padding: "20px",
    border: "1px solid #dbe3ee",
    borderRadius: "14px",
    background: "#f8fafc",
} as const;

const encabezadoStyle = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: "20px",
    flexWrap: "wrap",
} as const;

const tituloStyle = {
    margin: 0,
    color: "#17335f",
    fontSize: "18px",
} as const;

const textoStyle = {
    margin: "8px 0 0",
    color: "#334155",
} as const;

const descripcionStyle = {
    margin: "4px 0 0",
    color: "#64748b",
    fontSize: "14px",
} as const;

const resumenStyle = {
    display: "flex",
    gap: "10px",
    flexWrap: "wrap",
} as const;

const datoStyle = {
    minWidth: "110px",
    padding: "10px 12px",
    borderRadius: "10px",
    background: "#ffffff",
    border: "1px solid #dbe3ee",
} as const;

const datoEtiquetaStyle = {
    display: "block",
    color: "#64748b",
    fontSize: "12px",
} as const;

const datoValorStyle = {
    display: "block",
    marginTop: "4px",
    color: "#17335f",
    fontSize: "18px",
} as const;

const formularioStyle = {
    marginTop: "18px",
} as const;

const labelStyle = {
    display: "block",
    marginBottom: "6px",
    fontWeight: 700,
    color: "#334155",
} as const;

const entradaGrupoStyle = {
    display: "flex",
    gap: "10px",
    flexWrap: "wrap",
} as const;

const inputStyle = {
    flex: "1 1 280px",
    minHeight: "44px",
    padding: "0 12px",
    border: "1px solid #94a3b8",
    borderRadius: "9px",
    fontSize: "16px",
    textTransform: "uppercase",
} as const;

const botonStyle = {
    minHeight: "44px",
    padding: "0 20px",
    border: "none",
    borderRadius: "9px",
    background: "#17335f",
    color: "#ffffff",
    fontWeight: 700,
    cursor: "pointer",
} as const;

const resultadoStyle = {
    display: "flex",
    gap: "14px",
    flexWrap: "wrap",
    marginTop: "14px",
    padding: "12px",
    borderRadius: "9px",
    background: "#dcfce7",
    color: "#166534",
} as const;

const errorStyle = {
    marginTop: "14px",
    padding: "12px",
    borderRadius: "9px",
    background: "#fee2e2",
    color: "#991b1b",
} as const;


const botonSinKitStyle = {
    marginTop: "12px",
    minHeight: "42px",
    padding: "0 16px",
    border: "1px solid #f59e0b",
    borderRadius: "9px",
    background: "#fffbeb",
    color: "#92400e",
    fontWeight: 700,
    cursor: "pointer",
} as const;