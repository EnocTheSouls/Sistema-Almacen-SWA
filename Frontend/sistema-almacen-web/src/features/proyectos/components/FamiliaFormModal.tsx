import type {
  FormEvent,
} from "react";

import type {
  Proyecto,
} from "../../../types/proyecto";

interface FamiliaFormModalProps {
  proyectos: Proyecto[];
  idProyecto: number;
  nombre: string;
  descripcion: string;
  guardando: boolean;
  error: string;
  esEdicion: boolean;
  onCambiarProyecto: (
    idProyecto: number
  ) => void;
  onCambiarNombre: (
    nombre: string
  ) => void;
  onCambiarDescripcion: (
    descripcion: string
  ) => void;
  onGuardar: (
    event: FormEvent<HTMLFormElement>
  ) => void;
  onCancelar: () => void;
}

export function FamiliaFormModal({
  proyectos,
  idProyecto,
  nombre,
  descripcion,
  guardando,
  error,
  esEdicion,
  onCambiarProyecto,
  onCambiarNombre,
  onCambiarDescripcion,
  onGuardar,
  onCancelar,
}: FamiliaFormModalProps) {
  const proyectosActivos =
    proyectos.filter(
      (proyecto) =>
        proyecto.activo ||
        proyecto.idProyecto === idProyecto
    );

  return (
    <div className="proyectos-modal-overlay">
      <section className="proyectos-modal">
        <h2 className="proyectos-modal-title">
          {esEdicion
            ? "Editar familia"
            : "Nueva familia"}
        </h2>

        <p className="proyectos-modal-description">
          {esEdicion
            ? "Actualiza el proyecto, nombre o descripción de la familia."
            : "Registra una familia y asígnala obligatoriamente a un proyecto."}
        </p>

        <form onSubmit={onGuardar}>
          <div className="proyectos-form-group">
            <label
              htmlFor="familiaProyecto"
              className="proyectos-label"
            >
              Proyecto *
            </label>

            <select
              id="familiaProyecto"
              value={
                idProyecto > 0
                  ? idProyecto
                  : ""
              }
              onChange={(event) => {
                onCambiarProyecto(
                  Number(
                    event.target.value
                  )
                );
              }}
              disabled={guardando}
              className="proyectos-select"
            >
              <option value="">
                Selecciona un proyecto
              </option>

              {proyectosActivos.map(
                (proyecto) => (
                  <option
                    key={
                      proyecto.idProyecto
                    }
                    value={
                      proyecto.idProyecto
                    }
                  >
                    {proyecto.nombre}
                  </option>
                )
              )}
            </select>

            <small className="proyectos-help-text">
              Solo se muestran proyectos
              activos.
            </small>
          </div>

          <div className="proyectos-form-group">
            <label
              htmlFor="nombreFamilia"
              className="proyectos-label"
            >
              Nombre de la familia *
            </label>

            <input
              id="nombreFamilia"
              type="text"
              value={nombre}
              onChange={(event) => {
                onCambiarNombre(
                  event.target.value
                );
              }}
              maxLength={100}
              placeholder="Ejemplo: Familia DT"
              autoFocus
              disabled={guardando}
              className="proyectos-input"
            />

            <small className="proyectos-help-text">
              Máximo 100 caracteres.
            </small>
          </div>

          <div className="proyectos-form-group">
            <label
              htmlFor="descripcionFamilia"
              className="proyectos-label"
            >
              Descripción
            </label>

            <textarea
              id="descripcionFamilia"
              value={descripcion}
              onChange={(event) => {
                onCambiarDescripcion(
                  event.target.value
                );
              }}
              maxLength={255}
              rows={4}
              placeholder="Descripción opcional de la familia"
              disabled={guardando}
              className="proyectos-textarea"
            />

            <small className="proyectos-help-text">
              {descripcion.length}/255
              caracteres
            </small>
          </div>

          {error && (
            <div className="proyectos-error">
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
                  : "Guardar familia"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}