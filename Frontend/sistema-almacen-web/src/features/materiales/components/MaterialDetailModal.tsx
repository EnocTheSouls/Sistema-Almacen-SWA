import type {
    FormEvent,
} from "react";

import type {
    MaterialCatalogo,
} from "../../../types/material";

import type {
    Estacion,
} from "../../../types/estacion";

import type {
    MaterialEstacionRelacion,
} from "../../../services/materialEstacionRelacionService";

interface MaterialDetailModalProps {
    material: MaterialCatalogo;

    estacionesMaterial:
    MaterialEstacionRelacion[];

    estacionesDisponibles:
    Estacion[];

    puedeAdministrar: boolean;

    cargandoRelaciones: boolean;
    cargandoEstaciones: boolean;
    guardandoEstacion: boolean;

    errorRelaciones: string;
    errorCambioEstacion: string;

    mostrarAgregarEstacion: boolean;
    idEstacionNueva: number;

    onCerrar: () => void;

    onAbrirAgregarEstacion:
    () => void;

    onQuitarEstacion: (
        relacion:
            MaterialEstacionRelacion
    ) => void;

    onGuardarEstacion: (
        event:
            FormEvent<HTMLFormElement>
    ) => void;

    onEstacionNuevaChange: (
        idEstacion: number
    ) => void;

    onCancelarAgregarEstacion:
    () => void;
}

