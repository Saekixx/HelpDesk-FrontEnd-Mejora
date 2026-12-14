import type {
  CitaSoporteEstado,
  ConfigEstadoCita,
  ConfigEstadoTicketInsitu,
  DiaSemana,
  InsituKpisResumen,
  SemanaCampo,
  SemanaCampoDiaItem,
  TicketEstado,
  VisitaHoyItem,
} from "../types/dashboard/insituDashboard.types";
import type {
  SoporteInsituColaCitaApi,
  SoporteInsituFlujoDiaApi,
  SoporteInsituFlujoSemanalApi,
  SoporteInsituKpisApi,
} from "../types/dashboard/soporteInsituApi.types";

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
const TEXTO_SIN_FRANJA = "Sin franja";

// Valores usados cuando el backend envía un estado que el frontend no conoce
const ESTADO_TICKET_POR_DEFECTO: TicketEstado = "Derivado_InSitu";
const ESTADO_CITA_POR_DEFECTO: CitaSoporteEstado = "Pendiente";

const MS_POR_DIA = 24 * 60 * 60 * 1000;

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
  (Object.keys(CONFIG_POR_ESTADO_TICKET) as TicketEstado[]).map((estado) => [
    normalizarClave(estado),
    estado,
  ]),
);

const ESTADOS_CITA_POR_CLAVE: ReadonlyMap<string, CitaSoporteEstado> = new Map(
  (Object.keys(CONFIG_POR_ESTADO_CITA) as CitaSoporteEstado[]).map(
    (estado) => [normalizarClave(estado), estado],
  ),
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

/** Estado de ticket del backend → `TicketEstado` conocido (tolera mayúsculas, tildes y separadores). */
export const normalizarEstadoTicketInsitu = (
  estado: string | null | undefined,
): TicketEstado =>
  (typeof estado === "string"
    ? ESTADOS_TICKET_POR_CLAVE.get(normalizarClave(estado))
    : undefined) ?? ESTADO_TICKET_POR_DEFECTO;

/** Estado de cita del backend → `CitaSoporteEstado` conocido (por defecto "Pendiente"). */
export const normalizarEstadoCita = (
  estado: string | null | undefined,
): CitaSoporteEstado =>
  (typeof estado === "string"
    ? ESTADOS_CITA_POR_CLAVE.get(normalizarClave(estado))
    : undefined) ?? ESTADO_CITA_POR_DEFECTO;

// Fecha "pura" ("2026-12-11" o "2026-12-11T00:00:00.000Z"): año, mes y día
const FECHA_CALENDARIO =
  /^(\d{4})-(\d{2})-(\d{2})(?:T00:00:00(?:\.0+)?(?:Z|[+-]00:?00)?)?$/;

/**
 * Convierte una fecha calendario del backend (YYYY-MM-DD) en un `Date` a medianoche LOCAL.
 * `new Date("2026-12-11")` se interpreta en UTC y en Lima (UTC-5) caería en el día anterior.
 * Devuelve null si es vacía o imposible (2026-02-31).
 */
export const parsearFechaCalendarioInsitu = (
  fecha: string | null | undefined,
): Date | null => {
  const coincidencia = FECHA_CALENDARIO.exec(fecha?.trim() ?? "");
  if (!coincidencia) return null;
  const [, anio, mes, dia] = coincidencia.map(Number);
  const local = new Date(anio, mes - 1, dia);
  return local.getMonth() === mes - 1 && local.getDate() === dia ? local : null;
};

/**
 * Prefijo de fecha para la franja de una visita: "" si es hoy o si la fecha no es válida;
 * "Mañana", "Ayer" o fecha corta ("lun, 14 dic") en otro caso. `ahora` es inyectable.
 */
const prefijoFechaVisita = (
  fechaCalendario: string | null | undefined,
  ahora: Date,
): string => {
  const fecha = parsearFechaCalendarioInsitu(fechaCalendario);
  if (!fecha) return "";
  const hoy = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate());
  const diferenciaDias = Math.round((fecha.getTime() - hoy.getTime()) / MS_POR_DIA);
  if (diferenciaDias === 0) return "";
  if (diferenciaDias === 1) return "Mañana";
  if (diferenciaDias === -1) return "Ayer";
  return fecha.toLocaleDateString("es-PE", {
    weekday: "short",
    day: "2-digit",
    month: "short",
  });
};

