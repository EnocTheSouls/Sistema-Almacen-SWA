import type {
    FormEvent,
} from "react";

import type {
    MaterialCatalogo,
} from "../../../types/material";

import type {
    FormularioMaterial,
} from "../types/materiales.types";

interface MaterialFormModalProps {
    materialEnEdicion:
    MaterialCatalogo | null;

    formulario:
    FormularioMaterial;

    guardando: boolean;
    error: string;

    onFormularioChange: (
        formulario: FormularioMaterial
    ) => void;

    onCerrar: () => void;

    onSubmit: (
        event: FormEvent<HTMLFormElement>
    ) => void;

    onEscanear: () => void;
}

// Formulario para registrar o modificar materiales.
export function MaterialFormModal({
    materialEnEdicion,
    formulario,
    guardando,
    error,
    onFormularioChange,
    onCerrar,
    onSubmit,
    onEscanear,
}: MaterialFormModalProps) {
    const actualizarCampo = <
        Campo extends keyof FormularioMaterial,
    >(
        campo: Campo,
        valor: FormularioMaterial[Campo]
    ) => {
        onFormularioChange({
            ...formulario,
            [campo]: valor,
        });
    };

    return (
        <div style={modalOverlayStyle}>
            <section style={modalStyle}>
                <div style={modalHeaderStyle}>
                    <div>
                        <h2 style={modalTitleStyle}>
                            {materialEnEdicion
                                ? "Modificar material"
                                : "Nuevo material"}
                        </h2>

                        <p style={modalDescriptionStyle}>
                            {materialEnEdicion
                                ? "Modifica los datos del material seleccionado."
                                : "Registra manualmente un material para realizar pruebas."}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onCerrar}
                        disabled={guardando}
                        aria-label="Cerrar"
                        style={closeButtonStyle}
                    >
                        ×
                    </button>
                </div>

                <form onSubmit={onSubmit}>
                    <div style={formGridStyle}>
                        <div style={formGroupFullStyle}>
                            <label
                                htmlFor="numeroParte"
                                style={labelStyle}
                            >
                                Número de parte *
                            </label>

                            <input
                                id="numeroParte"
                                type="text"
                                value={
                                    formulario
                                        .numeroParteMaterial
                                }
                                onChange={(event) => {
                                    actualizarCampo(
                                        "numeroParteMaterial",
                                        event.target.value
                                    );
                                }}
                                maxLength={100}
                                autoFocus
                                disabled={guardando}
                                placeholder="Ejemplo: 68422541AA"
                                style={inputStyle}
                            />
                        </div>

                        <div style={formGroupFullStyle}>
                            <label
                                htmlFor="descripcion"
                                style={labelStyle}
                            >
                                Descripción *
                            </label>

                            <textarea
                                id="descripcion"
                                value={
                                    formulario.descripcion
                                }
                                onChange={(event) => {
                                    actualizarCampo(
                                        "descripcion",
                                        event.target.value
                                    );
                                }}
                                maxLength={255}
                                disabled={guardando}
                                placeholder="Descripción del material"
                                style={textareaStyle}
                            />

                            <small style={helpTextStyle}>
                                {formulario.descripcion.length}
                                /255 caracteres
                            </small>
                        </div>

                        <div style={formGroupStyle}>
                            <label
                                htmlFor="genericCodeForm"
                                style={labelStyle}
                            >
                                Generic Code *
                            </label>

                            <select
                                id="genericCodeForm"
                                value={
                                    formulario.genericCode
                                }
                                onChange={(event) => {
                                    actualizarCampo(
                                        "genericCode",
                                        event.target.value
                                    );
                                }}
                                disabled={guardando}
                                style={inputStyle}
                            >
                                <option value="">
                                    Seleccionar
                                </option>

                                <option value="C">
                                    C
                                </option>

                                <option value="P">
                                    P
                                </option>

                                <option value="S">
                                    S
                                </option>

                                <option value="W">
                                    W
                                </option>
                            </select>
                        </div>

                        <div style={formGroupStyle}>
                            <label
                                htmlFor="unidadMedida"
                                style={labelStyle}
                            >
                                Unidad de medida
                            </label>

                            <select
                                id="unidadMedida"
                                value={
                                    formulario.unidadMedida
                                }
                                onChange={(event) => {
                                    actualizarCampo(
                                        "unidadMedida",
                                        event.target.value
                                    );
                                }}
                                disabled={guardando}
                                style={inputStyle}
                            >
                                <option value="">
                                    Sin especificar
                                </option>

                                <option value="PZA">
                                    PZA
                                </option>

                                <option value="M">
                                    M
                                </option>

                                <option value="KG">
                                    KG
                                </option>

                                <option value="KIT">
                                    KIT
                                </option>

                                <option value="ROLLO">
                                    ROLLO
                                </option>
                            </select>
                        </div>

                        <div style={formGroupStyle}>
                            <label
                                htmlFor="tipoEmpaque"
                                style={labelStyle}
                            >
                                Tipo de empaque
                            </label>

                            <select
                                id="tipoEmpaque"
                                value={
                                    formulario.tipoEmpaque
                                }
                                onChange={(event) => {
                                    const valor =
                                        event.target.value;

                                    onFormularioChange({
                                        ...formulario,
                                        tipoEmpaque: valor,
                                        stdPack: valor
                                            ? formulario.stdPack
                                            : "",
                                    });
                                }}
                                disabled={guardando}
                                style={inputStyle}
                            >
                                <option value="">
                                    Sin especificar
                                </option>

                                <option value="CAJA">
                                    Caja
                                </option>

                                <option value="BOLSA">
                                    Bolsa
                                </option>

                                <option value="ROLLO">
                                    Rollo
                                </option>
                            </select>
                        </div>

                        <div style={formGroupStyle}>
                            <label
                                htmlFor="stdPack"
                                style={labelStyle}
                            >
                                STD Pack
                            </label>

                            <input
                                id="stdPack"
                                type="number"
                                min="0.0001"
                                step="0.0001"
                                value={formulario.stdPack}
                                onChange={(event) => {
                                    actualizarCampo(
                                        "stdPack",
                                        event.target.value
                                    );
                                }}
                                disabled={
                                    guardando ||
                                    !formulario.tipoEmpaque
                                }
                                placeholder={
                                    formulario.tipoEmpaque
                                        ? "Cantidad por empaque"
                                        : "Selecciona un empaque"
                                }
                                style={{
                                    ...inputStyle,
                                    background:
                                        formulario.tipoEmpaque
                                            ? "#ffffff"
                                            : "#f1f5f9",
                                }}
                            />
                        </div>

                        <div style={formGroupStyle}>
                            <label
                                htmlFor="codigoBarras"
                                style={labelStyle}
                            >
                                Escanear código
                            </label>

                            <div style={scanFieldStyle}>
                                <input
                                    id="codigoBarras"
                                    type="text"
                                    value={
                                        formulario.codigoBarras
                                    }
                                    disabled
                                    style={disabledInputStyle}
                                />

                                <button
                                    type="button"
                                    onClick={onEscanear}
                                    disabled={guardando}
                                    style={scanButtonStyle}
                                >
                                    Escanear
                                </button>
                            </div>
                        </div>
                    </div>

                    {error && (
                        <div style={errorStyle}>
                            {error}
                        </div>
                    )}

                    <div style={modalActionsStyle}>
                        <button
                            type="button"
                            onClick={onCerrar}
                            disabled={guardando}
                            style={secondaryButtonStyle}
                        >
                            Cancelar
                        </button>

                        <button
                            type="submit"
                            disabled={guardando}
                            style={{
                                ...primaryButtonStyle,
                                opacity:
                                    guardando
                                        ? 0.65
                                        : 1,
                                cursor:
                                    guardando
                                        ? "not-allowed"
                                        : "pointer",
                            }}
                        >
                            {guardando
                                ? "Guardando..."
                                : materialEnEdicion
                                    ? "Guardar cambios"
                                    : "Guardar material"}
                        </button>
                    </div>
                </form>
            </section>
        </div>
    );
}

