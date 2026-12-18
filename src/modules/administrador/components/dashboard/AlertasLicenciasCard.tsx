import { cn } from "@/lib/utils";
import { AlertTriangle, Inbox, Laptop } from "lucide-react";
import type { DashboardAlertaLicencia } from "@/types/dashboard/dashboard-admin.types";
import { Card } from "@/components/ui/card";

interface AlertasLicenciasCardProps {
  title?: string;
  alertas: DashboardAlertaLicencia[];
  className?: string;
}

const getEstadoStyle = (estado: string) => {
  const normalized = estado.toLowerCase();

  if (
    normalized.includes("crít") ||
    normalized.includes("crit") ||
    normalized.includes("venc")
  ) {
    return {
      container: "bg-amber-50/40 border-amber-200/80 hover:bg-amber-50/70",
      badge: "bg-red-100 text-red-700 border-red-200 font-bold",
    };
  }

  if (
    normalized.includes("advert") ||
    normalized.includes("próx") ||
    normalized.includes("prox")
  ) {
    return {
      container: "bg-slate-50/60 border-slate-200/70 hover:bg-slate-50",
      badge: "bg-amber-100 text-amber-800 border-amber-200 font-bold",
    };
  }

  return {
    container: "bg-slate-50/60 border-slate-200/70 hover:bg-slate-50",
    badge: "bg-blue-100 text-blue-800 border-blue-200 font-bold",
  };
};

export const AlertasLicenciasCard = ({
  title = "Alertas de Software & Licencias",
  alertas,
  className,
}: AlertasLicenciasCardProps) => {
  return (
    <Card
      className={cn(
        "bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between",
        className,
      )}
    >
      <div>
        {/* Cabecera del Widget */}
        <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <h2 className="text-base font-extrabold text-slate-900 tracking-tight leading-snug">
              {title}
            </h2>
          </div>

          <div className="bg-amber-100/60 border border-amber-200/70 px-3 py-1.5 rounded-xl text-center shrink-0">
            <span className="text-xs font-bold text-amber-800 block leading-none">
              {alertas.length} alertas
            </span>
          </div>
        </div>

        {/* Listado de Alertas */}
        {alertas.length === 0 ? (
          <div className="my-4 flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-4 py-8 text-center">
            <Inbox className="h-6 w-6 text-slate-400" />
            <p className="text-xs font-semibold text-slate-600">
              No hay alertas de licencias por vencer.
            </p>
          </div>
        ) : (
          <div className="my-4 space-y-3">
            {alertas.map((alerta) => {
              const styles = getEstadoStyle(alerta.estado_alerta);

              return (
                <div
                  key={alerta.id_software}
                  className={cn(
                    "border rounded-xl p-4 space-y-2.5 transition-colors",
                    styles.container,
                  )}
                >
                  {/* Fila Superior: Nombre del Software y Días Restantes */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-xs font-extrabold text-slate-900 leading-snug break-words">
                        {alerta.nombre_software}
                      </h3>
                    </div>

                    <span
                      className={cn(
                        "px-2 py-1 rounded-md text-[10px] uppercase tracking-wider border shrink-0",
                        styles.badge,
                      )}
                    >
                      {alerta.estado_alerta}
                    </span>
                  </div>

                  {/* Pie: Días para vencer y Puestos Asignados */}
                  <div className="pt-2 border-t border-slate-200/60 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span className="font-semibold text-slate-700">
                      Vence en {alerta.dias_para_vencer} días
                    </span>
                    <span className="flex items-center gap-1.5 text-slate-600 font-medium">
                      <Laptop className="h-3.5 w-3.5 text-slate-400" />
                      <span className="font-bold text-slate-800">
                        {alerta.puestos_asignados}
                      </span>{" "}
                      puestos asignados
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Card>
  );
};
