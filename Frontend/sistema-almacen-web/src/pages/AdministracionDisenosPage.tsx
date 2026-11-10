import { apiClient }
    from "../api/apiClient";

import { useEffect, useState } from "react";

import {
    obtenerArnesesAdministracion
} from "../services/administracionDisenosService";

import { Layout as AppLayout }
    from "../layouts/app-layout/AppLayout";

export function AdministracionDisenosPage() {
    const [arneses, setArneses] = useState<any[]>([]);

    const [filtro, setFiltro] = useState("");

    const [filtroProyecto,
        setFiltroProyecto] =
        useState("");

    const [filtroFamilia,
        setFiltroFamilia] =
        useState("");

    const [filtroDisenos,
        setFiltroDisenos] =
        useState("todos");


    const [numeroParteSeleccionado,
        setNumeroParteSeleccionado] =
        useState<string | null>(null);


    const [versiones,
        setVersiones] =
        useState<any[]>([]);

    useEffect(() => {
        cargar();
    }, []);


    async function cargar() {

        const data =
            await obtenerArnesesAdministracion();

        setArneses(data);

    }

    async function cargarVersiones(
        numeroParte: string
    ) {

        const response =
            await apiClient.get(
                `/arneses/versiones/${numeroParte}`
            );

        console.table(
            response.data
        );

        setVersiones(
            response.data
        );

        setNumeroParteSeleccionado(
            numeroParte
        );
    }


    const versionesPorArnes =

        arneses.reduce(
            (
                acumulado: Record<string, number>,
                arnes: any
            ) => {

                acumulado[
                    arnes.numeroParteArnes
                ] =
                    (
                        acumulado[
                        arnes.numeroParteArnes
                        ] || 0
                    ) + 1;

                return acumulado;

            },
            {}
        );

    const proyectos = [
        ...new Set(
            arneses.map(
                a => a.nombreProyecto
            )
        )
    ].sort();

    const familias = [
        ...new Set(
            arneses.map(
                a => a.nombreFamilia
            )
        )
    ].sort();

    const arnesesAgrupados =
        arneses.filter(
            a => a.activo === true
        );


    return (

        <AppLayout>
            <div
                style={{
                    padding: "24px"
                }}
            >
                <h1>
                    Cambios de Diseño 5MF
                </h1>
                <p
                    style={{
                        color: "#64748b",
                        marginBottom: "16px"
                    }}
                >
                    Arneses: {arnesesAgrupados.length}
                    {" | "}
                    Diseños registrados: {arneses.length}
                </p>



                <input
                    type="text"
                    placeholder="Buscar número de parte..."
                    value={filtro}
                    onChange={(e) =>
                        setFiltro(
                            e.target.value
                        )
                    }
                />
                <div
                    style={{
                        display: "flex",
                        gap: "12px",
                        marginTop: "12px",
                        marginBottom: "20px",
                        flexWrap: "wrap"
                    }}
                >

                    <select
                        value={filtroProyecto}
                        onChange={(e) =>
                            setFiltroProyecto(
                                e.target.value
                            )
                        }
                    >
                        <option value="">
                            Todos los proyectos
                        </option>

                        {
                            proyectos.map(
                                proyecto => (
                                    <option
                                        key={proyecto}
                                        value={proyecto}
                                    >
                                        {proyecto}
                                    </option>
                                )
                            )
                        }
                    </select>

                    <select
                        value={filtroFamilia}
                        onChange={(e) =>
                            setFiltroFamilia(
                                e.target.value
                            )
                        }
                    >
                        <option value="">
                            Todas las familias
                        </option>

                        {
                            familias.map(
                                familia => (
                                    <option
                                        key={familia}
                                        value={familia}
                                    >
                                        {familia}
                                    </option>
                                )
                            )
                        }
                    </select>

                    <select
                        value={filtroDisenos}
                        onChange={(e) =>
                            setFiltroDisenos(
                                e.target.value
                            )
                        }
                    >
                        <option value="todos">
                            Todos
                        </option>

                        <option value="uno">
                            Solo 1 diseño
                        </option>

                        <option value="multiples">
                            Múltiples diseños
                        </option>
                    </select>

                </div>

                <table
                    style={{
                        width: "100%",
                        borderCollapse: "collapse"
                    }}
                >
                    <thead>
                        <tr>
                            <th>Proyecto</th>
                            <th>Familia</th>
                            <th>Número Parte</th>
                            <th>Diseño Vigente</th>
                            <th>Diseños</th>
                            <th>Estado</th>
                            <th>Activo</th>

                        </tr>
                    </thead>

                    <tbody>
                        {
                            arnesesAgrupados
                                .filter(
                                    (arnes) => {

                                        const coincideBusqueda =
                                            (
                                                arnes.numeroParteArnes +
                                                " " +
                                                arnes.nombreFamilia +
                                                " " +
                                                arnes.nivelDiseno +
                                                " " +
                                                arnes.nombreProyecto
                                            )
                                                .toUpperCase()
                                                .includes(
                                                    filtro.toUpperCase()
                                                );

                                        const coincideProyecto =
                                            !filtroProyecto ||
                                            arnes.nombreProyecto ===
                                            filtroProyecto;

                                        const coincideFamilia =
                                            !filtroFamilia ||
                                            arnes.nombreFamilia ===
                                            filtroFamilia;

                                        const totalDisenos =
                                            versionesPorArnes[
                                            arnes.numeroParteArnes
                                            ];

                                        const coincideDisenos =
                                            filtroDisenos === "todos"
                                                ? true
                                                : filtroDisenos === "uno"
                                                    ? totalDisenos === 1
                                                    : totalDisenos > 1;

                                        return (
                                            coincideBusqueda &&
                                            coincideProyecto &&
                                            coincideFamilia &&
                                            coincideDisenos
                                        );

                                    }
                                )

                                .map(
                                    arnes => (
                                        <tr
                                            key={
                                                arnes.idArnes
                                            }
                                        >
                                            <td>
                                                {
                                                    arnes.nombreProyecto

                                                }

                                            </td>

                                            <td>
                                                {
                                                    arnes.nombreFamilia
                                                }
                                            </td>

                                            <td>
                                                {
                                                    arnes.numeroParteArnes
                                                }
                                            </td>
                                            <td>
                                                {
                                                    arnes.nivelDiseno
                                                }
                                            </td>

                                            <td>
                                                <button
                                                    onClick={() =>
                                                        cargarVersiones(
                                                            arnes.numeroParteArnes
                                                        )
                                                    }
                                                >
                                                    Ver (
                                                    {
                                                        versionesPorArnes[
                                                        arnes.numeroParteArnes
                                                        ]
                                                    }
                                                    )
                                                </button>
                                            </td>

                                            <td>
                                                {
                                                    arnes.estado
                                                }
                                            </td>

                                            <td>
                                                {
                                                    arnes.activo
                                                        ? "Sí"
                                                        : "No"
                                                }
                                            </td>
                                        </tr>
                                    )
                                )
                        }
                    </tbody>
                </table>
            </div>

            {
                numeroParteSeleccionado && (
                    <div
                        onClick={() =>
                            setNumeroParteSeleccionado(
                                null
                            )
                        }
                        style={{
                            position: "fixed",
                            inset: 0,
                            background:
                                "rgba(0,0,0,0.45)",
                            display: "flex",
                            justifyContent: "center",
                            alignItems: "center",
                            zIndex: 9999
                        }}
                    >
                        <div
                            onClick={(e) =>
                                e.stopPropagation()
                            }
                            style={{
                                background: "#fff",
                                padding: "24px",
                                borderRadius: "12px",
                                width: "700px",
                                maxWidth: "95%"
                            }}
                        >
                            <h2>
                                {numeroParteSeleccionado}
                            </h2>
                            <div
                                style={{
                                    display: "flex",
                                    gap: "16px",
                                    marginBottom: "20px",
                                    color: "#64748b"
                                }}
                            >
                                <span>
                                    Diseños:
                                    {" "}
                                    {versiones.length}
                                </span>

                                <span>
                                    Vigente:
                                    {" "}
                                    {
                                        versiones.find(
                                            v => v.vigente
                                        )?.nivelDiseno ??
                                        "-"
                                    }
                                </span>
                            </div>

                            <p
                                style={{
                                    color: "#64748b",
                                    marginBottom: "20px"
                                }}
                            >
                                Diseños registrados:
                                {" "}
                                {versiones.length}
                            </p>

                            {

                                [...versiones]
                                    .sort(
                                        (a, b) => {

                                            if (
                                                a.vigente &&
                                                !b.vigente
                                            ) {
                                                return -1;
                                            }

                                            if (
                                                !a.vigente &&
                                                b.vigente
                                            ) {
                                                return 1;
                                            }

                                            return b.nivelDiseno.localeCompare(
                                                a.nivelDiseno
                                            );
                                        }
                                    )

                                    .map(
                                        (a) => (
                                            <div
                                                key={a.idArnes}
                                                style={{
                                                    border:
                                                        a.vigente
                                                            ? "2px solid #16a34a"
                                                            : "1px solid #e2e8f0",
                                                    padding: "12px",
                                                    marginBottom: "8px",
                                                    background:
                                                        a.vigente
                                                            ? "#f0fdf4"
                                                            : "#ffffff",
                                                }}
                                            >
                                                <div
                                                    style={{
                                                        display: "grid",
                                                        gridTemplateColumns:
                                                            "140px 1fr",
                                                        gap: "8px"
                                                    }}
                                                >
                                                    <strong>
                                                        Diseño
                                                    </strong>

                                                    <div
                                                        style={{
                                                            fontWeight: 700,
                                                            color:
                                                                a.vigente
                                                                    ? "#16a34a"
                                                                    : "#64748b"
                                                        }}
                                                    >
                                                        {
                                                            a.vigente
                                                                ? "✅ Vigente - "
                                                                : "📜 Histórico - "
                                                        }

                                                        {a.nivelDiseno}
                                                    </div>

                                                    <strong>
                                                        Estado
                                                    </strong>

                                                    <div>
                                                        {a.estado}
                                                    </div>

                                                    <strong>
                                                        Familia
                                                    </strong>

                                                    <div>
                                                        {a.nombreFamilia}
                                                    </div>

                                                    <strong>
                                                        Proyecto
                                                    </strong>

                                                    <div>
                                                        {a.nombreProyecto}
                                                    </div>

                                                </div>
                                            </div>
                                        )
                                    )
                            }
                            <button
                                onClick={() =>
                                    setNumeroParteSeleccionado(
                                        null
                                    )
                                }
                            >
                                Cerrar
                            </button>

                        </div>
                    </div>
                )
            }
        </AppLayout>
    );
}