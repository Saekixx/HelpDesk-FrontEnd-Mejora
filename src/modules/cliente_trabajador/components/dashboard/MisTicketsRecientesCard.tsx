import type { KeyboardEvent } from "react";
import { Info, Ticket } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import type { TicketRecienteItem } from "../../types/dashboard/trabajadorDashboard.types";
import {
  calcularProgresoTicketTrabajador,
  formatearTiempoRelativoTrabajador,
  obtenerConfigEstadoTicketTrabajador,
  obtenerGrupoKpiTrabajador,
  obtenerInicialesTrabajador,
} from "../../utils/trabajadorDashboard.helpers";
import { SeccionError, SkeletonBadge, SkeletonFilas } from "./SeccionEstado";

interface MisTicketsRecientesCardProps {
  tickets: TicketRecienteItem[];
  loading?: boolean; // Carga inicial (sin datos previos): muestra el skeleton
  error?: string | null; // Error de la última carga; los tickets previos se conservan
  onReintentar?: () => void;
  totalTickets?: number; // Tickets registrados en el mes; si no se conoce, no se muestra el conteo
  onSelectTicket?: (ticket: TicketRecienteItem) => void;
  className?: string;
}

interface TicketRecienteRowProps {
  ticket: TicketRecienteItem;
  onSelectTicket?: (ticket: TicketRecienteItem) => void;
}

// Fila individual de "Mis tickets recientes"
const TicketRecienteRow = ({
  ticket,
  onSelectTicket,
}: TicketRecienteRowProps) => {
  const config = obtenerConfigEstadoTicketTrabajador(ticket.estado);
  const progreso = calcularProgresoTicketTrabajador(ticket.estado);
  // Un ticket pendiente aún no tiene técnico asignado
  const sinTecnico = ticket.estado === "Pendiente";
  const esInteractivo = onSelectTicket !== undefined;

  const manejarTeclado = (evento: KeyboardEvent<HTMLElement>) => {
    if (evento.key !== "Enter" && evento.key !== " ") return;
    evento.preventDefault();
    onSelectTicket?.(ticket);
  };

  return (
    <article
      role={esInteractivo ? "button" : undefined}
      tabIndex={esInteractivo ? 0 : undefined}
      aria-label={
        esInteractivo ? `Ver detalle del ticket ${ticket.pin}` : undefined
      }
      onClick={esInteractivo ? () => onSelectTicket(ticket) : undefined}
      onKeyDown={esInteractivo ? manejarTeclado : undefined}
      className={cn(
        "border border-slate-200/80 rounded-xl p-4 space-y-3 hover:border-slate-300 transition-colors",
        esInteractivo &&
          "cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-300",
      )}
    >
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-3">
        {/* Identificación del ticket */}
        <div className="min-w-0 space-y-1.5">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono text-xs font-bold tracking-wider bg-slate-100 text-slate-700 border border-slate-200/80 px-2 py-0.5 rounded-md">
              {ticket.pin}
            </span>
            <h3 className="text-sm font-bold text-slate-900 leading-snug break-words min-w-0">
              {ticket.asunto}
            </h3>
          </div>
          <p className="text-xs text-slate-500 font-medium break-words">
            {ticket.equipo_codigo}, {ticket.equipo_modelo}
            {" · "}
            {ticket.sucursal}
            {" · "}
            {formatearTiempoRelativoTrabajador(ticket.fecha_creacion)}
          </p>
        </div>

        {/* Estado y técnico(s) */}
        <div className="flex flex-col items-start lg:items-end gap-2 shrink-0 min-w-0">
          <span
            className={cn(
              "px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border",
              config.fondo,
              config.texto,
              config.borde,
            )}
          >
            {config.etiqueta}
          </span>

          <div className="flex items-center gap-2">
            <div className="flex items-center -space-x-2">
              <span
                aria-hidden="true"
                className={cn(
                  "h-7 w-7 rounded-full text-[10px] font-bold flex items-center justify-center ring-2 ring-white",
                  sinTecnico
                    ? "bg-slate-100 text-slate-400 border border-dashed border-slate-300"
                    : "bg-slate-900 text-white",
                )}
              >
                {sinTecnico
                  ? "?"
                  : obtenerInicialesTrabajador(ticket.tecnico_nombre)}
              </span>
              {ticket.tecnico_insitu_nombre && (
                <span
                  title={`Visita in-situ: ${ticket.tecnico_insitu_nombre}`}
                  aria-label={`Técnico in-situ: ${ticket.tecnico_insitu_nombre}`}
                  className="h-7 w-7 rounded-full bg-purple-600 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white"
                >
                  {obtenerInicialesTrabajador(ticket.tecnico_insitu_nombre)}
                </span>
              )}
            </div>
            <span
              className={cn(
                "text-xs font-bold break-words min-w-0",
                sinTecnico ? "text-slate-400" : "text-slate-800",
              )}
            >
              {ticket.tecnico_nombre}
            </span>
          </div>
        </div>
      </div>

      {/* Barra de progreso según el estado */}
      <div className="flex items-center gap-3">
        <div
          role="progressbar"
          aria-label={`Progreso del ticket ${ticket.pin}`}
          aria-valuenow={progreso}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-1.5 flex-1 rounded-full bg-slate-100 overflow-hidden"
        >
          <div
            className={cn("h-full rounded-full transition-all", config.barra)}
            style={{ width: `${progreso}%` }}
          />
        </div>
        <span className="text-[10px] font-bold text-slate-400 tabular-nums w-8 text-right">
          {progreso}%
        </span>
      </div>
    </article>
  );
};

