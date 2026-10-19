import type {
    KitIndividualMrp,
    MaterialSurtidoMrp,
} from "../../../services/surtidoMrpService";

import type {
    MouseEvent,
} from "react";

import {
    DetalleCantidad,
    DetalleTexto,
} from "./DetalleSurtidoMrp";

import {
    formatearCantidad,
    formatearFecha,
} from "../utils/formatosSurtidoMrp";

import {
    obtenerEstiloAviso,
    obtenerEstiloEstadoKit,
    obtenerMensajeOperativo,
    obtenerTextoEstado,
    obtenerTextoEstadoKit,
} from "../utils/estadosSurtidoMrp";

import {
    errorStyle,
    kitDetailQuantityTdStyle,
    kitDetailQuantityThStyle,
    kitDetailSerialTdStyle,
    kitDetailSerialThStyle,
    kitDetailStatusTdStyle,
    kitDetailStatusThStyle,
    kitDetailTableRowStyle,
    kitDetailsArrowStyle,
    kitDetailsContainerStyle,
    kitDetailsCountStyle,
    kitDetailsLoadingStyle,
    kitDetailsTableContainerStyle,
    kitDetailsTableStyle,
    kitDetailsToggleStyle,
    modalActionStyle,
    modalActionsStyle,
    modalCloseStyle,
    modalDescriptionStyle,
    modalEyebrowStyle,
    modalGeneralGridStyle,
    modalHeaderStyle,
    modalKitSectionStyle,
    modalNoticeStyle,
    modalOverlayStyle,
    modalQuantityGridStyle,
    modalSectionTitleStyle,
    modalStyle,
    modalTitleStyle,
    tableHeaderStyle,
} from "../styles/surtidoMrp.styles";

interface DetalleMaterialModalProps {
    material:
    | MaterialSurtidoMrp
    | null;

    kits: KitIndividualMrp[];

    mostrarDetalleKits: boolean;
    cargandoDetalleKits: boolean;
    errorDetalleKits: string;

    onAlternarDetalleKits: (
        material: MaterialSurtidoMrp
    ) => void;

    onSeleccionarKit: (
        kit: KitIndividualMrp
    ) => void;

    onCerrar: () => void;
}

// Calcula la cantidad pendiente que
// no puede cubrirse con existencia física.
function obtenerFaltante(
    material: MaterialSurtidoMrp
) {
    return Math.max(
        material.cantidadPendienteDia -
        material.cantidadDisponible,
        0
    );
}

