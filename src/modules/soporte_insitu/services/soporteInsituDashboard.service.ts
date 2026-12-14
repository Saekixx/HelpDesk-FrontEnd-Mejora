import { api } from "@/lib/axios";
import { createMutationError } from "@/lib/mutation-error";
import type { ApiResponse } from "@/types/api.types";
import type {
  SoporteInsituColaCitaApi,
  SoporteInsituFlujoSemanalApi,
  SoporteInsituKpisApi,
} from "../types/dashboard/soporteInsituApi.types";

const BASE_URL = "/dashboard/soporte-insitu";

export const QUEUE_LIMIT_DEFECTO = 10;
export const QUEUE_LIMIT_MIN = 1;
export const QUEUE_LIMIT_MAX = 50;
export const DIAS_FLUJO_DEFECTO = 7;
export const DIAS_FLUJO_MIN = 1;
export const DIAS_FLUJO_MAX = 31;

type RespuestaEnvuelta<T> = Omit<ApiResponse<T>, "status"> &
  Partial<Pick<ApiResponse<T>, "status">>;

const esRespuestaEnvuelta = <T>(cuerpo: RespuestaEnvuelta<T> | T): cuerpo is RespuestaEnvuelta<T> =>
  typeof cuerpo === "object" && cuerpo !== null && !Array.isArray(cuerpo) && "data" in cuerpo;

const desempaquetar = <T>(cuerpo: RespuestaEnvuelta<T> | T): T =>
  esRespuestaEnvuelta(cuerpo) ? cuerpo.data : cuerpo;

const acotarEntero = (valor: number, min: number, max: number, defecto: number): number => {
  if (!Number.isFinite(valor)) return defecto;
  return Math.min(max, Math.max(min, Math.trunc(valor)));
};

const obtenerMensajeError = (error: unknown, mensajePorDefecto: string): string => {
  const mensaje = (error as { response?: { data?: { message?: unknown } } })?.response?.data?.message;
  if (Array.isArray(mensaje) && typeof mensaje[0] === "string") return mensaje[0];
  return typeof mensaje === "string" && mensaje ? mensaje : mensajePorDefecto;
};

const obtener = async <T>(
  ruta: string,
  mensajeError: string,
  esValido: (data: unknown) => data is T,
  params?: Record<string, number>,
): Promise<T> => {
  try {
    const response = await api.get<RespuestaEnvuelta<T> | T>(`${BASE_URL}/${ruta}`, { params });
    const data = desempaquetar(response.data);
    if (!esValido(data)) throw new Error("Respuesta inesperada del servidor");
    return data;
  } catch (error) {
    throw createMutationError(obtenerMensajeError(error, mensajeError), error);
  }
};

const esArreglo = <T>(data: unknown): data is T[] => Array.isArray(data);
const esObjeto = <T extends object>(data: unknown): data is T =>
  typeof data === "object" && data !== null && !Array.isArray(data);

export const obtenerKpisInsitu = (): Promise<SoporteInsituKpisApi> =>
  obtener("kpis", "No se pudieron cargar los indicadores del dashboard.", esObjeto<SoporteInsituKpisApi>);

export const obtenerColaTrabajoInsitu = (queueLimit: number = QUEUE_LIMIT_DEFECTO): Promise<SoporteInsituColaCitaApi[]> =>
  obtener("cola-trabajo", "No se pudo cargar la cola de trabajo.", esArreglo<SoporteInsituColaCitaApi>, {
    queueLimit: acotarEntero(queueLimit, QUEUE_LIMIT_MIN, QUEUE_LIMIT_MAX, QUEUE_LIMIT_DEFECTO),
  });

export const obtenerFlujoCitasInsitu = (days: number = DIAS_FLUJO_DEFECTO): Promise<SoporteInsituFlujoSemanalApi> =>
  obtener("flujo-citas", "No se pudo cargar el flujo de citas.", esObjeto<SoporteInsituFlujoSemanalApi>, {
    days: acotarEntero(days, DIAS_FLUJO_MIN, DIAS_FLUJO_MAX, DIAS_FLUJO_DEFECTO),
  });
