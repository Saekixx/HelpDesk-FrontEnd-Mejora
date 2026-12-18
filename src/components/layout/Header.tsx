import { Bell, LogOut, MoreVertical, User } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { useAuth } from "@/context/useAuth";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { getRoleProfilePath } from "@/types/roles";

export const Header = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const initials =
    `${user?.nombre?.[0] || ""}${user?.apellido?.[0] || ""}`.toUpperCase() ||
    "DS";

  // Solo se muestra "Mi Perfil" cuando el módulo del rol tiene esa ruta.
  const profilePath = getRoleProfilePath(user?.role);

  return (
    <header className="h-16 bg-white/80 border-b border-slate-200 px-3 sm:px-6 flex items-center justify-between gap-2 sticky top-0 z-10 backdrop-blur-sm shrink-0">
      <div className="flex items-center gap-2 shrink-0">
        <SidebarTrigger className="h-11 w-11 md:h-8 md:w-8 text-slate-700 hover:bg-slate-100" />
      </div>

      <div className="flex items-center gap-1.5 sm:gap-4 min-w-0">
        <button
          type="button"
          className="relative flex h-11 w-11 shrink-0 items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-full transition-colors cursor-pointer"
          title="Notificaciones"
        >
          <Bell className="h-4 w-4" />
          <span className="absolute top-2.5 right-2.5 h-2 w-2 rounded-full bg-[#ff5722]" />
        </button>

        <div className="hidden sm:block h-5 w-[1px] bg-slate-200" />
        <DropdownMenu>
          <DropdownMenuTrigger className="flex items-center gap-2 sm:gap-3 p-1 sm:px-2 rounded-xl hover:bg-slate-100 transition-colors text-left outline-none cursor-pointer border-none bg-transparent min-h-11 max-w-[calc(100vw-6.5rem)]">
            <div className="hidden sm:block min-w-0">
              <p className="text-xs font-bold text-slate-800 leading-tight truncate max-w-[160px]">
                {user?.nombre || "Daniel"} {user?.apellido || "Singer"}
              </p>
              <p className="text-[10px] text-slate-400 font-semibold tracking-wide uppercase text-right truncate max-w-[160px]">
                {user?.role || "ADMINISTRADOR"}
              </p>
            </div>

            <MoreVertical className="h-4 w-4 text-slate-400 shrink-0" />

            <div className="h-9 w-9 sm:h-8 sm:w-8 rounded-full bg-slate-200/80 border border-slate-300/60 flex items-center justify-center text-xs font-bold text-slate-700 shrink-0">
              {initials}
            </div>
          </DropdownMenuTrigger>

          <DropdownMenuContent
            className="w-56 max-w-[calc(100vw-1.5rem)]"
            align="end"
          >
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium leading-none text-slate-800">
                  {user?.nombre || "Daniel"} {user?.apellido || "Singer"}
                </p>
                <p className="text-xs leading-none text-slate-400">
                  {user?.correo || "correo@ejemplo.com"}
                </p>
              </div>
            </DropdownMenuLabel>

            <DropdownMenuSeparator />

            {profilePath && (
              <>
                <DropdownMenuItem
                  onClick={() => navigate(profilePath)}
                  className="cursor-pointer"
                >
                  <User className="mr-2 h-4 w-4 text-slate-500" />
                  <span>Mi Perfil</span>
                </DropdownMenuItem>

                <DropdownMenuSeparator />
              </>
            )}

            <DropdownMenuItem
              onClick={logout}
              className="cursor-pointer text-red-600 focus:text-red-600 focus:bg-red-50"
            >
              <LogOut className="mr-2 h-4 w-4" />
              <span>Cerrar Sesión</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
};