const modalOverlayStyle = {
    position: "fixed" as const,
    inset: 0,
    zIndex: 2000,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "24px",
    background:
        "rgba(15, 23, 42, 0.62)",
};

const modalStyle = {
    width: "100%",
    maxWidth: "720px",
    maxHeight: "92vh",
    overflowY: "auto" as const,
    padding: "28px",
    boxSizing: "border-box" as const,
    borderRadius: "16px",
    background: "#ffffff",
    boxShadow:
        "0 25px 70px rgba(15, 23, 42, 0.35)",
};

const modalHeaderStyle = {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: "20px",
    marginBottom: "22px",
};

const modalTitleStyle = {
    margin: 0,
    color: "#102957",
    fontSize: "24px",
};

const modalDescriptionStyle = {
    margin: "7px 0 0",
    color: "#64748b",
    fontSize: "14px",
    lineHeight: 1.5,
};

const closeButtonStyle = {
    width: "38px",
    height: "38px",
    flexShrink: 0,
    padding: 0,
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    background: "#ffffff",
    color: "#475569",
    fontSize: "24px",
    cursor: "pointer",
};

const formGridStyle = {
    display: "grid",
    gridTemplateColumns:
        "repeat(auto-fit, minmax(min(100%, 240px), 1fr))",
    width: "100%",
    minWidth: 0,
    gap: "16px",
};

