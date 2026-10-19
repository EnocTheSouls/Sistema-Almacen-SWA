import type {
    RefObject,
} from "react";

import {
    labelStyle,
    multiSelectArrowStyle,
    multiSelectButtonStyle,
    multiSelectContainerStyle,
    multiSelectMenuStyle,
    multiSelectOptionStyle,
    multiSelectSeparatorStyle,
} from "../styles/surtidoMrp.styles";

interface SelectorTipoMaterialProps {
    tiposSeleccionados: string[];
    abierto: boolean;
    deshabilitado: boolean;

    contenedorRef:
        RefObject<HTMLDivElement | null>;

    onAlternarMenu: () => void;

    onSeleccionarTodos: () => void;

    onAlternarTipo: (
        tipo: string
    ) => void;
}

const TIPOS_MATERIAL = [
    "C",
    "P",
    "S",
    "W",
];

// Permite seleccionar uno o varios
// tipos de material.
export function SelectorTipoMaterial({
    tiposSeleccionados,
    abierto,
    deshabilitado,
    contenedorRef,
    onAlternarMenu,
    onSeleccionarTodos,
    onAlternarTipo,
}: SelectorTipoMaterialProps) {
    const textoSeleccion =
        tiposSeleccionados.length === 0
            ? "Todos"
            : tiposSeleccionados.length ===
                TIPOS_MATERIAL.length
                ? "Todos los tipos"
                : tiposSeleccionados.join(", ");

    return (
        <div style={multiSelectContainerStyle}>
            <div
                ref={contenedorRef}
                style={multiSelectContainerStyle}
            >
                <span style={labelStyle}>
                    Tipo de material
                </span>

                <button
                    type="button"
                    disabled={deshabilitado}
                    onClick={onAlternarMenu}
                    aria-haspopup="listbox"
                    aria-expanded={abierto}
                    style={{
                        ...multiSelectButtonStyle,

                        opacity:
                            deshabilitado
                                ? 0.55
                                : 1,

                        cursor:
                            deshabilitado
                                ? "not-allowed"
                                : "pointer",
                    }}
                >
                    <span>
                        {textoSeleccion}
                    </span>

                    <span
                        aria-hidden="true"
                        style={{
                            ...multiSelectArrowStyle,

                            transform:
                                abierto
                                    ? "rotate(180deg)"
                                    : "rotate(0deg)",
                        }}
                    >
                        ▼
                    </span>
                </button>

                {abierto &&
                    !deshabilitado && (
                        <div
                            role="listbox"
                            aria-multiselectable="true"
                            style={
                                multiSelectMenuStyle
                            }
                        >
                            <label
                                style={
                                    multiSelectOptionStyle
                                }
                            >
                                <input
                                    type="checkbox"
                                    checked={
                                        tiposSeleccionados
                                            .length === 0
                                    }
                                    onChange={
                                        onSeleccionarTodos
                                    }
                                />

                                <span>
                                    Todos
                                </span>
                            </label>

                            <div
                                style={
                                    multiSelectSeparatorStyle
                                }
                            />

                            {TIPOS_MATERIAL.map(
                                (tipo) => (
                                    <label
                                        key={tipo}
                                        style={
                                            multiSelectOptionStyle
                                        }
                                    >
                                        <input
                                            type="checkbox"
                                            checked={
                                                tiposSeleccionados
                                                    .includes(
                                                        tipo
                                                    )
                                            }
                                            onChange={() => {
                                                onAlternarTipo(
                                                    tipo
                                                );
                                            }}
                                        />

                                        <span>
                                            {tipo}
                                        </span>
                                    </label>
                                )
                            )}
                        </div>
                    )}
            </div>
        </div>
    );
}