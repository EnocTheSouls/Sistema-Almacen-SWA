import type {
    FormEvent,
} from "react";

import type {
    ResultadoImportacionMaterialKit,
} from "../../../services/materialKitService";

import {
    errorStyle,
    formGroupFullStyle,
    helpTextStyle,
    importDetailsErrorStyle,
    importDetailsSummaryStyle,
    importKitsButtonStyle,
    importMessageStyle,
    importResultStyle,
    importResultTitleStyle,
    importSummaryStyle,
    importTableCellStyle,
    importTableContainerStyle,
    importTableHeaderStyle,
    importTableStyle,
    inputStyle,
    labelStyle,
    modalActionsStyle,
    modalCloseStyle,
    modalDescriptionStyle,
    modalHeaderStyle,
    modalOverlayStyle,
    modalStyle,
    modalTitleStyle,
    secondaryButtonStyle,
    selectedFileStyle,
    successImportStyle,
} from "../styles/surtidoMrp.styles";

interface ImportarPicsModalProps {
    abierto: boolean;
    archivo: File | null;
    importando: boolean;
    mensaje: string;
    error: string;

    resultado:
        ResultadoImportacionMaterialKit | null;

    onArchivoChange: (
        archivo: File | null
    ) => void;

    onCerrar: () => void;

    onImportar: (
        event: FormEvent<HTMLFormElement>
    ) => void;
}

