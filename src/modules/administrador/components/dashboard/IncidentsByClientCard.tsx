import { cn } from "@/lib/utils";
import { BarChart3, Inbox } from "lucide-react";
import type { DashboardIncidenciaCliente } from "@/types/dashboard/dashboard-admin.types";
import { Card } from "@/components/ui/card";

interface IncidentsByClientCardProps {
  title?: string;
  description?: string;
  incidencias: DashboardIncidenciaCliente[];
  className?: string;
}

const barColors = [
  "bg-orange-500",
  "bg-amber-500",
  "bg-blue-600",
  "bg-slate-600",
  "bg-slate-400",
];

export const IncidentsByClientCard = ({
  title = "Incidencias por Cliente",
  description = "Clientes con mayor volumen de tickets reportados",
  incidencias,
  className,
}: IncidentsByClientCardProps) => {
  return (
    <Card
      className={cn(
        "bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between",
        className,
      )}
    >
      <div>
        {/* Cabecera */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
              <BarChart3 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900 tracking-tight">
                {title}
              </h2>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                {description}
              </p>
            </div>
          </div>
        </div>

        {/* Lista de Clientes */}
        {incidencias.length === 0 ? (
          <div className="my-5 flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-4 py-8 text-center">
            <Inbox className="h-6 w-6 text-slate-400" />
            <p className="text-xs font-semibold text-slate-600">
              No hay incidencias por cliente para el período consultado.
            </p>
          </div>
        ) : (
          <div className="my-5 space-y-4">
            {incidencias.map((item, index) => (
              <div key={item.id_cliente} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex min-w-0 items-center gap-2 truncate">
                    <span className="h-5 w-5 shrink-0 rounded-md bg-orange-50/80 text-orange-700 font-bold flex items-center justify-center text-[11px]">
                      {index + 1}
                    </span>
                    <span className="truncate font-bold text-slate-800">
                      {item.nombre_cliente}
                    </span>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <span className="font-extrabold text-slate-900">
                      {item.total_tickets} tickets
                    </span>
                    <span className="rounded bg-orange-50 px-2 py-0.5 text-[11px] font-bold text-orange-700">
                      {item.porcentaje}%
                    </span>
                  </div>
                </div>

                {/* Barra de progreso */}
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={cn(
                      "h-full rounded-full transition-all duration-500",
                      barColors[index % barColors.length],
                    )}
                    style={{
                      width: `${Math.min(
                        Math.max(item.porcentaje, 0),
                        100,
                      )}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
};
