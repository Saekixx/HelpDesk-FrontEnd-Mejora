import { useMemo } from "react";
import { MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import type { ChatActivoItem } from "../../types/dashboard/soporteDashboard.types";
import {
  formatearTiempoRelativo,
  obtenerConfigEstadoTicket,
  obtenerIniciales,
} from "../../utils/soporteDashboard.helpers";

interface ChatsActivosCardProps {
  chats: ChatActivoItem[];
  onAbrirBandeja?: () => void;
  className?: string;
}

// Fila individual de un chat activo
const ChatActivoRow = ({ chat }: { chat: ChatActivoItem }) => {
  const tieneNoLeidos = chat.no_leidos > 0;
  const configEstado = chat.estado_ticket
    ? obtenerConfigEstadoTicket(chat.estado_ticket)
    : null;

  return (
    <article className="flex items-start gap-3 rounded-xl border border-slate-200/70 bg-white p-3 transition-colors hover:bg-slate-50/60">
      {/* Avatar con iniciales */}
      <div
        aria-hidden="true"
        className="h-10 w-10 rounded-full bg-orange-50 text-orange-700 border border-orange-100 flex items-center justify-center text-xs font-extrabold shrink-0"
      >
        {obtenerIniciales(chat.cliente_nombre)}
      </div>

      {/* Cliente, último mensaje y pie */}
      <div className="min-w-0 flex-1 space-y-0.5">
        <p className="text-sm font-bold text-slate-900 truncate">
          {chat.cliente_nombre} — {chat.empresa}
        </p>
        <p className="text-xs text-slate-600 font-medium truncate">
          «{chat.ultimo_mensaje}»
        </p>
        <p className="text-[11px] text-slate-400 font-medium">
          PIN {chat.pin} · {formatearTiempoRelativo(chat.fecha_mensaje)}
        </p>
      </div>

      {/* Mensajes sin leer o estado del ticket */}
      <div className="shrink-0 pt-0.5">
        {tieneNoLeidos ? (
          <span
            aria-label={`${chat.no_leidos} mensajes sin leer`}
            className="h-6 min-w-6 px-1.5 rounded-full bg-[#ff5722] text-white text-[11px] font-extrabold flex items-center justify-center tabular-nums"
          >
            {chat.no_leidos}
          </span>
        ) : (
          configEstado && (
            <span
              className={cn(
                "px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border whitespace-nowrap",
                configEstado.fondo,
                configEstado.texto,
                configEstado.borde,
              )}
            >
              {configEstado.etiqueta}
            </span>
          )
        )}
      </div>
    </article>
  );
};

export const ChatsActivosCard = ({
  chats,
  onAbrirBandeja,
  className,
}: ChatsActivosCardProps) => {
  const totalNoLeidos = useMemo(
    () => chats.reduce((total, chat) => total + chat.no_leidos, 0),
    [chats],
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
        <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
              <MessageSquare className="h-5 w-5" />
            </div>
            <h2 className="text-base font-extrabold text-slate-900 tracking-tight">
              Chats activos
            </h2>
          </div>

          <span className="bg-orange-50 border border-orange-100 text-orange-700 px-3 py-1 rounded-full text-xs font-extrabold shrink-0">
            {totalNoLeidos} sin leer
          </span>
        </div>

        {/* Listado de chats */}
        {chats.length === 0 ? (
          <p className="my-6 text-center text-sm font-medium text-slate-400">
            No tienes conversaciones activas.
          </p>
        ) : (
          <ul className="my-5 space-y-3">
            {chats.map((chat) => (
              <li key={chat.id_chat}>
                <ChatActivoRow chat={chat} />
              </li>
            ))}
          </ul>
        )}
      </div>

      <button
        type="button"
        onClick={onAbrirBandeja}
        className="w-full rounded-lg border border-orange-200 bg-white px-4 py-2.5 text-sm font-bold text-[#ff5722] transition-colors hover:bg-orange-50 cursor-pointer"
      >
        Abrir bandeja de chats →
      </button>
    </Card>
  );
};