// Muestra y controla el formulario visual
// utilizado para importar el reporte PICS.
export function ImportarPicsModal({
    abierto,
    archivo,
    importando,
    mensaje,
    error,
    resultado,
    onArchivoChange,
    onCerrar,
    onImportar,
}: ImportarPicsModalProps) {
    if (!abierto) {
        return null;
    }

    return (
        <div
            style={modalOverlayStyle}
            role="presentation"
            onMouseDown={(event) => {
                if (
                    event.target ===
                    event.currentTarget &&
                    !importando
                ) {
                    onCerrar();
                }
            }}
        >
            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="importarPicsTitulo"
                style={modalStyle}
                onMouseDown={(event) => {
                    event.stopPropagation();
                }}
            >
                <header style={modalHeaderStyle}>
                    <div>
                        <h2
                            id="importarPicsTitulo"
                            style={modalTitleStyle}
                        >
                            Importar PICS
                        </h2>

                        <p style={modalDescriptionStyle}>
                            Importa el reporte PICSFR010
                            con seriales, materiales,
                            cantidades y estados de
                            recepción.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onCerrar}
                        disabled={importando}
                        aria-label="Cerrar"
                        style={{
                            ...modalCloseStyle,

                            cursor:
                                importando
                                    ? "not-allowed"
                                    : "pointer",

                            opacity:
                                importando
                                    ? 0.55
                                    : 1,
                        }}
                    >
                        ×
                    </button>
                </header>

                <form onSubmit={onImportar}>
                    <div style={formGroupFullStyle}>
                        <label
                            htmlFor="archivoPICS"
                            style={labelStyle}
                        >
                            Archivo PICSFR010 *
                        </label>

                        <input
                            id="archivoPICS"
                            type="file"
                            accept=".xlsx"
                            disabled={importando}
                            style={inputStyle}
                            onChange={(event) => {
                                const archivoSeleccionado =
                                    event.target
                                        .files?.[0] ??
                                    null;

                                onArchivoChange(
                                    archivoSeleccionado
                                );
                            }}
                        />

                        <small style={helpTextStyle}>
                            El archivo debe contener
                            PICSFR010 o PICSFR010_1.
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
                        <div
                            style={errorStyle}
                            role="alert"
                        >
                            {error}
                        </div>
                    )}

                    {importando && (
                        <div style={importMessageStyle}>
                            Importando PICS. No cierres
                            esta ventana.
                        </div>
                    )}

                    {mensaje && (
                        <div style={successImportStyle}>
                            {mensaje}
                        </div>
                    )}

                    {resultado && (
                        <div style={importResultStyle}>
                            <h3
                                style={
                                    importResultTitleStyle
                                }
                            >
                                Resultado de la importación
                            </h3>

                            <div style={importSummaryStyle}>
                                <span>
                                    Total:{" "}
                                    <strong>
                                        {
                                            resultado
                                                .totalFilas
                                        }
                                    </strong>
                                </span>

                                <span>
                                    Correctas:{" "}
                                    <strong>
                                        {
                                            resultado
                                                .filasCorrectas
                                        }
                                    </strong>
                                </span>

                                <span>
                                    Errores:{" "}
                                    <strong>
                                        {
                                            resultado
                                                .filasConError
                                        }
                                    </strong>
                                </span>

                                <span>
                                    Creados:{" "}
                                    <strong>
                                        {
                                            resultado
                                                .kitsCreados
                                        }
                                    </strong>
                                </span>

                                <span>
                                    Actualizados:{" "}
                                    <strong>
                                        {
                                            resultado
                                                .kitsActualizados
                                        }
                                    </strong>
                                </span>

                                <span>
                                    Sin cambios:{" "}
                                    <strong>
                                        {
                                            resultado
                                                .kitsSinCambios
                                        }
                                    </strong>
                                </span>
                            </div>

                            {resultado.errores.length > 0 && (
                                <details
                                    style={
                                        importDetailsErrorStyle
                                    }
                                >
                                    <summary
                                        style={
                                            importDetailsSummaryStyle
                                        }
                                    >
                                        Ver errores (
                                        {
                                            resultado
                                                .errores.length
                                        }
                                        )
                                    </summary>

                                    <div
                                        style={
                                            importTableContainerStyle
                                        }
                                    >
                                        <table
                                            style={
                                                importTableStyle
                                            }
                                        >
                                            <thead>
                                                <tr>
                                                    <th
                                                        style={
                                                            importTableHeaderStyle
                                                        }
                                                    >
                                                        Hoja
                                                    </th>

                                                    <th
                                                        style={
                                                            importTableHeaderStyle
                                                        }
                                                    >
                                                        Fila
                                                    </th>

                                                    <th
                                                        style={
                                                            importTableHeaderStyle
                                                        }
                                                    >
                                                        Error
                                                    </th>
                                                </tr>
                                            </thead>

                                            <tbody>
                                                {resultado.errores.map(
                                                    (
                                                        errorFila,
                                                        indice
                                                    ) => (
                                                        <tr
                                                            key={
                                                                `${errorFila.hoja}-` +
                                                                `${errorFila.numeroFila}-` +
                                                                `${indice}`
                                                            }
                                                        >
                                                            <td
                                                                style={
                                                                    importTableCellStyle
                                                                }
                                                            >
                                                                {
                                                                    errorFila
                                                                        .hoja
                                                                }
                                                            </td>

                                                            <td
                                                                style={
                                                                    importTableCellStyle
                                                                }
                                                            >
                                                                {
                                                                    errorFila
                                                                        .numeroFila
                                                                }
                                                            </td>

                                                            <td
                                                                style={
                                                                    importTableCellStyle
                                                                }
                                                            >
                                                                {
                                                                    errorFila
                                                                        .mensaje
                                                                }
                                                            </td>
                                                        </tr>
                                                    )
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </details>
                            )}
                        </div>
                    )}

                    <div style={modalActionsStyle}>
                        <button
                            type="button"
                            onClick={onCerrar}
                            disabled={importando}
                            style={{
                                ...secondaryButtonStyle,

                                width: "auto",

                                opacity:
                                    importando
                                        ? 0.55
                                        : 1,

                                cursor:
                                    importando
                                        ? "not-allowed"
                                        : "pointer",
                            }}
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
                                    ...importKitsButtonStyle,

                                    opacity:
                                        importando ||
                                        !archivo
                                            ? 0.55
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
                                    : "Importar PICS"}
                            </button>
                        )}
                    </div>
                </form>
            </section>
        </div>
    );
}