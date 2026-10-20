import type {
  Familia,
} from "../../../types/familia";

import type {
  Proyecto,
} from "../../../types/proyecto";

import type {
  FiltroEstadoProyecto,
  TabProyectos,
} from "../types/proyectos.types";

interface FiltrosProyectosProps {
  tabActiva: TabProyectos;

  textoFiltro: string;

  filtroEstado:
    FiltroEstadoProyecto;

  filtroProyecto: number;

  filtroFamilia: number;

  proyectos: Proyecto[];

  familiasDisponibles:
    Familia[];

  onCambiarTexto: (
    texto: string
  ) => void;

  onCambiarEstado: (
    estado:
      FiltroEstadoProyecto
  ) => void;

  onCambiarProyecto: (
    idProyecto: number
  ) => void;

  onCambiarFamilia: (
    idFamilia: number
  ) => void;

  onLimpiar: () => void;
}

// Muestra los filtros del catálogo
// seleccionado.
export function FiltrosProyectos({
  tabActiva,
  textoFiltro,
  filtroEstado,
  filtroProyecto,
  filtroFamilia,
  proyectos,
  familiasDisponibles,
  onCambiarTexto,
  onCambiarEstado,
  onCambiarProyecto,
  onCambiarFamilia,
  onLimpiar,
}: FiltrosProyectosProps) {
  const placeholder =
    tabActiva === "proyectos"
      ? "Nombre o descripción del proyecto"
      : tabActiva === "familias"
        ? "Familia, proyecto o descripción"
        : "Estación, familia o proyecto";

  const mostrarProyecto =
    tabActiva === "familias" ||
    tabActiva === "estaciones";

  const mostrarFamilia =
    tabActiva === "estaciones";

  return (
    <div className="proyectos-filters">
      <div className="proyectos-filter-group">
        <label
          htmlFor="buscarProyectos"
          className="proyectos-filter-label"
        >
          Buscar
        </label>

        <input
          id="buscarProyectos"
          type="search"
          value={
            textoFiltro
          }
          onChange={(event) => {
            onCambiarTexto(
              event.target.value
            );
          }}
          placeholder={
            placeholder
          }
          className="proyectos-filter-input"
        />
      </div>

      {mostrarProyecto && (
        <div className="proyectos-filter-group">
          <label
            htmlFor="filtroProyecto"
            className="proyectos-filter-label"
          >
            Proyecto
          </label>

          <select
            id="filtroProyecto"
            value={
              filtroProyecto > 0
                ? filtroProyecto
                : ""
            }
            onChange={(event) => {
              onCambiarProyecto(
                Number(
                  event.target.value
                )
              );
            }}
            className="proyectos-filter-select"
          >
            <option value="">
              Todos los proyectos
            </option>

            {proyectos.map(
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
        </div>
      )}

      {mostrarFamilia && (
        <div className="proyectos-filter-group">
          <label
            htmlFor="filtroFamilia"
            className="proyectos-filter-label"
          >
            Familia
          </label>

          <select
            id="filtroFamilia"
            value={
              filtroFamilia > 0
                ? filtroFamilia
                : ""
            }
            onChange={(event) => {
              onCambiarFamilia(
                Number(
                  event.target.value
                )
              );
            }}
            className="proyectos-filter-select"
          >
            <option value="">
              Todas las familias
            </option>

            {familiasDisponibles.map(
              (familia) => (
                <option
                  key={
                    familia.idFamilia
                  }
                  value={
                    familia.idFamilia
                  }
                >
                  {familia.nombre}
                </option>
              )
            )}
          </select>
        </div>
      )}

      <div className="proyectos-filter-group">
        <label
          htmlFor="filtroEstado"
          className="proyectos-filter-label"
        >
          Estado
        </label>

        <select
          id="filtroEstado"
          value={
            filtroEstado
          }
          onChange={(event) => {
            onCambiarEstado(
              event.target.value as
                FiltroEstadoProyecto
            );
          }}
          className="proyectos-filter-select"
        >
          <option value="todos">
            Todos
          </option>

          <option value="activos">
            Activos
          </option>

          <option value="inactivos">
            Inactivos
          </option>
        </select>
      </div>

      <button
        type="button"
        onClick={
          onLimpiar
        }
        className="proyectos-clear-filters"
      >
        Limpiar filtros
      </button>
    </div>
  );
}