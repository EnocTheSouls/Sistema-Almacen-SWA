interface ResumenResultadosProyectosProps {
  titulo: string;
  cantidadFiltrada: number;
  cantidadTotal: number;
}

// Muestra el título y la cantidad
// de registros encontrados.
export function ResumenResultadosProyectos({
  titulo,
  cantidadFiltrada,
  cantidadTotal,
}: ResumenResultadosProyectosProps) {
  return (
    <div className="proyectos-results-header">
      <h2 className="proyectos-results-title">
        {titulo}
      </h2>

      <span className="proyectos-results-counter">
        Mostrando{" "}
        {cantidadFiltrada} de{" "}
        {cantidadTotal}
      </span>
    </div>
  );
}