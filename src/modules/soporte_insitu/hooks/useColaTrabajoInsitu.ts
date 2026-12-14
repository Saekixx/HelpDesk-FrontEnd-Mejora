import { useCallback } from "react";
import {
  QUEUE_LIMIT_DEFECTO,
  obtenerColaTrabajoInsitu,
} from "../services/soporteInsituDashboard.service";
import type { VisitaHoyItem } from "../types/dashboard/insituDashboard.types";
import { adaptarColaCitas } from "../utils/insituDashboard.helpers";
import {
  useSeccionDashboard,
  type SeccionDashboardState,
} from "./useSeccionDashboard";

const MENSAJE_ERROR = "No se pudo cargar la cola de trabajo.";

/** Cola de trabajo del técnico. `queueLimit` (1..50, por defecto 10) se acota en el servicio. */
export const useColaTrabajoInsitu = (
  queueLimit: number = QUEUE_LIMIT_DEFECTO,
): SeccionDashboardState<VisitaHoyItem[]> => {
  const cargar = useCallback(
    async () => adaptarColaCitas(await obtenerColaTrabajoInsitu(queueLimit)),
    [queueLimit],
  );

  return useSeccionDashboard(cargar, MENSAJE_ERROR);
};
