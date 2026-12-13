import { useMemo } from "react";
import { obtenerTecnicoAsignadoClienteTrabajador } from "../services/clienteTrabajadorDashboard.service";
import type { ClienteTecnicoAsignadoApi } from "../types/dashboard/clienteTrabajadorApi.types";
import type {
  TecnicoAsignadoData,
  TicketRecienteItem,
} from "../types/dashboard/trabajadorDashboard.types";
import {
  adaptarTecnicoAsignado,
  buscarIdTicketPorPin,
} from "../utils/trabajadorDashboard.helpers";
import {
  useSeccionDashboard,
  type SeccionDashboardState,
} from "./useSeccionDashboard";

const MENSAJE_ERROR = "No se pudo cargar tu técnico asignado.";

// Respuesta cruda envuelta: `null` = aún no cargado; `{ tecnico: null }` = sin técnico asignado
interface RespuestaTecnico {
  tecnico: ClienteTecnicoAsignadoApi | null;
}

const cargarTecnico = async (): Promise<RespuestaTecnico> => ({
  tecnico: await obtenerTecnicoAsignadoClienteTrabajador(),
});

/**
 * Técnico remoto asignado y su visita in-situ vigente.
 * `data` es null hasta la primera carga; después `data.tecnico` es null si no hay técnico asignado.
 *
 * El backend entrega el PIN del ticket pero no su id (necesario para abrir `/tickets/:id`), por
 * eso se pasan los `ticketsRecientes` ya cargados para resolverlo por PIN. Cambiar esa lista NO
 * vuelve a pedir el técnico: solo se recalcula el `id_ticket` (los bloques siguen independientes).
 * Si el ticket no está en la lista queda `ID_TICKET_DESCONOCIDO`.
 */
export const useClienteTecnicoAsignado = (
  ticketsRecientes?: readonly Pick<TicketRecienteItem, "id_ticket" | "pin">[],
): SeccionDashboardState<TecnicoAsignadoData> => {
  const { data: respuesta, ...estado } = useSeccionDashboard(
    cargarTecnico,
    MENSAJE_ERROR,
  );

  const data = useMemo<TecnicoAsignadoData | null>(() => {
    if (!respuesta) return null;
    const { tecnico } = respuesta;
    const idTicket = tecnico
      ? buscarIdTicketPorPin(tecnico.ticketPin, ticketsRecientes ?? [])
      : null;
    return { tecnico: adaptarTecnicoAsignado(tecnico, idTicket) };
  }, [respuesta, ticketsRecientes]);

  return { data, ...estado };
};
