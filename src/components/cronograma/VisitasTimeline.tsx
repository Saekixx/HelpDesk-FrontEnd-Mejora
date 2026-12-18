import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Building2,
  User,
  MapPin,
  Wrench,
  CheckCircle2,
  Loader2,
  CalendarX2,
} from "lucide-react";
import { CitaSoporteListItem } from "@/types/cita/cita-soporte.type";

interface VisitasTimelineProps {
  citas: CitaSoporteListItem[];
  selectedDate: Date;
  isLoading?: boolean;
  onViewDetail: (idCita: number) => void;
  /** Indica si el listado está acotado a una fecha concreta. */
  dateFilterActive?: boolean;
  /** Fecha activa en formato YYYY-MM-DD (cuando `dateFilterActive` es true). */
  activeDate?: string | null;
  /** Total de citas del filtro actual (puede ser mayor que la página visible). */
  total?: number;
  /** Quita el filtro de día y vuelve a mostrar todas las citas. */
  onClearDateFilter?: () => void;
}

const formatTimeRange = (horaInicio: string, horaFin: string) => {
  const formatHour = (isoOrTime: string) => {
    const date = new Date(isoOrTime);
    if (!Number.isNaN(date.getTime())) {
      return date.toLocaleTimeString("es-PE", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
        timeZone: "UTC",
      });
    }
    return isoOrTime.slice(0, 5);
  };

  return `${formatHour(horaInicio)}\n${formatHour(horaFin)}`;
};

