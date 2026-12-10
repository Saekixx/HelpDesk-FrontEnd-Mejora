// src/types/roles.ts
// Modelo canónico de roles del frontend.
//
// El backend usa `SOPORTE_TECNICO`, pero la aplicación (rutas, módulos,
// navegación y permisos) usa `SOPORTE_REMOTO`. `normalizeRole` es el único
// punto donde se traduce el valor del backend al rol del frontend, de modo
// que ninguna vista tenga que conocer ambos nombres.

export type Role =
  | "ADMINISTRADOR"
  | "SOPORTE_REMOTO"
  | "SOPORTE_INSITU"
  | "CLIENTE_EMPRESA"
  | "CLIENTE_SUCURSAL"
  | "CLIENTE_TRABAJADOR";

export const ROLE_BASE_PATH: Record<Role, string> = {
  ADMINISTRADOR: "/admin",
  SOPORTE_REMOTO: "/soporte-tecnico",
  SOPORTE_INSITU: "/soporte-insitu",
  CLIENTE_EMPRESA: "/cliente-empresa",
  CLIENTE_SUCURSAL: "/cliente-sucursal",
  CLIENTE_TRABAJADOR: "/cliente-trabajador",
};

export type AppRole = Role;

// Alias aceptados desde el backend/históricos. La clave va en mayúsculas.
const ROLE_ALIASES: Record<string, Role> = {
  ADMINISTRADOR: "ADMINISTRADOR",
  SOPORTE_REMOTO: "SOPORTE_REMOTO",
  SOPORTE_TECNICO: "SOPORTE_REMOTO",
  SOPORTE_INSITU: "SOPORTE_INSITU",
  CLIENTE_EMPRESA: "CLIENTE_EMPRESA",
  CLIENTE_SUCURSAL: "CLIENTE_SUCURSAL",
  CLIENTE_TRABAJADOR: "CLIENTE_TRABAJADOR",
};

// Devuelve el rol canónico del frontend o null si el valor no es reconocido.
export const normalizeRole = (role?: string | null): Role | null => {
  if (!role) return null;
  const key = role.trim().toUpperCase();
  return ROLE_ALIASES[key] ?? null;
};

// Devuelve la pantalla de inicio del rol, o null si el rol no es conocido.
export const getRoleHome = (role?: string | null): string | null => {
  const normalized = normalizeRole(role);
  return normalized ? `${ROLE_BASE_PATH[normalized]}/dashboard` : null;
};

// Roles cuyo módulo ya expone una pantalla de perfil.
const ROLE_PROFILE_ROLES: Role[] = ["ADMINISTRADOR", "CLIENTE_TRABAJADOR"];

// Devuelve la ruta de perfil del rol, o null si el módulo no la tiene.
export const getRoleProfilePath = (role?: string | null): string | null => {
  const normalized = normalizeRole(role);
  if (!normalized || !ROLE_PROFILE_ROLES.includes(normalized)) return null;
  return `${ROLE_BASE_PATH[normalized]}/perfil`;
};
