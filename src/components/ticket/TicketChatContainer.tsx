import * as React from "react";
import {
  Send,
  Paperclip,
  Download,
  Lock,
  AlertCircle,
  Eye,
  FileCheck,
  UserPlus,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/useAuth";
import {
  TicketDetailBackend,
  TicketChatMessage,
} from "@/types/ticket/ticket-chat.type";

interface TicketChatContainerProps {
  ticket: TicketDetailBackend;
  mensajes: TicketChatMessage[];
  onSendMessage?: (text: string) => void;
  onAssignQuickSupport?: () => void;
  isDisabled?: boolean;
}

const normalizeUserId = (value: string | number | null | undefined) => {
  if (value === undefined || value === null) return "";
  return String(value).trim();
};

export const TicketChatContainer = ({
  ticket,
  mensajes,
  onSendMessage,
  onAssignQuickSupport,
  isDisabled = false,
}: TicketChatContainerProps) => {
  const { user } = useAuth();
  const [textInput, setTextInput] = React.useState("");

  const isClosed = ticket.estado.toLowerCase() === "cerrado";
  const isPending = ticket.estado.toLowerCase() === "pendiente";

  const currentUserId = normalizeUserId(user?.id);
  const isClientRole =
    user?.role === "CLIENTE_TRABAJADOR" ||
    user?.role === "CLIENTE_EMPRESA" ||
    user?.role === "CLIENTE_SUCURSAL";
  const isSupportRole =
    user?.role === "SOPORTE_REMOTO" || user?.role === "SOPORTE_INSITU";

  const messagePlaceholder = isClientRole
    ? "Escribe tu respuesta para el soporte... (Enter para enviar)"
    : isSupportRole
      ? "Escribe tu respuesta para el trabajador... (Enter para enviar)"
      : "Escribe tu mensaje... (Enter para enviar)";

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!textInput.trim() || isClosed || isPending || isDisabled) return;
    if (onSendMessage) onSendMessage(textInput);
    setTextInput("");
  };

  const nombreSolicitante = `${ticket.trabajador.nombre} ${ticket.trabajador.apellido}`;

  return (
    <div className="flex-1 flex flex-col bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden h-[calc(100dvh-19rem)] min-h-[340px] lg:h-[820px] w-full min-w-0">
      {/* HEADER DEL CHAT */}
      <div className="p-3 sm:p-4 border-b border-slate-100 flex items-center justify-between gap-2 flex-wrap bg-slate-50/50 shrink-0">
        <div className="space-y-0.5 min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-extrabold text-slate-900 text-sm">
              Canal de Soporte Directo
            </h3>
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 max-w-full min-w-0">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0" />
              <span className="truncate">{nombreSolicitante}</span>
            </span>
          </div>
          <p className="text-[11px] text-slate-400 font-medium">
            Registro de comunicación técnica en tiempo real
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          className="w-full sm:w-auto h-10 sm:h-8 text-[11px] font-bold border-slate-200 text-slate-700 gap-1.5 rounded-xl hover:bg-white cursor-pointer shrink-0"
        >
          <Download className="h-3.5 w-3.5 text-slate-500" /> Descargar Logs
        </Button>
      </div>

      {/* BANNERS INFORMATIVOS DE ESTADO */}
      {isPending && (
        <div className="px-4 py-2.5 bg-amber-50 border-b border-amber-100 flex items-center gap-2 text-amber-800 text-xs font-semibold">
          <AlertCircle className="h-4 w-4 text-amber-600 shrink-0" />
          <span>
            El ticket se encuentra en estado PENDIENTE. Asigna un técnico para
            habilitar la mensajería.
          </span>
        </div>
      )}

      {ticket.estado.toLowerCase() === "derivado insitu" && (
        <div className="px-3 sm:px-4 py-2.5 bg-purple-50 border-b border-purple-100 flex flex-wrap items-center justify-between gap-2 text-purple-900 text-xs font-semibold shrink-0">
          <span className="flex items-center gap-2 min-w-0">
            <Clock className="h-4 w-4 text-purple-600 shrink-0" />
            <span className="min-w-0">
              Ticket derivado a atención In-Situ en la sede del trabajador.
            </span>
          </span>
          <Badge className="bg-purple-100 text-purple-800 border-purple-200 hover:bg-purple-100 font-bold text-[10px]">
            {ticket.trabajador.nombre_sucursal}
          </Badge>
        </div>
      )}

      {ticket.estado.toLowerCase() === "en espera repuesto" && (
        <div className="px-4 py-2.5 bg-amber-50 border-b border-amber-100 flex items-center gap-2 text-amber-900 text-xs font-semibold">
          <AlertCircle className="h-4 w-4 text-amber-600 shrink-0" />
          <span>
            Atención en pausa: Esperando confirmación de repuesto o componente.
          </span>
        </div>
      )}

      {isClosed && (
        <div className="px-3 sm:px-4 py-2.5 bg-emerald-50 border-b border-emerald-100 flex flex-wrap items-center justify-between gap-2 text-emerald-900 text-xs font-semibold shrink-0">
          <span className="flex items-center gap-2">
            <FileCheck className="h-4 w-4 text-emerald-600 shrink-0" />
            Incidencia resuelta y archivada.
          </span>
          <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200 font-bold text-[10px]">
            CERRADO
          </Badge>
        </div>
      )}

      {/* ÁREA DE MENSAJES */}
      <div className="flex-1 min-h-0 p-3 sm:p-4 overflow-y-auto overflow-x-hidden space-y-4 bg-slate-50/30 flex flex-col">
        {mensajes.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-4 sm:p-6 space-y-2 my-auto">
            <div className="h-12 w-12 rounded-2xl bg-orange-50 border border-orange-100 flex items-center justify-center text-[#ff5722] mb-1">
              <FileCheck className="h-6 w-6" />
            </div>
            <h4 className="font-extrabold text-slate-800 text-xs">
              Aún no hay mensajes en este chat
            </h4>
            <p className="text-[11px] text-slate-400 font-medium max-w-xs">
              Inicia la conversación técnica escribiendo un mensaje abajo. Todo
              el historial se guardará en tiempo real.
            </p>
          </div>
        ) : (
          mensajes.map((msg) => {
            if (msg.emisor === "SISTEMA") {
              return (
                <div key={msg.id} className="flex justify-center my-2">
                  <div className="bg-slate-100 text-slate-600 px-3 py-1 rounded-full text-[11px] font-semibold border border-slate-200/60 shadow-2xs max-w-[90%] text-center break-words">
                    {msg.timestamp} · {msg.texto}
                  </div>
                </div>
              );
            }

            const isOwnMessage =
              currentUserId !== "" &&
              normalizeUserId(msg.idRemitente) === currentUserId;

            return (
              <div
                key={msg.id}
                className={cn(
                  "flex w-full",
                  isOwnMessage ? "justify-end" : "justify-start",
                )}
              >
                <div
                  className={cn(
                    "flex min-w-0 max-w-[85%] gap-2 sm:max-w-[75%] sm:gap-3",
                    isOwnMessage ? "flex-row-reverse" : "flex-row",
                  )}
                >
                  <div
                    className={cn(
                      "h-7 w-7 sm:h-8 sm:w-8 rounded-xl border flex items-center justify-center font-bold text-xs shrink-0",
                      isOwnMessage
                        ? "bg-blue-600 text-white border-blue-500"
                        : "bg-orange-100 text-[#ff5722] border-orange-200",
                    )}
                  >
                    {msg.autorNombre
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .slice(0, 2)}
                  </div>

                  <div className="min-w-0 space-y-1">
                    <div
                      className={cn(
                        "flex items-center gap-2 flex-wrap",
                        isOwnMessage
                          ? "justify-end text-right"
                          : "justify-start text-left",
                      )}
                    >
                      <span className="font-extrabold text-slate-900 text-[11px] break-words">
                        {msg.autorNombre}
                      </span>
                      <span className="text-[10px] text-slate-400 font-semibold">
                        {msg.timestamp}
                      </span>
                    </div>

                    <div
                      className={cn(
                        "rounded-2xl px-3.5 py-2.5 sm:px-4 sm:py-3 text-xs font-medium leading-relaxed space-y-2 break-words min-w-0",
                        isOwnMessage
                          ? "bg-blue-600 text-white rounded-tr-sm shadow-xs"
                          : "bg-white text-slate-800 border border-slate-200/80 rounded-tl-sm shadow-2xs",
                      )}
                    >
                      {msg.texto && <p className="break-words">{msg.texto}</p>}

                      {msg.adjunto && (
                        <div
                          className={cn(
                            "p-2.5 rounded-xl border flex items-center justify-between gap-2 sm:gap-3 min-w-0",
                            isOwnMessage
                              ? "bg-blue-700/50 border-blue-500/50 text-white"
                              : "bg-slate-100 border-slate-200 text-slate-800",
                          )}
                        >
                          <div className="space-y-0.5 truncate min-w-0">
                            <p className="font-bold text-[11px] truncate">
                              {msg.adjunto.nombre}
                            </p>
                            <p
                              className={cn(
                                "text-[10px] font-medium",
                                isOwnMessage
                                  ? "text-blue-100"
                                  : "text-slate-500",
                              )}
                            >
                              {msg.adjunto.peso}
                            </p>
                          </div>
                          <Button
                            size="sm"
                            variant="ghost"
                            className={cn(
                              "h-8 px-2 text-[10px] font-bold gap-1 shrink-0",
                              isOwnMessage
                                ? "text-white hover:bg-white/20"
                                : "text-slate-700 hover:bg-white",
                            )}
                          >
                            <Eye className="h-3 w-3" /> Previsualizar
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* FOOTER DE ENTRADA DE CHAT */}
      <div className="p-3 bg-white border-t border-slate-100 shrink-0">
        {isDisabled ? (
          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-center text-slate-500 text-xs font-semibold space-y-0.5">
            <p className="flex items-center justify-center gap-1.5 font-bold text-slate-700">
              <Lock className="h-3.5 w-3.5" /> El envío de mensajes está
              deshabilitado.
            </p>
          </div>
        ) : isPending ? (
          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold">
              <Lock className="h-4 w-4 text-slate-400 shrink-0" />
              <span>
                Asigna un técnico para iniciar la conversación con el
                trabajador.
              </span>
            </div>
            <Button
              onClick={onAssignQuickSupport}
              className="w-full sm:w-auto bg-[#ff5722] hover:bg-[#f4511e] text-white font-extrabold h-11 sm:h-9 px-4 rounded-xl text-xs shrink-0 justify-center gap-1.5 cursor-pointer"
            >
              <UserPlus className="h-4 w-4" /> Asignar Soporte Ahora
            </Button>
          </div>
        ) : isClosed ? (
          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-center text-slate-500 text-xs font-semibold space-y-0.5">
            <p className="flex items-center justify-center gap-1.5 font-bold text-slate-700">
              <Lock className="h-3.5 w-3.5" /> El ticket se encuentra cerrado.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSend}>
            <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-11 w-11 text-slate-400 hover:text-slate-600 rounded-xl shrink-0 cursor-pointer"
              >
                <Paperclip className="h-5 w-5" />
              </Button>

              <Input
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder={messagePlaceholder}
                className="flex-1 min-w-0 h-11 text-xs bg-slate-50 border-slate-200 focus:bg-white rounded-xl font-medium"
              />

              <Button
                type="submit"
                disabled={!textInput.trim()}
                className="h-11 px-3 sm:px-5 bg-[#ff5722] hover:bg-[#f4511e] text-white font-extrabold rounded-xl shrink-0 shadow-xs gap-1.5 text-xs cursor-pointer"
              >
                <Send className="h-4 w-4" />
                <span className="hidden sm:inline">Enviar</span>
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
