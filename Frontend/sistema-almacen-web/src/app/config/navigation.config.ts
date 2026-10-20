export interface NavigationItem {
  etiqueta: string;
  ruta: string;
  rolesPermitidos?: string[];
  rolesExcluidos?: string[];
}

export const navigationItems:
  NavigationItem[] = [
  {
    etiqueta: "Inicio",
    ruta: "/dashboard",
    rolesPermitidos: [
      "ADMIN",
      "ADMINISTRADOR",
      "SUPERVISOR",
    ],
  },
  {
    etiqueta: "Usuarios",
    ruta: "/usuarios",
    rolesPermitidos: [
      "ADMIN",
      "ADMINISTRADOR",
    ],
  },
  {
    etiqueta: "Proyectos",
    ruta: "/proyectos",
    rolesPermitidos: [
      "ADMIN",
      "ADMINISTRADOR",
      "SUPERVISOR",
    ],
  },
  {
    etiqueta: "Requisiciones",
    ruta: "/solicitudes",
  },
  {
    etiqueta: "Materiales",
    ruta: "/materiales",
    rolesExcluidos: [
      "PRODUCCION",
    ],
  },
  {
    etiqueta: "Plan Surtido MRP",
    ruta: "/surtido-mrp",
    rolesPermitidos: [
      "ADMIN",
      "ADMINISTRADOR",
      "SUPERVISOR",
      "SURTIDOR",
    ],
  },
  {
    etiqueta: "Bitácora",
    ruta: "/kardex",
    rolesPermitidos: [
      "ADMIN",
      "ADMINISTRADOR",
      "SUPERVISOR",
    ],
  },
];

// Indica si una opción puede mostrarse
// para el rol autenticado.
export function puedeVerOpcion(
  opcion: NavigationItem,
  rol: string
) {
  if (
    opcion.rolesExcluidos?.includes(
      rol
    )
  ) {
    return false;
  }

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