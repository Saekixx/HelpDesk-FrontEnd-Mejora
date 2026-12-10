// Tipos de autenticación del módulo auth.
// `User` se reutiliza desde el tipo canónico para no duplicar la estructura
// del usuario que devuelve el login.
import type { LoginUserPayload } from "@/types/auth";

export type User = LoginUserPayload;

export interface UserDetail {
  id_usuario: number;
  nombre: string;
  apellido: string;
  correo: string;
  telefono: string | null;
  is_active: boolean;
  id_rol: number;
  id_cliente: number | null;
  id_sucursal: number | null;
  id_area: number | null;
  createdAt: string;
  updatedAt: string;
}