const formGroupStyle = {
    display: "flex",
    flexDirection: "column" as const,
    gap: "7px",
};

const formGroupFullStyle = {
    ...formGroupStyle,
    gridColumn: "1 / -1",
};

const labelStyle = {
    color: "#17335f",
    fontSize: "13px",
    fontWeight: "700",
};

const inputStyle = {
    width: "100%",
    minHeight: "43px",
    boxSizing: "border-box" as const,
    padding: "9px 12px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    background: "#ffffff",
    color: "#102957",
    fontFamily: "inherit",
    fontSize: "14px",
    outline: "none",
};

const textareaStyle = {
    ...inputStyle,
    minHeight: "90px",
    resize: "vertical" as const,
};

const helpTextStyle = {
    color: "#64748b",
    fontSize: "12px",
};

const scanFieldStyle = {
    display: "grid",
    gridTemplateColumns:
        "minmax(0, 1fr) auto",
    gap: "8px",
};

const disabledInputStyle = {
    ...inputStyle,
    background: "#f1f5f9",
    color: "#64748b",
    cursor: "not-allowed",
};

const scanButtonStyle = {
    minHeight: "43px",
    padding: "9px 15px",
    border: "1px solid #93c5fd",
    borderRadius: "8px",
    background: "#eff6ff",
    color: "#1d4ed8",
    fontSize: "13px",
    fontWeight: "700",
    whiteSpace: "nowrap" as const,
    cursor: "pointer",
};

const errorStyle = {
    marginTop: "18px",
    marginBottom: "16px",
    padding: "14px 16px",
    border: "1px solid #fecaca",
    borderRadius: "10px",
    background: "#fef2f2",
    color: "#991b1b",
    fontSize: "14px",
};

const modalActionsStyle = {
    display: "flex",
    justifyContent: "flex-end",
    gap: "10px",
    marginTop: "24px",
};

const primaryButtonStyle = {
    minHeight: "43px",
    padding: "10px 18px",
    border: "none",
    borderRadius: "9px",
    background: "#1c4e9c",
    color: "#ffffff",
    fontSize: "14px",
    fontWeight: "700",
    cursor: "pointer",
};

const secondaryButtonStyle = {
    minHeight: "43px",
    padding: "10px 17px",
    border: "1px solid #cbd5e1",
    borderRadius: "9px",
    background: "#ffffff",
    color: "#334155",
    fontSize: "14px",
    fontWeight: "700",
    cursor: "pointer",
};