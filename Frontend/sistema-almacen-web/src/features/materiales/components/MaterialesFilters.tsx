import type {
    FiltroEstado,
} from "../types/materiales.types";

import type {
    ReactNode,
} from "react";

interface MaterialesFiltersProps {
    busqueda: string;
    filtroGenericCode: string;
    filtroEstado: FiltroEstado;
    filtroProyecto: string;
    filtroFamilia: string;
    filtroEstacion: string;

    genericCodesDisponibles: string[];
    proyectosDisponibles: string[];
    familiasDisponibles: string[];
    estacionesDisponibles: string[];

    onBusquedaChange: (
        valor: string
    ) => void;

    onGenericCodeChange: (
        valor: string
    ) => void;

    onEstadoChange: (
        valor: FiltroEstado
    ) => void;

    onProyectoChange: (
        valor: string
    ) => void;

    onFamiliaChange: (
        valor: string
    ) => void;

    onEstacionChange: (
        valor: string
    ) => void;

    onLimpiar: () => void;
}

// Controles para filtrar el catálogo.
export function MaterialesFilters({
    busqueda,
    filtroGenericCode,
    filtroEstado,
    filtroProyecto,
    filtroFamilia,
    filtroEstacion,
    genericCodesDisponibles,
    proyectosDisponibles,
    familiasDisponibles,
    estacionesDisponibles,
    onBusquedaChange,
    onGenericCodeChange,
    onEstadoChange,
    onProyectoChange,
    onFamiliaChange,
    onEstacionChange,
    onLimpiar,
}: MaterialesFiltersProps) {

    return (
        <div style={filtersStyle}>
            <FilterGroup
                label="Buscar material"
                htmlFor="buscarMaterial"
            >
                <input
                    id="buscarMaterial"
                    type="text"
                    value={busqueda}
                    onChange={(event) => {
                        onBusquedaChange(
                            event.target.value
                        );
                    }}
                    placeholder="Número de parte o descripción"
                    style={inputStyle}
                />
            </FilterGroup>

            <FilterGroup
                label="Generic Code"
                htmlFor="filtroGeneric"
            >
                <select
                    id="filtroGeneric"
                    value={filtroGenericCode}
                    onChange={(event) => {
                        onGenericCodeChange(
                            event.target.value
                        );
                    }}
                    style={inputStyle}
                >
                    {genericCodesDisponibles.map(
                        (codigo) => (
                            <option
                                key={codigo}
                                value={codigo}
                            >
                                {codigo}
                            </option>
                        )
                    )}
                </select>
            </FilterGroup>

            <FilterGroup
                label="Proyecto"
                htmlFor="filtroProyecto"
            >
                <select
                    id="filtroProyecto"
                    value={filtroProyecto}
                    onChange={(event) => {
                        onProyectoChange(
                            event.target.value
                        );
                    }}
                    style={inputStyle}
                >
                    <option value="">
                        Todos los proyectos
                    </option>

                    {proyectosDisponibles.map(
                        (proyecto) => (
                            <option
                                key={proyecto}
                                value={proyecto}
                            >
                                {proyecto}
                            </option>
                        )
                    )}
                </select>
            </FilterGroup>

            <FilterGroup
                label="Familia"
                htmlFor="filtroFamilia"
            >
                <select
                    id="filtroFamilia"
                    value={filtroFamilia}
                    onChange={(event) => {
                        onFamiliaChange(
                            event.target.value
                        );
                    }}
                    style={inputStyle}
                >
                    <option value="">
                        Todas las familias
                    </option>

                    {familiasDisponibles.map(
                        (familia) => (
                            <option
                                key={familia}
                                value={familia}
                            >
                                {familia}
                            </option>
                        )
                    )}
                </select>
            </FilterGroup>

            <FilterGroup
                label="Estación"
                htmlFor="filtroEstacion"
            >
                <select
                    id="filtroEstacion"
                    value={filtroEstacion}
                    onChange={(event) => {
                        onEstacionChange(
                            event.target.value
                        );
                    }}
                    style={inputStyle}
                >
                    <option value="">
                        Todas las estaciones
                    </option>

                    <option value="SIN ESTACION">
                        Sin estación
                    </option>

                    {estacionesDisponibles.map(
                        (estacion) => (
                            <option
                                key={estacion}
                                value={estacion}
                            >
                                {estacion}
                            </option>
                        )
                    )}
                </select>
            </FilterGroup>

            <FilterGroup
                label="Estado"
                htmlFor="filtroEstado"
            >
                <select
                    id="filtroEstado"
                    value={filtroEstado}
                    onChange={(event) => {
                        onEstadoChange(
                            event.target
                                .value as FiltroEstado
                        );
                    }}
                    style={inputStyle}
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
            </FilterGroup>

            <button
                type="button"
                onClick={onLimpiar}
                style={secondaryButtonStyle}
            >
                Limpiar filtros
            </button>
        </div>
    );

}

interface FilterGroupProps {
    label: string;
    htmlFor: string;
    children: ReactNode;
}

function FilterGroup({
    label,
    htmlFor,
    children,
}: FilterGroupProps) {
    return (
        <div style={filterGroupStyle}>
            <label
                htmlFor={htmlFor}
                style={labelStyle}
            >
                {label}
            </label>

            {children}
        </div>
    );
}

const filtersStyle = {
    display: "grid",

    gridTemplateColumns:
        "repeat(auto-fit, minmax(min(100%, 210px), 1fr))",

    alignItems: "end",
    gap: "13px",

    width: "100%",
    maxWidth: "100%",
    minWidth: 0,

    marginBottom: "23px",
    padding: "17px",

    boxSizing: "border-box" as const,

    border:
        "1px solid #e2e8f0",

    borderRadius: "10px",
    background: "#f8fafc",
};

const filterGroupStyle = {
    display: "flex",
    flexDirection: "column" as const,
    gap: "7px",

    width: "100%",
    maxWidth: "100%",
    minWidth: 0,
};

const labelStyle = {
    color: "#17335f",
    fontSize: "13px",
    fontWeight: "700",
};

const inputStyle = {
    width: "100%",
    minHeight: "43px",

    boxSizing:
        "border-box" as const,

    padding: "9px 12px",

    border:
        "1px solid #cbd5e1",

    borderRadius: "8px",
    background: "#ffffff",
    color: "#102957",

    fontFamily: "inherit",
    fontSize: "14px",
    outline: "none",
};

const secondaryButtonStyle = {
    minHeight: "43px",
    padding: "10px 17px",

    border:
        "1px solid #cbd5e1",

    borderRadius: "9px",
    background: "#ffffff",
    color: "#334155",

    fontSize: "14px",
    fontWeight: "700",

    cursor: "pointer",
    whiteSpace: "nowrap" as const,
};