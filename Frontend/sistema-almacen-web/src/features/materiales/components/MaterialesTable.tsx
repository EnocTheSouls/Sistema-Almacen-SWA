import type {
  MaterialCatalogo,
} from "../../../types/material";

interface MaterialesTableProps {
  materiales: MaterialCatalogo[];
  totalMateriales: number;
  primerRegistro: number;
  ultimoRegistro: number;
  paginaActual: number;
  totalPaginas: number;
  materialesPorPagina: number;
  cargando: boolean;
  puedeAdministrar: boolean;

  onAbrirDetalle: (
    material: MaterialCatalogo
  ) => void;

  onModificar: (
    material: MaterialCatalogo
  ) => void;

  onEliminar: (
    material: MaterialCatalogo
  ) => void;

  onCambiarEstado: (
    material: MaterialCatalogo
  ) => void;

  onExportarCodigos: () => void;

  onRegenerarCodigos: () => void;

  onPaginaChange: (
    pagina: number
  ) => void;
}

// Muestra el catálogo, sus acciones
// y los controles de paginación.
export function MaterialesTable({
  materiales,
  totalMateriales,
  paginaActual,
  totalPaginas,
  materialesPorPagina,
  cargando,
  puedeAdministrar,
  onAbrirDetalle,
  onModificar,
  onEliminar,
  onCambiarEstado,
  onExportarCodigos,
  onRegenerarCodigos,
  onPaginaChange,
}: MaterialesTableProps) {
  return (
    <>
      {cargando ? (
        <div style={messageStyle}>
          Cargando materiales...
        </div>
      ) : totalMateriales === 0 ? (
        <div style={emptyStyle}>
          No hay materiales que
          coincidan con los filtros.
        </div>
      ) : (
        <div style={tableContainerStyle}>
          <table style={tableStyle}>
            <thead>
              <tr style={tableHeaderStyle}>
                <th style={numberHeaderStyle}>
                  N.º
                </th>

                <th style={thStyle}>
                  Número de parte
                </th>

                <th style={thStyle}>
                  Descripción
                </th>

                <th style={thStyle}>
                  Generic
                </th>

                <th style={thStyle}>
                  Unidad
                </th>

                <th style={thStyle}>
                  Empaque
                </th>

                <th style={thStyle}>
                  STD Pack
                </th>

                <th style={thStyle}>
                  Estado
                </th>

                {puedeAdministrar && (
                  <th
                    style={{
                      ...thStyle,
                      minWidth: "210px",
                    }}
                  >
                    <div style={actionsHeaderStyle}>
                      <span>
                        Acciones
                      </span>

                      <button
                        type="button"
                        onClick={
                          onExportarCodigos
                        }
                        disabled={
                          totalMateriales === 0
                        }
                        title="Exportar todos los códigos QR"
                        aria-label="Exportar todos los códigos QR"
                        style={{
                          ...exportButtonStyle,
                          cursor:
                            totalMateriales === 0
                              ? "not-allowed"
                              : "pointer",
                          opacity:
                            totalMateriales === 0
                              ? 0.5
                              : 1,
                        }}
                      >
                        <ExportIcon />
                      </button>
                      <button
                        type="button"
                        onClick={
                          onRegenerarCodigos
                        }
                        disabled={
                          totalMateriales === 0
                        }
                        title="Regenerar todos los codigos QR"
                        aria-label="Regenerar todos los c�digos QR"
                        style={{
                          ...exportButtonStyle,
                          right: "36px",
                          background: "#ffffff",
                          color: "#b45309",
                          border: "1px solid #b45309",
                          cursor:
                            totalMateriales === 0
                              ? "not-allowed"
                              : "pointer",
                          opacity:
                            totalMateriales === 0
                              ? 0.5
                              : 1,
                        }}
                      >
                        <RegenerarIcon />
                      </button>
                    </div>
                  </th>
                )}
              </tr>
            </thead>

            <tbody>
              {materiales.map(
                (material, indice) => (
                  <tr
                    key={
                      material.idMaterial
                    }
                    onClick={() => {
                      onAbrirDetalle(
                        material
                      );
                    }}
                    title="Ver detalle y estaciones"
                    style={rowStyle}
                  >
                    <td style={numberCellStyle}>
                      {(
                        paginaActual - 1
                      ) *
                        materialesPorPagina +
                        indice +
                        1}
                    </td>

                    <td style={tdStyle}>
                      <strong>
                        {
                          material
                            .numeroParteMaterial
                        }
                      </strong>
                    </td>

                    <td style={tdStyle}>
                      {
                        material.descripcion
                      }
                    </td>

                    <td style={tdStyle}>
                      <span
                        style={
                          genericCodeStyle
                        }
                      >
                        {
                          material.genericCode
                        }
                      </span>
                    </td>

                    <td style={tdStyle}>
                      {material
                        .unidadMedida ??
                        "N/A"}
                    </td>

                    <td style={tdStyle}>
                      {material
                        .tipoEmpaque ??
                        "N/A"}
                    </td>

                    <td style={tdStyle}>
                      {material.stdPack ??
                        "N/A"}
                    </td>

                    <td style={tdStyle}>
                      {puedeAdministrar ? (
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();

                            onCambiarEstado(
                              material
                            );
                          }}
                          style={
                            material.activo
                              ? activeStatusStyle
                              : inactiveStatusStyle
                          }
                        >
                          {material.activo
                            ? "Activo"
                            : "Inactivo"}
                        </button>
                      ) : (
                        <span
                          style={{
                            ...(
                              material.activo
                                ? activeStatusStyle
                                : inactiveStatusStyle
                            ),
                            display:
                              "inline-block",
                            boxSizing:
                              "border-box",
                            textAlign:
                              "center",
                            cursor:
                              "default",
                          }}
                        >
                          {material.activo
                            ? "Activo"
                            : "Inactivo"}
                        </span>
                      )}
                    </td>

                    {puedeAdministrar && (
                      <td style={actionsCellStyle}>
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();

                            onModificar(
                              material
                            );
                          }}
                          style={editButtonStyle}
                        >
                          Modificar
                        </button>

                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();

                            onEliminar(
                              material
                            );
                          }}
                          style={deleteButtonStyle}
                        >
                          Eliminar
                        </button>
                      </td>
                    )}
                  </tr>
                )
              )}
            </tbody>
          </table>
        </div>
      )}

      {totalPaginas > 1 && (
        <div style={paginationStyle}>
          <button
            type="button"
            onClick={() => {
              onPaginaChange(
                Math.max(
                  1,
                  paginaActual - 1
                )
              );
            }}
            disabled={
              paginaActual === 1
            }
            style={{
              ...paginationButtonStyle,
              opacity:
                paginaActual === 1
                  ? 0.5
                  : 1,
            }}
          >
            Anterior
          </button>

          <span style={paginationInfoStyle}>
            Página {paginaActual} de{" "}
            {totalPaginas}
          </span>

          <button
            type="button"
            onClick={() => {
              onPaginaChange(
                Math.min(
                  totalPaginas,
                  paginaActual + 1
                )
              );
            }}
            disabled={
              paginaActual ===
              totalPaginas
            }
            style={{
              ...paginationButtonStyle,
              opacity:
                paginaActual ===
                  totalPaginas
                  ? 0.5
                  : 1,
            }}
          >
            Siguiente
          </button>
        </div>
      )}
    </>
  );
}

function ExportIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M6 2h8l4 4v16H6V2Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />

      <path
        d="M14 2v5h5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />

      <path
        d="M9 12h6M9 16h6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function RegenerarIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}


const tableContainerStyle = {
  display: "block",
  width: "100%",
  maxWidth: "100%",
  minWidth: 0,
  overflowX: "auto" as const,
  overflowY: "hidden" as const,
  WebkitOverflowScrolling:
    "touch" as const,
  boxSizing: "border-box" as const,
  border: "1px solid #e2e8f0",
  borderRadius: "10px",
};

const tableStyle = {
  width: "100%",
  minWidth: "1050px",
  borderCollapse:
    "collapse" as const,
};

const tableHeaderStyle = {
  background: "#f8fafc",
};

const thStyle = {
  padding: "13px",
  borderBottom:
    "2px solid #e2e8f0",
  color: "#102957",
  fontSize: "13px",
  textAlign: "left" as const,
  whiteSpace: "nowrap" as const,
};

const numberHeaderStyle = {
  ...thStyle,
  width: "60px",
  minWidth: "60px",
  textAlign: "center" as const,
};

const tdStyle = {
  padding: "13px",
  borderBottom:
    "1px solid #e5e7eb",
  color: "#334155",
  fontSize: "14px",
  verticalAlign:
    "middle" as const,
  overflowWrap:
    "anywhere" as const,
};

