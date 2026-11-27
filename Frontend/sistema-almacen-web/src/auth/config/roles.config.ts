export const ROLES = {
  ADMIN: "ADMIN",
  ADMINISTRADOR: "ADMINISTRADOR",
  SUPERVISOR: "SUPERVISOR",
  PRODUCCION: "PRODUCCION",
  MATERIALISTA: "MATERIALISTA",
  SURTIDOR: "SURTIDOR",
} as const;

export const ROLES_ADMIN = [
  ROLES.ADMIN,
  ROLES.ADMINISTRADOR,
  ROLES.SUPERVISOR,
];

export const ROLES_INICIO = [
  ROLES.ADMIN,
  ROLES.ADMINISTRADOR,
  ROLES.SUPERVISOR,
  ROLES.MATERIALISTA,
  ROLES.SURTIDOR,
];

export const ROLES_PROYECTOS = [
  ROLES.ADMIN,
  ROLES.ADMINISTRADOR,
  ROLES.SUPERVISOR,
];

export const ROLES_MATERIALES = [
  ROLES.ADMIN,
  ROLES.ADMINISTRADOR,
  ROLES.SUPERVISOR,
];

export const ROLES_SURTIDO_MRP = [
  ROLES.ADMIN,
  ROLES.ADMINISTRADOR,
  ROLES.SUPERVISOR,
  ROLES.SURTIDOR,
];

export const ROLES_BITACORA = [
  ROLES.ADMIN,
  ROLES.ADMINISTRADOR,
  ROLES.SUPERVISOR,
];

export const ROLES_IMPORTACION = [
  ROLES.ADMIN,
  ROLES.ADMINISTRADOR,
  ROLES.SUPERVISOR,
];

export function normalizarRol(
  rol: string | null | undefined
) {
  return (
    rol
      ?.trim()
      .toUpperCase()
      .normalize("NFD")
      .replace(
        /[\u0300-\u036f]/g,
        ""
      ) ?? ""
  );
}

export function esAdministrador(
  rol: string | null | undefined
) {
  return ROLES_ADMIN.includes(
    normalizarRol(rol) as
      typeof ROLES_ADMIN[number]
  );
}