import type {
  ConfigEstadoTicket,
  TicketEstado,
} from "../types/dashboard/soporteDashboard.types";

const MS_POR_SEGUNDO = 1000;
const SEGUNDOS_POR_MINUTO = 60;
const MINUTOS_POR_HORA = 60;
const HORAS_POR_DIA = 24;
const DIAS_POR_SEMANA = 7;

// Porcentaje de avance por estado real del ticket
const PROGRESO_POR_ESTADO: Record<TicketEstado, number> = {
  Pendiente: 10,
  Asignado: 25,
  Reabierto: 35,
  En_Progreso: 60,
  En_Espera_Repuesto: 80,
  Derivado_InSitu: 90,
  Cerrado: 100,
};

// Etiquetas y clases Tailwind por estado (literales completos para que Tailwind los detecte)
const CONFIG_POR_ESTADO: Record<TicketEstado, ConfigEstadoTicket> = {
  Pendiente: {
    etiqueta: "Pendiente",
    fondo: "bg-amber-50",
    texto: "text-amber-800",
    borde: "border-amber-200",
    barra: "bg-amber-400",
  },
  Asignado: {
    etiqueta: "Asignado",
    fondo: "bg-sky-50",
    texto: "text-sky-700",
    borde: "border-sky-200",
    barra: "bg-sky-500",
  },
  En_Progreso: {
    etiqueta: "En progreso",
    fondo: "bg-blue-50",
    texto: "text-blue-700",
    borde: "border-blue-200",
    barra: "bg-blue-500",
  },
  Derivado_InSitu: {
    etiqueta: "Derivado in-situ",
    fondo: "bg-purple-50",
    texto: "text-purple-700",
    borde: "border-purple-200",
    barra: "bg-purple-500",
  },
  En_Espera_Repuesto: {
    etiqueta: "En espera de repuesto",
    fondo: "bg-orange-50",
    texto: "text-orange-700",
    borde: "border-orange-300",
    barra: "bg-orange-500",
  },
  Reabierto: {
    etiqueta: "Reabierto",
    fondo: "bg-rose-50",
    texto: "text-rose-700",
    borde: "border-rose-200",
    barra: "bg-rose-500",
  },
  Cerrado: {
    etiqueta: "Cerrado",
    fondo: "bg-emerald-50",
    texto: "text-emerald-700",
    borde: "border-emerald-200",
    barra: "bg-emerald-500",
  },
};

// Estados que NO cuentan como "abiertos" en la cola del técnico
const ESTADOS_NO_ABIERTOS: ReadonlySet<TicketEstado> = new Set<TicketEstado>([
  "En_Espera_Repuesto",
  "Cerrado",
]);

/** Indica si el ticket cuenta como "abierto" en la cola de trabajo del técnico. */
export const esTicketAbierto = (estado: TicketEstado): boolean =>
  !ESTADOS_NO_ABIERTOS.has(estado);

/** Indica si el ticket está "en espera" (hoy: esperando repuesto). */
export const esTicketEnEspera = (estado: TicketEstado): boolean =>
  estado === "En_Espera_Repuesto";

/** Devuelve el porcentaje de avance (0-100) según el estado real del ticket. */
export const calcularProgresoTicket = (estado: TicketEstado): number =>
  PROGRESO_POR_ESTADO[estado];

/** Devuelve la etiqueta en español y las clases Tailwind (badge y barra de progreso) del estado. */
export const obtenerConfigEstadoTicket = (
  estado: TicketEstado,
): ConfigEstadoTicket => CONFIG_POR_ESTADO[estado];

/**
 * Convierte una fecha ISO en un texto relativo: "hace 12 min", "hace 2 h", "hace 3 d".
 * Pasada una semana muestra la fecha corta. Devuelve "—" si la fecha no es válida.
 * `ahora` es inyectable (ms epoch) para facilitar pruebas.
 */
export const formatearTiempoRelativo = (
  fechaIso: string,
  ahora: number = Date.now(),
): string => {
  const fecha = new Date(fechaIso);
  if (Number.isNaN(fecha.getTime())) return "—";

  // Una fecha futura (por desfase de reloj) se trata como "ahora"
  const segundos = Math.max(
    0,
    Math.floor((ahora - fecha.getTime()) / MS_POR_SEGUNDO),
  );
  const minutos = Math.floor(segundos / SEGUNDOS_POR_MINUTO);
  if (minutos < 1) return "hace instantes";
  if (minutos < MINUTOS_POR_HORA) return `hace ${minutos} min`;

  const horas = Math.floor(minutos / MINUTOS_POR_HORA);
  if (horas < HORAS_POR_DIA) return `hace ${horas} h`;

  const dias = Math.floor(horas / HORAS_POR_DIA);
  if (dias < DIAS_POR_SEMANA) return `hace ${dias} d`;

  return fecha.toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

/**
 * Devuelve las iniciales (máx. 2 letras, en mayúsculas) de un nombre.
 * Ej: "María Torres" → "MT", "Marco" → "MA". Devuelve "?" si el nombre está vacío.
 */
export const obtenerIniciales = (nombre: string): string => {
  const palabras = nombre.trim().split(/\s+/).filter(Boolean);
  if (palabras.length === 0) return "?";
  if (palabras.length === 1) return palabras[0].slice(0, 2).toUpperCase();
  return `${palabras[0][0]}${palabras[1][0]}`.toUpperCase();
};

/** Indica si una fecha ISO corresponde al día actual (según la zona horaria local). */
export const esFechaDeHoy = (
  fechaIso: string,
  ahora: Date = new Date(),
): boolean => {
  const fecha = new Date(fechaIso);
  if (Number.isNaN(fecha.getTime())) return false;
  return fecha.toDateString() === ahora.toDateString();
};
