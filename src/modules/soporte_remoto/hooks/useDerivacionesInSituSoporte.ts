import { obtenerDerivacionesInSituSoporteRemoto } from "../services/soporteRemotoDashboard.service";
import type { DerivacionInSituItem } from "../types/dashboard/soporteDashboard.types";
import { adaptarDerivacionesInSitu } from "../utils/soporteDashboard.helpers";
import {
  useSeccionDashboard,
  type SeccionDashboardState,
} from "./useSeccionDashboard";

const MENSAJE_ERROR = "No se pudieron cargar las derivaciones in-situ.";

const cargarDerivaciones = async (): Promise<DerivacionInSituItem[]> =>
  adaptarDerivacionesInSitu(await obtenerDerivacionesInSituSoporteRemoto());

/** Derivaciones a soporte in-situ (citas programadas con técnicos de campo). */
export const useDerivacionesInSituSoporte = (): SeccionDashboardState<
  DerivacionInSituItem[]
> => useSeccionDashboard(cargarDerivaciones, MENSAJE_ERROR);
