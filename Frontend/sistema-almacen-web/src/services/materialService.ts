import {
  apiClient,
} from "../api/apiClient";

import type {
  ActualizarMaterialRequest,
  CrearMaterialRequest,
  MaterialCatalogo,
} from "../types/material";

export interface MaterialQrContexto {
  idBomDetalle: number;

  idProyecto: number;
  proyecto: string;
  idFamilia: number;

  familia: string;
  idArnes: number;
  numeroArnes: string;

  disenoArnes: string;
  idEstacion: number;
  estacion: string;

  idMaterial: number;
  numeroParteMaterial: string;
  descripcion: string;

  genericCode: string;
  unidadMedida: string | null;
  tipoEmpaque: string | null;

  stdPack: number | null;

  plan: number | null;
  bomQty: number;
  requiereCantidad: boolean;
  bolsasCalculadas: number | null;
  maximoBolsas: number | null;
}

export interface ValidarMaterialQrRequest {
  contenidoQr: string;
}


// Obtiene el catálogo completo de materiales.
export async function obtenerMateriales(): Promise<
  MaterialCatalogo[]
> {
  const respuesta =
    await apiClient.get<MaterialCatalogo[]>(
      "/materiales"
    );

  return respuesta.data;
}

// Obtiene un material por su identificador.
export async function obtenerMaterialPorId(
  idMaterial: number
): Promise<MaterialCatalogo> {
  const respuesta =
    await apiClient.get<MaterialCatalogo>(
      `/materiales/${idMaterial}`
    );

  return respuesta.data;
}

// Busca un material por número de parte.
export async function obtenerMaterialPorNumeroParte(
  numeroParte: string
): Promise<MaterialCatalogo> {
  const numeroParteCodificado =
    encodeURIComponent(
      numeroParte.trim()
    );

  const respuesta =
    await apiClient.get<MaterialCatalogo>(
      `/materiales/numero-parte/${numeroParteCodificado}`
    );

  return respuesta.data;
}

// Registra manualmente un material nuevo.
// El Backend permite esta operación solo a Administradores.
export async function crearMaterial(
  datos: CrearMaterialRequest
): Promise<MaterialCatalogo> {
  const respuesta =
    await apiClient.post<MaterialCatalogo>(
      "/materiales",
      datos
    );

  return respuesta.data;
}

// Actualiza un material.
// Solo ADMIN puede usar este endpoint.
export async function actualizarMaterial(
  idMaterial: number,
  datos: ActualizarMaterialRequest
): Promise<MaterialCatalogo> {
  const respuesta =
    await apiClient.put<MaterialCatalogo>(
      `/materiales/${idMaterial}`,
      datos
    );

  return respuesta.data;
}

// Elimina un material sin relaciones.
export async function eliminarMaterial(
  idMaterial: number
): Promise<void> {
  await apiClient.delete(
    `/materiales/${idMaterial}`
  );
}

// Activa o inactiva un material.
export async function cambiarEstadoMaterial(
  idMaterial: number,
  activo: boolean
): Promise<void> {
  await apiClient.patch(
    `/materiales/${idMaterial}/estado`,
    null,
    {
      params: {
        activo,
      },
    }
  );
}


// Valida un QR contextual contra
// la estructura real registrada en el BOM.
export async function validarMaterialQr(
  contenidoQr: string
): Promise<MaterialQrContexto> {
  const datos:
    ValidarMaterialQrRequest = {
    contenidoQr:
      contenidoQr.trim(),
  };

  const respuesta =
    await apiClient.post<
      MaterialQrContexto
    >(
      "/materiales/validar-qr",
      datos
    );

  return respuesta.data;
}

// Regenera los codigos QR de todos los materiales activos,
// actualizandolos en el servidor para que reflejen la
// informacion mas reciente del BOM y las estaciones.
export async function regenerarCodigosQr(): Promise<{
  mensaje: string;
  materialesRegenerados: number;
}> {
  const respuesta =
    await apiClient.post<
      {
        mensaje: string;
        materialesRegenerados: number;
      }
    >(
      "/materiales/regenerar-codigos-qr"
    );

  return respuesta.data;
}
// Obtiene el contexto BOM de un material
// según la estación seleccionada.
export async function obtenerContextoMaterialEstacion(
  idMaterial: number,
  idEstacion: number
): Promise<MaterialQrContexto> {
  const respuesta =
    await apiClient.get<
      MaterialQrContexto
    >(
      `/materiales/${idMaterial}/contexto-estacion/${idEstacion}`
    );

  return respuesta.data;
}

// Valida un QR para requisicion extraordinaria: identifica el
// material sin exigir BOM vigente ni relacion con el plan.
export async function validarMaterialQrRequisicion(
  contenidoQr: string
): Promise<MaterialQrContexto> {
  const respuesta =
    await apiClient.post<
      MaterialQrContexto
    >(
      "/materiales/validar-qr-requisicion",
      {
        contenidoQr:
          contenidoQr.trim(),
      }
    );

  return respuesta.data;
}

// Obtiene el contexto de un material para requisicion
// extraordinaria segun el destino seleccionado por el usuario.
// No exige BOM vigente: si no hay relacion, devuelve solo el
// material de catalogo con IdBomDetalle = 0.
export async function obtenerContextoMaterialRequisicion(
  idMaterial: number,
  idProyecto: number,
  idFamilia: number,
  idEstacion: number
): Promise<MaterialQrContexto> {
  const respuesta =
    await apiClient.get<
      MaterialQrContexto
    >(
      `/materiales/${idMaterial}/contexto-requisicion`,
      {
        params: {
          idProyecto,
          idFamilia,
          idEstacion,
        },
      }
    );

  return respuesta.data;
}


