import { useEffect, useState } from "react";

import type { FormEvent } from "react";

import { Layout as AppLayout } from "../layouts/app-layout/AppLayout";

import { useNavigate } from "react-router-dom";

import { importarBom } from "../services/bomImportService";

import type { ResultadoImportacionBom } from "../services/bomImportService";

import { importarFiveMf } from "../services/fiveMfImportService";

import type { ResultadoImportacionFiveMf } from "../services/fiveMfImportService";

import { descargarBomList } from "../services/bomListService";

import { obtenerCambios5Mf } from "../services/cambio5MfService";

import { obtenerDetalleCambio5Mf } from "../services/cambio5MfDetalleService";

import { useMaterialPermissions } from "../features/materiales/hooks/useMaterialPermissions";

import { MaterialesHeader } from "../features/materiales/components/MaterialesHeader";

import { BomListModal } from "../features/materiales/components/BomListModal";

import type { ProyectoBom } from "../features/materiales/components/BomListModal";

import { FiveMfImportModal } from "../features/materiales/components/FiveMfImportModal";

import { BomImportModal } from "../features/materiales/components/BomImportModal";

import { obtenerMensajeError } from "../features/materiales/utils/materialError.utils";



export function Cambios5MfPage() {

    const navigate =
        useNavigate();

    const {
        puedeAdministrarMateriales,
        puedeImportarMateriales,
    } = useMaterialPermissions();

    const [mensajeExito, setMensajeExito] = useState("");
    const [errorCarga, setErrorCarga] = useState("");
    const [errorFormulario, setErrorFormulario] = useState("");

    const [cambios5Mf, setCambios5Mf] = useState<any[]>([]);

    const [cambioSeleccionado, setCambioSeleccionado] =
        useState<any | null>(null);

    const [detalleCambio, setDetalleCambio] =
        useState<any | null>(null);

    const [cargandoDetalleCambio, setCargandoDetalleCambio] =
        useState(false);

    const [mostrarImportacionBom, setMostrarImportacionBom] =
        useState(false);

    const [importandoBom, setImportandoBom] =
        useState(false);

    const [archivoBom, setArchivoBom] =
        useState<File | null>(null);

    const [resultadoImportacion, setResultadoImportacion] =
        useState<ResultadoImportacionBom | null>(null);

    const [mostrarImportacionFiveMf,
        setMostrarImportacionFiveMf] =
        useState(false);

    const [importandoFiveMf,
        setImportandoFiveMf] =
        useState(false);

    const [archivoFiveMf,
        setArchivoFiveMf] =
        useState<File | null>(null);

    const [resultadoFiveMf,
        setResultadoFiveMf] =
        useState<ResultadoImportacionFiveMf | null>(null);

    const [mostrarBomList,
        setMostrarBomList] =
        useState(false);

    const [descargandoBomList,
        setDescargandoBomList] =
        useState<ProyectoBom | null>(null);


    useEffect(() => {
        const cargarCambios = async () => {
            try {
                const datos =
                    await obtenerCambios5Mf();

                setCambios5Mf(datos);
            } catch (error) {
                console.error(error);

                setCambios5Mf([]);
            }
        };

        void cargarCambios();
    }, []);


    const abrirImportacionFiveMf = () => {
        if (!puedeImportarMateriales) {
            return;
        }



        setArchivoFiveMf(null);
        setResultadoFiveMf(null);
        setErrorFormulario("");
        setMensajeExito("");



        setMostrarImportacionFiveMf(
            true
        );
    };


    const cerrarImportacionFiveMf = () => {
        if (importandoFiveMf) {
            return;
        }

        setMostrarImportacionFiveMf(
            false
        );

        setArchivoFiveMf(null);
        setResultadoFiveMf(null);
        setErrorFormulario("");
    };



    const ejecutarImportacionFiveMf =
        async (
            event: FormEvent<HTMLFormElement>
        ) => {
            event.preventDefault();
            if (!puedeImportarMateriales) {
                setErrorFormulario(
                    "No tienes permiso para importar 5MF."
                );
                return;
            }



            if (!archivoFiveMf) {
                setErrorFormulario(
                    "Selecciona el archivo 5MF."
                );

                return;
            }

            try {
                setImportandoFiveMf(true);
                setErrorFormulario("");
                setResultadoFiveMf(null);

                const respuesta =
                    await importarFiveMf(
                        archivoFiveMf
                    );

                setResultadoFiveMf(
                    respuesta.resultado
                );

                setMensajeExito(
                    respuesta.mensaje
                );
            } catch (error) {
                setErrorFormulario(
                    obtenerMensajeError(
                        error,
                        "No se pudo importar el archivo 5MF."
                    )
                );
            } finally {
                setImportandoFiveMf(false);
            }
        };


    const abrirImportacionBom = () => {
        if (!puedeImportarMateriales) {
            return;
        }

        setArchivoBom(null);
        setResultadoImportacion(null);
        setErrorFormulario("");
        setMensajeExito("");
        setMostrarImportacionBom(true);
    };

    const cerrarImportacionBom = () => {
        if (importandoBom) {
            return;
        }

        setMostrarImportacionBom(false);
        setArchivoBom(null);
        setResultadoImportacion(null);
        setErrorFormulario("");
    };
    const ejecutarImportacionBom = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        if (!puedeImportarMateriales) {
            setErrorFormulario(
                "No tienes permiso para importar BOM."
            );

            return;
        }

        if (!archivoBom) {
            setErrorFormulario(
                "Selecciona un archivo Excel."
            );

            return;
        }

        try {
            setImportandoBom(true);
            setErrorFormulario("");
            setResultadoImportacion(null);

            const respuesta =
                await importarBom({
                    archivo: archivoBom,
                });

            setResultadoImportacion(
                respuesta.resultado
            );


        } catch (error) {
            setErrorFormulario(
                obtenerMensajeError(
                    error,
                    "No se pudo importar el BOM."
                )
            );
        } finally {
            setImportandoBom(false);
        }
    };


    const manejarDescargaBomList =
        async (
            proyecto: ProyectoBom
        ) => {
            if (!puedeImportarMateriales) {
                return;
            }
            try {
                setDescargandoBomList(
                    proyecto
                );



                setErrorCarga("");
                setMensajeExito("");



                await descargarBomList(
                    proyecto
                );



                setMensajeExito(
                    `BOM_LIST_${proyecto}.csv se genero correctamente.`
                );
            } catch (error) {
                console.error(
                    "No se descargo el BOM List:",
                    error
                );



                setErrorCarga(
                    obtenerMensajeError(
                        error,
                        `No fue posible generar BOM_LIST_${proyecto}.csv`
                    )
                );
            } finally {
                setDescargandoBomList(
                    null
                );
            }
        };

    const cambiosPendientes =
        Object.values(
            [...cambios5Mf]
                .filter(
                    cambio =>
                        cambio.diasRestantes >= 0
                )
                .sort(
                    (a, b) =>
                        a.diasRestantes -
                        b.diasRestantes
                )
                .reduce(
                    (acumulado, actual) => {

                        const arnes =
                            actual.numeroParteNuevo ||
                            actual.numeroParteAnterior;

                        if (!acumulado[arnes]) {
                            acumulado[arnes] =
                                actual;
                        }

                        return acumulado;
                    },
                    {} as Record<string, any>
                )
        );

    return (
        <AppLayout>
            <div style={pageContainerStyle}>
                <section style={cardStyle}>
                    <MaterialesHeader
                        puedeAdministrar={
                            puedeAdministrarMateriales
                        }
                        puedeImportar={
                            puedeImportarMateriales
                        }
                        onImportarFiveMf={
                            abrirImportacionFiveMf
                        }
                        onImportarBom={
                            abrirImportacionBom
                        }
                        onGenerarBomList={() => {
                            if (!puedeImportarMateriales) {
                                return;
                            }

                            setMostrarBomList(true);
                        }}
                
                        onAdministracionDisenos={() =>
                            navigate(
                                "/administracion-disenos"
                            )
                        }
                    />

                    <div
                        style={{
                            marginTop: "24px",
                            marginBottom: "18px",
                        }}
                    >
                        <h2
                            style={{
                                margin: 0,
                                color: "#102957",
                                fontSize: "28px",
                                fontWeight: 700,
                            }}
                        >

                        </h2>

                        <p
                            style={{
                                marginTop: "8px",
                                color: "#64748b",
                                fontSize: "14px",
                            }}
                        >
                            Cambios detectados entre importaciones 5MF.
                        </p>
                    </div>

                    {mensajeExito && (
                        <div style={successStyle}>
                            {mensajeExito}
                        </div>
                    )}

                    {errorCarga && (
                        <div style={errorStyle}>
                            {errorCarga}
                        </div>
                    )}

                    {
                        <div
                            style={{
                                border: "1px solid #e2e8f0",
                                borderRadius: "12px",
                                overflow: "hidden",
                                marginTop: "12px",
                            }}
                        >
                            <table
                                style={{
                                    width: "100%",
                                    borderCollapse: "collapse",
                                }}
                            >
                                <thead>
                                    <tr
                                        style={{
                                            background: "#f8fafc",
                                        }}
                                    >
                                        <th style={tablaHeader}>Proyecto</th>
                                        <th style={tablaHeader}>Familia</th>
                                        <th style={tablaHeader}>Arnés</th>
                                        <th style={tablaHeader}>Diseño Actual</th>
                                        <th style={tablaHeader}>Diseño Nuevo</th>
                                        <th style={tablaHeader}>
                                            Fecha Cambio
                                        </th>



                                        <th style={tablaHeader}>
                                            Faltan
                                        </th>



                                    </tr>
                                </thead>



                                <tbody>



                                    {
                                        cambiosPendientes.map(
                                            (
                                                cambio: any,
                                                index: number
                                            ) => (
                                                <tr
                                                    key={index}
                                                    onClick={async () => {



                                                        setCambioSeleccionado(cambio);



                                                        setCargandoDetalleCambio(true);



                                                        try {



                                                            const numeroParte =
                                                                cambio.numeroParteNuevo ??
                                                                cambio.numeroParteAnterior;



                                                            const detalle =
                                                                await obtenerDetalleCambio5Mf(
                                                                    numeroParte
                                                                );



                                                            setDetalleCambio(detalle);



                                                        } finally {



                                                            setCargandoDetalleCambio(false);



                                                        }
                                                    }}
                                                    style={{
                                                        cursor: "pointer"
                                                    }}
                                                >



                                                    <td style={tablaCelda}>
                                                        {cambio.proyecto}
                                                    </td>



                                                    <td style={tablaCelda}>
                                                        {cambio.familia}
                                                    </td>



                                                    <td style={tablaCelda}>



                                                        {
                                                            cambio.numeroParteAnterior &&
                                                                cambio.numeroParteNuevo &&
                                                                cambio.numeroParteAnterior !==
                                                                cambio.numeroParteNuevo
                                                                ? (
                                                                    <>
                                                                        <span
                                                                            style={{
                                                                                color: "#94a3b8"
                                                                            }}
                                                                        >
                                                                            {cambio.numeroParteAnterior}
                                                                        </span>



                                                                        <span
                                                                            style={{
                                                                                margin: "0 8px",
                                                                                fontWeight: 700
                                                                            }}
                                                                        >
                                                                            →
                                                                        </span>



                                                                        <span
                                                                            style={{
                                                                                color: "#102957",
                                                                                fontWeight: 700
                                                                            }}
                                                                        >
                                                                            {cambio.numeroParteNuevo}
                                                                        </span>
                                                                    </>
                                                                )
                                                                : (
                                                                    cambio.numeroParteAnterior ||
                                                                    cambio.numeroParteNuevo
                                                                )
                                                        }



                                                    </td>



                                                    <td style={tablaCelda}>
                                                        {cambio.disenoAnterior || "-"}
                                                    </td>



                                                    <td style={tablaCelda}>
                                                        {cambio.disenoNuevo || "-"}
                                                    </td>



                                                    <td style={tablaCelda}>
                                                        {
                                                            cambio.fechaInicio
                                                                ? new Date(
                                                                    cambio.fechaInicio
                                                                ).toLocaleDateString(
                                                                    "es-MX"
                                                                )
                                                                : "-"
                                                        }
                                                    </td>



                                                    <td style={tablaCelda}>
                                                        <span
                                                            style={{
                                                                fontWeight: 700,
                                                                color:
                                                                    cambio.diasRestantes <= 7
                                                                        ? "#dc2626"
                                                                        : cambio.diasRestantes <= 30
                                                                            ? "#f59e0b"
                                                                            : "#16a34a"
                                                            }}
                                                        >
                                                            {
                                                                cambio.diasRestantes === 0
                                                                    ? "Hoy"
                                                                    : cambio.diasRestantes === 1
                                                                        ? "1 día"
                                                                        : `${cambio.diasRestantes} días`
                                                            }
                                                        </span>
                                                    </td>




                                                </tr>



                                            )
                                        )
                                    }



                                    {
                                        cambios5Mf.length === 0 && (
                                            <tr>
                                                <td
                                                    colSpan={7}
                                                    style={{
                                                        padding: "24px",
                                                        textAlign: "center",
                                                        color: "#64748b",
                                                    }}
                                                >
                                                    No se encontraron cambios entre las últimas importaciones 5MF.
                                                </td>
                                            </tr>
                                        )
                                    }
                                </tbody>
                            </table>
                        </div>
                    }
                </section>
            </div >
            {
                mostrarImportacionFiveMf &&
                puedeImportarMateriales && (
                    <FiveMfImportModal
                        archivo={archivoFiveMf}
                        resultado={resultadoFiveMf}
                        importando={importandoFiveMf}
                        error={errorFormulario}
                        onCerrar={
                            cerrarImportacionFiveMf
                        }
                        onArchivoChange={(archivo) => {
                            setArchivoFiveMf(archivo);
                            setResultadoFiveMf(null);
                            setErrorFormulario("");
                        }}
                        onSubmit={
                            ejecutarImportacionFiveMf
                        }
                    />
                )
            }
            {
                mostrarImportacionBom &&
                puedeImportarMateriales && (
                    <BomImportModal
                        archivo={archivoBom}
                        resultado={
                            resultadoImportacion
                        }
                        importando={importandoBom}
                        error={errorFormulario}
                        onCerrar={
                            cerrarImportacionBom
                        }
                        onArchivoChange={(archivo) => {
                            setArchivoBom(archivo);
                            setResultadoImportacion(null);
                            setErrorFormulario("");
                        }}
                        onSubmit={
                            ejecutarImportacionBom
                        }
                    />
                )
            }
            {
                cambioSeleccionado && (
                    <div
                        onClick={() =>
                            setCambioSeleccionado(null)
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
                                width: "700px",
                                maxWidth: "95%",
                                maxHeight: "85vh",
                                overflowY: "auto",
                                background: "#ffffff",
                                borderRadius: "12px",
                                padding: "24px",
                                boxShadow:
                                    "0 10px 30px rgba(0,0,0,.2)"
                            }}
                        >
                            <h2>
                                {
                                    cambioSeleccionado.numeroParteNuevo ||
                                    cambioSeleccionado.numeroParteAnterior
                                }
                            </h2>
                            <div
                                style={{
                                    display: "grid",
                                    gridTemplateColumns:
                                        "1fr 1fr",

                                    gap: "12px",
                                    marginTop: "20px"
                                }}
                            >
                                <div>
                                    <strong>Proyecto</strong>
                                    <div>{cambioSeleccionado.proyecto}</div>
                                </div>

                                <div>
                                    <strong>Familia</strong>
                                    <div>{cambioSeleccionado.familia}</div>
                                </div>

                                <div>
                                    <strong>Diseño Actual</strong>
                                    <div>{cambioSeleccionado.disenoAnterior}</div>
                                </div>

                                <div>
                                    <strong>Diseño Nuevo</strong>
                                    <div>{cambioSeleccionado.disenoNuevo}</div>
                                </div>

                                <div>
                                    <strong>Semana</strong>
                                    <div>{cambioSeleccionado.semana}</div>
                                </div>

                                <div>
                                    <strong>Fecha Inicio</strong>
                                    <div>
                                        {
                                            cambioSeleccionado.fechaInicio
                                                ? new Date(
                                                    cambioSeleccionado.fechaInicio
                                                ).toLocaleDateString("es-MX")
                                                : "-"
                                        }
                                    </div>
                                </div>
                            </div>
                            <hr
                                style={{
                                    margin:
                                        "20px 0"
                                }}
                            />
                            <div
                                style={{
                                    display: "grid",
                                    gridTemplateColumns: "1fr 1fr",
                                    gap: "32px",
                                    marginTop: "20px"
                                }}
                            >
                                <div>
                                    <h3>
                                        Materiales agregados
                                    </h3>

                                    <div
                                        style={{
                                            color: "#64748b",
                                            maxHeight: "250px",
                                            overflowY: "auto"
                                        }}
                                    >
                                        {
                                            cargandoDetalleCambio
                                                ? "Cargando..."
                                                : detalleCambio?.materialesAgregados?.length
                                                    ? detalleCambio.materialesAgregados.map(
                                                        (material: any) => (
                                                            <div
                                                                key={material.numeroParte}
                                                            >
                                                                {material.numeroParte}
                                                                {" - "}
                                                                {material.descripcion}
                                                            </div>
                                                        )
                                                    )
                                                    : "Sin materiales agregados"
                                        }
                                    </div>
                                </div>

                                <div>
                                    <h3>
                                        Materiales obsoletos
                                    </h3>

                                    <div
                                        style={{
                                            color: "#64748b",
                                            maxHeight: "250px",
                                            overflowY: "auto"
                                        }}
                                    >
                                        {
                                            cargandoDetalleCambio
                                                ? "Cargando..."
                                                : detalleCambio?.materialesObsoletos?.length
                                                    ? detalleCambio.materialesObsoletos.map(
                                                        (material: any) => (
                                                            <div
                                                                key={material.numeroParte}
                                                            >
                                                                {material.numeroParte}
                                                                {" - "}
                                                                {material.descripcion}
                                                            </div>
                                                        )
                                                    )
                                                    : "Sin materiales obsoletos"
                                        }
                                    </div>
                                </div>
                            </div>

                            <hr
                                style={{
                                    margin: "20px 0"
                                }}
                            />
                            <div
                                style={{
                                    marginTop: "24px",
                                    display: "flex",
                                    justifyContent: "flex-end"
                                }}
                            >
                                <button
                                    style={botonAzul}
                                    onClick={() =>
                                        setCambioSeleccionado(
                                            null
                                        )
                                    }
                                >
                                    Cerrar
                                </button>
                            </div>
                        </div>
                    </div>

                )
            }
            {
                mostrarBomList &&
                puedeImportarMateriales && (
                    <BomListModal
                        descargando={descargandoBomList}
                        onCerrar={() => {
                            if (descargandoBomList !== null) {
                                return;
                            }

                            setMostrarBomList(false);
                        }}
                        onDescargar={async (proyecto) => {
                            await manejarDescargaBomList(
                                proyecto
                            );

                            setMostrarBomList(false);
                        }}
                    />
                )
            }
        </AppLayout >
    );
}



