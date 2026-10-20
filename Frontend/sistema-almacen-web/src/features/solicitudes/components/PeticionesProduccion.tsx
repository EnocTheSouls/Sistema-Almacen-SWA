import type {
    Solicitud,
} from "../../../types/solicitud";

import {
    SolicitudesTable,
} from "./SolicitudesTable";

import {
    productionActiveSectionStyle,
    productionCounterStyle,
    productionDescriptionStyle,
    productionResultsHeaderStyle,
    productionSectionTitleStyle,
} from "../styles/solicitudes.styles";

interface PeticionesProduccionProps {
    solicitudes: Solicitud[];
    cargando: boolean;
    modoMovil: boolean;

    onSeleccionar: (
        solicitud: Solicitud
    ) => void;
}

// Muestra las requisiciones activas
// correspondientes al rol Producción.
export function PeticionesProduccion({
    solicitudes,
    cargando,
    modoMovil,
    onSeleccionar,
}: PeticionesProduccionProps) {
    return (
        <section
            style={
                productionActiveSectionStyle
            }
        >
            <div
                style={{
                    ...productionResultsHeaderStyle,

                    flexDirection:
                        modoMovil
                            ? "column"
                            : "row",

                    alignItems:
                        modoMovil
                            ? "stretch"
                            : "center",
                }}
            >
                <div>
                    <h2
                        style={
                            productionSectionTitleStyle
                        }
                    >
                        Pendientes
                    </h2>

                    <p
                        style={
                            productionDescriptionStyle
                        }
                    >
                        Consulta el estado de las
                        requisiciones pendientes y
                        parciales.
                    </p>
                </div>

                <span
                    style={
                        productionCounterStyle
                    }
                >
                    {solicitudes.length}{" "}
                    {solicitudes.length === 1
                        ? "petición"
                        : "peticiones"}
                </span>
            </div>

            <SolicitudesTable
                solicitudes={
                    solicitudes
                }
                cargando={
                    cargando
                }
                onSeleccionar={
                    onSeleccionar
                }
            />
        </section>
    );
}