// Texto del pie según cuántos tickets recientes están en atención activa
const construirNotaAtencion = (activos: number): string => {
  const recordatorio =
    "Si alguno se cierra, puedes reabrirlo desde su detalle.";
  if (activos === 0) {
    return `Ninguno de tus tickets recientes está en atención activa ahora. ${recordatorio}`;
  }
  const sujeto =
    activos === 1
      ? "1 de tus tickets recientes está"
      : `${activos} de tus tickets recientes están`;
  return `${sujeto} en atención activa ahora. ${recordatorio}`;
};

export const MisTicketsRecientesCard = ({
  tickets,
  loading = false,
  error = null,
  onReintentar,
  totalTickets,
  onSelectTicket,
  className,
}: MisTicketsRecientesCardProps) => {
  // "Atención activa" = en atención o con visita/espera (mismo criterio que el KPI de volumen)
  const activos = tickets.filter((ticket) => {
    const grupo = obtenerGrupoKpiTrabajador(ticket.estado);
    return grupo === "en_atencion" || grupo === "visita_o_espera";
  }).length;

  // Sin tickets y con error no hay datos fiables: no se muestran conteos, nota ni "lista vacía"
  const sinDatosFiables = loading || (!!error && tickets.length === 0);

  return (
    <Card
      className={cn(
        "bg-white p-4 sm:p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between min-w-0",
        className,
      )}
    >
      <div>
        {/* Cabecera del componente */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-start gap-3 min-w-0">
            <div className="h-10 w-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
              <Ticket className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-extrabold text-slate-900 tracking-tight break-words">
                Mis Tickets Recientes
              </h2>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                Tus casos con actividad más reciente
              </p>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center gap-2 self-start shrink-0">
              <SkeletonBadge />
              <SkeletonBadge className="w-20" />
            </div>
          ) : (
            totalTickets !== undefined && (
              <div className="flex items-center gap-2 self-start flex-wrap">
                <span className="bg-orange-50 border border-orange-100 text-orange-700 px-3 py-1 rounded-full text-xs font-extrabold">
                  Total: {totalTickets}{" "}
                  {totalTickets === 1 ? "ticket" : "tickets"}
                </span>
                <span className="bg-slate-100 border border-slate-200/70 text-slate-600 px-3 py-1 rounded-full text-xs font-extrabold">
                  Este mes
                </span>
              </div>
            )
          )}
        </div>

        {/* Error de la última carga (los tickets previos, si existen, se mantienen debajo) */}
        {error && !loading && (
          <SeccionError
            mensaje={error}
            onReintentar={onReintentar}
            className="mt-5"
          />
        )}

        {/* Listado de tickets */}
        {loading ? (
          <SkeletonFilas cantidad={3} alto="h-28" className="my-5" />
        ) : tickets.length === 0 ? (
          !error && (
            <p className="my-6 text-center text-sm font-medium text-slate-400">
              Aún no has creado tickets.
            </p>
          )
        ) : (
          <ul className="my-5 space-y-3">
            {tickets.map((ticket) => (
              <li key={ticket.id_ticket}>
                <TicketRecienteRow
                  ticket={ticket}
                  onSelectTicket={onSelectTicket}
                />
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Nota informativa */}
      {!sinDatosFiables && tickets.length > 0 && (
        <div className="flex items-start gap-2 pt-4 border-t border-slate-100 text-xs text-slate-500 font-medium">
          <Info className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
          <p>{construirNotaAtencion(activos)}</p>
        </div>
      )}
    </Card>
  );
};
