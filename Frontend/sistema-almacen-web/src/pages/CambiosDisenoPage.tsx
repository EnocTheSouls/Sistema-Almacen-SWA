import {
    useEffect,
    useState,
} from "react";

import {
    obtenerCambiosDiseno,
    obtenerMaterialesCambio,
} from "../api/cambiosDisenoApi";

import type {
    CambioDiseno,
} from "../types/cambioDiseno";

import type {
    CambioDisenoMaterial,
} from "../types/cambioDisenoMaterial";

export default function CambiosDisenoPage() {
    const [
        cambios,
        setCambios,
    ] = useState<CambioDiseno[]>([]);

    const [
        materiales,
        setMateriales,
    ] = useState<CambioDisenoMaterial[]>([]);

    const [
        cambioSeleccionado,
        setCambioSeleccionado,
    ] = useState<number | null>(
        null
    );

    useEffect(
        () => {
            void cargar();
        },
        []
    );

    async function cargar() {
        const resultado =
            await obtenerCambiosDiseno();

        setCambios(
            resultado
        );
    }

    async function verMateriales(
        idCambio: number
    ) {
        const resultado =
            await obtenerMaterialesCambio(
                idCambio
            );

        setCambioSeleccionado(
            idCambio
        );

        setMateriales(
            resultado
        );
    }

    return (
        <div
            style={{
                padding: "24px",
            }}
        >
            <h1>
                Cambios de Diseño
            </h1>

            {
                cambios.length === 0 && (
                    <p>
                        No hay cambios detectados.
                    </p>
                )
            }

            {
                cambios.map(
                    cambio => (
                        <div
                            key={
                                cambio.idCambio
                            }
                            style={{
                                border:
                                    "1px solid #cbd5e1",
                                borderRadius:
                                    "8px",
                                padding:
                                    "16px",
                                marginBottom:
                                    "12px",
                            }}
                        >
                            <strong>
                                {
                                    cambio.numeroArnesAnterior
                                }
                            </strong>

                            {" → "}

                            <strong>
                                {
                                    cambio.numeroArnesNuevo
                                }
                            </strong>

                            <br />

                            {
                                cambio.nivelDisenoAnterior
                            }

                            {" → "}

                            {
                                cambio.nivelDisenoNuevo
                            }

                            <br />

                            Estado:

                            {" "}

                            {
                                cambio.estado
                            }

                            <br />

                            <button
                                type="button"
                                onClick={() =>
                                    void verMateriales(
                                        cambio.idCambio
                                    )
                                }
                                style={{
                                    marginTop:
                                        "10px",
                                }}
                            >
                                Ver materiales
                            </button>
                        </div>
                    )
                )
            }

            {
                cambioSeleccionado !==
                null && (
                    <div
                        style={{
                            marginTop:
                                "24px",

                            padding:
                                "16px",

                            border:
                                "1px solid #cbd5e1",

                            borderRadius:
                                "8px",
                        }}
                    >
                        <h2>
                            Materiales del cambio
                        </h2>

                        {
                            materiales.length ===
                                0
                                ? (
                                    <p>
                                        No hay materiales registrados.
                                    </p>
                                )
                                : (
                                    materiales.map(
                                        material => (
                                            <div
                                                key={
                                                    material.idCambioMaterial
                                                }
                                                style={{
                                                    marginBottom:
                                                        "8px",
                                                }}
                                            >
                                                <strong>
                                                    {
                                                        material.tipoCambio
                                                    }
                                                </strong>

                                                {" | Material: "}

                                                {
                                                    material.idMaterial
                                                }

                                                {" | Antes: "}

                                                {
                                                    material.cantidadAnterior ??
                                                    "-"
                                                }

                                                {" | Ahora: "}

                                                {
                                                    material.cantidadNueva ??
                                                    "-"
                                                }
                                            </div>
                                        )
                                    )
                                )
                        }
                    </div>
                )
            }
        </div>
    );
}