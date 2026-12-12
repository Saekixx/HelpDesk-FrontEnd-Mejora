import type { ChatActivoItem } from "../types/dashboard/soporteDashboard.types";
import type { SeccionDashboardState } from "./useSeccionDashboard";

// Referencias estables: evitan renders y efectos innecesarios en quien consume el hook
const SIN_CHATS: ChatActivoItem[] = [];
const refetchSinOperacion = async (): Promise<void> => undefined;

/**
 * Chats activos del técnico de soporte remoto.
 *
 * PUNTO DE INTEGRACIÓN FUTURA: hoy devuelve una lista vacía y NO realiza ninguna petición.
 * Los chats no forman parte de los 4 endpoints de `/dashboard/soporte-remoto`; deben venir
 * del módulo de chat por WebSockets (namespace "chat", ver `createSocketConnection` en
 * `@/lib/socket` y `src/hooks/chat/useChat.ts`).
 *
 * Al integrarlo, basta con reemplazar el cuerpo de este hook para que mantenga el mismo
 * contrato (`SeccionDashboardState<ChatActivoItem[]>`): `DashboardPage` y
 * `ChatsActivosCard` no necesitan cambios. El KPI "En chat activo" se calcula con
 * `data.length`, así que se actualizará solo, sin provocar requests al backend del dashboard.
 */
export const useChatsActivosSoporte = (): SeccionDashboardState<
  ChatActivoItem[]
> => ({
  data: SIN_CHATS,
  loading: false,
  error: null,
  refetch: refetchSinOperacion,
});
