// src/hooks/ticket/useChat.ts
import { useEffect, useState, useCallback, useRef } from "react";
import { createSocketConnection } from "@/lib/socket";
import {
  TicketChatMessage,
  TicketDetailBackend,
} from "@/types/ticket/ticket-chat.type";
import { toast } from "sonner";

interface UseChatProps {
  ticket: TicketDetailBackend | null;
  userId: string | number | null | undefined;
}

export const useChat = ({ ticket, userId }: UseChatProps) => {
  const [mensajes, setMensajes] = useState<TicketChatMessage[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const socketRef = useRef<any>(null);

  const roomId = ticket ? String(ticket.id_ticket) : null;
  const trabajadorId = ticket?.trabajador?.id_trabajador;
  const trabajadorNombre = ticket
    ? `${ticket.trabajador.nombre} ${ticket.trabajador.apellido}`
    : "Solicitante";
  const soporteId = ticket?.soporte?.id_soporte;
  const soporteNombre = ticket?.soporte
    ? `${ticket.soporte.nombre} ${ticket.soporte.apellido}`
    : "Soporte Técnico";

  const normalizedUserId =
    userId !== undefined && userId !== null && String(userId).trim() !== ""
      ? String(userId).trim()
      : null;

  useEffect(() => {
    if (!roomId || !normalizedUserId || !ticket) {
      setIsConnected(false);
      return;
    }

    const socketInstance = createSocketConnection(normalizedUserId, "chat");
    socketRef.current = socketInstance;

    const mapMessage = (msg: any): TicketChatMessage => {
      const senderIdNum = Number(msg.senderId);
      let emisor: "SOLICITANTE" | "TECNICO" | "SISTEMA" = "TECNICO";
      let autorNombre = soporteNombre;

      if (trabajadorId !== undefined && senderIdNum === Number(trabajadorId)) {
        emisor = "SOLICITANTE";
        autorNombre = trabajadorNombre;
      } else if (soporteId !== undefined && senderIdNum === Number(soporteId)) {
        emisor = "TECNICO";
        autorNombre = soporteNombre;
      }

      return {
        id: msg.id || `${Date.now()}-${Math.random()}`,
        idRemitente:
          msg.senderId ??
          msg.id_remitente ??
          msg.remitente?.id_usuario ??
          msg.remitente?.id_remitente ??
          null,
        emisor,
        autorNombre,
        timestamp: new Date(msg.createdAt || Date.now()).toLocaleTimeString(
          [],
          {
            hour: "2-digit",
            minute: "2-digit",
          },
        ),
        texto: msg.content,
      };
    };

    socketInstance.on("connect", () => {
      setIsConnected(true);
      console.log(
        "Conectado al chat del ticket:",
        roomId,
        "como userId:",
        normalizedUserId,
      );
      socketInstance.emit("join_room", { roomId });
    });

    socketInstance.on("disconnect", () => {
      setIsConnected(false);
    });

    socketInstance.on("chat_history", (history: any[]) => {
      const formattedHistory = Array.isArray(history)
        ? history.map(mapMessage)
        : [];
      setMensajes(formattedHistory.reverse());
    });

    socketInstance.on("receive_message", (msg: any) => {
      setMensajes((prev) => [...prev, mapMessage(msg)]);
    });

    socketInstance.on("chat_error", (err: any) => {
      const errMsg = err?.message || "El servidor rechazó el mensaje del chat.";
      console.error("Error de socket en chat:", errMsg, {
        roomId,
        userId: normalizedUserId,
      });
      toast.error(errMsg);
    });

    return () => {
      setIsConnected(false);
      socketInstance.disconnect();
      if (socketRef.current === socketInstance) {
        socketRef.current = null;
      }
    };
  }, [
    roomId,
    normalizedUserId,
    trabajadorId,
    trabajadorNombre,
    soporteId,
    soporteNombre,
  ]);

  const sendMessage = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      const activeSocket = socketRef.current;

      if (!trimmed || !roomId || !normalizedUserId) return;

      if (!activeSocket || !activeSocket.connected) {
        toast.error("No hay conexión activa con el servidor de chat.");
        return;
      }

      activeSocket.emit("send_message", {
        roomId: String(roomId),
        senderId: String(normalizedUserId),
        content: trimmed,
      });
    },
    [roomId, normalizedUserId],
  );

  return { mensajes, sendMessage, isConnected };
};
