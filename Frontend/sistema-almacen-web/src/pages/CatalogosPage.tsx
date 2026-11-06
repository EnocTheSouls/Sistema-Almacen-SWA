import { Layout as AppLayout } from "../layouts/app-layout/AppLayout";

export function CatalogosPage() {
    return (
        <AppLayout>
            <div style={containerStyle}>
                <h1 style={tituloStyle}>
                    Catálogos
                </h1>

                <table style={tablaStyle}>
                    <thead>
                        <tr>
                            <th style={headerStyle}>
                                Catálogo
                            </th>

                            <th style={headerStyle}>
                                Descripción
                            </th>

                            <th style={headerStyle}>
                                Estado
                            </th>
                        </tr>
                    </thead>

                    <tbody>
                        <tr>
                            <td style={celdaStyle}>
                                Materiales
                            </td>

                            <td style={celdaStyle}>
                                Alta, baja, edición y
                                catálogo maestro de materiales.
                            </td>

                            <td style={celdaStyle}>
                                Operativo
                            </td>
                        </tr>

                        <tr>
                            <td style={celdaStyle}>
                                Estaciones
                            </td>

                            <td style={celdaStyle}>
                                Administración de estaciones
                                y relación material-estación.
                            </td>

                            <td style={celdaStyle}>
                                En Materiales
                            </td>
                        </tr>

                        <tr>
                            <td style={celdaStyle}>
                                Códigos QR
                            </td>

                            <td style={celdaStyle}>
                                Exportación de códigos
                                y etiquetas de materiales.
                            </td>

                            <td style={celdaStyle}>
                                En Materiales
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </AppLayout>
    );
}

const containerStyle = {
    padding: "24px",
};

const tituloStyle = {
    color: "#102957",
    marginBottom: "24px",
};

const tablaStyle = {
    width: "100%",
    borderCollapse: "collapse" as const,
    background: "#ffffff",
    borderRadius: "12px",
    overflow: "hidden",
};

const headerStyle = {
    padding: "14px",
    textAlign: "left" as const,
    background: "#f8fafc",
    color: "#102957",
    borderBottom: "1px solid #e2e8f0",
};

const celdaStyle = {
    padding: "14px",
    borderBottom: "1px solid #e2e8f0",
};