import type {
  Proyecto,
} from "../../../types/proyecto";

import {
  CloseIcon,
  PencilIcon,
} from "./IconosProyectos";

interface ProyectosTableProps {
  proyectos: Proyecto[];
  guardando: boolean;
  numeroInicial: number;

  onEditar: (
    proyecto: Proyecto
  ) => void;

  onEliminar: (
    proyecto: Proyecto
  ) => void;

  onCambiarEstado: (
    proyecto: Proyecto
  ) => void;
}

// Muestra los proyectos registrados
// y sus acciones principales.
export function ProyectosTable({
  proyectos,
  guardando,
  numeroInicial,
  onEditar,
  onEliminar,
  onCambiarEstado,
}: ProyectosTableProps) {
  if (proyectos.length === 0) {
    return (
      <div className="proyectos-empty">
        No hay proyectos que coincidan
        con los filtros.
      </div>
    );
  }

  return (
    <div className="proyectos-table-container">
      <table className="proyectos-table">
        <thead>
          <tr>
            <th className="proyectos-number-header">
              N.º
            </th>

            <th>
              Nombre
            </th>

            <th>
              Descripción
            </th>

            <th>
              Estado
            </th>

            <th className="proyectos-actions-header">
              Acciones
            </th>
          </tr>
        </thead>

        <tbody>
          {proyectos.map(
            (
              proyecto,
              indice
            ) => (
              <tr
                key={
                  proyecto.idProyecto
                }
              >
                <td className="proyectos-number-cell">
                  {numeroInicial + indice}
                </td>

                <td>
                  <strong>
                    {proyecto.nombre}
                  </strong>
                </td>

                <td>
                  {proyecto.descripcion ||
                    "Sin descripción"}
                </td>

                <td>
                  <button
                    type="button"
                    disabled={guardando}
                    onClick={() => {
                      onCambiarEstado(
                        proyecto
                      );
                    }}
                    title={
                      proyecto.activo
                        ? "Marcar como inactivo"
                        : "Volver a activar"
                    }
                    className={
                      proyecto.activo
                        ? "proyectos-status proyectos-status--active"
                        : "proyectos-status proyectos-status--inactive"
                    }
                  >
                    {proyecto.activo
                      ? "Activo"
                      : "Inactivo"}
                  </button>
                </td>

                <td className="proyectos-actions-cell">
                  <button
                    type="button"
                    title="Editar proyecto"
                    aria-label={
                      `Editar ${proyecto.nombre}`
                    }
                    disabled={guardando}
                    onClick={() => {
                      onEditar(
                        proyecto
                      );
                    }}
                    className="proyectos-icon-button proyectos-icon-button--edit"
                  >
                    <PencilIcon />
                  </button>

                  <button
                    type="button"
                    title="Eliminar proyecto"
                    aria-label={
                      `Eliminar ${proyecto.nombre}`
                    }
                    disabled={guardando}
                    onClick={() => {
                      onEliminar(
                        proyecto
                      );
                    }}
                    className="proyectos-icon-button proyectos-icon-button--delete"
                  >
                    <CloseIcon />
                  </button>
                </td>
              </tr>
            )
          )}
        </tbody>
      </table>
    </div>
  );
}