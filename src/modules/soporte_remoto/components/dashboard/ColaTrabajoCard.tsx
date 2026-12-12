import { useMemo } from "react";
import { Info, ListChecks, MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import type { TicketColaItem } from "../../types/dashboard/soporteDashboard.types";
import {
  calcularProgresoTicket,
  esTicketAbierto,
  esTicketEnEspera,
  formatearTiempoRelativo,
  obtenerConfigEstadoTicket,
} from "../../utils/soporteDashboard.helpers";
import { SeccionError, SkeletonBadge, SkeletonFilas } from "./SeccionEstado";

interface ColaTrabajoCardProps {
  tickets: TicketColaItem[];
  loading?: boolean; // Carga inicial (sin datos previos): muestra el skeleton
  error?: string | null; // Error de la última carga; los tickets previos se conservan
  onReintentar?: () => void;
  onAbrirChat?: (ticket: TicketColaItem) => void;
  className?: string;
}

interface TicketColaRowProps {
  ticket: TicketColaItem;
  esPrimerAbierto: boolean;
  onAbrirChat?: (ticket: TicketColaItem) => void;
}

// Fila individual de la cola de trabajo
const TicketColaRow = ({
  ticket,
  esPrimerAbierto,
  onAbrirChat,
}: TicketColaRowProps) => {
  const config = obtenerConfigEstadoTicket(ticket.estado);
  const progreso = calcularProgresoTicket(ticket.estado);
  const enEspera = esTicketEnEspera(ticket.estado);
  const puedeAbrirChat = esTicketAbierto(ticket.estado);

  return (
    <article
      className={cn(
        "rounded-xl border p-4 space-y-3 transition-colors",
        enEspera
          ? "bg-amber-50/30 border-amber-200/80 hover:bg-amber-50/60"
          : "bg-white border-slate-200/70 hover:bg-slate-50/60",
      )}
    >
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-3">
        {/* Identificación del ticket */}
        <div className="min-w-0 space-y-1.5">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="font-mono text-xs font-bold tracking-wider bg-slate-100 text-slate-700 border border-slate-200/80 px-2 py-0.5 rounded-md">
              {ticket.pin}
            </span>
            <h3 className="text-sm font-bold text-slate-900 leading-snug">
              {ticket.asunto}
            </h3>
          </div>
          <p className="text-xs text-slate-500 font-medium">
            <span className="font-semibold text-slate-700">
              {ticket.cliente}
            </span>{" "}
            <span className="text-slate-400">({ticket.sucursal})</span>
            {" · "}
            {ticket.equipo.codigo}, {ticket.equipo.modelo}
          </p>
        </div>

        {/* Nota, tiempo, estado y acción */}
        <div className="flex flex-col items-start lg:items-end gap-2 shrink-0">
          <div className="flex items-center gap-2 flex-wrap text-[11px] font-medium text-slate-500">
            {ticket.nota_estado && (
              <span
                className={cn(
                  "px-2 py-0.5 rounded-full border font-semibold",
                  enEspera
                    ? "bg-amber-50 text-amber-800 border-amber-200"
                    : "bg-slate-100 text-slate-600 border-slate-200/70",
                )}
              >
                {ticket.nota_estado}
              </span>
            )}
            <span>{formatearTiempoRelativo(ticket.fecha_asignacion)}</span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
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

            {puedeAbrirChat && (
              <button
                type="button"
                onClick={() => onAbrirChat?.(ticket)}
                aria-label={`Abrir chat del ticket ${ticket.pin}`}
                className={cn(
                  "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer",
                  esPrimerAbierto
                    ? "bg-[#ff5722] text-white hover:bg-[#e64a19]"
                    : "bg-white text-[#ff5722] border border-orange-200 hover:bg-orange-50",
                )}
              >
                <MessageCircle className="h-3.5 w-3.5" />
                Abrir chat
              </button>
            )}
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

export const ColaTrabajoCard = ({
  tickets,
  loading = false,
  error = null,
  onReintentar,
  onAbrirChat,
  className,
}: ColaTrabajoCardProps) => {
  const { abiertos, enEspera, idPrimerAbierto } = useMemo(
    () => ({
      abiertos: tickets.filter((t) => esTicketAbierto(t.estado)).length,
      enEspera: tickets.filter((t) => esTicketEnEspera(t.estado)).length,
      idPrimerAbierto: tickets.find((t) => esTicketAbierto(t.estado))
        ?.id_ticket,
    }),
    [tickets],
  );

  // Sin tickets y con error no hay datos fiables: no se muestran conteos ni "cola vacía"
  const sinDatosFiables = loading || (!!error && tickets.length === 0);

  return (
    <Card
      className={cn(
        "bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between",
        className,
      )}
    >
      <div>
        {/* Cabecera del componente */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
              <ListChecks className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900 tracking-tight">
                Mi cola de trabajo
              </h2>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                Tus tickets abiertos asignados automáticamente y casos en
                espera, ordenados por prioridad y antigüedad.
              </p>
            </div>
          </div>

          {/* Conteos dinámicos */}
          {loading ? (
            <div className="flex items-center gap-2 self-start shrink-0">
              <SkeletonBadge />
              <SkeletonBadge />
            </div>
          ) : (
            !sinDatosFiables && (
              <div className="flex items-center gap-2 self-start shrink-0">
                <span className="bg-orange-50 border border-orange-100 text-orange-700 px-3 py-1 rounded-full text-xs font-extrabold">
                  {abiertos} Abiertos
                </span>
                <span className="bg-amber-50 border border-amber-200 text-amber-800 px-3 py-1 rounded-full text-xs font-extrabold">
                  {enEspera} En espera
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
              No tienes tickets en tu cola de trabajo.
            </p>
          )
        ) : (
          <ul className="my-5 space-y-3">
            {tickets.map((ticket) => (
              <li key={ticket.id_ticket}>
                <TicketColaRow
                  ticket={ticket}
                  esPrimerAbierto={ticket.id_ticket === idPrimerAbierto}
                  onAbrirChat={onAbrirChat}
                />
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Nota informativa */}
      <div className="flex items-start gap-2 pt-4 border-t border-slate-100 text-xs text-slate-500 font-medium">
        <Info className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
        <p>
          Los tickets ingresan a tu cola por asignación automática. Los casos en
          espera se reactivan cuando el cliente responde o llega el repuesto.
        </p>
      </div>
    </Card>
  );
};
