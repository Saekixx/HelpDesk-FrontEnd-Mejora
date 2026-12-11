import type {
  CitaSoporteEstado,
  ConfigEstadoCita,
  ConfigEstadoTicketInsitu,
  TicketEstado,
} from "../types/dashboard/insituDashboard.types";

// URL base de Google Maps para abrir una ubicación en el mapa
const URL_BASE_MAPA = "https://www.google.com/maps";

// Etiquetas y clases Tailwind por estado de cita (literales completos para que Tailwind los detecte)
const CONFIG_POR_ESTADO_CITA: Record<CitaSoporteEstado, ConfigEstadoCita> = {
  Pendiente: {
    etiqueta: "Pendiente",
    fondo: "bg-amber-50",
    texto: "text-amber-800",
    borde: "border-amber-200",
  },
  En_Camino: {
    etiqueta: "En camino",
    fondo: "bg-sky-50",
    texto: "text-sky-700",
    borde: "border-sky-200",
  },
  Completada: {
    etiqueta: "Completada",
    fondo: "bg-emerald-50",
    texto: "text-emerald-700",
    borde: "border-emerald-200",
  },
  Cancelada: {
    etiqueta: "Cancelada",
    fondo: "bg-rose-50",
    texto: "text-rose-700",
    borde: "border-rose-200",
  },
  Reprogramada: {
    etiqueta: "Reprogramada",
    fondo: "bg-purple-50",
    texto: "text-purple-700",
    borde: "border-purple-200",
  },
};

// Etiquetas y clases Tailwind por estado de ticket (misma paleta que soporte_remoto)
const CONFIG_POR_ESTADO_TICKET: Record<TicketEstado, ConfigEstadoTicketInsitu> =
  {
    Pendiente: {
      etiqueta: "Pendiente",
      fondo: "bg-amber-50",
      texto: "text-amber-800",
      borde: "border-amber-200",
    },
    Asignado: {
      etiqueta: "Asignado",
      fondo: "bg-sky-50",
      texto: "text-sky-700",
      borde: "border-sky-200",
    },
    En_Progreso: {
      etiqueta: "En progreso",
      fondo: "bg-blue-50",
      texto: "text-blue-700",
      borde: "border-blue-200",
    },
    Derivado_InSitu: {
      etiqueta: "Derivado in-situ",
      fondo: "bg-purple-50",
      texto: "text-purple-700",
      borde: "border-purple-200",
    },
    En_Espera_Repuesto: {
      etiqueta: "En espera de repuesto",
      fondo: "bg-orange-50",
      texto: "text-orange-700",
      borde: "border-orange-300",
    },
    Reabierto: {
      etiqueta: "Reabierto",
      fondo: "bg-rose-50",
      texto: "text-rose-700",
      borde: "border-rose-200",
    },
    Cerrado: {
      etiqueta: "Cerrado",
      fondo: "bg-emerald-50",
      texto: "text-emerald-700",
      borde: "border-emerald-200",
    },
  };

/** Devuelve la etiqueta en español y las clases Tailwind del badge según el estado de la cita. */
export const obtenerConfigEstadoCita = (
  estado: CitaSoporteEstado,
): ConfigEstadoCita => CONFIG_POR_ESTADO_CITA[estado];

/** Devuelve la etiqueta en español y las clases Tailwind del badge según el estado real del ticket. */
export const obtenerConfigEstadoTicketInsitu = (
  estado: TicketEstado,
): ConfigEstadoTicketInsitu => CONFIG_POR_ESTADO_TICKET[estado];

/**
 * Devuelve la URL estándar de Google Maps para ver una ubicación en el mapa.
 * Si las coordenadas no son números válidos, devuelve la URL base de Google Maps.
 */
export const obtenerUrlMapaSucursal = (
  latitud: number,
  longitud: number,
): string => {
  if (!Number.isFinite(latitud) || !Number.isFinite(longitud)) {
    return URL_BASE_MAPA;
  }
  return `${URL_BASE_MAPA}/search/?api=1&query=${latitud},${longitud}`;
};

/**
 * Devuelve las iniciales (máx. 2 letras, en mayúsculas) de un nombre.
 * Ej: "Sara Gutiérrez" → "SG", "Sara" → "SA". Devuelve "?" si el nombre está vacío.
 */
export const obtenerInicialesInsitu = (nombreCompleto: string): string => {
  const palabras = nombreCompleto.trim().split(/\s+/).filter(Boolean);
  if (palabras.length === 0) return "?";
  if (palabras.length === 1) return palabras[0].slice(0, 2).toUpperCase();
  return `${palabras[0][0]}${palabras[1][0]}`.toUpperCase();
};
