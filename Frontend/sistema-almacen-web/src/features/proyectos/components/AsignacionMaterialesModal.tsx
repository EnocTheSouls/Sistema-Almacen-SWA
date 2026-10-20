import type {
  ChangeEvent,
  FormEvent,
} from "react";

import type {
  ResultadoImportacionEstaciones,
} from "../../../services/materialStationImportService";

interface AsignacionMaterialesModalProps {
  archivo: File | null;

  resultado:
    ResultadoImportacionEstaciones | null;

  asignando: boolean;
  error: string;

  onCambiarArchivo: (
    archivo: File | null
  ) => void;

  onGuardar: (
    event:
      FormEvent<HTMLFormElement>
  ) => void;

  onCerrar: () => void;
}

// Importa un archivo para relacionar
// materiales y estaciones.
export function AsignacionMaterialesModal({
  archivo,
  resultado,
  asignando,
  error,
  onCambiarArchivo,
  onGuardar,
  onCerrar,
}: AsignacionMaterialesModalProps) {
  const manejarArchivo = (
    event:
      ChangeEvent<HTMLInputElement>
  ) => {
    const archivoSeleccionado =
      event.target.files?.[0] ??
      null;

    onCambiarArchivo(
      archivoSeleccionado
    );
  };

  return (
    <div className="proyectos-modal-overlay">
      <section
        className="proyectos-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="tituloAsignacionMateriales"
      >
        <h2
          id="tituloAsignacionMateriales"
          className="proyectos-modal-title"
        >
          Asignar materiales a estaciones
        </h2>

        <p className="proyectos-modal-description">
          Importa el archivo que relaciona
          cada arnés y material con su
          estación.
        </p>

        <form onSubmit={onGuardar}>
          <div className="proyectos-form-group">
            <label
              htmlFor="archivoAsignacionMateriales"
              className="proyectos-label"
            >
              Archivo Excel *
            </label>

            <input
              id="archivoAsignacionMateriales"
              type="file"
              accept=".xlsx"
              disabled={asignando}
              onChange={manejarArchivo}
              className="proyectos-input"
            />

            <small className="proyectos-help-text">
              Debe incluir Product Number,
              Cust. Dsg.1, Cust. Dsg.2,
              Int. Dsg., Material Number y
              Estacion. Std pack es opcional.
            </small>
          </div>

          {archivo && (
            <div className="proyectos-selected-file">
              Archivo seleccionado:{" "}
              <strong>
                {archivo.name}
              </strong>
            </div>
          )}

          {error && (
            <div
              className="proyectos-error"
              role="alert"
            >
              {error}
            </div>
          )}

          {resultado && (
            <div className="proyectos-import-result">
              <strong>
                Resultado de la asignación
              </strong>

              <div className="proyectos-import-summary">
                <span>
                  Total:{" "}
                  <strong>
                    {resultado.totalFilas}
                  </strong>
                </span>

                <span>
                  Correctas:{" "}
                  <strong>
                    {resultado.filasCorrectas}
                  </strong>
                </span>

                <span>
                  Asignaciones:{" "}
                  <strong>
                    {
                      resultado
                        .asignacionesRealizadas
                    }
                  </strong>
                </span>

                <span>
                  Sin estación:{" "}
                  <strong>
                    {
                      resultado
                        .filasSinEstacion
                    }
                  </strong>
                </span>

                <span>
                  Errores:{" "}
                  <strong>
                    {resultado.filasConError}
                  </strong>
                </span>
              </div>

              {resultado.errores.length >
                0 && (
                <details className="proyectos-import-errors">
                  <summary className="proyectos-import-errors-summary">
                    Ver errores (
                    {resultado.errores.length})
                  </summary>

                  <div className="proyectos-import-errors-list">
                    {resultado.errores.map(
                      (
                        errorFila,
                        indice
                      ) => (
                        <div
                          key={
                            `${errorFila.numeroFila}-` +
                            `${errorFila.numeroMaterial}-` +
                            `${indice}`
                          }
                          className="proyectos-import-error-item"
                        >
                          <strong>
                            Fila{" "}
                            {
                              errorFila.numeroFila
                            }
                          </strong>

                          <div>
                            Arnés:{" "}
                            {errorFila
                              .numeroArnes ||
                              "N/A"}
                          </div>

                          <div>
                            Material:{" "}
                            {errorFila
                              .numeroMaterial ||
                              "N/A"}
                          </div>

                          <div>
                            Estación:{" "}
                            {errorFila
                              .estacion ||
                              "N/A"}
                          </div>

                          <div>
                            {
                              errorFila.mensaje
                            }
                          </div>
                        </div>
                      )
                    )}
                  </div>
                </details>
              )}
            </div>
          )}

          <div className="proyectos-modal-actions">
            <button
              type="button"
              onClick={onCerrar}
              disabled={asignando}
              className="proyectos-secondary-button"
            >
              Cerrar
            </button>

            {!resultado && (
              <button
                type="submit"
                disabled={
                  asignando ||
                  !archivo
                }
                className="proyectos-primary-button"
              >
                {asignando
                  ? "Asignando..."
                  : "Asignar materiales"}
              </button>
            )}
          </div>
        </form>
      </section>
    </div>
  );
}