import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useTicketDetail } from "@/hooks/ticket/useTickets";
import { ArrowLeft, ChevronDown, Info, Loader2 } from "lucide-react";
import { TicketSidebar } from "@/components/ticket/TicketSidebar";
import { TicketChatContainer } from "@/components/ticket/TicketChatContainer";
import { useChat } from "@/hooks/chat/useChat";
import { useAuth } from "@/context/useAuth";

const getBadgeStyleByEstado = (estado: string) => {
  switch (estado.toLowerCase()) {
    case "pendiente":
      return "bg-amber-100 text-amber-800 border-amber-200";
    case "en progreso":
    case "asignado":
      return "bg-blue-100 text-blue-800 border-blue-200";
    case "derivado insitu":
      return "bg-purple-100 text-purple-800 border-purple-200";
    case "en espera repuesto":
      return "bg-amber-100 text-amber-800 border-amber-200";
    case "reabierto":
      return "bg-red-100 text-red-800 border-red-200";
    case "cerrado":
      return "bg-emerald-100 text-emerald-800 border-emerald-200";
    default:
      return "bg-slate-100 text-slate-800 border-slate-200";
  }
};

export default function TicketDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth(); // Asegúrate de tener un hook de autenticación para obtener el usuario actual
  const navigate = useNavigate();
  const [showMobileInfo, setShowMobileInfo] = useState(false);
  const { ticket, isLoadingDetail } = useTicketDetail(id);
  const { mensajes, sendMessage } = useChat({
    ticket, // Le pasamos el ticket completo
    userId: user?.id || "",
  });

  if (isLoadingDetail) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-100">
        <Loader2 className="h-8 w-8 animate-spin text-[#ff5722]" />
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="p-4 sm:p-6 text-center space-y-4">
        <p className="text-sm font-bold text-slate-600">
          No se encontró el ticket solicitado.
        </p>
        <button
          onClick={() => navigate("/cliente-trabajador/tickets")}
          className="px-4 min-h-11 bg-slate-900 text-white rounded-xl text-xs font-bold cursor-pointer"
        >
          Volver a la lista
        </button>
      </div>
    );
  }

  return (
    // Reducimos el padding superior p-4 en vez de p-6 y oscurecemos levemente el fondo bg-slate-100/80
    <div className="p-3 sm:p-4 lg:p-5 bg-slate-100/80 min-h-[calc(100dvh-4rem)] lg:min-h-[calc(100vh-50px)] space-y-3.5 font-sans text-xs min-w-0">
      {/* HEADER PRINCIPAL COMPACTO */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3.5 px-4 sm:px-5 rounded-2xl border border-slate-200 shadow-xs">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
              MÓDULOS DE GESTIÓN {">"} TICKETS
            </span>
            <span className="text-slate-300">•</span>
            <span className="font-extrabold text-[#ff5722] text-xs">
              PIN: {ticket.pin}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap">
            <h1 className="text-sm sm:text-base font-extrabold text-slate-900 tracking-tight break-words">
              Atención de Incidencia #{ticket.id_ticket}
            </h1>
            <Badge
              className={`font-extrabold text-[10px] px-2 py-0.5 border ${getBadgeStyleByEstado(ticket.estado)}`}
            >
              {ticket.estado.toUpperCase()}
            </Badge>
            <Badge
              className={`font-extrabold text-[10px] ${
                ticket.es_software
                  ? "bg-purple-50 text-purple-700 border-purple-200"
                  : "bg-blue-50 text-blue-700 border-blue-200"
              }`}
            >
              {ticket.es_software ? "SOFTWARE" : "HARDWARE"}
            </Badge>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={() => navigate("/cliente-trabajador/tickets")}
          className="w-full sm:w-auto lg:hidden min-h-11 justify-center rounded-xl text-xs font-bold text-slate-700 border-slate-200 cursor-pointer shrink-0"
        >
          <ArrowLeft className="h-4 w-4 mr-1.5" />
          Volver a mis tickets
        </Button>
      </div>

      {/* CONTENEDOR DE DOS COLUMNAS */}
      <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-start min-w-0">
        {/* Panel de información colapsable solo en móvil/tablet */}
        <Button
          type="button"
          variant="outline"
          onClick={() => setShowMobileInfo((prev) => !prev)}
          className="lg:hidden w-full min-h-11 justify-between rounded-2xl bg-white border-slate-200 text-xs font-bold text-slate-700 cursor-pointer px-4 shrink-0"
          aria-expanded={showMobileInfo}
        >
          <span className="flex items-center gap-2">
            <Info className="h-4 w-4 text-[#ff5722]" />
            Información del ticket
          </span>
          <ChevronDown
            className={`h-4 w-4 text-slate-400 transition-transform ${
              showMobileInfo ? "rotate-180" : ""
            }`}
          />
        </Button>

        <div
          className={`${
            showMobileInfo ? "block" : "hidden"
          } lg:block w-full lg:w-auto min-w-0 shrink-0`}
        >
          <TicketSidebar
            ticket={ticket}
            hideActionButtons={true}
            onBack={() => navigate("/cliente-trabajador/tickets")}
          />
        </div>

        <TicketChatContainer
          ticket={ticket}
          mensajes={mensajes}
          onSendMessage={sendMessage}
        />
      </div>
    </div>
  );
}
