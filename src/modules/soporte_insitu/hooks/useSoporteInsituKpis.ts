import { obtenerKpisInsitu } from "../services/soporteInsituDashboard.service";
import type { InsituKpisResumen } from "../types/dashboard/insituDashboard.types";
import { adaptarKpisInsitu } from "../utils/insituDashboard.helpers";
import {
  useSeccionDashboard,
  type SeccionDashboardState,
} from "./useSeccionDashboard";

const MENSAJE_ERROR = "No se pudieron cargar los indicadores del dashboard.";

const cargarKpis = async (): Promise<InsituKpisResumen> =>
  adaptarKpisInsitu(await obtenerKpisInsitu());

/** KPIs superiores del dashboard (citas de hoy, en camino y completadas de la semana). */
export const useSoporteInsituKpis =
  (): SeccionDashboardState<InsituKpisResumen> =>
    useSeccionDashboard(cargarKpis, MENSAJE_ERROR);
