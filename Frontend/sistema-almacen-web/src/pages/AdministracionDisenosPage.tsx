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

    const [mensajeError,
        setMensajeError] =
        useState("");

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

       

        setVersiones(
            response.data
        );

        setNumeroParteSeleccionado(
            numeroParte
        );
    }
    async function activarMostrarMrp(
        idArnes: number
    ) {
        try {

            setMensajeError("");

            await apiClient.put(
                `/arneses/${idArnes}/mostrar-mrp`
            );

            if (
                numeroParteSeleccionado
            ) {
                await cargarVersiones(
                    numeroParteSeleccionado
                );

                await cargar();
            }
        }
        catch (error: any) {

            setMensajeError(
                error?.response?.data?.mensaje ??
                "No fue posible actualizar el diseño."
            );
        }
    };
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

    const filtroStyle = {
        height: "44px",
        border: "1px solid #cbd5e1",
        borderRadius: "10px",
        padding: "0 14px",
        background: "#ffffff",
        color: "#0f172a",
        fontSize: "14px",
        minWidth: "180px"
    };


    const botonSecundarioStyle = {
        height: "40px",
        border: "1px solid #bfdbfe",
        borderRadius: "999px",
        padding: "0 16px",
        background: "#eff6ff",
        color: "#2563eb",
        cursor: "pointer",
        fontWeight: 700,
        fontSize: "14px"
    };

    const botonPrimarioStyle = {
        height: "40px",
        border: "none",
        borderRadius: "8px",
        padding: "0 16px",
        background: "#1d4ed8",
        color: "#ffffff",
        cursor: "pointer",
        fontWeight: 600,
        fontSize: "14px"
    };

    const headerStyle = {
        padding: "18px",
        textAlign: "left" as const,
        fontWeight: 700,
        color: "#0f172a",
        background: "#f8fafc",
        borderBottom: "2px solid #e2e8f0"
    };

    const cellStyle = {
        padding: "18px",
        borderBottom: "1px solid #edf2f7",
        color: "#334155"
    };

    return (

        <AppLayout>
            <div
                style={{
                    maxWidth: "1500px",
                    margin: "0 auto",
                    padding: "24px"
                }}
            >
                <div
                    style={{
                        background: "#ffffff",
                        borderRadius: "24px",
                        padding: "32px",
                        boxShadow:
                            "0 10px 30px rgba(15,23,42,.08)"
                    }}
                >

                    <h1
                        style={{
                            margin: 0,
                            fontSize: "42px",
                            fontWeight: 700,
                            color: "#0f2f68"
                        }}
                    >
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
                        style={filtroStyle}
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
                            style={filtroStyle}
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
                            style={filtroStyle}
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
                            style={filtroStyle}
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

                    <div className="swa-table-scroll">
                    <table
                        style={{
                            width: "100%",
                            borderCollapse: "collapse",
                            overflow: "hidden",
                            borderRadius: "16px"
                        }}
                    >
                        <thead>
                            <tr>
                                <th style={headerStyle}>Proyecto</th>
                                <th style={headerStyle}>Familia</th>
                                <th style={headerStyle}>Número Parte</th>
                                <th style={headerStyle}>Diseño MRP</th>
                                <th style={headerStyle}>Cambios</th>
                                <th style={headerStyle}>Estado</th>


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
                                                <td style={cellStyle}>
                                                    {
                                                        arnes.nombreProyecto

                                                    }

                                                </td>

                                                <td style={cellStyle}>
                                                    {
                                                        arnes.nombreFamilia
                                                    }
                                                </td>

                                                <td style={cellStyle}>
                                                    {
                                                        arnes.numeroParteArnes
                                                    }
                                                </td>
                                                <td style={cellStyle}>
                                                    {
                                                        arnes.nivelDiseno
                                                    }
                                                </td>

                                                <td style={cellStyle}>
                                                    <button
                                                        style={botonSecundarioStyle}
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

                                                <td style={cellStyle}>
                                                    {
                                                        arnes.estado
                                                    }
                                                </td>
                                            </tr>
                                        )
                                    )
                            }
                        </tbody>
                    </table>
                    </div>
                </div>
            </div>
            {
                numeroParteSeleccionado && (
                    <div
                        onClick={() => {
                            setNumeroParteSeleccionado(
                                null
                            );

                            setMensajeError("");
                        }}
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
                                background: "#ffffff",
                                borderRadius: "16px",
                                padding: "32px",
                                boxShadow:
                                    "0 10px 30px rgba(15, 23, 42, 0.15)",
                                border:
                                    "1px solid #e2e8f0",
                                width: "550px",
                                maxWidth: "95%",
                            }}
                        >

                            <h2>
                                {numeroParteSeleccionado}
                            </h2>

                            <div
                                style={{
                                    color: "#64748b",
                                    marginBottom: "20px"
                                }}
                            >
                                Diseños registrados: {versiones.length}
                            </div>


                            <div
                                style={{
                                    display: "grid",
                                    gridTemplateColumns:
                                        "140px 80px 220px",
                                    gap: "12px",
                                    fontWeight: 700,
                                    borderBottom: "1px solid #cbd5e1",
                                    paddingBottom: "8px",
                                    marginBottom: "12px"
                                }}
                            >
                                <div>Diseño</div>
                                <div>Visible</div>
                                <div>Acción</div>
                            </div>

                            {
                                [...versiones]
                                    .sort((a, b) =>
                                        b.nivelDiseno.localeCompare(
                                            a.nivelDiseno
                                        )
                                    )
                                    .map((a) => (
                                        <div
                                            key={a.idArnes}
                                            style={{
                                                padding: "12px",
                                                borderBottom:
                                                    "1px solid #e2e8f0"
                                            }}
                                        >
                                            <div
                                                style={{
                                                    display: "grid",
                                                    gridTemplateColumns:
                                                        "140px 80px 220px",
                                                    gap: "12px",
                                                    alignItems: "center"
                                                }}
                                            >
                                                <div>
                                                    {a.nivelDiseno}
                                                </div>

                                                <div>
                                                    {
                                                        a.mostrarMrp
                                                            ? "Sí"
                                                            : "No"
                                                    }
                                                </div>
                                                <div>
                                                    <button
                                                        style={
                                                            a.mostrarMrp
                                                                ? {
                                                                    ...botonSecundarioStyle,
                                                                    background: "#dcfce7",
                                                                    color: "#166534",
                                                                    border: "1px solid #86efac"
                                                                }
                                                                : botonSecundarioStyle
                                                        }
                                                        onClick={() =>
                                                            activarMostrarMrp(
                                                                a.idArnes
                                                            )
                                                        }
                                                    >
                                                        {
                                                            a.mostrarMrp
                                                                ? "Desactivar"
                                                                : "Activar"
                                                        }
                                                    </button>
                                                </div>


                                            </div>
                                        </div>
                                    ))
                            }

                            {
                                mensajeError && (
                                    <div
                                        style={{
                                            background: "#fef2f2",
                                            border: "1px solid #fecaca",
                                            color: "#b91c1c",
                                            padding: "12px",
                                            borderRadius: "8px",
                                            marginTop: "16px",
                                            marginBottom: "16px",
                                            fontWeight: 600
                                        }}
                                    >
                                        {mensajeError}
                                    </div>
                                )
                            }

                            <div
                                style={{
                                    marginTop: "16px",
                                    display: "flex",
                                    justifyContent: "flex-end"
                                }}
                            >
                                <button
                                    style={botonPrimarioStyle}
                                    onClick={() => {
                                        setNumeroParteSeleccionado(null);
                                        setMensajeError("");
                                    }}
                                >
                                    Cerrar
                                </button>
                            </div>
                        </div>
                    </div>
                )
            }
        </AppLayout>
    );
}