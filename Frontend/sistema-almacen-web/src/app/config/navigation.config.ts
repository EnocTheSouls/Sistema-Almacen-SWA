import {
  ROLES_ADMIN,
  ROLES_BITACORA,
  ROLES_INICIO,
  ROLES_MATERIALES,
  ROLES_SURTIDO_MRP,
} from "../../auth/config/roles.config";

export interface NavigationItem {
  etiqueta: string;
  ruta: string;
  rolesPermitidos?: readonly string[];
}

export const navigationItems:
  NavigationItem[] = [
    {
      etiqueta: "Inicio",
      ruta: "/dashboard",
      rolesPermitidos:
        ROLES_INICIO,
    },
    {
      etiqueta: "Plan Surtido",
      ruta: "/surtido-mrp",
      rolesPermitidos:
        ROLES_SURTIDO_MRP,
    },
    {
      etiqueta: "Requisiciones",
      ruta: "/solicitudes",
    },

    {
      etiqueta: "Cambios de Diseño",
      ruta: "/cambios-5mf",
      rolesPermitidos:
        ROLES_MATERIALES,
    },
    {
      etiqueta: "Administración de Diseño",
      ruta: "/administracion-disenos",
      rolesPermitidos:
        ROLES_MATERIALES,
    },
    {
      etiqueta: "Catálogos",
      ruta: "/catalogos",
      rolesPermitidos:
        ROLES_MATERIALES,
    },
    {
      etiqueta: "Usuarios",
      ruta: "/usuarios",
      rolesPermitidos:
        ROLES_ADMIN,
    },
    {
      etiqueta: "Bitácora",
      ruta: "/kardex",
      rolesPermitidos:
        ROLES_BITACORA,
    },
  ];

export function puedeVerOpcion(
  opcion: NavigationItem,
  rol: string
) {
  if (
    opcion.rolesPermitidos &&
    !opcion.rolesPermitidos.includes(
      rol
    )
  ) {
    return false;
  }

  return true;
}