// Muestra el detalle operativo del material
// y sus kits físicos registrados en PICS.
export function DetalleMaterialModal({
    material,
    kits,
    mostrarDetalleKits,
    cargandoDetalleKits,
    errorDetalleKits,
    onAlternarDetalleKits,
    onSeleccionarKit,
    onCerrar,
}: DetalleMaterialModalProps) {
    if (!material) {
        return null;
    }

    const cerrarConFondo = (
        event:
            MouseEvent<HTMLDivElement>
    ) => {
        if (
            event.target ===
            event.currentTarget
        ) {
            onCerrar();
        }
    };

    return (
        <div
            style={modalOverlayStyle}
            role="presentation"
            onMouseDown={cerrarConFondo}
        >
            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="detalleMaterialTitulo"
                style={modalStyle}
                onMouseDown={(event) => {
                    event.stopPropagation();
                }}
            >
                <header style={modalHeaderStyle}>
                    <div>
                        <span style={modalEyebrowStyle}>
                            Detalle del material
                        </span>

                        <h2
                            id="detalleMaterialTitulo"
                            style={modalTitleStyle}
                        >
                            {material.numeroMaterial}
                        </h2>

                        <p style={modalDescriptionStyle}>
                            {material.nombreMaterial ??
                                "Sin descripción"}
                        </p>
                    </div>

                    <button
                        type="button"
                        aria-label="Cerrar detalle"
                        onClick={onCerrar}
                        style={modalCloseStyle}
                    >
                        ×
                    </button>
                </header>

                <div style={modalGeneralGridStyle}>
                    <DetalleTexto
                        etiqueta="Fecha"
                        valor={formatearFecha(
                            material.fecha
                        )}
                    />

                    <DetalleTexto
                        etiqueta="Proyecto"
                        valor={material.proyecto}
                    />

                    <DetalleTexto
                        etiqueta="Familia"
                        valor={material.familia}
                    />

                    <DetalleTexto
                        etiqueta="Tipo"
                        valor={
                            material.tipoMaterial ??
                            "Sin clasificar"
                        }
                    />

                    <DetalleTexto
                        etiqueta="Estado"
                        valor={obtenerTextoEstado(
                            material.estadoSurtido
                        )}
                    />
                </div>

                <div style={modalQuantityGridStyle}>
                    <DetalleCantidad
                        etiqueta="Requerido hoy"
                        valor={
                            material
                                .cantidadRequeridaDia
                        }
                        color="#1d4ed8"
                    />

                    <DetalleCantidad
                        etiqueta="Surtido hoy"
                        valor={
                            material
                                .cantidadSurtidaDia
                        }
                        color="#0f766e"
                    />

                    <DetalleCantidad
                        etiqueta="Pendiente hoy"
                        valor={
                            material
                                .cantidadPendienteDia
                        }
                        color="#b45309"
                    />

                    <DetalleCantidad
                        etiqueta="Disponible físico"
                        valor={
                            material
                                .cantidadDisponible
                        }
                        color="#166534"
                    />

                    {obtenerFaltante(
                        material
                    ) > 0 && (
                            <DetalleCantidad
                                etiqueta="Faltante del día"
                                valor={obtenerFaltante(
                                    material
                                )}
                                color="#b91c1c"
                            />
                        )}
                </div>

                <div style={modalKitSectionStyle}>
                    <h3 style={modalSectionTitleStyle}>
                        Kits físicos PICS
                    </h3>

                    <div style={modalGeneralGridStyle}>
                        <DetalleTexto
                            etiqueta="Kits disponibles"
                            valor={
                                material
                                    .kitsDisponibles
                                    .toLocaleString(
                                        "es-MX"
                                    )
                            }
                        />

                        <DetalleTexto
                            etiqueta="Kits no recibidos"
                            valor={
                                material
                                    .kitsNoRecibidos
                                    .toLocaleString(
                                        "es-MX"
                                    )
                            }
                        />

                        <DetalleTexto
                            etiqueta="Cantidad no recibida"
                            valor={formatearCantidad(
                                material
                                    .cantidadNoRecibida
                            )}
                        />
                    </div>

                    <button
                        type="button"
                        onClick={() => {
                            onAlternarDetalleKits(
                                material
                            );
                        }}
                        style={kitDetailsToggleStyle}
                    >
                        <span>
                            {mostrarDetalleKits
                                ? "Ocultar detalle de kits"
                                : "Ver detalle de kits"}
                        </span>

                        <span style={kitDetailsCountStyle}>
                            {(
                                material
                                    .kitsDisponibles +
                                material
                                    .kitsNoRecibidos
                            ).toLocaleString(
                                "es-MX"
                            )}
                        </span>

                        <span
                            aria-hidden="true"
                            style={{
                                ...kitDetailsArrowStyle,

                                transform:
                                    mostrarDetalleKits
                                        ? "rotate(180deg)"
                                        : "rotate(0deg)",
                            }}
                        >
                            ▼
                        </span>
                    </button>
                </div>

                {mostrarDetalleKits && (
                    <div style={kitDetailsContainerStyle}>
                        {errorDetalleKits && (
                            <div
                                style={errorStyle}
                                role="alert"
                            >
                                {errorDetalleKits}
                            </div>
                        )}

                        {cargandoDetalleKits ? (
                            <div style={kitDetailsLoadingStyle}>
                                Cargando kits del material...
                            </div>
                        ) : kits.length === 0 ? (
                            <div style={kitDetailsLoadingStyle}>
                                No existen kits relacionados con
                                este material.
                            </div>
                        ) : (
                            <div
                                style={
                                    kitDetailsTableContainerStyle
                                }
                            >
                                <table
                                    style={
                                        kitDetailsTableStyle
                                    }
                                >
                                    <thead>
                                        <tr style={tableHeaderStyle}>
                                            <th
                                                style={
                                                    kitDetailSerialThStyle
                                                }
                                            >
                                                Serial Kit
                                            </th>

                                            <th
                                                style={
                                                    kitDetailQuantityThStyle
                                                }
                                            >
                                                Cantidad del kit
                                            </th>

                                            <th
                                                style={
                                                    kitDetailQuantityThStyle
                                                }
                                            >
                                                Disponible
                                            </th>

                                            <th
                                                style={
                                                    kitDetailStatusThStyle
                                                }
                                            >
                                                Estado
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {kits.map(
                                            (kit) => {
                                                const disponible =
                                                    kit.estadoKit ===
                                                        "POR_RECIBIR"
                                                        ? 0
                                                        : kit
                                                            .cantidadDisponible;

                                                return (
                                                    <tr
                                                        key={
                                                            kit
                                                                .idMaterialKit
                                                        }
                                                        tabIndex={
                                                            0
                                                        }
                                                        onClick={() => {
                                                            onSeleccionarKit(
                                                                kit
                                                            );
                                                        }}
                                                        onKeyDown={(
                                                            event
                                                        ) => {
                                                            if (
                                                                event.key ===
                                                                "Enter" ||
                                                                event.key ===
                                                                " "
                                                            ) {
                                                                event.preventDefault();

                                                                onSeleccionarKit(
                                                                    kit
                                                                );
                                                            }
                                                        }}
                                                        style={
                                                            kitDetailTableRowStyle
                                                        }
                                                        title="Haz clic para ver los detalles del kit"
                                                    >
                                                        <td
                                                            style={
                                                                kitDetailSerialTdStyle
                                                            }
                                                        >
                                                            <strong>
                                                                {
                                                                    kit
                                                                        .serialCaja
                                                                }
                                                            </strong>
                                                        </td>

                                                        <td
                                                            style={
                                                                kitDetailQuantityTdStyle
                                                            }
                                                        >
                                                            {formatearCantidad(
                                                                kit
                                                                    .cantidadInicial
                                                            )}
                                                        </td>

                                                        <td
                                                            style={
                                                                kitDetailQuantityTdStyle
                                                            }
                                                        >
                                                            <strong>
                                                                {formatearCantidad(
                                                                    disponible
                                                                )}
                                                            </strong>
                                                        </td>

                                                        <td
                                                            style={
                                                                kitDetailStatusTdStyle
                                                            }
                                                        >
                                                            <span
                                                                style={obtenerEstiloEstadoKit(
                                                                    kit
                                                                        .estadoKit
                                                                )}
                                                            >
                                                                {obtenerTextoEstadoKit(
                                                                    kit
                                                                        .estadoKit
                                                                )}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                );
                                            }
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}

                <div
                    style={{
                        ...modalNoticeStyle,
                        ...obtenerEstiloAviso(
                            material
                        ),
                    }}
                >
                    {obtenerMensajeOperativo(
                        material
                    )}
                </div>

                <div style={modalActionsStyle}>
                    <button
                        type="button"
                        onClick={onCerrar}
                        style={modalActionStyle}
                    >
                        Cerrar
                    </button>
                </div>
            </section>
        </div>
    );
}