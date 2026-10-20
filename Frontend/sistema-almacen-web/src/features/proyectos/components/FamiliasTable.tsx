import type {
  Familia,
} from "../../../types/familia";

import {
  CloseIcon,
  PencilIcon,
} from "./IconosProyectos";

interface FamiliasTableProps {
  familias: Familia[];
  guardando: boolean;
  numeroInicial: number;

  onEditar: (
    familia: Familia
  ) => void;

  onEliminar: (
    familia: Familia
  ) => void;

  onCambiarEstado: (
    familia: Familia
  ) => void;
}

// Muestra las familias registradas
// y sus acciones principales.
export function FamiliasTable({
  familias,
  guardando,
  numeroInicial,
  onEditar,
  onEliminar,
  onCambiarEstado,
}: FamiliasTableProps) {
  if (familias.length === 0) {
    return (
      <div className="proyectos-empty">
        No hay familias que coincidan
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
              Proyecto
            </th>

            <th>
              Familia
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
          {familias.map(
            (
              familia,
              indice
            ) => (
              <tr
                key={
                  familia.idFamilia
                }
              >
                <td className="proyectos-number-cell">
                  {numeroInicial + indice}
                </td>

                <td>
                  {familia.nombreProyecto}
                </td>

                <td>
                  <strong>
                    {familia.nombre}
                  </strong>
                </td>

                <td>
                  {familia.descripcion ||
                    "Sin descripción"}
                </td>

                <td>
                  <button
                    type="button"
                    disabled={guardando}
                    onClick={() => {
                      onCambiarEstado(
                        familia
                      );
                    }}
                    title={
                      familia.activo
                        ? "Marcar como inactiva"
                        : "Volver a activar"
                    }
                    className={
                      familia.activo
                        ? "proyectos-status proyectos-status--active"
                        : "proyectos-status proyectos-status--inactive"
                    }
                  >
                    {familia.activo
                      ? "Activa"
                      : "Inactiva"}
                  </button>
                </td>

                <td className="proyectos-actions-cell">
                  <button
                    type="button"
                    title="Editar familia"
                    aria-label={
                      `Editar ${familia.nombre}`
                    }
                    disabled={guardando}
                    onClick={() => {
                      onEditar(
                        familia
                      );
                    }}
                    className="proyectos-icon-button proyectos-icon-button--edit"
                  >
                    <PencilIcon />
                  </button>

                  <button
                    type="button"
                    title="Eliminar familia"
                    aria-label={
                      `Eliminar ${familia.nombre}`
                    }
                    disabled={guardando}
                    onClick={() => {
                      onEliminar(
                        familia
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