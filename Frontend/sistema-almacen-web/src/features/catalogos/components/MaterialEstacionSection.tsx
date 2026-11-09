import {
    useState,
} from "react";

export function MaterialEstacionSection() {

    const [
        materialSeleccionado,
        setMaterialSeleccionado,
    ] = useState("");

    const [
        estacionSeleccionada,
        setEstacionSeleccionada,
    ] = useState("");

    return (
        <div>
            <h2
                style={{
                    marginBottom: "16px",
                    color: "#102957",
                }}
            >
                Relación Material ↔ Estación
            </h2>

            <p
                style={{
                    color: "#64748b",
                    marginBottom: "24px",
                }}
            >
                Administración de materiales asignados a estaciones.
            </p>

            <div
                style={{
                    display: "grid",
                    gap: "16px",
                    gridTemplateColumns:
                        "repeat(auto-fit,minmax(280px,1fr))",
                }}
            >
                <div>
                    <label>
                        Material
                    </label>

                    <input
                        type="text"
                        value={
                            materialSeleccionado
                        }
                        onChange={(event) =>
                            setMaterialSeleccionado(
                                event.target.value
                            )
                        }
                        placeholder="Número de parte"
                        style={inputStyle}
                    />
                </div>

                <div>
                    <label>
                        Estación
                    </label>

                    <input
                        type="text"
                        value={
                            estacionSeleccionada
                        }
                        onChange={(event) =>
                            setEstacionSeleccionada(
                                event.target.value
                            )
                        }
                        placeholder="Nombre de estación"
                        style={inputStyle}
                    />
                </div>
            </div>

            <div
                style={{
                    marginTop: "20px",
                    display: "flex",
                    gap: "12px",
                    flexWrap: "wrap",
                }}
            >
                <button style={botonStyle}>
                    Relacionar
                </button>

                <button style={botonStyle}>
                    Consultar
                </button>

                <button style={botonRojoStyle}>
                    Eliminar Relación
                </button>
            </div>

            <div
                style={{
                    marginTop: "24px",
                    border: "1px solid #e2e8f0",
                    borderRadius: "12px",
                    padding: "20px",
                }}
            >
                <h3>
                    Relaciones existentes
                </h3>

                <p
                    style={{
                        color: "#64748b",
                    }}
                >
                    Aquí mostraremos los materiales
                    asociados a cada estación.
                </p>
            </div>
        </div>
    );
}

const inputStyle = {
    width: "100%",
    padding: "10px",
    borderRadius: "8px",
    border: "1px solid #cbd5e1",
    marginTop: "8px",
};

const botonStyle = {
    background: "#102957",
    color: "#ffffff",
    border: "none",
    borderRadius: "8px",
    padding: "10px 16px",
    cursor: "pointer",
};

const botonRojoStyle = {
    background: "#dc2626",
    color: "#ffffff",
    border: "none",
    borderRadius: "8px",
    padding: "10px 16px",
    cursor: "pointer",
};
