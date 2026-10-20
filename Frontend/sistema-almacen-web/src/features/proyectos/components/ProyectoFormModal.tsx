import type {
  FormEvent,
} from "react";

interface ProyectoFormModalProps {
  nombre: string;
  descripcion: string;
  guardando: boolean;
  error: string;
  esEdicion: boolean;

  onCambiarNombre: (
    nombre: string
  ) => void;

  onCambiarDescripcion: (
    descripcion: string
  ) => void;

  onGuardar: (
    event:
      FormEvent<HTMLFormElement>
  ) => void;

  onCancelar: () => void;
}

// Muestra el formulario para crear
// o editar un proyecto.
export function ProyectoFormModal({
  nombre,
  descripcion,
  guardando,
  error,
  esEdicion,
  onCambiarNombre,
  onCambiarDescripcion,
  onGuardar,
  onCancelar,
}: ProyectoFormModalProps) {
  return (
    <div className="proyectos-modal-overlay">
      <section
        className="proyectos-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="tituloFormularioProyecto"
      >
        <h2
          id="tituloFormularioProyecto"
          className="proyectos-modal-title"
        >
          {esEdicion
            ? "Editar proyecto"
            : "Nuevo proyecto"}
        </h2>

        <p className="proyectos-modal-description">
          {esEdicion
            ? "Corrige el nombre o la descripción del proyecto."
            : "Registra un proyecto nuevo para asociarle familias y materiales."}
        </p>

        <form onSubmit={onGuardar}>
          <div className="proyectos-form-group">
            <label
              htmlFor="nombreProyecto"
              className="proyectos-label"
            >
              Nombre del proyecto *
            </label>

            <input
              id="nombreProyecto"
              type="text"
              value={nombre}
              onChange={(event) => {
                onCambiarNombre(
                  event.target.value
                );
              }}
              maxLength={50}
              placeholder="Ejemplo: JMC"
              autoFocus
              disabled={guardando}
              className="proyectos-input"
            />

            <small className="proyectos-help-text">
              Máximo 50 caracteres.
            </small>
          </div>

          <div className="proyectos-form-group">
            <label
              htmlFor="descripcionProyecto"
              className="proyectos-label"
            >
              Descripción
            </label>

            <textarea
              id="descripcionProyecto"
              value={descripcion}
              onChange={(event) => {
                onCambiarDescripcion(
                  event.target.value
                );
              }}
              maxLength={255}
              rows={4}
              placeholder="Descripción opcional"
              disabled={guardando}
              className="proyectos-textarea"
            />

            <small className="proyectos-help-text">
              {descripcion.length}/255 caracteres
            </small>
          </div>

          {error && (
            <div
              className="proyectos-error"
              role="alert"
            >
              {error}
            </div>
          )}

          <div className="proyectos-modal-actions">
            <button
              type="button"
              onClick={onCancelar}
              disabled={guardando}
              className="proyectos-secondary-button"
            >
              Cancelar
            </button>

            <button
              type="submit"
              disabled={guardando}
              className="proyectos-primary-button"
            >
              {guardando
                ? "Guardando..."
                : esEdicion
                  ? "Guardar cambios"
                  : "Guardar proyecto"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}