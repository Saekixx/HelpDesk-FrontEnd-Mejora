import type {
  ConfigEstadoTicket,
  DerivacionInSituItem,
  DiaSemana,
  FlujoDiarioItem,
  FlujoSemanal,
  SoporteKpis,
  TicketColaItem,
  TicketEstado,
} from "../types/dashboard/soporteDashboard.types";
import type {
  SoporteColaTicketApi,
  SoporteDerivacionInSituApi,
  SoporteFlujoDiaApi,
  SoporteFlujoSemanalApi,
  SoporteRemotoKpisApi,
} from "../types/dashboard/soporteRemotoApi.types";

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

// ─────────────────────────────────────────────────────────────────────────────
// Adaptadores: contrato del backend (camelCase) → estructuras de las tarjetas
// ─────────────────────────────────────────────────────────────────────────────

// Textos por defecto cuando el backend no envía un valor
const TEXTO_SIN_DATO = "—";
const TEXTO_SIN_ASUNTO = "Sin asunto";
const TEXTO_SIN_CLIENTE = "Cliente no especificado";
const TEXTO_SIN_SUCURSAL = "Sin sucursal";
const TEXTO_SIN_CODIGO_EQUIPO = "Sin código";
const TEXTO_SIN_MODELO_EQUIPO = "Sin modelo";
const TEXTO_SIN_TECNICO = "Sin asignar";
const TEXTO_SIN_FRANJA = "Sin franja";
const TEXTO_SIN_OBSERVACION = "Sin observaciones";

// Estado usado cuando el backend envía uno que el frontend no conoce
const ESTADO_TICKET_POR_DEFECTO: TicketEstado = "Pendiente";

const DIAS_SEMANA: readonly DiaSemana[] = [
  "Dom",
  "Lun",
  "Mar",
  "Mié",
  "Jue",
  "Vie",
  "Sáb",
];

// Quita tildes, pasa a minúsculas y unifica separadores para comparar textos
const normalizarClave = (texto: string): string =>
  texto
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\s-]+/g, "_");

const ESTADOS_TICKET_POR_CLAVE: ReadonlyMap<string, TicketEstado> = new Map(
  (Object.keys(CONFIG_POR_ESTADO) as TicketEstado[]).map((estado) => [
    normalizarClave(estado),
    estado,
  ]),
);

const DIAS_SEMANA_POR_CLAVE: ReadonlyMap<string, DiaSemana> = new Map(
  DIAS_SEMANA.map((dia) => [normalizarClave(dia), dia]),
);

/** Devuelve el texto sin espacios sobrantes o `porDefecto` si es null, undefined o vacío. */
const textoOPorDefecto = (
  valor: string | null | undefined,
  porDefecto: string,
): string => {
  const limpio = typeof valor === "string" ? valor.trim() : "";
  return limpio || porDefecto;
};

/** Devuelve un número finito y no negativo; cualquier otro valor se trata como 0. */
const numeroSeguro = (valor: number | null | undefined): number =>
  typeof valor === "number" && Number.isFinite(valor) && valor > 0 ? valor : 0;

/**
 * Convierte el estado que envía el backend en un `TicketEstado` conocido.
 * Tolera mayúsculas, tildes y separadores distintos ("en progreso" → "En_Progreso").
 * Si no lo reconoce devuelve "Pendiente" para que la tarjeta nunca se rompa.
 */
export const normalizarEstadoTicket = (
  estado: string | null | undefined,
): TicketEstado =>
  (typeof estado === "string"
    ? ESTADOS_TICKET_POR_CLAVE.get(normalizarClave(estado))
    : undefined) ?? ESTADO_TICKET_POR_DEFECTO;

/**
 * Normaliza una fecha del backend a ISO. Devuelve "" si es null, vacía o inválida
 * (las funciones de formato ya muestran "—" en ese caso).
 */
export const normalizarFechaIso = (
  fecha: string | null | undefined,
): string => {
  if (!fecha || !fecha.trim()) return "";
  const parseada = new Date(fecha);
  return Number.isNaN(parseada.getTime()) ? "" : parseada.toISOString();
};

// Extrae año, mes y día de una fecha "pura" ("2026-12-11" o "2026-12-11T00:00:00.000Z")
const FECHA_PURA =
  /^(\d{4})-(\d{2})-(\d{2})(?:T00:00:00(?:\.0+)?(?:Z|[+-]00:?00)?)?$/;

/**
 * Convierte una fecha programada a ISO respetando el día calendario.
 * Las fechas sin hora (columnas DATE) llegan como medianoche UTC y, al convertirlas a
 * hora local (Lima, UTC-5), caerían en el día anterior; aquí se fijan a medianoche local
 * para que `esFechaDeHoy` y el formato de fecha coincidan con el día real de la cita.
 */
export const normalizarFechaProgramada = (
  fecha: string | null | undefined,
): string => {
  const coincidencia = FECHA_PURA.exec(fecha?.trim() ?? "");
  if (coincidencia) {
    const [, anio, mes, dia] = coincidencia.map(Number);
    const local = new Date(anio, mes - 1, dia);
    // Descarta fechas imposibles (Ej: 2026-02-31) que Date corrige en silencio
    if (local.getMonth() === mes - 1 && local.getDate() === dia) {
      return local.toISOString();
    }
    return "";
  }
  return normalizarFechaIso(fecha);
};

