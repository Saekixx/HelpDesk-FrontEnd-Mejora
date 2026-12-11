import type {
  ConfigEstadoTicketTrabajador,
  GrupoKpiTrabajador,
  TicketEstado,
} from "../types/dashboard/trabajadorDashboard.types";

const MS_POR_SEGUNDO = 1000;
const SEGUNDOS_POR_MINUTO = 60;
const MINUTOS_POR_HORA = 60;
const HORAS_POR_DIA = 24;
const DIAS_POR_SEMANA = 7;

// Porcentaje de avance por estado real del ticket (mismos valores que soporte_remoto)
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
const CONFIG_POR_ESTADO: Record<TicketEstado, ConfigEstadoTicketTrabajador> = {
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

// Grupo de KPI al que aporta cada estado (cada estado cuenta en exactamente un KPI)
const GRUPO_KPI_POR_ESTADO: Record<TicketEstado, GrupoKpiTrabajador> = {
  Pendiente: "pendientes_asignacion",
  Reabierto: "pendientes_asignacion", // Un ticket reabierto vuelve a esperar técnico
  Asignado: "en_atencion",
  En_Progreso: "en_atencion",
  Derivado_InSitu: "visita_o_espera",
  En_Espera_Repuesto: "visita_o_espera",
  Cerrado: "cerrados",
};

/** Devuelve el porcentaje de avance (0-100) según el estado real del ticket. */
export const calcularProgresoTicketTrabajador = (
  estado: TicketEstado,
): number => PROGRESO_POR_ESTADO[estado];

/** Devuelve la etiqueta en español y las clases Tailwind (badge y barra de progreso) del estado. */
export const obtenerConfigEstadoTicketTrabajador = (
  estado: TicketEstado,
): ConfigEstadoTicketTrabajador => CONFIG_POR_ESTADO[estado];

/** Devuelve el KPI del dashboard al que aporta un ticket según su estado. */
export const obtenerGrupoKpiTrabajador = (
  estado: TicketEstado,
): GrupoKpiTrabajador => GRUPO_KPI_POR_ESTADO[estado];

/**
 * Convierte una fecha ISO en un texto relativo: "hace 12 min", "hace 2 h", "hace 3 d".
 * Pasada una semana muestra la fecha corta. Devuelve "—" si la fecha no es válida.
 * `ahora` es inyectable para facilitar pruebas (por defecto, la fecha actual).
 */
export const formatearTiempoRelativoTrabajador = (
  fechaIso: string,
  ahora: Date = new Date(),
): string => {
  const fecha = new Date(fechaIso);
  if (Number.isNaN(fecha.getTime())) return "—";

  // Una fecha futura (por desfase de reloj) se trata como "ahora"
  const segundos = Math.max(
    0,
    Math.floor((ahora.getTime() - fecha.getTime()) / MS_POR_SEGUNDO),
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
export const obtenerInicialesTrabajador = (nombreCompleto: string): string => {
  const palabras = nombreCompleto.trim().split(/\s+/).filter(Boolean);
  if (palabras.length === 0) return "?";
  if (palabras.length === 1) return palabras[0].slice(0, 2).toUpperCase();
  return `${palabras[0][0]}${palabras[1][0]}`.toUpperCase();
};
