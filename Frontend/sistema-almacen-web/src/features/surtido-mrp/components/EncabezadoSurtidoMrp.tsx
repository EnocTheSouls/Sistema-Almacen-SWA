import {
    consultaBadgeStyle,
    descriptionStyle,
    headerActionsStyle,
    headerStyle,
    importKitsButtonStyle,
    titleStyle,
} from "../styles/surtidoMrp.styles";

interface EncabezadoSurtidoMrpProps {
    onImportarPics: () => void;
}

// Muestra el título principal y
// el acceso a la importación PICS.
export function EncabezadoSurtidoMrp({
    onImportarPics,
}: EncabezadoSurtidoMrpProps) {
    return (
        <header style={headerStyle}>
            <div>
                <h1 style={titleStyle}>
                    Surtido Plan Produccion
                </h1>

                <p style={descriptionStyle}>
                    Selecciona proyecto y familia
                    para consultar la necesidad del
                    MRP y los kits físicos registrados
                    en PICS.
                </p>
            </div>

            <div style={headerActionsStyle}>
                <span style={consultaBadgeStyle}>
                    Consulta MRP + PICS
                </span>

                <button
                    type="button"
                    onClick={onImportarPics}
                    style={importKitsButtonStyle}
                >
                    Importar PICS
                </button>
            </div>
        </header>
    );
}