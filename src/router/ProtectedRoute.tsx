import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { getRoleHome } from "@/types/roles";
import type { Role } from "@/types/roles";

interface ProtectedRouteProps {
  redirectTo?: string;
  // Si se define, solo se permite el acceso a los roles indicados.
  allowedRoles?: Role[];
}

export const ProtectedRoute = ({
  redirectTo = "/login",
  allowedRoles,
}: ProtectedRouteProps) => {
  const { user } = useAuth();

  // Si no hay sesión activa, redirigir al Login
  if (!user) {
    return <Navigate to={redirectTo} replace />;
  }

  // Si la ruta exige roles y el usuario no tiene ninguno permitido,
  // enviarlo a la pantalla de inicio de su propio rol.
  if (allowedRoles?.length && !allowedRoles.includes(user.role)) {
    const roleHome = getRoleHome(user.role);
    return <Navigate to={roleHome ?? "/unauthorized"} replace />;
  }

  // Si pasa las verificaciones, renderiza la ruta hija
  return <Outlet />;
};