const errorStyle = {
    marginTop: "18px",
    marginBottom: "16px",
    padding: "14px 16px",
    border: "1px solid #fecaca",
    borderRadius: "10px",
    background: "#fef2f2",
    color: "#991b1b",
    fontSize: "14px",
};

const successStyle = {
    marginBottom: "18px",
    padding: "14px 16px",
    border: "1px solid #bbf7d0",
    borderRadius: "10px",
    background: "#f0fdf4",
    color: "#166534",
    fontSize: "14px",
    fontWeight: "700",
};

const tablaHeader = {
    padding: "12px",
    textAlign: "left" as const,
    color: "#102957",
    borderBottom: "1px solid #e2e8f0",
};

const tablaCelda = {
    padding: "12px",
    borderBottom: "1px solid #e2e8f0",
};

const botonAzul = {
    border: "none",
    borderRadius: "8px",
    padding: "8px 14px",
    background: "#1d4ed8",
    color: "#fff",
    cursor: "pointer",
    fontWeight: 700,
};
const pageContainerStyle = {
    width: "100%",
    maxWidth: "1400px",
    minWidth: 0,
    margin: "0 auto",
    boxSizing: "border-box" as const,
    overflowX: "hidden" as const,
};

const cardStyle = {
    width: "100%",
    maxWidth: "100%",
    minWidth: 0,
    padding: "clamp(12px, 3vw, 30px)",
    boxSizing: "border-box" as const,
    overflowX: "hidden" as const,
    borderRadius: "16px",
    background: "#ffffff",
    boxShadow:
        "0 4px 15px rgba(0, 0, 0, 0.08)",
};