import {
  ROLES_ADMIN,
  ROLES_BITACORA,
  ROLES_INICIO,
  ROLES_MATERIALES,
  ROLES_PROYECTOS,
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
      ruta: "/cambios-diseno",
      rolesPermitidos:
        ROLES_MATERIALES,
    },
    {
      etiqueta: "Proyectos",
      ruta: "/proyectos",
      rolesPermitidos:
        ROLES_PROYECTOS,
    },
    {
      etiqueta: "Materiales",
      ruta: "/materiales",
      rolesPermitidos:
        ROLES_MATERIALES,
    },

    {
      etiqueta: "Bitácora",
      ruta: "/kardex",
      rolesPermitidos:
        ROLES_BITACORA,
    },
    {
      etiqueta: "Usuarios",
      ruta: "/usuarios",
      rolesPermitidos:
        ROLES_ADMIN,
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