// Muestra información del material
// y sus estaciones relacionadas.
export function MaterialDetailModal({
    material,
    estacionesMaterial,
    estacionesDisponibles,
    puedeAdministrar,
    cargandoRelaciones,
    cargandoEstaciones,
    guardandoEstacion,
    errorRelaciones,
    errorCambioEstacion,
    mostrarAgregarEstacion,
    idEstacionNueva,
    onCerrar,
    onAbrirAgregarEstacion,
    onQuitarEstacion,
    onGuardarEstacion,
    onEstacionNuevaChange,
    onCancelarAgregarEstacion,
}: MaterialDetailModalProps) {
    const cierreBloqueado =
        cargandoRelaciones ||
        guardandoEstacion;

    return (
        <div
            style={modalOverlayStyle}
            onClick={() => {
                if (!cierreBloqueado) {
                    onCerrar();
                }
            }}
        >
            <section
                style={modalStyle}
                onClick={(event) => {
                    event.stopPropagation();
                }}
            >
                <div style={modalHeaderStyle}>
                    <div>
                        <h2 style={modalTitleStyle}>
                            Detalle del material
                        </h2>

                        <p
                            style={
                                modalDescriptionStyle
                            }
                        >
                            Información general y
                            estaciones relacionadas.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onCerrar}
                        disabled={cierreBloqueado}
                        aria-label="Cerrar"
                        style={{
                            ...closeButtonStyle,
                            opacity:
                                cierreBloqueado
                                    ? 0.6
                                    : 1,
                            cursor:
                                cierreBloqueado
                                    ? "not-allowed"
                                    : "pointer",
                        }}
                    >
                        ×
                    </button>
                </div>

                <div
                    style={
                        materialDetailGridStyle
                    }
                >
                    <DetailItem
                        label="Número de parte"
                        value={
                            material
                                .numeroParteMaterial
                        }
                    />

                    <DetailItem
                        label="Descripción"
                        value={
                            material.descripcion
                        }
                    />

                    <DetailItem
                        label="Generic Code"
                        value={
                            material.genericCode
                        }
                    />

                    <DetailItem
                        label="Unidad"
                        value={
                            material.unidadMedida ??
                            "N/A"
                        }
                    />
                </div>

                <div
                    style={
                        stationSectionHeaderStyle
                    }
                >
                    <h3
                        style={
                            relationsTitleStyle
                        }
                    >
                        Estaciones del material
                    </h3>

                    {puedeAdministrar && (
                        <button
                            type="button"
                            onClick={
                                onAbrirAgregarEstacion
                            }
                            disabled={
                                cargandoRelaciones ||
                                guardandoEstacion
                            }
                            style={{
                                ...primaryButtonStyle,
                                opacity:
                                    cargandoRelaciones ||
                                        guardandoEstacion
                                        ? 0.65
                                        : 1,
                                cursor:
                                    cargandoRelaciones ||
                                        guardandoEstacion
                                        ? "not-allowed"
                                        : "pointer",
                            }}
                        >
                            + Agregar estación
                        </button>
                    )}
                </div>

                {cargandoRelaciones && (
                    <div style={messageStyle}>
                        Cargando estaciones...
                    </div>
                )}

                {errorRelaciones && (
                    <div style={errorStyle}>
                        {errorRelaciones}
                    </div>
                )}

                {!cargandoRelaciones &&
                    !errorRelaciones &&
                    estacionesMaterial.length ===
                    0 && (
                        <div style={emptyStyle}>
                            Este material no tiene
                            estaciones relacionadas.
                        </div>
                    )}

                {!cargandoRelaciones &&
                    estacionesMaterial.length >
                    0 && (
                        <div
                            style={stationListStyle}
                        >
                            {estacionesMaterial.map(
                                (relacion) => (
                                    <div
                                        key={
                                            relacion
                                                .idMaterialEstacion
                                        }
                                        style={
                                            stationItemStyle
                                        }
                                    >
                                        <div>
                                            <span
                                                style={
                                                    assignedStationStyle
                                                }
                                            >
                                                {
                                                    relacion.estacion
                                                }
                                            </span>

                                            <div
                                                style={qrTextStyle}
                                            >
                                                QR:{" "}
                                                {
                                                    relacion
                                                        .contenidoQr
                                                }
                                            </div>
                                        </div>

                                        {puedeAdministrar && (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    onQuitarEstacion(
                                                        relacion
                                                    );
                                                }}
                                                disabled={
                                                    guardandoEstacion
                                                }
                                                style={{
                                                    ...deleteButtonStyle,
                                                    opacity:
                                                        guardandoEstacion
                                                            ? 0.65
                                                            : 1,
                                                    cursor:
                                                        guardandoEstacion
                                                            ? "not-allowed"
                                                            : "pointer",
                                                }}
                                            >
                                                Quitar
                                            </button>
                                        )}
                                    </div>
                                )
                            )}
                        </div>
                    )}

                {mostrarAgregarEstacion && (
                    <form
                        onSubmit={
                            onGuardarEstacion
                        }
                        style={
                            addStationFormStyle
                        }
                    >
                        <div
                            style={formGroupStyle}
                        >
                            <label
                                htmlFor="idEstacionMaterial"
                                style={labelStyle}
                            >
                                Nueva estación
                            </label>

                            <select
                                id="idEstacionMaterial"
                                value={
                                    idEstacionNueva > 0
                                        ? idEstacionNueva
                                        : ""
                                }
                                onChange={(event) => {
                                    onEstacionNuevaChange(
                                        Number(
                                            event.target.value
                                        )
                                    );
                                }}
                                disabled={
                                    cargandoEstaciones ||
                                    guardandoEstacion
                                }
                                style={inputStyle}
                            >
                                <option value="">
                                    Selecciona una
                                    estación
                                </option>

                                {estacionesDisponibles.map(
                                    (estacion) => (
                                        <option
                                            key={
                                                estacion
                                                    .idEstacion
                                            }
                                            value={
                                                estacion
                                                    .idEstacion
                                            }
                                        >
                                            {estacion.nombre}
                                        </option>
                                    )
                                )}
                            </select>
                        </div>

                        {cargandoEstaciones && (
                            <div
                                style={messageStyle}
                            >
                                Cargando estaciones...
                            </div>
                        )}

                        {errorCambioEstacion && (
                            <div style={errorStyle}>
                                {
                                    errorCambioEstacion
                                }
                            </div>
                        )}

                        <div
                            style={
                                modalActionsStyle
                            }
                        >
                            <button
                                type="button"
                                onClick={
                                    onCancelarAgregarEstacion
                                }
                                disabled={
                                    guardandoEstacion
                                }
                                style={
                                    secondaryButtonStyle
                                }
                            >
                                Cancelar
                            </button>

                            <button
                                type="submit"
                                disabled={
                                    guardandoEstacion ||
                                    cargandoEstaciones ||
                                    idEstacionNueva <= 0
                                }
                                style={{
                                    ...primaryButtonStyle,
                                    opacity:
                                        guardandoEstacion ||
                                            cargandoEstaciones ||
                                            idEstacionNueva <= 0
                                            ? 0.65
                                            : 1,
                                    cursor:
                                        guardandoEstacion ||
                                            cargandoEstaciones ||
                                            idEstacionNueva <= 0
                                            ? "not-allowed"
                                            : "pointer",
                                }}
                            >
                                {guardandoEstacion
                                    ? "Guardando..."
                                    : "Agregar estación"}
                            </button>
                        </div>
                    </form>
                )}

                <div
                    style={modalActionsStyle}
                >
                    <button
                        type="button"
                        onClick={onCerrar}
                        disabled={
                            guardandoEstacion
                        }
                        style={{
                            ...secondaryButtonStyle,
                            opacity:
                                guardandoEstacion
                                    ? 0.65
                                    : 1,
                            cursor:
                                guardandoEstacion
                                    ? "not-allowed"
                                    : "pointer",
                        }}
                    >
                        Cerrar
                    </button>
                </div>
            </section>
        </div>
    );
}