/** Obtiene el día de la semana de un item del flujo, priorizando `fecha` sobre el texto `dia`. */
const obtenerDiaSemana = (dia: SoporteFlujoDiaApi): DiaSemana | null => {
  const coincidencia = FECHA_PURA.exec(dia.fecha?.trim() ?? "");
  if (coincidencia) {
    const [, anio, mes, diaMes] = coincidencia.map(Number);
    return DIAS_SEMANA[new Date(anio, mes - 1, diaMes).getDay()];
  }
  // Ej: "Mié", "mie", "Miércoles" → se compara con las 3 primeras letras
  const abreviado =
    typeof dia.dia === "string" ? normalizarClave(dia.dia).slice(0, 3) : "";
  return DIAS_SEMANA_POR_CLAVE.get(abreviado) ?? null;
};

/**
 * KPIs del backend → `SoporteKpis` de las tarjetas.
 * El backend aún no expone chats activos, por eso se recibe aparte (0 por defecto).
 */
export const adaptarKpisSoporteRemoto = (
  kpis: SoporteRemotoKpisApi,
  enChatActivo: number = 0,
): SoporteKpis => ({
  tickets_abiertos: numeroSeguro(kpis.ticketsAbiertos),
  en_espera: numeroSeguro(kpis.enEspera),
  en_chat_activo: numeroSeguro(enChatActivo),
  derivados_semana: numeroSeguro(kpis.derivadosEstaSemana),
});

/** Ticket de la cola del backend → `TicketColaItem`. */
export const adaptarTicketCola = (
  ticket: SoporteColaTicketApi,
): TicketColaItem => ({
  id_ticket: ticket.idTicket,
  pin: textoOPorDefecto(ticket.pin, TEXTO_SIN_DATO),
  asunto: textoOPorDefecto(ticket.asunto, TEXTO_SIN_ASUNTO),
  estado: normalizarEstadoTicket(ticket.estado),
  cliente: textoOPorDefecto(ticket.clienteNombre, TEXTO_SIN_CLIENTE),
  sucursal: textoOPorDefecto(ticket.sucursalNombre, TEXTO_SIN_SUCURSAL),
  equipo: {
    codigo: textoOPorDefecto(ticket.equipoCodigo, TEXTO_SIN_CODIGO_EQUIPO),
    modelo: textoOPorDefecto(ticket.equipoModelo, TEXTO_SIN_MODELO_EQUIPO),
  },
  // Fecha de creación del ticket; si falta, su última actualización; si ambas faltan, "" (se muestra "—")
  fecha_asignacion:
    normalizarFechaIso(ticket.createdAt) ||
    normalizarFechaIso(ticket.updatedAt),
  nota_estado: textoOPorDefecto(ticket.contextoEtiqueta, "") || undefined,
});

/** Cola de trabajo del backend → lista para `ColaTrabajoCard`. */
export const adaptarColaTrabajo = (
  tickets: readonly SoporteColaTicketApi[],
): TicketColaItem[] => tickets.map(adaptarTicketCola);

/** Derivación in-situ del backend → `DerivacionInSituItem`. */
export const adaptarDerivacionInSitu = (
  derivacion: SoporteDerivacionInSituApi,
): DerivacionInSituItem => ({
  id_cita: derivacion.idCita,
  id_ticket: derivacion.idTicket,
  pin: textoOPorDefecto(derivacion.pin, TEXTO_SIN_DATO),
  asunto: textoOPorDefecto(derivacion.asunto, TEXTO_SIN_ASUNTO),
  sucursal: textoOPorDefecto(derivacion.sucursalNombre, TEXTO_SIN_SUCURSAL),
  estado_ticket: normalizarEstadoTicket(derivacion.estadoTicket),
  tecnico_asignado: textoOPorDefecto(
    derivacion.tecnicoInSituNombre,
    TEXTO_SIN_TECNICO,
  ),
  fecha_programada: normalizarFechaProgramada(derivacion.fechaProgramada),
  franja_horaria: textoOPorDefecto(derivacion.franjaHoraria, TEXTO_SIN_FRANJA),
  observacion_estado: textoOPorDefecto(
    derivacion.observaciones,
    TEXTO_SIN_OBSERVACION,
  ),
});

/** Derivaciones del backend → lista para `DerivacionesInSituCard`. */
export const adaptarDerivacionesInSitu = (
  derivaciones: readonly SoporteDerivacionInSituApi[],
): DerivacionInSituItem[] => derivaciones.map(adaptarDerivacionInSitu);

/**
 * Flujo del backend → `FlujoSemanal` de `FlujoTicketsCard`.
 * Los días cuyo día de la semana no se puede determinar se descartan.
 */
export const adaptarFlujoSemanal = (
  flujo: SoporteFlujoSemanalApi,
): FlujoSemanal => {
  const dias = Array.isArray(flujo.dias) ? flujo.dias : [];

  return {
    resumen: {
      asignados: numeroSeguro(flujo.asignadosSemana),
      cerrados: numeroSeguro(flujo.cerradosSemana),
      derivados: numeroSeguro(flujo.derivadosInSituTotal),
    },
    dias: dias.flatMap((dia): FlujoDiarioItem[] => {
      const diaSemana = obtenerDiaSemana(dia);
      if (!diaSemana) return [];
      return [
        {
          dia: diaSemana,
          fecha: textoOPorDefecto(dia.fecha, "") || undefined,
          asignados: numeroSeguro(dia.asignados),
          cerrados: numeroSeguro(dia.cerrados),
        },
      ];
    }),
  };
};
