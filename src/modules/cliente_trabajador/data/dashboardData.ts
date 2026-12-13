import type {
  AvisoImportanteItem,
  GrupoKpiTrabajador,
  TecnicoAsignadoInfo,
  TicketRecienteItem,
  TrabajadorDashboardData,
  VolumenDiaItem,
} from "../types/dashboard/trabajadorDashboard.types";
import { obtenerGrupoKpiTrabajador } from "../utils/trabajadorDashboard.helpers";

// Las fechas se generan relativas al momento actual para que el tiempo relativo
// ("hace 2 h", "hace 2 d") se vea realista en cualquier momento.
const MS_POR_HORA = 60 * 60 * 1000;

const haceHoras = (horas: number): string =>
  new Date(Date.now() - horas * MS_POR_HORA).toISOString();

const SIN_TECNICO = "Sin asignar";
const SUCURSAL = "Sede Lima Norte";
const TECNICO_REMOTO = "Carlos Quispe";
const TECNICO_INSITU = "Sara Gutiérrez";
const TICKETS_RECIENTES_VISIBLES = 4;

// Tickets del trabajador, ordenados del más reciente al más antiguo.
// Los KPIs y el volumen se derivan de esta lista para que siempre cuadren con los ítems.
const ticketImpresora: TicketRecienteItem = {
  id_ticket: 2076,
  pin: "K7A2P9",
  asunto: "Impresora no imprime en blanco y negro",
  estado: "Pendiente",
  equipo_codigo: "IMP-ADM-03",
  equipo_modelo: "HP LaserJet Pro M404dn",
  sucursal: SUCURSAL,
  fecha_creacion: haceHoras(2),
  tecnico_nombre: SIN_TECNICO,
};

const ticketCorreo: TicketRecienteItem = {
  id_ticket: 2075,
  pin: "M3T8XQ",
  asunto: "Correo corporativo no sincroniza en Outlook",
  estado: "En_Progreso",
  equipo_codigo: "PC-ADM-14",
  equipo_modelo: "Dell OptiPlex 7010",
  sucursal: SUCURSAL,
  fecha_creacion: haceHoras(5),
  tecnico_nombre: TECNICO_REMOTO,
};

const ticketMonitor: TicketRecienteItem = {
  id_ticket: 2073,
  pin: "P9R2LA",
  asunto: "Monitor con parpadeo intermitente",
  estado: "Derivado_InSitu",
  equipo_codigo: "MON-ADM-09",
  equipo_modelo: "LG 24MK430H",
  sucursal: SUCURSAL,
  fecha_creacion: haceHoras(30),
  tecnico_nombre: TECNICO_REMOTO,
  tecnico_insitu_nombre: TECNICO_INSITU,
};

const ticketTeclado: TicketRecienteItem = {
  id_ticket: 2070,
  pin: "B5N1WD",
  asunto: "Teclado con teclas que no responden",
  estado: "Cerrado",
  equipo_codigo: "TEC-ADM-05",
  equipo_modelo: "Logitech K120",
  sucursal: SUCURSAL,
  fecha_creacion: haceHoras(50),
  tecnico_nombre: "Diego Ramos",
};

const ticketTeams: TicketRecienteItem = {
  id_ticket: 2066,
  pin: "T6C4ZE",
  asunto: "Instalación de Microsoft Teams en laptop",
  estado: "Asignado",
  equipo_codigo: "LT-ADM-02",
  equipo_modelo: "Lenovo ThinkPad E14",
  sucursal: SUCURSAL,
  fecha_creacion: haceHoras(96),
  tecnico_nombre: "Diego Ramos",
};

const ticketDisco: TicketRecienteItem = {
  id_ticket: 2061,
  pin: "D2Y8VH",
  asunto: "Disco duro con errores de lectura",
  estado: "En_Espera_Repuesto",
  equipo_codigo: "PC-ADM-08",
  equipo_modelo: "HP ProDesk 400 G7",
  sucursal: SUCURSAL,
  fecha_creacion: haceHoras(144),
  tecnico_nombre: "Diego Ramos",
};

const ticketsDelTrabajador: TicketRecienteItem[] = [
  ticketImpresora,
  ticketCorreo,
  ticketMonitor,
  ticketTeclado,
  ticketTeams,
  ticketDisco,
];

