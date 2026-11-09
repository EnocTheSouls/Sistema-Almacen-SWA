import type {
    TabProyectos,
} from "../types/proyectos.types";

interface EncabezadoProyectosProps {
    tabActiva: TabProyectos;
    onNuevoRegistro: () => void;
}

// Muestra el encabezado principal
// del módulo de proyectos.
export function EncabezadoProyectos({
    tabActiva,
    onNuevoRegistro,
}: EncabezadoProyectosProps) {
    const textoBoton =
        tabActiva === "proyectos"
            ? "+ Nuevo proyecto"
            : tabActiva === "familias"
                ? "+ Nueva familia"
                : "+ Nueva estación";

    return (
        <header className="proyectos-header">
            <div>
                <h1 className="proyectos-title">
                    Catalogos
                </h1>

                <p className="proyectos-description">
                    Administración de proyectos,
                    familias y estaciones.
                </p>
            </div>

            <button
                type="button"
                onClick={onNuevoRegistro}
                className="proyectos-primary-button"
            >
                {textoBoton}
            </button>
        </header>
    );
}