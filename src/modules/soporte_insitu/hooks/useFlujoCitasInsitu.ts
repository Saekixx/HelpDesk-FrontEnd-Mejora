import { useCallback } from "react";
import {
  DIAS_FLUJO_DEFECTO,
  obtenerFlujoCitasInsitu,
} from "../services/soporteInsituDashboard.service";
import type { SemanaCampo } from "../types/dashboard/insituDashboard.types";
import { adaptarFlujoCitas } from "../utils/insituDashboard.helpers";
import {
  useSeccionDashboard,
  type SeccionDashboardState,
} from "./useSeccionDashboard";

const MENSAJE_ERROR = "No se pudo cargar el flujo de citas.";

/** Flujo de citas asignadas vs. completadas. `days` (1..31, por defecto 7) se acota en el servicio. */
export const useFlujoCitasInsitu = (
  days: number = DIAS_FLUJO_DEFECTO,
): SeccionDashboardState<SemanaCampo> => {
  const cargar = useCallback(
    async () => adaptarFlujoCitas(await obtenerFlujoCitasInsitu(days)),
    [days],
  );

  return useSeccionDashboard(cargar, MENSAJE_ERROR);
};
