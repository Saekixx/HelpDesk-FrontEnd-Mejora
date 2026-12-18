import { NavLink, useNavigate } from "react-router-dom";
import { Dialog as SheetPrimitive } from "@base-ui/react/dialog";
import { Building, LogOut, X } from "lucide-react";
import { useSidebar } from "@/components/ui/sidebar";
import { NAVIGATION_MENU } from "@/config/navigation";
import { useAuth } from "@/context/useAuth";
import { ROLE_BASE_PATH, getRoleProfilePath } from "@/types/roles";

/**
 * Drawer de navegación mobile exclusivo para CLIENTE_TRABAJADOR.
 *
 * Se usa el primitivo Dialog de Base UI (el mismo de Sheet) para tener
 * backdrop propio y una superficie opaca aislada, sin depender del estilo
 * base de `components/ui/sidebar`.
 */
export const TrabajadorMobileSidebar = () => {
  const { user, logout } = useAuth();
  const { openMobile, setOpenMobile } = useSidebar();
  const navigate = useNavigate();

  const closeMobileSidebar = () => setOpenMobile(false);

  const role = user?.role ?? "CLIENTE_TRABAJADOR";
  const userRolePrefix = ROLE_BASE_PATH[role] ?? ROLE_BASE_PATH.CLIENTE_TRABAJADOR;
  const filteredNav = NAVIGATION_MENU.filter((item) =>
    item.roles.includes(role),
  );

  const initials =
    `${user?.nombre?.[0] || ""}${user?.apellido?.[0] || ""}`.toUpperCase() ||
    "DS";
  const formattedRole = role.replace(/_/g, " ");
  const profilePath = getRoleProfilePath(role);

  return (
    <SheetPrimitive.Root open={openMobile} onOpenChange={setOpenMobile}>
      <SheetPrimitive.Portal>
        <SheetPrimitive.Backdrop
          data-slot="trabajador-sidebar-overlay"
          onClick={closeMobileSidebar}
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm md:hidden"
        />
        <SheetPrimitive.Popup
          data-slot="trabajador-sidebar"
          aria-label="Menú de navegación"
          className="fixed inset-y-0 left-0 z-50 flex h-dvh max-h-dvh w-72 max-w-[85vw] flex-col overflow-hidden border-r border-slate-800/80 bg-[#0b1329] text-slate-100 shadow-2xl outline-none md:hidden"
        >
          <SheetPrimitive.Title className="sr-only">
            Menú de navegación
          </SheetPrimitive.Title>
          <SheetPrimitive.Description className="sr-only">
            Accesos del módulo Cliente Trabajador
          </SheetPrimitive.Description>

          {/* Brand Header */}
          <div className="relative flex h-16 shrink-0 items-center gap-3 border-b border-slate-800/60 pl-4 pr-14">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#ff5722] text-base font-bold text-white shadow-lg shadow-orange-500/20">
              <Building className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="truncate text-sm font-bold leading-none tracking-tight text-white">
                Helpdesk
              </h1>
              <span className="mt-1 block text-[10px] font-medium text-slate-300">
                v1.0
              </span>
            </div>
            <SheetPrimitive.Close
              aria-label="Cerrar menú"
              className="absolute right-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-xl text-slate-300 transition-colors hover:bg-slate-800 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5722]"
            >
              <X className="h-5 w-5" />
            </SheetPrimitive.Close>
          </div>

          {/* Nav Menu */}
          <nav
            aria-label="Navegación principal"
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 py-3"
          >
            <ul className="flex w-full flex-col gap-1">
              {filteredNav.map((item) => {
                const fullPath = `${userRolePrefix}${item.path}`;

                return (
                  <li key={item.path} className="w-full">
                    <NavLink
                      to={fullPath}
                      title={item.title}
                      onClick={closeMobileSidebar}
                      className={({ isActive }) =>
                        `relative flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5722] ${
                          isActive
                            ? "bg-slate-800 text-white shadow-sm"
                            : "text-slate-300 hover:bg-slate-800/70 hover:text-white"
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {isActive && (
                            <span className="absolute bottom-1.5 left-0 top-1.5 w-1 rounded-r-full bg-[#ff5722]" />
                          )}
                          <item.icon
                            className={`h-4 w-4 shrink-0 ${
                              isActive
                                ? "text-[#ff5722]"
                                : "text-slate-400"
                            }`}
                          />
                          <span className="min-w-0 flex-1 truncate whitespace-nowrap text-left">
                            {item.title}
                          </span>
                        </>
                      )}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* User Footer */}
          <div className="shrink-0 space-y-1.5 border-t border-slate-800/50 p-3">
            <button
              type="button"
              onClick={() => {
                if (!profilePath) return;
                closeMobileSidebar();
                navigate(profilePath);
              }}
              disabled={!profilePath}
              className={`flex min-h-11 w-full items-center gap-3 rounded-xl p-2 text-left transition-colors ${
                profilePath ? "cursor-pointer hover:bg-slate-800/70" : "cursor-default"
              }`}
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-700/60 bg-slate-800 text-xs font-bold text-white">
                {initials}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-white">
                  {user?.nombre || "Daniel"} {user?.apellido || "Singer"}
                </p>
                <p className="truncate text-[10px] font-medium uppercase tracking-wide text-slate-300">
                  {formattedRole}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                closeMobileSidebar();
                logout();
              }}
              className="flex min-h-11 w-full items-center gap-3 rounded-xl px-2.5 py-2 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5722]"
            >
              <LogOut className="h-4 w-4 shrink-0" />
              <span className="truncate whitespace-nowrap">Cerrar sesión</span>
            </button>
          </div>
        </SheetPrimitive.Popup>
      </SheetPrimitive.Portal>
    </SheetPrimitive.Root>
  );
};
