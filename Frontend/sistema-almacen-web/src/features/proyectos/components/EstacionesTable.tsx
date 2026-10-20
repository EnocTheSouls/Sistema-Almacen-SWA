import type {
  Estacion,
} from "../../../types/estacion";

import {
  CloseIcon,
  PencilIcon,
} from "./IconosProyectos";

interface EstacionesTableProps {
  estaciones: Estacion[];
  guardando: boolean;
  numeroInicial: number;

  onEditar: (
    estacion: Estacion
  ) => void;

  onEliminar: (
    estacion: Estacion
  ) => void;

  onCambiarEstado: (
    estacion: Estacion
  ) => void;
}

// Muestra las estaciones registradas
// y sus acciones principales.
export function EstacionesTable({
  estaciones,
  guardando,
  numeroInicial,
  onEditar,
  onEliminar,
  onCambiarEstado,
}: EstacionesTableProps) {
  if (estaciones.length === 0) {
    return (
      <div className="proyectos-empty">
        No hay estaciones que coincidan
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
              Estación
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
          {estaciones.map(
            (
              estacion,
              indice
            ) => (
              <tr
                key={
                  estacion.idEstacion
                }
              >
                <td className="proyectos-number-cell">
                  {numeroInicial + indice}
                </td>

                <td>
                  {estacion.nombreProyecto}
                </td>

                <td>
                  {estacion.nombreFamilia}
                </td>

                <td>
                  <strong>
                    {estacion.nombre}
                  </strong>
                </td>

                <td>
                  <button
                    type="button"
                    disabled={guardando}
                    onClick={() => {
                      onCambiarEstado(
                        estacion
                      );
                    }}
                    title={
                      estacion.activo
                        ? "Marcar como inactiva"
                        : "Volver a activar"
                    }
                    className={
                      estacion.activo
                        ? "proyectos-status proyectos-status--active"
                        : "proyectos-status proyectos-status--inactive"
                    }
                  >
                    {estacion.activo
                      ? "Activa"
                      : "Inactiva"}
                  </button>
                </td>

                <td className="proyectos-actions-cell">
                  <button
                    type="button"
                    title="Editar estación"
                    aria-label={
                      `Editar ${estacion.nombre}`
                    }
                    disabled={guardando}
                    onClick={() => {
                      onEditar(
                        estacion
                      );
                    }}
                    className="proyectos-icon-button proyectos-icon-button--edit"
                  >
                    <PencilIcon />
                  </button>

                  <button
                    type="button"
                    title="Eliminar estación"
                    aria-label={
                      `Eliminar ${estacion.nombre}`
                    }
                    disabled={guardando}
                    onClick={() => {
                      onEliminar(
                        estacion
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