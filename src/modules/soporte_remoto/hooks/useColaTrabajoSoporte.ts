import { useCallback } from "react";
import {
  QUEUE_LIMIT_DEFECTO,
  obtenerColaTrabajoSoporteRemoto,
} from "../services/soporteRemotoDashboard.service";
import type { TicketColaItem } from "../types/dashboard/soporteDashboard.types";
import { adaptarColaTrabajo } from "../utils/soporteDashboard.helpers";
import {
  useSeccionDashboard,
  type SeccionDashboardState,
} from "./useSeccionDashboard";

const MENSAJE_ERROR = "No se pudo cargar la cola de trabajo.";

/** Cola de trabajo del técnico. `queueLimit` (1..50, por defecto 10) se acota en el servicio. */
export const useColaTrabajoSoporte = (
  queueLimit: number = QUEUE_LIMIT_DEFECTO,
): SeccionDashboardState<TicketColaItem[]> => {
  const cargar = useCallback(
    async () =>
      adaptarColaTrabajo(await obtenerColaTrabajoSoporteRemoto(queueLimit)),
    [queueLimit],
  );

  return useSeccionDashboard(cargar, MENSAJE_ERROR);
};
