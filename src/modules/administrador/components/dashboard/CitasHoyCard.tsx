import { cn } from "@/lib/utils";
import { Calendar, Inbox } from "lucide-react";
import { Card } from "@/components/ui/card";

interface CitasHoyCardProps {
  totalCitas: number;
  /**
   * El backend todavía devuelve las citas sin un contrato tipado.
   * Solo se usa el tamaño del arreglo; no se asumen campos internos.
   */
  citas: unknown[];
  onVerAgendaCompleta?: () => void;
  className?: string;
}

export const CitasHoyCard = ({
  totalCitas,
  citas,
  onVerAgendaCompleta,
  className,
}: CitasHoyCardProps) => {
  const totalMostrado = totalCitas > 0 ? totalCitas : citas.length;

  return (
    <Card
      className={cn(
        "bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between",
        className,
      )}
    >
      <div>
        {/* Cabecera del Widget */}
        <div className="flex items-start justify-between gap-2 pb-5 border-b border-slate-100">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
              <Calendar className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900 tracking-tight leading-snug">
                Citas Programadas <br />
                <span className="text-slate-900">(Hoy)</span>
              </h2>
            </div>
          </div>

          {/* Badge del total de citas */}
          <div className="bg-orange-50 border border-orange-100/60 px-3 py-1.5 rounded-xl text-right shrink-0">
            <span className="text-xs font-extrabold text-orange-700 block leading-none">
              {totalMostrado} Citas
            </span>
          </div>
        </div>

        {/* Listado de Citas */}
        <div className="my-5">
          {citas.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-4 py-8 text-center">
              <Inbox className="h-6 w-6 text-slate-400" />
              <p className="text-xs font-semibold text-slate-600">
                No hay citas programadas para hoy.
              </p>
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200/70 bg-slate-50/60 p-4">
              <p className="text-xs font-bold text-slate-800">
                Hay {totalMostrado} citas programadas para hoy.
              </p>
              <p className="mt-1 text-[11px] text-slate-500">
                El detalle individual de las citas aún no está disponible en la
                respuesta del endpoint.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Botón inferior "Ver agenda completa" */}
      <div className="pt-2">
        <button
          type="button"
          onClick={onVerAgendaCompleta}
          className="w-full py-2.5 px-4 bg-slate-50 hover:bg-slate-100 border border-slate-200/80 rounded-xl text-xs font-bold text-slate-700 flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <span>Ver agenda completa</span>
          <span className="text-slate-400">→</span>
        </button>
      </div>
    </Card>
  );
};
