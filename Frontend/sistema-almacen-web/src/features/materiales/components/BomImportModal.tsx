import type {
    ChangeEvent,
    FormEvent,
} from "react";

import type {
    ResultadoImportacionBom,
} from "../../../services/bomImportService";
import {
    closeButtonStyle,
    errorStyle,
    formGroupStyle,
    helpTextStyle,
    inputStyle,
    labelStyle,
    modalActionsStyle,
    modalDescriptionStyle,
    modalHeaderStyle,
    modalOverlayStyle,
    modalStyle,
    modalTitleStyle,
    primaryButtonStyle,
    secondaryButtonStyle,
} from "../styles/materiales.styles";

interface BomImportModalProps {
    archivo: File | null;
    resultado:
    ResultadoImportacionBom | null;
    importando: boolean;
    error: string;

    onArchivoChange: (
        archivo: File | null
    ) => void;

    onCerrar: () => void;

    onSubmit: (
        event: FormEvent<HTMLFormElement>
    ) => void;
}

// Modal para seleccionar e importar
// un archivo BOM.
export function BomImportModal({
    archivo,
    resultado,
    importando,
    error,
    onArchivoChange,
    onCerrar,
    onSubmit,
}: BomImportModalProps) {
    const manejarArchivo = (
        event: ChangeEvent<HTMLInputElement>
    ) => {
        onArchivoChange(
            event.target.files?.[0] ??
            null
        );
    };

    return (
        <div style={modalOverlayStyle}>
            <section style={modalStyle}>
                <div style={modalHeaderStyle}>
                    <div>
                        <h2 style={modalTitleStyle}>
                            Importar BOM
                        </h2>

                        <p style={modalDescriptionStyle}>
                            Carga el archivo BOM.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onCerrar}
                        disabled={importando}
                        aria-label="Cerrar"
                        style={{
                            ...closeButtonStyle,
                            opacity:
                                importando
                                    ? 0.6
                                    : 1,
                        }}
                    >
                        ×
                    </button>
                </div>

                <form onSubmit={onSubmit}>
                    <div style={formGroupStyle}>
                        <label
                            htmlFor="archivoBom"
                            style={labelStyle}
                        >
                            Archivo Excel *
                        </label>

                        <input
                            id="archivoBom"
                            type="file"
                            accept=".xlsx"
                            disabled={importando}
                            style={inputStyle}
                            onChange={manejarArchivo}
                        />

                        <small style={helpTextStyle}>
                            Solo archivos con extensión
                            .xlsx
                        </small>
                    </div>

                    {archivo && (
                        <div style={selectedFileStyle}>
                            Archivo seleccionado:{" "}
                            <strong>
                                {archivo.name}
                            </strong>
                        </div>
                    )}

                    {error && (
                        <div style={errorStyle}>
                            {error}
                        </div>
                    )}

                    {resultado && (
                        <ResultadoBom
                            resultado={resultado}
                        />
                    )}

                    <div style={modalActionsStyle}>
                        <button
                            type="button"
                            onClick={onCerrar}
                            disabled={importando}
                            style={secondaryButtonStyle}
                        >
                            Cerrar
                        </button>

                        {!resultado && (
                            <button
                                type="submit"
                                disabled={
                                    importando ||
                                    !archivo
                                }
                                style={{
                                    ...primaryButtonStyle,
                                    opacity:
                                        importando ||
                                            !archivo
                                            ? 0.65
                                            : 1,
                                    cursor:
                                        importando ||
                                            !archivo
                                            ? "not-allowed"
                                            : "pointer",
                                }}
                            >
                                {importando
                                    ? "Importando..."
                                    : "Importar BOM"}
                            </button>
                        )}
                    </div>
                </form>
            </section>
        </div>
    );
}

interface ResultadoBomProps {
    resultado:
    ResultadoImportacionBom;
}

