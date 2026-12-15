// src/services/socket.ts
import { io, Socket } from "socket.io-client";
import { API_BASE_URL } from "@/config/api";

// Función para crear una conexión de socket con el servidor
export const createSocketConnection = (
  userId: string,
  namespace: string,
): Socket => {
  return io(`${API_BASE_URL}/${namespace}`, {
    query: { userId },
    autoConnect: true,
  });
};
