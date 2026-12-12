import { obtenerKpisSoporteRemoto } from "../services/soporteRemotoDashboard.service";
import type { SoporteKpis } from "../types/dashboard/soporteDashboard.types";
import { adaptarKpisSoporteRemoto } from "../utils/soporteDashboard.helpers";
import {
  useSeccionDashboard,
  type SeccionDashboardState,
} from "./useSeccionDashboard";

const MENSAJE_ERROR = "No se pudieron cargar los indicadores del dashboard.";

const cargarKpis = async (): Promise<SoporteKpis> =>
  adaptarKpisSoporteRemoto(await obtenerKpisSoporteRemoto());

/** KPIs superiores del dashboard (tickets abiertos, en espera y derivados de la semana). */
export const useSoporteKpis = (): SeccionDashboardState<SoporteKpis> =>
  useSeccionDashboard(cargarKpis, MENSAJE_ERROR);
