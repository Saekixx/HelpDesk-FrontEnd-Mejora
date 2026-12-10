import { useState } from "react";
import type { ReactNode } from "react";
import { AuthContext } from "./AuthContext";
import type { LoginPayload, LoginUserPayload, User } from "../types/auth";
import { normalizeRole } from "../types/roles";
import { useNavigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";

interface DecodedAuthToken {
  sub?: string;
  role?: string;
  clienteId?: number;
  sucursalId?: number;
  id_cliente?: number;
  id_sucursal?: number;
  id_trabajador?: number;
}

// Decodifica el JWT sin lanzar si el token no es válido.
const decodeAuthToken = (token: string | null): DecodedAuthToken => {
  if (!token) return {};
  try {
    return jwtDecode<DecodedAuthToken>(token);
  } catch (error) {
    console.error("Error al decodificar el token JWT:", error);
    return {};
  }
};

// Construye el usuario de la aplicación conservando todos los identificadores
// disponibles, ya sea que vengan en la respuesta del login o en el JWT.
const buildUser = (
  payload: LoginUserPayload,
  token: string | null,
): User | null => {
  const role = normalizeRole(payload.role);
  if (!role) return null;

  const decoded = decodeAuthToken(token);
  const decodedId = decoded.sub ? Number(decoded.sub) : undefined;
  const userId = Number.isFinite(decodedId) ? decodedId : payload.id;

  return {
    ...payload,
    id: userId,
    id_trabajador: payload.id_trabajador ?? decoded.id_trabajador ?? null,
    id_cliente:
      payload.id_cliente ??
      payload.id_empresa ??
      decoded.clienteId ??
      decoded.id_cliente ??
      null,
    id_empresa: payload.id_empresa ?? decoded.clienteId ?? null,
    id_sucursal:
      payload.id_sucursal ?? decoded.sucursalId ?? decoded.id_sucursal ?? null,
    role,
  };
};

// Normaliza el usuario persistido. Si el rol guardado es un alias del
// backend (p. ej. SOPORTE_TECNICO) se convierte al rol canónico; si no es
// reconocido se descarta la sesión guardada.
const readStoredUser = (): User | null => {
  const savedUser = localStorage.getItem("user");
  if (!savedUser) return null;
  try {
    const parsed = JSON.parse(savedUser) as LoginUserPayload;
    return buildUser(parsed, localStorage.getItem("token"));
  } catch {
    return null;
  }
};

// Componente proveedor de autenticación
export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem("token"),
  );

  const [user, setUser] = useState<User | null>(readStoredUser);

  const navigate = useNavigate();

  // Función para iniciar sesión y almacenar el token y el usuario en el estado y en localStorage
  const login = ({ token, user }: LoginPayload) => {
    const userWithPermissions = buildUser(user, token);
    if (!userWithPermissions) {
      throw new Error("El rol del usuario no es reconocido.");
    }

    setToken(token);
    setUser(userWithPermissions);

    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(userWithPermissions));
  };

  // Función para cerrar sesión y limpiar el estado y localStorage
  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  // Renderiza el proveedor de contexto con los valores de autenticación
  return (
    <AuthContext.Provider value={{ user, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