const contarTicketsPorGrupo = (grupo: GrupoKpiTrabajador): number =>
  ticketsDelTrabajador.filter(
    (ticket) => obtenerGrupoKpiTrabajador(ticket.estado) === grupo,
  ).length;

// Técnico y visita in-situ del ticket destacado (ticketMonitor, derivado a campo)
const tecnicoAsignado: TecnicoAsignadoInfo = {
  id_ticket: ticketMonitor.id_ticket,
  pin: ticketMonitor.pin,
  asunto_ticket: ticketMonitor.asunto,
  nombre_completo: TECNICO_REMOTO,
  rol_etiqueta: "SOPORTE TÉCNICO",
  en_linea: true,
  visita_insitu: {
    id_cita: 912,
    fecha_etiqueta: "Mañana",
    franja_horaria: "09:00 - 11:00",
    sucursal: SUCURSAL,
    descripcion: "Revisión presencial del monitor y cambio del cable de video",
    tecnico_nombre: "Tec. Sara G.",
    estado_badge: "Confirmada",
  },
};

// Avisos que requieren atención del trabajador (ligados a tickets reales de la lista)
const avisos: AvisoImportanteItem[] = [
  {
    id_aviso: `INFO_ADICIONAL-${ticketCorreo.id_ticket}`,
    id_ticket: ticketCorreo.id_ticket,
    pin: ticketCorreo.pin,
    titulo: "Soporte necesita información adicional",
    subtitulo_ticket: ticketCorreo.asunto,
    estado: ticketCorreo.estado,
    soporte_nombre: TECNICO_REMOTO,
    accion_texto: "Responder en el chat",
  },
  {
    id_aviso: `VISITA_PROGRAMADA-${ticketMonitor.id_ticket}`,
    id_ticket: ticketMonitor.id_ticket,
    pin: ticketMonitor.pin,
    titulo: "Visita técnica confirmada para mañana",
    subtitulo_ticket: ticketMonitor.asunto,
    estado: ticketMonitor.estado,
    soporte_nombre: TECNICO_INSITU,
    accion_texto: "Ver cita",
  },
  {
    id_aviso: `ESPERA_REPUESTO-${ticketDisco.id_ticket}`,
    id_ticket: ticketDisco.id_ticket,
    pin: ticketDisco.pin,
    titulo: "Repuesto en camino",
    subtitulo_ticket: ticketDisco.asunto,
    estado: ticketDisco.estado,
    soporte_nombre: ticketDisco.tecnico_nombre,
    accion_texto: "Ver detalle",
  },
];

// Mock data del volumen de tickets creados por día (la suma cuadra con `creados_semana`)
const volumenDias: VolumenDiaItem[] = [
  { dia: "Lun", creados: 1 },
  { dia: "Mar", creados: 2 },
  { dia: "Mié", creados: 0 },
  { dia: "Jue", creados: 1 },
  { dia: "Vie", creados: 2 },
  { dia: "Sáb", creados: 0 },
  { dia: "Dom", creados: 0 },
];

const CERRADOS_SEMANA_DELTA = 1;

const kpis = {
  pendientes_asignacion: contarTicketsPorGrupo("pendientes_asignacion"),
  en_atencion: contarTicketsPorGrupo("en_atencion"),
  visita_o_espera: contarTicketsPorGrupo("visita_o_espera"),
  cerrados: contarTicketsPorGrupo("cerrados"),
  cerrados_semana_delta: CERRADOS_SEMANA_DELTA,
};

export const trabajadorDashboardMockData: TrabajadorDashboardData = {
  perfil: {
    nombre_completo: "María Torres",
    empresa: "Distribuidora Andina SAC",
    sucursal: SUCURSAL,
    area: "Administración",
  },
  kpis,
  tickets_recientes: ticketsDelTrabajador.slice(0, TICKETS_RECIENTES_VISIBLES),
  tecnico_asignado: tecnicoAsignado,
  avisos,
  volumen_semanal: {
    creados_semana: volumenDias.reduce((total, d) => total + d.creados, 0),
    registrados_mes: ticketsDelTrabajador.length,
    en_atencion_activa: kpis.en_atencion + kpis.visita_o_espera,
    cerrados_total: kpis.cerrados,
    dias: volumenDias,
  },
};
