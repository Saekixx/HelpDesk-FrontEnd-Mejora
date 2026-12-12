import { api } from "@/lib/axios";
import { createMutationError } from "@/lib/mutation-error";
import type { ApiResponse } from "@/types/api.types";
import type {
  SoporteColaTicketApi,
  SoporteDerivacionInSituApi,
  SoporteFlujoSemanalApi,
  SoporteRemotoKpisApi,
} from "../types/dashboard/soporteRemotoApi.types";

const BASE_URL = "/dashboard/soporte-remoto";

// Rangos y valores por defecto definidos por el backend
export const QUEUE_LIMIT_DEFECTO = 10;
export const QUEUE_LIMIT_MIN = 1;
export const QUEUE_LIMIT_MAX = 50;
export const DIAS_FLUJO_DEFECTO = 7;
export const DIAS_FLUJO_MIN = 1;
export const DIAS_FLUJO_MAX = 31;

// El interceptor del backend responde `{ message, data, status }` o `{ message, data }`
type RespuestaEnvuelta<T> = Omit<ApiResponse<T>, "status"> &
  Partial<Pick<ApiResponse<T>, "status">>;

const esRespuestaEnvuelta = <T>(
  cuerpo: RespuestaEnvuelta<T> | T,
): cuerpo is RespuestaEnvuelta<T> =>
  typeof cuerpo === "object" &&
  cuerpo !== null &&
  !Array.isArray(cuerpo) &&
  "data" in cuerpo;

/** Desempaqueta `data` de la respuesta; si el cuerpo llega sin envoltorio lo devuelve tal cual. */
const desempaquetar = <T>(cuerpo: RespuestaEnvuelta<T> | T): T =>
  esRespuestaEnvuelta(cuerpo) ? cuerpo.data : cuerpo;

/** Convierte a entero y limita al rango [min, max]; si no es numérico usa el valor por defecto. */
const acotarEntero = (
  valor: number,
  min: number,
  max: number,
  defecto: number,
): number => {
  if (!Number.isFinite(valor)) return defecto;
  return Math.min(max, Math.max(min, Math.trunc(valor)));
};

/** Extrae el mensaje del backend (string o arreglo de class-validator) o usa uno por defecto. */
const obtenerMensajeError = (
  error: unknown,
  mensajePorDefecto: string,
): string => {
  const mensaje = (error as { response?: { data?: { message?: unknown } } })
    ?.response?.data?.message;
  if (Array.isArray(mensaje) && typeof mensaje[0] === "string")
    return mensaje[0];
  return typeof mensaje === "string" && mensaje ? mensaje : mensajePorDefecto;
};

/**
 * GET al endpoint indicado: desempaqueta `data`, valida el tipo base esperado
 * y normaliza los errores (conserva el error original como `cause` y `response`).
 */
const obtener = async <T>(
  ruta: string,
  mensajeError: string,
  esValido: (data: unknown) => data is T,
  params?: Record<string, number>,
): Promise<T> => {
  try {
    const response = await api.get<RespuestaEnvuelta<T> | T>(
      `${BASE_URL}/${ruta}`,
      { params },
    );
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

/** KPIs superiores. Endpoint: GET /dashboard/soporte-remoto/kpis */
export const obtenerKpisSoporteRemoto = (): Promise<SoporteRemotoKpisApi> =>
  obtener(
    "kpis",
    "No se pudieron cargar los indicadores del dashboard.",
    esObjeto<SoporteRemotoKpisApi>,
  );

/**
 * Cola de trabajo del técnico.
 * Endpoint: GET /dashboard/soporte-remoto/cola-trabajo?queueLimit=10 (rango 1..50)
 */
export const obtenerColaTrabajoSoporteRemoto = (
  queueLimit: number = QUEUE_LIMIT_DEFECTO,
): Promise<SoporteColaTicketApi[]> =>
  obtener(
    "cola-trabajo",
    "No se pudo cargar la cola de trabajo.",
    esArreglo<SoporteColaTicketApi>,
    {
      queueLimit: acotarEntero(
        queueLimit,
        QUEUE_LIMIT_MIN,
        QUEUE_LIMIT_MAX,
        QUEUE_LIMIT_DEFECTO,
      ),
    },
  );

/** Derivaciones a in-situ. Endpoint: GET /dashboard/soporte-remoto/derivaciones-insitu */
export const obtenerDerivacionesInSituSoporteRemoto = (): Promise<
  SoporteDerivacionInSituApi[]
> =>
  obtener(
    "derivaciones-insitu",
    "No se pudieron cargar las derivaciones in-situ.",
    esArreglo<SoporteDerivacionInSituApi>,
  );

/**
 * Flujo de tickets asignados vs. cerrados.
 * Endpoint: GET /dashboard/soporte-remoto/flujo-tickets?days=7 (rango 1..31)
 */
export const obtenerFlujoTicketsSoporteRemoto = (
  days: number = DIAS_FLUJO_DEFECTO,
): Promise<SoporteFlujoSemanalApi> =>
  obtener(
    "flujo-tickets",
    "No se pudo cargar el flujo de tickets.",
    esObjeto<SoporteFlujoSemanalApi>,
    {
      days: acotarEntero(
        days,
        DIAS_FLUJO_MIN,
        DIAS_FLUJO_MAX,
        DIAS_FLUJO_DEFECTO,
      ),
    },
  );
