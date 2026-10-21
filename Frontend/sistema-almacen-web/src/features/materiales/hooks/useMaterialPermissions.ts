import {
  obtenerUsuarioActual,
} from "../../../auth/userSession";

import {
  ROLES,
  esAdministrador,
  normalizarRol,
} from "../../../auth/config/roles.config";

export function useMaterialPermissions() {
  const usuarioActual =
    obtenerUsuarioActual();

  const rolActual =
    normalizarRol(
      usuarioActual?.role
    );

  const puedeAdministrarMateriales =
    esAdministrador(
      rolActual
    );

  const puedeImportarMateriales =
    puedeAdministrarMateriales ||
    rolActual === ROLES.SUPERVISOR;

  return {
    rolActual,
    puedeAdministrarMateriales,
    puedeImportarMateriales,
  };
}