interface DetailItemProps {
    label: string;
    value: string;
}

function DetailItem({
    label,
    value,
}: DetailItemProps) {
    return (
        <div
            style={
                materialDetailItemStyle
            }
        >
            <span
                style={
                    materialDetailLabelStyle
                }
            >
                {label}
            </span>

            <strong>
                {value}
            </strong>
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

    boxSizing:
        "border-box" as const,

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

    border:
        "1px solid #cbd5e1",

    borderRadius: "8px",

    background: "#ffffff",
    color: "#475569",

    fontSize: "24px",
};

const materialDetailGridStyle = {
    display: "grid",

    gridTemplateColumns:
        "repeat(auto-fit, minmax(180px, 1fr))",

    gap: "12px",
    marginBottom: "24px",
};

const materialDetailItemStyle = {
    display: "flex",
    flexDirection:
        "column" as const,

    gap: "5px",
    padding: "13px",

    border:
        "1px solid #e2e8f0",

    borderRadius: "9px",

    background: "#f8fafc",
    color: "#102957",

    fontSize: "13px",
};

const materialDetailLabelStyle = {
    color: "#64748b",
    fontSize: "11px",
    fontWeight: "700",

    textTransform:
        "uppercase" as const,
};

const stationSectionHeaderStyle = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",

    flexWrap: "wrap" as const,

    gap: "12px",
    marginBottom: "14px",
};

const relationsTitleStyle = {
    margin: "0 0 13px",
    color: "#102957",
    fontSize: "18px",
};

const stationListStyle = {
    display: "grid",
    gap: "10px",
};

const stationItemStyle = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",

    gap: "14px",
    padding: "14px",

    border:
        "1px solid #e2e8f0",

    borderRadius: "9px",
    background: "#f8fafc",
};

const assignedStationStyle = {
    display: "inline-block",

    padding: "5px 9px",

    border:
        "1px solid #bbf7d0",

    borderRadius: "999px",

    background: "#dcfce7",
    color: "#166534",

    fontSize: "11px",
    fontWeight: "700",
};

const qrTextStyle = {
    marginTop: "7px",

    color: "#64748b",

    fontSize: "11px",
    fontFamily: "monospace",
};

const addStationFormStyle = {
    marginTop: "18px",
    padding: "16px",

    border:
        "1px solid #bfdbfe",

    borderRadius: "10px",
    background: "#eff6ff",
};

const formGroupStyle = {
    display: "flex",
    flexDirection:
        "column" as const,

    gap: "7px",
};

const labelStyle = {
    color: "#17335f",
    fontSize: "13px",
    fontWeight: "700",
};

const inputStyle = {
    width: "100%",
    minHeight: "43px",

    boxSizing:
        "border-box" as const,

    padding: "9px 12px",

    border:
        "1px solid #cbd5e1",

    borderRadius: "8px",

    background: "#ffffff",
    color: "#102957",

    fontFamily: "inherit",
    fontSize: "14px",

    outline: "none",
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

    border:
        "1px solid #cbd5e1",

    borderRadius: "9px",

    background: "#ffffff",
    color: "#334155",

    fontSize: "14px",
    fontWeight: "700",

    cursor: "pointer",
};

const deleteButtonStyle = {
    minHeight: "34px",
    padding: "7px 11px",

    border:
        "1px solid #fecaca",

    borderRadius: "7px",

    background: "#fef2f2",
    color: "#b91c1c",

    fontSize: "12px",
    fontWeight: "700",

    cursor: "pointer",
};

const modalActionsStyle = {
    display: "flex",
    justifyContent: "flex-end",

    gap: "10px",
    marginTop: "24px",
};

const messageStyle = {
    padding: "40px",

    borderRadius: "10px",

    background: "#f8fafc",
    color: "#64748b",

    textAlign: "center" as const,
};

const emptyStyle = {
    padding: "40px",

    border:
        "1px dashed #cbd5e1",

    borderRadius: "10px",

    background: "#f8fafc",
    color: "#64748b",

    textAlign: "center" as const,
};

const errorStyle = {
    marginTop: "18px",
    marginBottom: "16px",

    padding: "14px 16px",

    border:
        "1px solid #fecaca",

    borderRadius: "10px",

    background: "#fef2f2",
    color: "#991b1b",

    fontSize: "14px",
};