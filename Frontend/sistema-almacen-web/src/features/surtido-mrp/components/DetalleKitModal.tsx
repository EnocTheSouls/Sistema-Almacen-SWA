import type {
    KitIndividualMrp,
} from "../../../services/surtidoMrpService";

import {
    DetalleCantidad,
    DetalleTexto,
} from "./DetalleSurtidoMrp";

import {
    formatearFechaHora,
} from "../utils/formatosSurtidoMrp";

import {
    obtenerEstiloEstadoKit,
    obtenerTextoEstadoKit,
} from "../utils/estadosSurtidoMrp";

import {
    miniModalDetailsGridStyle,
    miniModalOverlayStyle,
    miniModalSectionStyle,
    miniModalStatusStyle,
    miniModalStyle,
    miniModalSummaryStyle,
    miniModalTitleStyle,
    modalActionStyle,
    modalActionsStyle,
    modalCloseStyle,
    modalDescriptionStyle,
    modalEyebrowStyle,
    modalHeaderStyle,
    modalSectionTitleStyle,
} from "../styles/surtidoMrp.styles";

interface DetalleKitModalProps {
    kit:
    | KitIndividualMrp
    | null;

    onCerrar: () => void;
}

// Muestra la información física y logística
// del kit seleccionado.
export function DetalleKitModal({
    kit,
    onCerrar,
}: DetalleKitModalProps) {
    if (!kit) {
        return null;
    }

    return (
        <div
            style={miniModalOverlayStyle}
            role="presentation"
            onMouseDown={(event) => {
                if (
                    event.target ===
                    event.currentTarget
                ) {
                    onCerrar();
                }
            }}
        >
            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="detalleSerialKitTitulo"
                style={miniModalStyle}
                onMouseDown={(event) => {
                    event.stopPropagation();
                }}
            >
                <header style={modalHeaderStyle}>
                    <div>
                        <span style={modalEyebrowStyle}>
                            Detalle del kit
                        </span>

                        <h2
                            id="detalleSerialKitTitulo"
                            style={miniModalTitleStyle}
                        >
                            {kit.serialCaja}
                        </h2>

                        <p style={modalDescriptionStyle}>
                            Material{" "}

                            <strong>
                                {kit.numeroMaterial}
                            </strong>
                        </p>
                    </div>

                    <button
                        type="button"
                        aria-label="Cerrar detalle del kit"
                        onClick={onCerrar}
                        style={modalCloseStyle}
                    >
                        ×
                    </button>
                </header>

                <div style={miniModalSummaryStyle}>
                    <DetalleCantidad
                        etiqueta="Cantidad del kit"
                        valor={
                            kit.cantidadInicial
                        }
                        color="#1d4ed8"
                    />

                    <DetalleCantidad
                        etiqueta="Disponible"
                        valor={
                            kit.estadoKit ===
                                "POR_RECIBIR"
                                ? 0
                                : kit
                                    .cantidadDisponible
                        }
                        color={
                            kit.estadoKit ===
                                "POR_RECIBIR"
                                ? "#b91c1c"
                                : "#166534"
                        }
                    />
                </div>

                <div style={miniModalStatusStyle}>
                    <span
                        style={obtenerEstiloEstadoKit(
                            kit.estadoKit
                        )}
                    >
                        {obtenerTextoEstadoKit(
                            kit.estadoKit
                        )}
                    </span>
                </div>

                <div style={miniModalSectionStyle}>
                    <h3 style={modalSectionTitleStyle}>
                        Información logística
                    </h3>

                    <div style={miniModalDetailsGridStyle}>
                        <DetalleTexto
                            etiqueta="ASN"
                            valor={
                                kit.numeroAsn ??
                                "Sin dato"
                            }
                        />

                        <DetalleTexto
                            etiqueta="Camión"
                            valor={
                                kit.numeroCamion ??
                                "Sin dato"
                            }
                        />

                        <DetalleTexto
                            etiqueta="Pallet"
                            valor={
                                kit.numeroPallet ??
                                "Sin dato"
                            }
                        />

                        <DetalleTexto
                            etiqueta="Localidad"
                            valor={
                                kit.localidad ??
                                "Sin dato"
                            }
                        />

                        <DetalleTexto
                            etiqueta="Rack"
                            valor={
                                kit.rack ??
                                "Sin dato"
                            }
                        />

                        <DetalleTexto
                            etiqueta="Ship From"
                            valor={
                                kit.shipFrom ??
                                "Sin dato"
                            }
                        />

                        <DetalleTexto
                            etiqueta="Estado PICS"
                            valor={
                                kit.estadoOrigen ??
                                "Sin dato"
                            }
                        />

                        <DetalleTexto
                            etiqueta="Fecha de importación"
                            valor={formatearFechaHora(
                                kit.fechaImportacion
                            )}
                        />
                    </div>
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