import { useCallback } from "react";
import {
  DIAS_FLUJO_DEFECTO,
  obtenerFlujoTicketsSoporteRemoto,
} from "../services/soporteRemotoDashboard.service";
import type { FlujoSemanal } from "../types/dashboard/soporteDashboard.types";
import { adaptarFlujoSemanal } from "../utils/soporteDashboard.helpers";
import {
  useSeccionDashboard,
  type SeccionDashboardState,
} from "./useSeccionDashboard";

const MENSAJE_ERROR = "No se pudo cargar el flujo de tickets.";

/** Flujo de tickets asignados vs. cerrados. `days` (1..31, por defecto 7) se acota en el servicio. */
export const useFlujoTicketsSoporte = (
  days: number = DIAS_FLUJO_DEFECTO,
): SeccionDashboardState<FlujoSemanal> => {
  const cargar = useCallback(
    async () =>
      adaptarFlujoSemanal(await obtenerFlujoTicketsSoporteRemoto(days)),
    [days],
  );

  return useSeccionDashboard(cargar, MENSAJE_ERROR);
};
