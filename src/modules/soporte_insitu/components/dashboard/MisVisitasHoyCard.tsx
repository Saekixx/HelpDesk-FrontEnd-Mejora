import { useMemo } from "react";
import { CalendarClock, Clock, Info } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { VisitaHoyItem } from "../../types/dashboard/insituDashboard.types";
import {
  obtenerConfigEstadoCita,
  obtenerConfigEstadoTicketInsitu,
} from "../../utils/insituDashboard.helpers";

interface MisVisitasHoyCardProps {
  visitas: VisitaHoyItem[];
  onVerTicket?: (visita: VisitaHoyItem) => void;
  className?: string;
}

const CLASES_BADGE_ESTADO =
  "px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border whitespace-nowrap";

const pluralizar = (cantidad: number, singular: string, plural: string) =>
  `${cantidad} ${cantidad === 1 ? singular : plural}`;

// Sub-tarjeta limpia de una visita programada del día
const VisitaRow = ({
  visita,
  onVerTicket,
}: {
  visita: VisitaHoyItem;
  onVerTicket?: (visita: VisitaHoyItem) => void;
}) => {
  const configTicket = obtenerConfigEstadoTicketInsitu(visita.estado_ticket);
  const configCita = obtenerConfigEstadoCita(visita.estado_cita);
  // Sucursal + zona (mock) o dirección (backend); se omite lo que venga vacío
  const ubicacion = [
    visita.sucursal_nombre,
    visita.zona_nombre || visita.sucursal_direccion,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <article className="border border-slate-200/80 rounded-xl p-4 hover:border-slate-300 transition-colors space-y-2.5">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700">
            <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            {visita.franja_horaria}
          </span>
          <span className="font-mono text-[11px] font-bold tracking-wider bg-slate-50 text-slate-700 border border-slate-200/80 px-2 py-0.5 rounded-md">
            {visita.pin}
          </span>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <span
            className={cn(
              CLASES_BADGE_ESTADO,
              configTicket.fondo,
              configTicket.texto,
              configTicket.borde,
            )}
          >
            {configTicket.etiqueta}
          </span>
          <span
            className={cn(
              CLASES_BADGE_ESTADO,
              configCita.fondo,
              configCita.texto,
              configCita.borde,
            )}
          >
            Cita: {configCita.etiqueta}
          </span>
        </div>
      </div>

      <h3 className="text-sm font-bold text-slate-900 leading-snug">
        {visita.asunto}
      </h3>

      <div className="flex items-end justify-between gap-3">
        <p className="text-xs font-medium text-slate-500 min-w-0">
          {visita.cliente_nombre} ({ubicacion}) · {visita.equipo_codigo},{" "}
          {visita.equipo_modelo}
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="shrink-0 cursor-pointer"
          onClick={() => onVerTicket?.(visita)}
        >
          Ver ticket
        </Button>
      </div>
    </article>
  );
};

export const MisVisitasHoyCard = ({
  visitas,
  onVerTicket,
  className,
}: MisVisitasHoyCardProps) => {
  // Sucursales distintas a visitar hoy
  const sucursalesCount = useMemo(
    () => new Set(visitas.map((visita) => visita.sucursal_nombre)).size,
    [visitas],
  );

  return (
    <Card
      className={cn(
        "bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between",
        className,
      )}
    >
      <div>
        {/* Cabecera del componente */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
              <CalendarClock className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900 tracking-tight">
                Mis visitas de hoy
              </h2>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                Franjas asignadas por auto-asignación según tu zona y la
                sucursal del ticket.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
            <span className="bg-orange-50 border border-orange-100 text-orange-700 px-3 py-1 rounded-full text-xs font-extrabold">
              {pluralizar(visitas.length, "visita", "visitas")}
            </span>
            <span className="bg-slate-50 border border-slate-200/80 text-slate-700 px-3 py-1 rounded-full text-xs font-extrabold">
              {pluralizar(sucursalesCount, "sucursal", "sucursales")}
            </span>
          </div>
        </div>

        {/* Listado de visitas */}
        {visitas.length === 0 ? (
          <p className="my-6 text-center text-sm font-medium text-slate-400">
            No tienes visitas programadas para hoy.
          </p>
        ) : (
          <ul className="mt-5 space-y-3">
            {visitas.map((visita) => (
              <li key={visita.id_cita}>
                <VisitaRow visita={visita} onVerTicket={onVerTicket} />
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Nota informativa */}
      <p className="mt-5 pt-4 border-t border-slate-100 flex items-start gap-2 text-xs font-medium text-slate-500">
        <Info className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
        Al terminar una visita, actualiza el estado de la cita o registra el
        cierre desde el detalle del ticket o el cronograma.
      </p>
    </Card>
  );
};
