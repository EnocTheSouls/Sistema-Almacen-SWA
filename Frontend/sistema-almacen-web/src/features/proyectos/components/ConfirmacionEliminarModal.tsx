interface ConfirmacionEliminarModalProps {
  abierto: boolean;
  titulo: string;
  nombreRegistro: string;
  descripcion: string;
  advertencia: string;
  guardando: boolean;
  error: string;

  onConfirmar: () => void;
  onCancelar: () => void;
}

// Confirma la eliminación de un registro.
export function ConfirmacionEliminarModal({
  abierto,
  titulo,
  nombreRegistro,
  descripcion,
  advertencia,
  guardando,
  error,
  onConfirmar,
  onCancelar,
}: ConfirmacionEliminarModalProps) {
  if (!abierto) {
    return null;
  }

  return (
    <div className="proyectos-modal-overlay">
      <section
        className="proyectos-modal proyectos-modal--confirmation"
        role="dialog"
        aria-modal="true"
        aria-labelledby="tituloConfirmacionEliminar"
      >
        <div className="proyectos-warning-circle">
          ×
        </div>

        <h2
          id="tituloConfirmacionEliminar"
          className="proyectos-modal-title"
        >
          {titulo}
        </h2>

        <p className="proyectos-modal-description">
          {descripcion}{" "}
          <strong>
            {nombreRegistro}
          </strong>
          ?
        </p>

        <p className="proyectos-warning-text">
          {advertencia}
        </p>

        {error && (
          <div
            className="proyectos-error"
            role="alert"
          >
            {error}
          </div>
        )}

        <div className="proyectos-modal-actions proyectos-modal-actions--center">
          <button
            type="button"
            onClick={onCancelar}
            disabled={guardando}
            className="proyectos-secondary-button"
          >
            Cancelar
          </button>

          <button
            type="button"
            onClick={onConfirmar}
            disabled={guardando}
            className="proyectos-delete-button"
          >
            {guardando
              ? "Eliminando..."
              : "Eliminar"}
          </button>
        </div>
      </section>
    </div>
  );
}