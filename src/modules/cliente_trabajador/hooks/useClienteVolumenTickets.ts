import { useCallback } from "react";
import {
  DIAS_VOLUMEN_DEFECTO,
  obtenerVolumenTicketsClienteTrabajador,
} from "../services/clienteTrabajadorDashboard.service";
import type { VolumenSemanal } from "../types/dashboard/trabajadorDashboard.types";
import { adaptarVolumenTickets } from "../utils/trabajadorDashboard.helpers";
import {
  useSeccionDashboard,
  type SeccionDashboardState,
} from "./useSeccionDashboard";

const MENSAJE_ERROR = "No se pudo cargar el volumen de tickets.";

/** Volumen de tickets creados por día. `days` (1..31, por defecto 7) se acota en el servicio. */
export const useClienteVolumenTickets = (
  days: number = DIAS_VOLUMEN_DEFECTO,
): SeccionDashboardState<VolumenSemanal> => {
  const cargar = useCallback(
    async () =>
      adaptarVolumenTickets(await obtenerVolumenTicketsClienteTrabajador(days)),
    [days],
  );

  return useSeccionDashboard(cargar, MENSAJE_ERROR);
};
