import {
  apiClient,
} from "../api/apiClient";

export interface RequerimientoMrp {
  idMaterial: number | null;
  tipoMaterial: string | null;
  tipoCoincidencia: string;
  requiereRevision: boolean;
  idRequerimiento: number;
  idImportacion: number;
  numeroRequisicion: string | null;
  numeroMaterial: string;
  nombreMaterial: string | null;
  familia: string | null;
  proyecto: string | null;
  fechaEta: string;
  cantidadRequerida: number;
  packSize: number;
  bolsasNecesarias: number;
}

export interface RequerimientosMrpPagina {
  registros: RequerimientoMrp[];
  totalRegistros: number;
  pagina: number;
  tamanoPagina: number;
  totalPaginas: number;
}

export interface FiltrosMrp {
  proyectos: string[];
  familias: string[];
  fechaMinima: string | null;
  fechaMaxima: string | null;
}

export interface ImportacionMrpResultado {
  mensaje: string;
  idImportacion: number;
  nombreArchivo: string;
  fechaInicio: string;
  fechaFin: string;
  totalRegistros: number;
  registrosImportados: number;
  registrosRechazados: number;
  errores: string[];
}

export interface ConsultarMrpParametros {
  busqueda?: string;
  numeroParte?: string;
  idArnes?: number;
  proyecto?: string;
  familia?: string;
  fechaDesde?: string;
  fechaHasta?: string;
  pagina?: number;
  tamanoPagina?: number;

  // Permite seleccionar varios tipos:
  // C, P, S y W.
  tiposMaterial?: string[];
}

// Importa el archivo semanal MRP.
export async function importarArchivoMrp(
  archivo: File
): Promise<ImportacionMrpResultado> {
  const datos =
    new FormData();

  datos.append(
    "archivo",
    archivo
  );

  const respuesta =
    await apiClient.post<ImportacionMrpResultado>(
      "/mrp/importar",
      datos
    );

  return respuesta.data;
}

export async function obtenerRequerimientosMrp(
  parametros: ConsultarMrpParametros
): Promise<RequerimientosMrpPagina> {
  const respuesta =
    await apiClient.get<RequerimientosMrpPagina>(
      "/mrp/requerimientos",
      {
        params: {
          busqueda:
            parametros.busqueda,

          numeroParte:
            parametros.numeroParte,

          idArnes:
            parametros.idArnes,

          proyecto:
            parametros.proyecto,

          familia:
            parametros.familia,

          tiposMaterial:
            parametros.tiposMaterial
              ?.join(","),

          fechaDesde:
            parametros.fechaDesde,

          fechaHasta:
            parametros.fechaHasta,

          pagina:
            parametros.pagina,

          tamanoPagina:
            parametros.tamanoPagina,
        },
      }
    );

  return respuesta.data;
}

