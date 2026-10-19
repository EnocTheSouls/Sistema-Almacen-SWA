import {
    formatearCantidad,
} from "../utils/formatosSurtidoMrp";

import {
    modalDetailCardStyle,
    modalLabelStyle,
    modalQuantityValueStyle,
    modalTextValueStyle,
} from "../styles/surtidoMrp.styles";

interface DetalleTextoProps {
    etiqueta: string;
    valor: string;
}

// Muestra un dato descriptivo
// dentro de los modales de surtido.
export function DetalleTexto({
    etiqueta,
    valor,
}: DetalleTextoProps) {
    return (
        <div style={modalDetailCardStyle}>
            <span style={modalLabelStyle}>
                {etiqueta}
            </span>

            <strong style={modalTextValueStyle}>
                {valor}
            </strong>
        </div>
    );
}

interface DetalleCantidadProps {
    etiqueta: string;
    valor: number;
    color: string;
}

// Muestra una cantidad destacada
// dentro de los modales de surtido.
export function DetalleCantidad({
    etiqueta,
    valor,
    color,
}: DetalleCantidadProps) {
    return (
        <div style={modalDetailCardStyle}>
            <span style={modalLabelStyle}>
                {etiqueta}
            </span>

            <strong
                style={{
                    ...modalQuantityValueStyle,
                    color,
                }}
            >
                {formatearCantidad(
                    valor
                )}
            </strong>
        </div>
    );
}