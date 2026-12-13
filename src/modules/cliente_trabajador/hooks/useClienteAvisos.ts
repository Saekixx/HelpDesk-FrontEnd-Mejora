import { obtenerAvisosClienteTrabajador } from "../services/clienteTrabajadorDashboard.service";
import type { AvisoImportanteItem } from "../types/dashboard/trabajadorDashboard.types";
import { adaptarAvisosImportantes } from "../utils/trabajadorDashboard.helpers";
import {
  useSeccionDashboard,
  type SeccionDashboardState,
} from "./useSeccionDashboard";

const MENSAJE_ERROR = "No se pudieron cargar tus avisos.";

const cargarAvisos = async (): Promise<AvisoImportanteItem[]> =>
  adaptarAvisosImportantes(await obtenerAvisosClienteTrabajador());

/** Avisos importantes del trabajador (info adicional, visita programada, repuesto, reabierto). */
export const useClienteAvisos = (): SeccionDashboardState<
  AvisoImportanteItem[]
> => useSeccionDashboard(cargarAvisos, MENSAJE_ERROR);