function ResultadoBom({
    resultado,
}: ResultadoBomProps) {
    return (
        <div style={importResultStyle}>
            <h3 style={resultTitleStyle}>
                Resultado de la importación
            </h3>

            <div style={summaryStyle}>
                <SummaryItem
                    label="Total"
                    value={resultado.totalFilas}
                />

                <SummaryItem
                    label="Correctas"
                    value={
                        resultado.filasCorrectas
                    }
                />

                <SummaryItem
                    label="Advertencias"
                    value={
                        resultado
                            .filasConAdvertencia
                    }
                />

                <SummaryItem
                    label="Errores"
                    value={
                        resultado.filasConError
                    }
                />
            </div>

            {resultado.errores.length > 0 && (
                <ImportDetails
                    titulo="Errores"
                    encabezado="Error"
                    registros={
                        resultado.errores
                    }
                    tipo="error"
                />
            )}

            {resultado.advertencias.length >
                0 && (
                    <ImportDetails
                        titulo="Advertencias"
                        encabezado="Advertencia"
                        registros={
                            resultado.advertencias
                        }
                        tipo="warning"
                    />
                )}
        </div>
    );
}

interface ImportRecord {
    numeroFila: number;
    mensaje: string;
}

interface ImportDetailsProps {
    titulo: string;
    encabezado: string;
    registros: ImportRecord[];
    tipo: "error" | "warning";
}

function ImportDetails({
    titulo,
    encabezado,
    registros,
    tipo,
}: ImportDetailsProps) {
    return (
        <details
            style={
                tipo === "error"
                    ? detailsErrorStyle
                    : detailsWarningStyle
            }
        >
            <summary style={detailsSummaryStyle}>
                Ver {titulo.toLowerCase()} (
                {registros.length})
            </summary>

            <div style={tableContainerStyle}>
                <table style={tableStyle}>
                    <thead>
                        <tr>
                            <th style={tableHeaderStyle}>
                                Fila
                            </th>

                            <th style={tableHeaderStyle}>
                                {encabezado}
                            </th>
                        </tr>
                    </thead>

                    <tbody>
                        {registros.map(
                            (registro, indice) => (
                                <tr
                                    key={
                                        `${registro.numeroFila}-` +
                                        `${indice}`
                                    }
                                >
                                    <td style={tableCellStyle}>
                                        {registro.numeroFila}
                                    </td>

                                    <td style={tableCellStyle}>
                                        {registro.mensaje}
                                    </td>
                                </tr>
                            )
                        )}
                    </tbody>
                </table>
            </div>
        </details>
    );
}

interface SummaryItemProps {
    label: string;
    value: number;
}

function SummaryItem({
    label,
    value,
}: SummaryItemProps) {
    return (
        <span>
            {label}:{" "}
            <strong>
                {value}
            </strong>
        </span>
    );
}




const selectedFileStyle = {
    marginTop: "18px",
    padding: "12px 14px",
    border: "1px solid #bfdbfe",
    borderRadius: "9px",
    background: "#eff6ff",
    color: "#1e40af",
    fontSize: "13px",
};



const importResultStyle = {
    marginTop: "18px",
    padding: "16px",
    border: "1px solid #cbd5e1",
    borderRadius: "10px",
    background: "#f8fafc",
};

const resultTitleStyle = {
    margin: "0 0 13px",
    color: "#102957",
    fontSize: "16px",
};

const summaryStyle = {
    display: "flex",
    flexWrap: "wrap" as const,
    gap: "10px 20px",
    color: "#334155",
    fontSize: "13px",
};

const detailsErrorStyle = {
    marginTop: "14px",
    border: "1px solid #fecaca",
    borderRadius: "9px",
    background: "#fef2f2",
    color: "#991b1b",
};

const detailsWarningStyle = {
    marginTop: "14px",
    border: "1px solid #fed7aa",
    borderRadius: "9px",
    background: "#fff7ed",
    color: "#9a3412",
};

const detailsSummaryStyle = {
    padding: "12px 14px",
    fontSize: "13px",
    fontWeight: "700",
    cursor: "pointer",
};

const tableContainerStyle = {
    maxHeight: "260px",
    overflowY: "auto" as const,
    borderTop: "1px solid #e2e8f0",
};

const tableStyle = {
    width: "100%",
    borderCollapse:
        "collapse" as const,
    background: "#ffffff",
};

const tableHeaderStyle = {
    position: "sticky" as const,
    top: 0,
    padding: "9px 10px",
    borderBottom:
        "1px solid #e2e8f0",
    background: "#f8fafc",
    color: "#334155",
    fontSize: "12px",
    textAlign: "left" as const,
};

const tableCellStyle = {
    padding: "8px 10px",
    borderBottom:
        "1px solid #e2e8f0",
    color: "#475569",
    fontSize: "12px",
    verticalAlign: "top" as const,
};
