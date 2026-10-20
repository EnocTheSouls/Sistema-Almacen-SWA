interface MensajesProyectosProps {
  cargando: boolean;
  mensajeExito: string;
  error: string;
  mostrarErrorGeneral: boolean;
}

// Muestra los estados generales
// del módulo de proyectos.
export function MensajesProyectos({
  cargando,
  mensajeExito,
  error,
  mostrarErrorGeneral,
}: MensajesProyectosProps) {
  return (
    <>
      {mensajeExito && (
        <div
          className="proyectos-success"
          role="status"
        >
          {mensajeExito}
        </div>
      )}

      {mostrarErrorGeneral &&
        error && (
          <div
            className="proyectos-error"
            role="alert"
          >
            {error}
          </div>
        )}

      {cargando && (
        <div
          className="proyectos-message"
          role="status"
        >
          Cargando información...
        </div>
      )}
    </>
  );
}