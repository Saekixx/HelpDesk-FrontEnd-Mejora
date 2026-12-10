// src/types/auth.ts
import type { Role } from "./roles";

// Datos de usuario tal como los entrega el endpoint de login. `role` llega
// como string porque el backend usa `SOPORTE_TECNICO`; se normaliza al rol
// canónico del frontend en `AuthProvider`.
export interface LoginUserPayload {
  id?: number;
  id_trabajador?: number | null;
  id_cliente?: number | null;
  nombre: string;
  apellido: string;
  correo: string;
  role: string;
  id_empresa?: number | null;
  id_sucursal?: number | null;
  id_area?: number | null;
}

// Usuario autenticado que consume el resto de la aplicación.
export type User = Omit<LoginUserPayload, "role"> & {
  role: Role;
};

export interface LoginPayload {
  token: string;
  user: LoginUserPayload;
}

// Contexto de autenticación
export interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (data: LoginPayload) => void;
  logout: () => void;
}
