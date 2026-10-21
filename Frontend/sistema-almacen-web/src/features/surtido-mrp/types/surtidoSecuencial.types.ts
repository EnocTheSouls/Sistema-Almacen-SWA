export type EstadoItemSurtido =
  | "BLOQUEADO"
  | "ACTUAL"
  | "EN_PROCESO"
  | "COMPLETADO"
  | "CON_EXCEPCION";

export interface ItemSurtidoSecuencial {
  idPlanDetalle: number;

  orden: number;

  numeroMaterial: string;
  nombreMaterial: string | null;
  tipoMaterial: string | null;

  cantidadRequerida: number;
  cantidadSurtida: number;
  cantidadPendiente: number;

  totalKitsEscaneados: number;

  estado: EstadoItemSurtido;

  esMaterialActual: boolean;
  bloqueado: boolean;
}

export interface KitEscaneadoSurtido {
  idKit: number | null;

  serialKit: string;
  numeroMaterial: string;

  cantidad: number;

  existeEnPics: boolean;
  requiereAutorizacion: boolean;
  autorizado: boolean;

  fechaEscaneo: string;
}

export interface ResultadoEscaneoSurtido {
  codigo:
    | "KIT_REGISTRADO"
    | "MATERIAL_COMPLETADO"
    | "KIT_NO_EXISTE"
    | "KIT_YA_UTILIZADO"
    | "MATERIAL_INCORRECTO"
    | "LISTA_COMPLETADA"
    | "AUTORIZACION_REQUERIDA";

  mensaje: string;

  kit: KitEscaneadoSurtido | null;

  materialActual:
    ItemSurtidoSecuencial | null;

  siguienteMaterial:
    ItemSurtidoSecuencial | null;

  listaCompletada: boolean;
}

export interface AlertaKitNoEncontrado {
  idAlerta: number;

  serialKit: string;

  numeroMaterialEsperado: string;
  numeroMaterialDetectado: string | null;

  fecha: string;
  proyecto: string;
  familia: string;

  motivo: string;

  confirmada: boolean;

  usuarioConfirmacion: string | null;
  fechaConfirmacion: string | null;
}