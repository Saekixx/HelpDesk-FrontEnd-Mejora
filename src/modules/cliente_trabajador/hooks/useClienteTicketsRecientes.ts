import { useCallback } from "react";
import {
  TICKETS_RECIENTES_LIMIT_DEFECTO,
  obtenerTicketsRecientesClienteTrabajador,
} from "../services/clienteTrabajadorDashboard.service";
import type { TicketRecienteItem } from "../types/dashboard/trabajadorDashboard.types";
import { adaptarTicketsRecientes } from "../utils/trabajadorDashboard.helpers";
import {
  useSeccionDashboard,
  type SeccionDashboardState,
} from "./useSeccionDashboard";

const MENSAJE_ERROR = "No se pudieron cargar tus tickets recientes.";

/** Tickets recientes del trabajador. `limit` (1..30, por defecto 10) se acota en el servicio. */
export const useClienteTicketsRecientes = (
  limit: number = TICKETS_RECIENTES_LIMIT_DEFECTO,
): SeccionDashboardState<TicketRecienteItem[]> => {
  const cargar = useCallback(
    async () =>
      adaptarTicketsRecientes(
        await obtenerTicketsRecientesClienteTrabajador(limit),
      ),
    [limit],
  );

  return useSeccionDashboard(cargar, MENSAJE_ERROR);
};