const numberCellStyle = {
  ...tdStyle,
  width: "60px",
  minWidth: "60px",
  textAlign: "center" as const,
  fontVariantNumeric:
    "tabular-nums" as const,
};

const rowStyle = {
  cursor: "pointer",
  transition:
    "background 0.15s ease",
};

const genericCodeStyle = {
  minWidth: "31px",
  display: "inline-flex",
  justifyContent: "center",
  padding: "5px 8px",
  borderRadius: "6px",
  background: "#e0e7ff",
  color: "#3730a3",
  fontSize: "12px",
  fontWeight: "800",
};

const activeStatusStyle = {
  minWidth: "78px",
  padding: "6px 10px",
  border: "1px solid #bbf7d0",
  borderRadius: "999px",
  background: "#dcfce7",
  color: "#166534",
  fontSize: "12px",
  fontWeight: "700",
  cursor: "pointer",
};

const inactiveStatusStyle = {
  ...activeStatusStyle,
  border: "1px solid #fecaca",
  background: "#fee2e2",
  color: "#991b1b",
};

const actionsHeaderStyle = {
  position: "relative" as const,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  minHeight: "28px",
};

const exportButtonStyle = {
  position: "absolute" as const,
  right: 0,
  width: "30px",
  height: "30px",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  padding: 0,
  border: "1px solid #1c4e9c",
  borderRadius: "6px",
  background: "#ffffff",
  color: "#1c4e9c",
};

const actionsCellStyle = {
  ...tdStyle,
  textAlign: "right" as const,
  whiteSpace: "nowrap" as const,
};

const editButtonStyle = {
  minHeight: "34px",
  marginRight: "7px",
  padding: "7px 11px",
  border: "1px solid #bfdbfe",
  borderRadius: "7px",
  background: "#eff6ff",
  color: "#1d4ed8",
  fontSize: "12px",
  fontWeight: "700",
  cursor: "pointer",
};

const deleteButtonStyle = {
  minHeight: "34px",
  padding: "7px 11px",
  border: "1px solid #fecaca",
  borderRadius: "7px",
  background: "#fef2f2",
  color: "#b91c1c",
  fontSize: "12px",
  fontWeight: "700",
  cursor: "pointer",
};

const messageStyle = {
  padding: "40px",
  borderRadius: "10px",
  background: "#f8fafc",
  color: "#64748b",
  textAlign: "center" as const,
};

const emptyStyle = {
  padding: "40px",
  border:
    "1px dashed #cbd5e1",
  borderRadius: "10px",
  background: "#f8fafc",
  color: "#64748b",
  textAlign: "center" as const,
};

const paginationStyle = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: "14px",
  marginTop: "18px",
};

const paginationButtonStyle = {
  minHeight: "39px",
  padding: "8px 15px",
  border: "1px solid #cbd5e1",
  borderRadius: "8px",
  background: "#ffffff",
  color: "#102957",
  fontSize: "13px",
  fontWeight: "700",
  cursor: "pointer",
};

const paginationInfoStyle = {
  color: "#475569",
  fontSize: "13px",
  fontWeight: "700",
};
