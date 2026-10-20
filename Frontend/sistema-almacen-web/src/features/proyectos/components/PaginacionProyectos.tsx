interface PaginacionProyectosProps {
  paginaActual: number;
  totalPaginas: number;

  onCambiar: (
    pagina: number
  ) => void;
}

// Permite navegar entre páginas
// de los catálogos del módulo.
export function PaginacionProyectos({
  paginaActual,
  totalPaginas,
  onCambiar,
}: PaginacionProyectosProps) {
  const estaEnPrimeraPagina =
    paginaActual <= 1;

  const estaEnUltimaPagina =
    paginaActual >= totalPaginas;

  if (totalPaginas <= 1) {
    return null;
  }

  return (
    <nav
      className="proyectos-pagination"
      aria-label="Paginación de registros"
    >
      <button
        type="button"
        disabled={
          estaEnPrimeraPagina
        }
        onClick={() => {
          onCambiar(
            Math.max(
              1,
              paginaActual - 1
            )
          );
        }}
        className="proyectos-pagination-button"
      >
        Anterior
      </button>

      <span className="proyectos-pagination-text">
        Página {paginaActual} de{" "}
        {totalPaginas}
      </span>

      <button
        type="button"
        disabled={
          estaEnUltimaPagina
        }
        onClick={() => {
          onCambiar(
            Math.min(
              totalPaginas,
              paginaActual + 1
            )
          );
        }}
        className="proyectos-pagination-button"
      >
        Siguiente
      </button>
    </nav>
  );
}
