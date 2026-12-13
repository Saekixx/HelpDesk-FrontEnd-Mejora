import type {
  ClienteAvisoImportanteApi,
  ClienteTecnicoAsignadoApi,
  ClienteTicketRecienteApi,
  ClienteTrabajadorKpisApi,
  ClienteVolumenDiaApi,
  ClienteVolumenTicketsApi,
} from "../types/dashboard/clienteTrabajadorApi.types";
import type {
  AvisoImportanteItem,
  ConfigEstadoTicketTrabajador,
  DiaSemana,
  GrupoKpiTrabajador,
  TecnicoAsignadoInfo,
  TicketEstado,
  TicketRecienteItem,
  TrabajadorKpis,
  TrabajadorPerfilContexto,
  VisitaInSituInfo,
  VolumenDiaItem,
  VolumenSemanal,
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

// Grupo de KPI al que aporta cada estado (cada estado cuenta en exactamente un KPI).
// Mismo criterio que el backend (`/dashboard/cliente-trabajador/kpis`): los tickets reabiertos y
// en espera de repuesto siguen en manos de soporte remoto, por lo que cuentan como "en atención".
const GRUPO_KPI_POR_ESTADO: Record<TicketEstado, GrupoKpiTrabajador> = {
  Pendiente: "pendientes_asignacion",
  Asignado: "en_atencion",
  En_Progreso: "en_atencion",
  Reabierto: "en_atencion",
  En_Espera_Repuesto: "en_atencion",
  Derivado_InSitu: "visita_o_espera",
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

// ─────────────────────────────────────────────────────────────────────────────
// Adaptadores: contrato del backend (camelCase) → estructuras de las tarjetas
// ─────────────────────────────────────────────────────────────────────────────

// Textos por defecto cuando el backend no envía un valor
const TEXTO_SIN_DATO = "—";
const TEXTO_SIN_ASUNTO = "Sin asunto";
const TEXTO_SIN_NOMBRE_TRABAJADOR = "Usuario";
const TEXTO_SIN_EMPRESA = "Sin empresa";
const TEXTO_SIN_SUCURSAL = "Sin sucursal";
const TEXTO_SIN_AREA = "Sin área";
const TEXTO_SIN_CODIGO_EQUIPO = "Sin código";
const TEXTO_SIN_MODELO_EQUIPO = "Sin modelo";
const TEXTO_SIN_TECNICO = "Sin asignar";
const TEXTO_SIN_NOMBRE_TECNICO = "Técnico sin nombre";
const TEXTO_SIN_FRANJA = "Sin franja";
const TEXTO_SIN_OBSERVACION = "Sin observaciones";
const TEXTO_FECHA_POR_CONFIRMAR = "Por confirmar";
const TEXTO_ESTADO_CITA_DESCONOCIDO = "Sin estado";
const ROL_TECNICO_REMOTO = "SOPORTE TÉCNICO";

// Estado usado cuando el backend envía uno que el frontend no conoce
const ESTADO_TICKET_POR_DEFECTO: TicketEstado = "Pendiente";

/**
 * Valor de `id_ticket` cuando el backend no permite determinarlo. Las tarjetas lo usan para
 * navegar al detalle (`/tickets/:id`), por lo que el consumidor debe tratarlo como "sin destino".
 */
export const ID_TICKET_DESCONOCIDO = 0;

const DIAS_SEMANA: readonly DiaSemana[] = [
  "Dom",
  "Lun",
  "Mar",
  "Mié",
  "Jue",
  "Vie",
  "Sáb",
];

const ETIQUETA_ESTADO_CITA: Readonly<Record<string, string>> = {
  Pendiente: "Pendiente",
  En_Camino: "En camino",
  Completada: "Completada",
  Cancelada: "Cancelada",
  Reprogramada: "Reprogramada",
};

const ACCION_POR_TIPO_AVISO: Readonly<
  Record<ClienteAvisoImportanteApi["tipo"], string>
> = {
  INFO_ADICIONAL: "Responder en el chat",
  VISITA_PROGRAMADA: "Ver cita",
  ESPERA_REPUESTO: "Ver detalle",
  REABIERTO: "Ver detalle",
};
const ACCION_AVISO_POR_DEFECTO = "Ver detalle";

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
 * Si no lo reconoce devuelve "Pendiente" para que las tarjetas nunca se rompan.
 */
export const normalizarEstadoTicketTrabajador = (
  estado: string | null | undefined,
): TicketEstado =>
  (typeof estado === "string"
    ? ESTADOS_TICKET_POR_CLAVE.get(normalizarClave(estado))
    : undefined) ?? ESTADO_TICKET_POR_DEFECTO;

/** Normaliza una fecha-hora del backend a ISO. Devuelve "" si es null, vacía o inválida. */
export const normalizarFechaIsoTrabajador = (
  fecha: string | null | undefined,
): string => {
  if (!fecha || !fecha.trim()) return "";
  const parseada = new Date(fecha);
  return Number.isNaN(parseada.getTime()) ? "" : parseada.toISOString();
};

// Fecha "pura" ("2026-12-11" o "2026-12-11T00:00:00.000Z"): año, mes y día
const FECHA_CALENDARIO =
  /^(\d{4})-(\d{2})-(\d{2})(?:T00:00:00(?:\.0+)?(?:Z|[+-]00:?00)?)?$/;

/**
 * Convierte una fecha calendario del backend (YYYY-MM-DD) en un `Date` a medianoche LOCAL.
 * `new Date("2026-12-11")` se interpreta en UTC y en Lima (UTC-5) caería en el día anterior;
 * aquí se construye con año/mes/día locales. Devuelve null si es vacía o imposible (2026-02-31).
 */
export const parsearFechaCalendario = (
  fecha: string | null | undefined,
): Date | null => {
  const coincidencia = FECHA_CALENDARIO.exec(fecha?.trim() ?? "");
  if (!coincidencia) return null;
  const [, anio, mes, dia] = coincidencia.map(Number);
  const local = new Date(anio, mes - 1, dia);
  return local.getMonth() === mes - 1 && local.getDate() === dia ? local : null;
};

const MS_POR_DIA =
  MS_POR_SEGUNDO * SEGUNDOS_POR_MINUTO * MINUTOS_POR_HORA * HORAS_POR_DIA;

/**
 * Etiqueta de la fecha de una visita: "Hoy", "Mañana" o fecha corta ("lun, 14 dic").
 * Compara días calendario locales (sin desfase de zona horaria). `ahora` es inyectable.
 */
export const formatearFechaVisitaTrabajador = (
  fechaCalendario: string | null | undefined,
  ahora: Date = new Date(),
): string => {
  const fecha = parsearFechaCalendario(fechaCalendario);
  if (!fecha) return TEXTO_FECHA_POR_CONFIRMAR;

  const hoy = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate());
  const diferenciaDias = Math.round(
    (fecha.getTime() - hoy.getTime()) / MS_POR_DIA,
  );
  if (diferenciaDias === 0) return "Hoy";
  if (diferenciaDias === 1) return "Mañana";

  return fecha.toLocaleDateString("es-PE", {
    weekday: "short",
    day: "2-digit",
    month: "short",
  });
};

/** Etiqueta legible del estado de una cita ("En_Camino" → "En camino"). */
export const obtenerEtiquetaEstadoCita = (
  estado: string | null | undefined,
): string => {
  const limpio = textoOPorDefecto(estado, "");
  if (!limpio) return TEXTO_ESTADO_CITA_DESCONOCIDO;
  return ETIQUETA_ESTADO_CITA[limpio] ?? limpio.replace(/_/g, " ");
};

/** Obtiene el día de la semana de un día de la serie, priorizando `fecha` sobre el texto `dia`. */
const obtenerDiaSemana = (dia: ClienteVolumenDiaApi): DiaSemana | null => {
  const fecha = parsearFechaCalendario(dia.fecha);
  if (fecha) return DIAS_SEMANA[fecha.getDay()];
  // Ej: "Mié", "mie", "Miércoles" → se compara con las 3 primeras letras
  const abreviado =
    typeof dia.dia === "string" ? normalizarClave(dia.dia).slice(0, 3) : "";
  return DIAS_SEMANA_POR_CLAVE.get(abreviado) ?? null;
};

// Los avisos se identifican como `<tipo>-<idTicket>` (Ej: "REABIERTO-128")
const extraerIdTicketDeAviso = (idAviso: string): number => {
  const coincidencia = /-(\d+)$/.exec(idAviso?.trim() ?? "");
  const idTicket = coincidencia ? Number(coincidencia[1]) : NaN;
  return Number.isSafeInteger(idTicket) && idTicket > 0
    ? idTicket
    : ID_TICKET_DESCONOCIDO;
};

/**
 * Busca el `id_ticket` de un PIN entre los tickets ya cargados. Útil porque `tecnico-asignado`
 * entrega el PIN pero no el id. Devuelve null si el ticket no está en la lista.
 */
export const buscarIdTicketPorPin = (
  pin: string,
  tickets: readonly Pick<TicketRecienteItem, "id_ticket" | "pin">[],
): number | null =>
  tickets.find((ticket) => ticket.pin === pin)?.id_ticket ?? null;

/**
 * Indica si un `id_ticket` permite navegar al detalle (`/tickets/:id`). Los ids que el backend no
 * pudo resolver quedan como `ID_TICKET_DESCONOCIDO` (0) y nunca deben usarse como destino.
 */
export const esIdTicketValido = (idTicket: number): boolean =>
  Number.isSafeInteger(idTicket) && idTicket > ID_TICKET_DESCONOCIDO;

/** Nombre para el saludo de la cabecera; "" si el backend no lo envió (no muestra el texto de relleno). */
export const obtenerNombreSaludoTrabajador = (
  perfil: TrabajadorPerfilContexto | null | undefined,
): string =>
  perfil && perfil.nombre_completo !== TEXTO_SIN_NOMBRE_TRABAJADOR
    ? perfil.nombre_completo
    : "";

/**
 * Contexto laboral para la cabecera: "Empresa: Distribuidora Andina SAC · Sede Lima Norte ·
 * Administración". Omite los datos que el backend no envió; devuelve "" si no hay ninguno.
 */
export const construirContextoPerfilTrabajador = (
  perfil: TrabajadorPerfilContexto | null | undefined,
): string => {
  if (!perfil) return "";
  const partes: string[] = [];
  if (perfil.empresa !== TEXTO_SIN_EMPRESA)
    partes.push(`Empresa: ${perfil.empresa}`);
  if (perfil.sucursal !== TEXTO_SIN_SUCURSAL) partes.push(perfil.sucursal);
  if (perfil.area !== TEXTO_SIN_AREA) partes.push(perfil.area);
  return partes.join(" · ");
};

/** Contexto del trabajador (cabecera) tomado de la respuesta de KPIs. */
export const adaptarPerfilTrabajador = (
  kpis: ClienteTrabajadorKpisApi,
): TrabajadorPerfilContexto => ({
  nombre_completo: textoOPorDefecto(
    kpis.nombreCompleto,
    TEXTO_SIN_NOMBRE_TRABAJADOR,
  ),
  empresa: textoOPorDefecto(kpis.empresaNombre, TEXTO_SIN_EMPRESA),
  sucursal: textoOPorDefecto(kpis.sucursalNombre, TEXTO_SIN_SUCURSAL),
  area: textoOPorDefecto(kpis.areaNombre, TEXTO_SIN_AREA),
});

/** KPIs del backend → `TrabajadorKpis` de las tarjetas. */
export const adaptarKpisTrabajador = (
  kpis: ClienteTrabajadorKpisApi,
): TrabajadorKpis => ({
  pendientes_asignacion: numeroSeguro(kpis.pendientesAsignacion),
  en_atencion: numeroSeguro(kpis.enAtencion),
  visita_o_espera: numeroSeguro(kpis.visitaTecnicaEnEspera),
  cerrados: numeroSeguro(kpis.cerradosTotal),
  cerrados_semana_delta: numeroSeguro(kpis.cerradosEstaSemana),
});

/** Ticket reciente del backend → `TicketRecienteItem`. */
export const adaptarTicketReciente = (
  ticket: ClienteTicketRecienteApi,
): TicketRecienteItem => {
  const tecnicoInSitu = textoOPorDefecto(ticket.tecnicoInSituNombre, "");

  return {
    id_ticket: ticket.idTicket,
    pin: textoOPorDefecto(ticket.pin, TEXTO_SIN_DATO),
    asunto: textoOPorDefecto(ticket.asunto, TEXTO_SIN_ASUNTO),
    estado: normalizarEstadoTicketTrabajador(ticket.estado),
    equipo_codigo: textoOPorDefecto(
      ticket.equipoNombre,
      TEXTO_SIN_CODIGO_EQUIPO,
    ),
    equipo_modelo: textoOPorDefecto(
      ticket.equipoModelo,
      TEXTO_SIN_MODELO_EQUIPO,
    ),
    sucursal: textoOPorDefecto(ticket.sucursalNombre, TEXTO_SIN_SUCURSAL),
    // Solo la fecha de creación (si falta se muestra "—"; no se sustituye por la de actualización)
    fecha_creacion: normalizarFechaIsoTrabajador(ticket.createdAt),
    tecnico_nombre: textoOPorDefecto(
      ticket.tecnicoRemotoNombre,
      TEXTO_SIN_TECNICO,
    ),
    tecnico_insitu_nombre: tecnicoInSitu || undefined,
  };
};

/** Tickets recientes del backend → lista para `MisTicketsRecientesCard`. */
export const adaptarTicketsRecientes = (
  tickets: readonly ClienteTicketRecienteApi[],
): TicketRecienteItem[] => tickets.map(adaptarTicketReciente);

/** Cita in-situ vigente del backend → `VisitaInSituInfo`. */
const adaptarVisitaInSitu = (
  cita: NonNullable<ClienteTecnicoAsignadoApi["citaActiva"]>,
  ahora: Date,
): VisitaInSituInfo => ({
  id_cita: cita.idCita,
  fecha_etiqueta: formatearFechaVisitaTrabajador(cita.fechaProgramada, ahora),
  franja_horaria: textoOPorDefecto(cita.franjaHoraria, TEXTO_SIN_FRANJA),
  sucursal: textoOPorDefecto(cita.sucursalNombre, TEXTO_SIN_SUCURSAL),
  descripcion: textoOPorDefecto(cita.observaciones, TEXTO_SIN_OBSERVACION),
  tecnico_nombre: textoOPorDefecto(cita.tecnicoInSituNombre, TEXTO_SIN_TECNICO),
  estado_badge: obtenerEtiquetaEstadoCita(cita.estadoCita),
});

/**
 * Técnico asignado del backend → `TecnicoAsignadoInfo`; `null` si no hay técnico asignado.
 * El backend entrega el PIN del ticket pero no su id: pásalo como `idTicket` (ver
 * `buscarIdTicketPorPin`); sin él queda `ID_TICKET_DESCONOCIDO`. `ahora` es inyectable.
 */
export const adaptarTecnicoAsignado = (
  tecnico: ClienteTecnicoAsignadoApi | null,
  idTicket: number | null = null,
  ahora: Date = new Date(),
): TecnicoAsignadoInfo | null => {
  if (!tecnico) return null;

  return {
    id_ticket: idTicket ?? ID_TICKET_DESCONOCIDO,
    pin: textoOPorDefecto(tecnico.ticketPin, TEXTO_SIN_DATO),
    asunto_ticket: textoOPorDefecto(tecnico.ticketAsunto, TEXTO_SIN_ASUNTO),
    nombre_completo: textoOPorDefecto(
      tecnico.nombreCompleto,
      TEXTO_SIN_NOMBRE_TECNICO,
    ),
    rol_etiqueta: ROL_TECNICO_REMOTO,
    en_linea: false, // El backend no informa presencia
    visita_insitu: tecnico.citaActiva
      ? adaptarVisitaInSitu(tecnico.citaActiva, ahora)
      : undefined,
  };
};

/** Aviso del backend → `AvisoImportanteItem`. */
export const adaptarAvisoImportante = (
  aviso: ClienteAvisoImportanteApi,
): AvisoImportanteItem => ({
  id_aviso: aviso.id,
  id_ticket: extraerIdTicketDeAviso(aviso.id),
  pin: textoOPorDefecto(aviso.pinTicket, TEXTO_SIN_DATO),
  titulo: textoOPorDefecto(aviso.titulo, "Aviso importante"),
  subtitulo_ticket: textoOPorDefecto(aviso.asuntoTicket, TEXTO_SIN_ASUNTO),
  estado: normalizarEstadoTicketTrabajador(aviso.estadoTicket),
  soporte_nombre: textoOPorDefecto(aviso.soporteNombre, TEXTO_SIN_TECNICO),
  accion_texto: ACCION_POR_TIPO_AVISO[aviso.tipo] ?? ACCION_AVISO_POR_DEFECTO,
  tipo: aviso.tipo,
  detalle: textoOPorDefecto(aviso.detalle, "") || undefined,
});

/** Avisos del backend → lista para `AvisosImportantesCard`. */
export const adaptarAvisosImportantes = (
  avisos: readonly ClienteAvisoImportanteApi[],
): AvisoImportanteItem[] => avisos.map(adaptarAvisoImportante);

/**
 * Volumen del backend → `VolumenSemanal` de `VolumenMisTicketsCard`.
 * `creados_semana` es la suma de la ventana pedida (7 días por defecto). Los días cuyo día de la
 * semana no se puede determinar se descartan.
 */
export const adaptarVolumenTickets = (
  volumen: ClienteVolumenTicketsApi,
): VolumenSemanal => {
  const dias = Array.isArray(volumen.dias) ? volumen.dias : [];
  const diasAdaptados = dias.flatMap((dia): VolumenDiaItem[] => {
    const diaSemana = obtenerDiaSemana(dia);
    if (!diaSemana) return [];
    return [
      {
        dia: diaSemana,
        fecha: textoOPorDefecto(dia.fecha, "") || undefined,
        creados: numeroSeguro(dia.creados),
      },
    ];
  });

  return {
    creados_semana: diasAdaptados.reduce(
      (total, dia) => total + dia.creados,
      0,
    ),
    registrados_mes: numeroSeguro(volumen.registradosMes),
    en_atencion_activa: numeroSeguro(volumen.enAtencionActiva),
    cerrados_total: numeroSeguro(volumen.cerradosTotal),
    dias: diasAdaptados,
  };
};
