import { api } from "@/lib/axios";
import { createMutationError } from "@/lib/mutation-error";
import type { ApiResponse } from "@/types/api.types";
import type {
  ClienteAvisoImportanteApi,
  ClienteTecnicoAsignadoApi,
  ClienteTicketRecienteApi,
  ClienteTrabajadorKpisApi,
  ClienteVolumenTicketsApi,
} from "../types/dashboard/clienteTrabajadorApi.types";

const BASE_URL = "/dashboard/cliente-trabajador";

// Rangos y valores por defecto definidos por el backend
export const TICKETS_RECIENTES_LIMIT_DEFECTO = 10;
export const TICKETS_RECIENTES_LIMIT_MIN = 1;
export const TICKETS_RECIENTES_LIMIT_MAX = 30;
export const DIAS_VOLUMEN_DEFECTO = 7;
export const DIAS_VOLUMEN_MIN = 1;
export const DIAS_VOLUMEN_MAX = 31;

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

/** Desempaqueta `data` de la respuesta (incluido `data: null`); sin envoltorio devuelve el cuerpo tal cual. */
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

// `null` es una respuesta válida (sin técnico asignado). Se comprueban los campos clave para no
// confundir un técnico real con un cuerpo vacío o un envoltorio sin `data`.
const esTecnicoAsignadoONulo = (
  data: unknown,
): data is ClienteTecnicoAsignadoApi | null =>
  data === null ||
  (esObjeto<Partial<ClienteTecnicoAsignadoApi>>(data) &&
    typeof data.idUsuario === "number" &&
    typeof data.nombreCompleto === "string");

/** KPIs y contexto del trabajador. Endpoint: GET /dashboard/cliente-trabajador/kpis */
export const obtenerKpisClienteTrabajador =
  (): Promise<ClienteTrabajadorKpisApi> =>
    obtener(
      "kpis",
      "No se pudieron cargar tus indicadores.",
      esObjeto<ClienteTrabajadorKpisApi>,
    );

/**
 * Tickets más recientes del trabajador.
 * Endpoint: GET /dashboard/cliente-trabajador/tickets-recientes?limit=10 (rango 1..30)
 */
export const obtenerTicketsRecientesClienteTrabajador = (
  limit: number = TICKETS_RECIENTES_LIMIT_DEFECTO,
): Promise<ClienteTicketRecienteApi[]> =>
  obtener(
    "tickets-recientes",
    "No se pudieron cargar tus tickets recientes.",
    esArreglo<ClienteTicketRecienteApi>,
    {
      limit: acotarEntero(
        limit,
        TICKETS_RECIENTES_LIMIT_MIN,
        TICKETS_RECIENTES_LIMIT_MAX,
        TICKETS_RECIENTES_LIMIT_DEFECTO,
      ),
    },
  );

/**
 * Técnico remoto asignado y su visita in-situ vigente; `null` si no hay técnico asignado.
 * Endpoint: GET /dashboard/cliente-trabajador/tecnico-asignado
 */
export const obtenerTecnicoAsignadoClienteTrabajador =
  (): Promise<ClienteTecnicoAsignadoApi | null> =>
    obtener(
      "tecnico-asignado",
      "No se pudo cargar tu técnico asignado.",
      esTecnicoAsignadoONulo,
    );

/**
 * Volumen de tickets creados por día y totales.
 * Endpoint: GET /dashboard/cliente-trabajador/volumen-tickets?days=7 (rango 1..31)
 */
export const obtenerVolumenTicketsClienteTrabajador = (
  days: number = DIAS_VOLUMEN_DEFECTO,
): Promise<ClienteVolumenTicketsApi> =>
  obtener(
    "volumen-tickets",
    "No se pudo cargar el volumen de tickets.",
    esObjeto<ClienteVolumenTicketsApi>,
    {
      days: acotarEntero(
        days,
        DIAS_VOLUMEN_MIN,
        DIAS_VOLUMEN_MAX,
        DIAS_VOLUMEN_DEFECTO,
      ),
    },
  );

/** Avisos importantes del trabajador. Endpoint: GET /dashboard/cliente-trabajador/avisos */
export const obtenerAvisosClienteTrabajador = (): Promise<
  ClienteAvisoImportanteApi[]
> =>
  obtener(
    "avisos",
    "No se pudieron cargar tus avisos.",
    esArreglo<ClienteAvisoImportanteApi>,
  );
