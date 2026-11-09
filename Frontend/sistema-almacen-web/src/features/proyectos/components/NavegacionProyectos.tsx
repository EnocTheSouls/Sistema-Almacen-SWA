import type {
    TabProyectos,
} from "../types/proyectos.types";
interface NavegacionProyectosProps {
    tabActiva: TabProyectos;

    onCambiarTab: (
        tab: TabProyectos
    ) => void;

    onAsignarEstaciones: () => void;
}
const PESTANAS: Array<{
    valor: TabProyectos;
    etiqueta: string;
}> = [
        {
            valor: "proyectos",
            etiqueta: "Proyectos",
        },
        {
            valor: "familias",
            etiqueta: "Familias",
        },
        {
            valor: "estaciones",
            etiqueta: "Estaciones",
        },
        {
            valor: "materiales",
            etiqueta: "Materiales",
        },
        {
            valor: "relaciones",
            etiqueta: "Material ↔ Estación",
        },
    ];
// Permite cambiar entre los catálogos
// principales del módulo.
export function NavegacionProyectos({
    tabActiva,
    onCambiarTab,
    onAsignarEstaciones,
}: NavegacionProyectosProps) {
    return (
        <div className="proyectos-tabs-row">
            <div className="proyectos-tabs">
                {PESTANAS.map((pestana) => (
                    <button
                        key={pestana.valor}
                        type="button"
                        onClick={() => {
                            onCambiarTab(
                                pestana.valor
                            );
                        }}
                        aria-pressed={
                            tabActiva ===
                            pestana.valor
                        }
                        className={
                            tabActiva ===
                                pestana.valor
                                ? "proyectos-tab proyectos-tab--active"
                                : "proyectos-tab"
                        }
                    >
                        {pestana.etiqueta}
                    </button>
                ))}
            </div>
            {tabActiva === "estaciones" && (
                <button
                    type="button"
                    onClick={
                        onAsignarEstaciones
                    }
                    className="proyectos-assign-materials"
                >
                    Asignar estaciones
                </button>
            )}
        </div>
    );
}