/** Día de la semana de un día de la serie, priorizando `fecha` sobre el texto `dia`. */
const obtenerDiaSemana = (dia: SoporteInsituFlujoDiaApi): DiaSemana | null => {
  const fecha = parsearFechaCalendarioInsitu(dia?.fecha);
  if (fecha) return DIAS_SEMANA[fecha.getDay()];
  // Ej: "Mié", "mie", "Miércoles" → se compara con las 3 primeras letras
  const abreviado =
    typeof dia?.dia === "string" ? normalizarClave(dia.dia).slice(0, 3) : "";
  return DIAS_SEMANA_POR_CLAVE.get(abreviado) ?? null;
};

/** KPIs del backend → `InsituKpisResumen` (cualquier valor no numérico se trata como 0). */
export const adaptarKpisInsitu = (
  kpis: SoporteInsituKpisApi,
): InsituKpisResumen => ({
  citas_hoy: numeroSeguro(kpis.citasHoy),
  en_camino: numeroSeguro(kpis.enCamino),
  completadas_semana: numeroSeguro(kpis.completadasEstaSemana),
});

/** Cita de la cola del backend → `VisitaHoyItem`. `ahora` es inyectable. */
export const adaptarCitaCola = (
  cita: SoporteInsituColaCitaApi,
  ahora: Date = new Date(),
): VisitaHoyItem => {
  const franja = textoOPorDefecto(cita.franjaHoraria, TEXTO_SIN_FRANJA);
  const prefijo = prefijoFechaVisita(cita.fechaProgramada, ahora);

  return {
    id_cita: cita.idCita,
    id_ticket: cita.idTicket,
    pin: textoOPorDefecto(cita.pin, TEXTO_SIN_DATO),
    asunto: textoOPorDefecto(cita.asunto, TEXTO_SIN_ASUNTO),
    // La cola puede incluir citas de otros días: se antepone la fecha cuando no es hoy
    franja_horaria: prefijo ? `${prefijo} · ${franja}` : franja,
    cliente_nombre: textoOPorDefecto(cita.clienteNombre, TEXTO_SIN_CLIENTE),
    sucursal_nombre: textoOPorDefecto(cita.sucursalNombre, TEXTO_SIN_SUCURSAL),
    zona_nombre: "", // El backend in-situ no informa zona
    sucursal_direccion: textoOPorDefecto(cita.sucursalDireccion, "") || undefined,
    equipo_codigo: textoOPorDefecto(cita.equipoCodigo, TEXTO_SIN_CODIGO_EQUIPO),
    equipo_modelo: textoOPorDefecto(cita.equipoModelo, TEXTO_SIN_MODELO_EQUIPO),
    estado_cita: normalizarEstadoCita(cita.estadoCita),
    estado_ticket: normalizarEstadoTicketInsitu(cita.estadoTicket),
  };
};

/** Cola de trabajo del backend → lista para `MisVisitasHoyCard`. */
export const adaptarColaCitas = (
  citas: readonly SoporteInsituColaCitaApi[],
  ahora: Date = new Date(),
): VisitaHoyItem[] => citas.map((cita) => adaptarCitaCola(cita, ahora));

/**
 * Flujo del backend → `SemanaCampo` de `SemanaCampoCard`.
 * Los días cuyo día de la semana no se puede determinar se descartan. El backend no informa
 * tickets en espera de repuesto, por lo que ese contador queda sin definir (la tarjeta lo oculta).
 */
export const adaptarFlujoCitas = (
  flujo: SoporteInsituFlujoSemanalApi,
): SemanaCampo => {
  const dias = Array.isArray(flujo.dias) ? flujo.dias : [];

  return {
    completadas_semana: numeroSeguro(flujo.completadasSemana),
    programadas_semana: numeroSeguro(flujo.asignadasSemana),
    dias: dias.flatMap((dia): SemanaCampoDiaItem[] => {
      const diaSemana = obtenerDiaSemana(dia);
      if (!diaSemana) return [];
      return [
        {
          dia: diaSemana,
          programadas: numeroSeguro(dia.asignadas),
          completadas: numeroSeguro(dia.completadas),
        },
      ];
    }),
  };
};
