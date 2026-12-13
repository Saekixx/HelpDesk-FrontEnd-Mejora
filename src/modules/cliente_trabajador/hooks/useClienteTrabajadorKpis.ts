import { obtenerKpisClienteTrabajador } from "../services/clienteTrabajadorDashboard.service";
import type { TrabajadorKpisConPerfil } from "../types/dashboard/trabajadorDashboard.types";
import {
  adaptarKpisTrabajador,
  adaptarPerfilTrabajador,
} from "../utils/trabajadorDashboard.helpers";
import {
  useSeccionDashboard,
  type SeccionDashboardState,
} from "./useSeccionDashboard";

const MENSAJE_ERROR = "No se pudieron cargar tus indicadores.";

const cargarKpis = async (): Promise<TrabajadorKpisConPerfil> => {
  const respuesta = await obtenerKpisClienteTrabajador();
  return {
    perfil: adaptarPerfilTrabajador(respuesta),
    kpis: adaptarKpisTrabajador(respuesta),
  };
};

/** KPIs del trabajador y su contexto (nombre, empresa, sucursal y área) desde `/kpis`. */
export const useClienteTrabajadorKpis =
  (): SeccionDashboardState<TrabajadorKpisConPerfil> =>
    useSeccionDashboard(cargarKpis, MENSAJE_ERROR);
