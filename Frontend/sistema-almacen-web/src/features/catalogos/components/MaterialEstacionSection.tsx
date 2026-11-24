import {
    useRef,
    useState,
} from "react";

import {
    importarEstacionesMateriales,
} from "../../../services/materialStationImportService";

import type {
    ResultadoImportacionEstaciones,
} from "../../../services/materialStationImportService";

export function MaterialEstacionSection() {

    const [
        archivo,
        setArchivo,
    ] = useState<File | null>(null);

    const [
        cargando,
        setCargando,
    ] = useState(false);

    const [
        mensaje,
        setMensaje,
    ] = useState("");

    const [
        resultado,
        setResultado,
    ] = useState<
        ResultadoImportacionEstaciones | null
    >(null);

    const [
        error,
        setError,
    ] = useState("");

    const inputRef =
        useRef<HTMLInputElement>(null);

    const seleccionarArchivo = (
        evento: React.ChangeEvent<HTMLInputElement>
    ) => {
        const seleccionado =
            evento.target.files?.[0] ?? null;

        setArchivo(seleccionado);

        setMensaje("");

        setError("");

        setResultado(null);
    };

    const importar = async () => {
        if (!archivo) {
            setError(
                "Selecciona un archivo Excel (.xlsx)."
            );

            return;
        }

        setCargando(true);

        setError("");

        setMensaje("");

        setResultado(null);

        try {
            const respuesta =
                await importarEstacionesMateriales({
                    archivo,
                });

            setMensaje(respuesta.mensaje);

            setResultado(respuesta.resultado);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "No fue posible importar las estaciones."
            );
        } finally {
            setCargando(false);
        }
    };

    return (
        <div>
            <h2 style={tituloStyle}>
                Relación Material ↔ Estación
            </h2>

            <p style={subtituloStyle}>
                Importa un archivo Excel para asignar la
                estación de cada material del BOM. El
                archivo debe incluir las columnas
                PRODUCTNUMBER, MATERIALNUMBER y ESTACION
                (opcional: STDPACK, CUSTDSG1, CUSTDSG2,
                INTDSG).
            </p>

            <div style={tarjetaStyle}>
                <label style={labelStyle}>
                    Archivo de estaciones (.xlsx)
                </label>

                <input
                    ref={inputRef}
                    type="file"
                    accept=".xlsx"
                    onChange={seleccionarArchivo}
                    style={inputFileStyle}
                />

                {archivo && (
                    <p style={nombreArchivoStyle}>
                        {archivo.name}
                    </p>
                )}

                <div style={accionesStyle}>
                    <button
                        type="button"
                        onClick={() => {
                            void importar();
                        }}
                        disabled={cargando || !archivo}
                        style={{
                            ...botonStyle,
                            opacity:
                                cargando || !archivo
                                    ? 0.6
                                    : 1,
                            cursor:
                                cargando || !archivo
                                    ? "not-allowed"
                                    : "pointer",
                        }}
                    >
                        {cargando
                            ? "Importando..."
                            : "Importar relación"}
                    </button>
                </div>

                {mensaje && (
                    <p style={exitoStyle}>
                        {mensaje}
                    </p>
                )}

                {error && (
                    <p style={errorStyle}>
                        {error}
                    </p>
                )}
            </div>

            {resultado && (
                <div style={tarjetaStyle}>
                    <h3 style={resumenTituloStyle}>
                        Resultado de la importación
                    </h3>

                    <div style={resumenGridStyle}>
                        <ResumenItem
                            etiqueta="Total filas"
                            valor={resultado.totalFilas}
                        />

                        <ResumenItem
                            etiqueta="Correctas"
                            valor={resultado.filasCorrectas}
                        />

                        <ResumenItem
                            etiqueta="Sin estación"
                            valor={resultado.filasSinEstacion}
                        />

                        <ResumenItem
                            etiqueta="Con error"
                            valor={resultado.filasConError}
                        />

                        <ResumenItem
                            etiqueta="Asignaciones"
                            valor={
                                resultado.asignacionesRealizadas
                            }
                        />

                        <ResumenItem
                            etiqueta="Actualizadas"
                            valor={
                                resultado.asignacionesActualizadas
                            }
                        />
                    </div>

                    {resultado.errores.length > 0 && (
                        <div style={erroresStyle}>
                            <h4>
                                Detalle de errores
                            </h4>

                            {resultado.errores.map(
                                (item, indice) => (
                                    <p
                                        key={indice}
                                        style={
                                            errorItemStyle
                                        }
                                    >
                                        Fila {item.numeroFila}
                                        {" · "}
                                        {item.numeroArnes}
                                        {" · "}
                                        {item.numeroMaterial}
                                        {" · "}
                                        {item.estacion}
                                        {": "}
                                        {item.mensaje}
                                    </p>
                                )
                            )}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

function ResumenItem({
    etiqueta,
    valor,
}: {
    etiqueta: string;
    valor: number;
}) {
    return (
        <div style={resumenItemStyle}>
            <span style={resumenValorStyle}>
                {valor}
            </span>

            <span style={resumenEtiquetaStyle}>
                {etiqueta}
            </span>
        </div>
    );
}

const tituloStyle = {
    marginBottom: "16px",
    color: "#102957",
};

const subtituloStyle = {
    color: "#64748b",
    marginBottom: "24px",
};

const tarjetaStyle = {
    border: "1px solid #e2e8f0",
    borderRadius: "12px",
    padding: "20px",
    marginBottom: "24px",
    background: "#ffffff",
};

const labelStyle = {
    display: "block",
    fontWeight: 600,
    color: "#102957",
    marginBottom: "8px",
};

const inputFileStyle = {
    display: "block",
};

const nombreArchivoStyle = {
    marginTop: "8px",
    color: "#64748b",
    fontSize: "0.9rem",
};

const accionesStyle = {
    marginTop: "16px",
    display: "flex",
    gap: "12px",
    flexWrap: "wrap" as const,
};

const botonStyle = {
    background: "#102957",
    color: "#ffffff",
    border: "none",
    borderRadius: "8px",
    padding: "10px 16px",
    cursor: "pointer",
};

const exitoStyle = {
    marginTop: "16px",
    color: "#15803d",
    fontWeight: 600,
};

const errorStyle = {
    marginTop: "16px",
    color: "#dc2626",
    fontWeight: 600,
};

const resumenTituloStyle = {
    marginBottom: "16px",
    color: "#102957",
};

const resumenGridStyle = {
    display: "grid",
    gap: "12px",
    gridTemplateColumns:
        "repeat(auto-fit,minmax(120px,1fr))",
};

const resumenItemStyle = {
    border: "1px solid #e2e8f0",
    borderRadius: "10px",
    padding: "12px",
    textAlign: "center" as const,
};

const resumenValorStyle = {
    display: "block",
    fontSize: "1.6rem",
    fontWeight: 700,
    color: "#102957",
};

const resumenEtiquetaStyle = {
    display: "block",
    fontSize: "0.8rem",
    color: "#64748b",
    marginTop: "4px",
};

const erroresStyle = {
    marginTop: "20px",
};

const errorItemStyle = {
    color: "#dc2626",
    fontSize: "0.85rem",
    marginBottom: "6px",
};