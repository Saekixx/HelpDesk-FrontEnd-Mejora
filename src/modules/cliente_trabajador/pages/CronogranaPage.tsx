import { CalendarX } from "lucide-react";
import { CronogramaManager } from "@/components/cronograma/CronogramaManager";
import { useAuth } from "@/context/useAuth";

/**
 * Cronograma de citas del módulo Cliente Trabajador.
 * Muestra en modo solo lectura las citas vinculadas al trabajador autenticado
 * mediante el filtro `cliente_trabajador` (`usuarios.id_usuario`).
 */
export default function CronogramaCitasPage() {
  const { user } = useAuth();
  const numericUserId = Number(user?.id);
  const clienteTrabajadorId =
    Number.isFinite(numericUserId) && numericUserId > 0
      ? numericUserId
      : undefined;

  if (!clienteTrabajadorId) {
    return (
      <div className="p-3 sm:p-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 text-center space-y-2 shadow-xs">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <CalendarX className="h-5 w-5" />
          </div>
          <h2 className="text-sm font-bold text-slate-900">
            No se pudo identificar al trabajador
          </h2>
          <p className="text-xs text-slate-500">
            Tu sesión no contiene un identificador de usuario válido para
            consultar tus citas programadas.
          </p>
        </div>
      </div>
    );
  }

  return (
    <CronogramaManager
      readOnly
      allowHojaVida={false}
      scope={{ cliente_trabajador: clienteTrabajadorId }}
    />
  );
}
