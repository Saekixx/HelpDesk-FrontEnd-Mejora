import { Clock, FileText, MessageSquare, Monitor } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { TrabajadorTicketItem } from "@/types/ticket/ticket.type";
import { getEstadoBadgeStyle } from "./Columns";

interface TrabajadorTicketCardProps {
  item: TrabajadorTicketItem;
  onOpenChat: (item: TrabajadorTicketItem) => void;
  onViewDetail: (item: TrabajadorTicketItem) => void;
}

/**
 * Tarjeta apilable para el listado de tickets del trabajador en pantallas
 * pequeñas. Conserva las mismas acciones que la tabla de escritorio.
 */
export const TrabajadorTicketCard = ({
  item,
  onOpenChat,
  onViewDetail,
}: TrabajadorTicketCardProps) => (
  <article className="rounded-2xl border border-slate-200/80 bg-white p-4 space-y-3 shadow-2xs min-w-0">
    <div className="flex items-start justify-between gap-2">
      <button
        type="button"
        onClick={() => onViewDetail(item)}
        className="min-w-0 text-left cursor-pointer"
      >
        <span className="font-extrabold text-[#ff5722] text-xs">
          {item.codigo_ticket}
        </span>
        <p className="font-bold text-slate-900 text-sm leading-snug break-words">
          {item.asunto}
        </p>
      </button>
      <Badge
        variant="outline"
        className={`font-bold text-[10px] uppercase px-2.5 py-1 shrink-0 flex items-center gap-1.5 ${getEstadoBadgeStyle(
          item.estado,
        )}`}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-current" />
        {item.estado}
      </Badge>
    </div>

    <p className="text-[11px] text-slate-500 leading-relaxed break-words">
      {item.detalle}
    </p>

    <div className="flex items-center gap-2.5 text-[11px] text-slate-600 bg-slate-50 rounded-xl p-2.5 border border-slate-100 min-w-0">
      <div className="p-2 rounded-xl bg-white border border-slate-200/60 shrink-0">
        <Monitor className="h-4 w-4 text-slate-600" />
      </div>
      <div className="min-w-0">
        <p className="font-bold text-slate-800 truncate">
          {item.tipo_equipo} · {item.modelo_equipo}
        </p>
        <p className="font-mono text-[10px] text-slate-400 truncate">
          S/N: {item.serial_equipo}
        </p>
      </div>
    </div>

    <div className="flex items-center justify-between gap-2 text-[11px] min-w-0">
      {item.asignado_a ? (
        <span className="flex items-center gap-2 min-w-0">
          <span className="w-7 h-7 rounded-full bg-slate-900 text-white font-bold text-[10px] flex items-center justify-center shrink-0">
            {item.avatar_asignado || "ST"}
          </span>
          <span className="min-w-0">
            <span className="text-[10px] text-slate-400 font-medium block">
              Soporte asignado
            </span>
            <span className="text-xs font-bold text-slate-800 truncate block">
              {item.asignado_a}
            </span>
          </span>
        </span>
      ) : (
        <span className="px-2.5 py-1.5 rounded-xl border border-dashed border-amber-300 bg-amber-50/50 text-amber-800 text-[11px] font-medium flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5 text-amber-500 shrink-0" />
          En cola (Sin asignar)
        </span>
      )}
    </div>

    <div className="flex flex-col min-[380px]:flex-row items-stretch gap-2 pt-1">
      <Button
        type="button"
        variant="outline"
        onClick={() => onViewDetail(item)}
        className="flex-1 min-h-11 rounded-xl text-xs font-bold text-slate-700 border-slate-200 cursor-pointer"
      >
        <FileText className="h-4 w-4 mr-1.5" />
        Ver detalle
      </Button>
      <Button
        type="button"
        onClick={() => onOpenChat(item)}
        className="flex-1 min-h-11 rounded-xl text-xs font-bold bg-[#ff5722] hover:bg-[#f4511e] text-white cursor-pointer"
      >
        <MessageSquare className="h-4 w-4 mr-1.5" />
        Abrir chat
      </Button>
    </div>
  </article>
);