// Busca un requerimiento MRP usando múltiples criterios en orden de prioridad:
// 1. Por número de parte (más específico)
// 2. Por ID de arnes
// 3. Por coincidencia difusa de familia
// 4. Por familia exacta
export async function buscarRequerimientoMrpFlexible(
  parametros: {
    numeroParte?: string;
    idArnes?: number;
    proyecto?: string;
    familia?: string;
    fechaDesde?: string;
    fechaHasta?: string;
  }
): Promise<RequerimientoMrp | null> {
  // 1. Buscar por número de parte (más específico)
  if (parametros.numeroParte) {
    const resp = await obtenerRequerimientosMrp({
      numeroParte: parametros.numeroParte,
      proyecto: parametros.proyecto,
      fechaDesde: parametros.fechaDesde,
      fechaHasta: parametros.fechaHasta,
      tamanoPagina: 1,
    });
    if (resp.registros.length > 0) {
      return resp.registros[0];
    }
  }

  // 2. Buscar por ID de arnes
  if (parametros.idArnes) {
    const resp = await obtenerRequerimientosMrp({
      busqueda: parametros.idArnes.toString(),
      proyecto: parametros.proyecto,
      fechaDesde: parametros.fechaDesde,
      fechaHasta: parametros.fechaHasta,
      tamanoPagina: 1,
    });
    if (resp.registros.length > 0) {
      return resp.registros[0];
    }
  }

  // 3. Buscar por coincidencia difusa de familia
  if (parametros.familia) {
    const resp = await obtenerRequerimientosMrp({
      busqueda: parametros.familia,
      proyecto: parametros.proyecto,
      fechaDesde: parametros.fechaDesde,
      fechaHasta: parametros.fechaHasta,
      tamanoPagina: 5,
    });
    // Buscar coincidencia difusa (contiene o contenido)
    const familiaLower = parametros.familia.toLowerCase();
    const match = resp.registros.find(r => 
      r.familia?.toLowerCase().includes(familiaLower) ||
      familiaLower.includes(r.familia?.toLowerCase() || '')
    );
    if (match) {
      return match;
    }
  }

  // 4. Fallback: familia exacta
  if (parametros.familia) {
    const resp = await obtenerRequerimientosMrp({
      familia: parametros.familia,
      proyecto: parametros.proyecto,
      fechaDesde: parametros.fechaDesde,
      fechaHasta: parametros.fechaHasta,
      tamanoPagina: 1,
    });
    if (resp.registros.length > 0) {
      return resp.registros[0];
    }
  }

  return null;
}


// Obtiene proyectos, familias y fechas disponibles.
export async function obtenerFiltrosMrp():
  Promise<FiltrosMrp> {
  const respuesta =
    await apiClient.get<FiltrosMrp>(
      "/mrp/filtros"
    );

  return respuesta.data;
}

export interface DiaCalendarioMrp {
  fecha: string;
  totalRequisiciones: number;
  totalProyectos: number;
  totalFamilias: number;
  totalMateriales: number;
}

export interface CalendarioMrp {
  fechaInicio: string;
  fechaFin: string;
  totalRequisiciones: number;
  totalProyectos: number;
  totalFamilias: number;
  totalMateriales: number;
  dias: DiaCalendarioMrp[];
}

export type NivelSincronizacion =
  | "CORRECTO"
  | "ADVERTENCIA"
  | "BLOQUEADO"
  | "SIN_MRP"
  | "SIN_PICS"
  | "MRP_VENCIDO"
  | "PICS_DESACTUALIZADO";

export interface EstadoImportacionMrp {
  idImportacion: number;
  nombreArchivo: string;
  fechaInicio: string;
  fechaFin: string;
  fechaImportacion: string;
}

export interface EstadoImportacionPics {
  idImportacion: number;
  nombreArchivo: string;
  periodoInicio: string;
  periodoFin: string;
  fechaImportacion: string;
}

export interface EstadoSincronizacion {
  compatible: boolean;
  nivel: NivelSincronizacion;
  mensaje: string;
  requiereNuevoMrp: boolean;
  requiereNuevoPics: boolean;
}

export interface EstadoImportaciones {
  mrp: EstadoImportacionMrp | null;
  pics: EstadoImportacionPics | null;
  sincronizacion: EstadoSincronizacion;
}


// Obtiene la semana MRP más reciente,
// resumida por día.
export async function obtenerCalendarioMrp(
  fechaReferencia?: string
): Promise<CalendarioMrp> {
  const respuesta =
    await apiClient.get<CalendarioMrp>(
      "/mrp/calendario",
      {
        params: {
          fechaReferencia,
        },
      }
    );

  return respuesta.data;
}

// Compara la vigencia de MRP y PICS.
export async function obtenerEstadoImportaciones():
  Promise<EstadoImportaciones> {
  const respuesta =
    await apiClient.get<EstadoImportaciones>(
      "/mrp/estado-importaciones"
    );

  return respuesta.data;
}