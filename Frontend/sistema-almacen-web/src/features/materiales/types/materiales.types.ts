export type FiltroEstado =
  | "todos"
  | "activos"
  | "inactivos";

export interface FormularioMaterial {
  numeroParteMaterial: string;
  descripcion: string;
  unidadMedida: string;
  codigoBarras: string;
  serialKits: string;
  genericCode: string;
  tipoEmpaque: string;
  stdPack: string;
}

export function crearFormularioVacio():
  FormularioMaterial {
  return {
    numeroParteMaterial: "",
    descripcion: "",
    unidadMedida: "",
    codigoBarras: "",
    serialKits: "",
    genericCode: "",
    tipoEmpaque: "",
    stdPack: "",
  };
}