export const VisitasTimeline = ({
  citas,
  selectedDate,
  isLoading = false,
  onViewDetail,
  dateFilterActive = false,
  activeDate,
  total,
  onClearDateFilter,
}: VisitasTimelineProps) => {
  const getEstadoBadge = (estado: string) => {
    switch (estado.toLowerCase()) {
      case "completada":
      case "cerrado":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "en camino":
      case "en_camino":
      case "en progreso":
        return "bg-purple-50 text-purple-700 border-purple-200";
      case "pendiente":
        return "bg-blue-50 text-blue-700 border-blue-200";
      case "reprogramada":
        return "bg-amber-50 text-amber-800 border-amber-200";
      case "cancelada":
        return "bg-slate-100 text-slate-600 border-slate-200";
      default:
        return "bg-slate-100 text-slate-700 border-slate-200";
    }
  };

  const getDotColor = (estado: string) => {
    switch (estado.toLowerCase()) {
      case "completada":
      case "cerrado":
        return "bg-emerald-500";
      case "en camino":
      case "en_camino":
      case "en progreso":
        return "bg-purple-500";
      case "pendiente":
        return "bg-blue-500";
      case "reprogramada":
        return "bg-amber-500";
      default:
        return "bg-slate-400";
    }
  };

  const formattedDateString = selectedDate.toLocaleDateString("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  return (
    <div className="space-y-4">
      <Card className="rounded-2xl border-slate-200/80 shadow-xs">
        <CardContent className="p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="space-y-0.5 min-w-0">
            <h2 className="text-sm font-extrabold text-slate-900 capitalize break-words">
              {dateFilterActive
                ? `Citas del día • ${activeDate ?? formattedDateString}`
                : "Todas las citas programadas"}
            </h2>
            <p className="text-[11px] text-slate-400 font-medium">
              {dateFilterActive
                ? "Filtro por una fecha específica"
                : "Sin restricción de fecha"}
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200/60">
              {total ?? citas.length}{" "}
              {(total ?? citas.length) === 1
                ? "Cita Programada"
                : "Citas Programadas"}
            </span>

            {dateFilterActive && onClearDateFilter && (
              <Button
                variant="outline"
                size="sm"
                onClick={onClearDateFilter}
                className="min-h-11 sm:h-8 px-3 text-xs font-bold text-slate-700 bg-white border-slate-200 hover:bg-slate-50 rounded-xl cursor-pointer"
              >
                <CalendarX2 className="mr-1.5 h-3.5 w-3.5" />
                Ver todas
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {isLoading ? (
        <Card className="rounded-2xl border-slate-200/80 shadow-xs">
          <CardContent className="p-10 flex items-center justify-center gap-2 text-xs font-bold text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin text-[#ff5722]" />
            Cargando citas de soporte...
          </CardContent>
        </Card>
      ) : citas.length === 0 ? (
        <Card className="rounded-2xl border-slate-200/80 shadow-xs">
          <CardContent className="p-10 text-center text-xs font-semibold text-slate-400">
            {dateFilterActive
              ? "No hay citas de soporte para la fecha seleccionada."
              : "No hay citas de soporte registradas para los filtros seleccionados."}
          </CardContent>
        </Card>
      ) : (
        <div className="relative pl-4 sm:pl-6 space-y-4 before:absolute before:left-1.5 sm:before:left-2.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-slate-200">
          {citas.map((cita) => {
            const nombreTecnico = `${cita.tecnico.nombre} ${cita.tecnico.apellido}`;
            const horario = formatTimeRange(cita.hora_inicio, cita.hora_fin);

            return (
              <Card
                key={cita.id_cita}
                className="relative rounded-2xl border-slate-200/80 shadow-xs"
              >
                <CardContent className="p-4 sm:p-5 space-y-3">
                  <span
                    className={`absolute -left-4 sm:-left-6 top-6 w-3.5 h-3.5 rounded-full border-2 border-white ring-2 ring-slate-200 ${getDotColor(cita.estado)}`}
                  />

                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                    <div className="flex items-start gap-2 sm:gap-3 min-w-0">
                      <span className="text-[11px] font-mono font-bold text-slate-400 whitespace-pre-line leading-tight bg-slate-50 p-2 rounded-xl border border-slate-100 shrink-0">
                        {horario}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[10px] font-bold text-slate-500 tracking-wider uppercase">
                            SOPORTE IN-SITU
                          </span>
                          <span className="text-[10px] font-mono font-bold text-[#ff5722] bg-orange-50 px-2 py-0.5 rounded-md">
                            CITA #{cita.id_cita}
                          </span>
                        </div>
                        <h3 className="text-sm font-extrabold text-slate-900 mt-0.5 break-words">
                          {cita.sucursal.nombre_sucursal} —{" "}
                          {cita.cliente.nombre_principal}
                        </h3>
                      </div>
                    </div>

                    <Badge
                      variant="outline"
                      className={`font-bold text-[10px] uppercase px-2.5 py-0.5 self-start shrink-0 ${getEstadoBadge(cita.estado)}`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full mr-1.5 ${getDotColor(cita.estado)}`}
                      />
                      {cita.estado}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-slate-100 text-xs">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 text-slate-600 font-medium">
                        <Building2 className="h-4 w-4 text-slate-400 shrink-0" />
                        <span className="break-words min-w-0">
                          Cliente:{" "}
                          <strong className="text-slate-800">
                            {cita.cliente.nombre_principal}
                          </strong>
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-600 font-medium">
                        <MapPin className="h-4 w-4 text-slate-400 shrink-0" />
                        <span className="break-words min-w-0">
                          {cita.sucursal.direccion}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 text-slate-600 font-medium">
                        <User className="h-4 w-4 text-slate-400 shrink-0" />
                        <span className="min-w-0 break-words">
                          Técnico:{" "}
                          <strong className="text-slate-800">
                            {nombreTecnico}
                          </strong>
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-600 font-medium">
                        <Wrench className="h-4 w-4 text-slate-400 shrink-0" />
                        <span className="break-words min-w-0 text-slate-700 font-bold">
                          {cita.observaciones ||
                            "Sin observaciones registradas"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col min-[420px]:flex-row min-[420px]:items-center min-[420px]:justify-between gap-2 pt-2 border-t border-slate-100 text-xs">
                    <span className="text-slate-500 font-medium flex items-center gap-1.5 break-words">
                      <CheckCircle2 className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      RUC: {cita.cliente.numero_documento}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onViewDetail(cita.id_cita)}
                      className="w-full min-[420px]:w-auto min-h-11 sm:h-8 px-3 text-xs font-bold text-slate-700 bg-white border-slate-200 hover:bg-slate-50 rounded-xl cursor-pointer shrink-0"
                    >
                      Ver Detalle
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
