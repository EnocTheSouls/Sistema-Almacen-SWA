import {
    descriptionStyle,
    headerActionsStyle,
    importButtonStyle,
    importKitsButtonStyle,
    headerStyle,
    titleStyle,
} from "../styles/surtidoMrp.styles";

interface EncabezadoSurtidoMrpProps {
    onImportarPics: () => void;
    onImportarMrp: () => void;
    puedeImportarMrp: boolean;
    importandoMrp: boolean;
    puedeImportarPics: boolean;
}

// Muestra el título y los accesos
// para importar PICS y MRP.
export function EncabezadoSurtidoMrp({
    onImportarPics,
    onImportarMrp,
    puedeImportarMrp,
    puedeImportarPics,
    importandoMrp,
}: EncabezadoSurtidoMrpProps) {
    return (
        <header style={headerStyle}>
            <div>
                <h1 style={titleStyle}>
                    Surtido Plan Producción
                </h1>

                <p style={descriptionStyle}>
                    Selecciona proyecto y familia
                    para consultar la necesidad del
                    MRP y los kits físicos registrados
                    en PICS.
                </p>
            </div>

            <div style={headerActionsStyle}>

                {puedeImportarMrp && (
                    <button
                        type="button"
                        onClick={onImportarMrp}
                        disabled={importandoMrp}
                        style={{
                            ...importButtonStyle,

                            opacity:
                                importandoMrp
                                    ? 0.65
                                    : 1,

                            cursor:
                                importandoMrp
                                    ? "not-allowed"
                                    : "pointer",
                        }}
                    >
                        {importandoMrp
                            ? "Importando..."
                            : "Importar Plan"}
                    </button>
                )}
                {puedeImportarPics && (
                    <button
                        type="button"
                        onClick={onImportarPics}
                        style={importKitsButtonStyle}
                    >
                        Importar Material
                    </button>
                )}
            </div>
        </header>
    );
}