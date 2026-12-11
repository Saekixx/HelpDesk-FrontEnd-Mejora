import type {
  ChatActivoItem,
  DerivacionInSituItem,
  FlujoDiarioItem,
  SoporteDashboardData,
  TicketColaItem,
} from "../types/dashboard/soporteDashboard.types";
import {
  esTicketAbierto,
  esTicketEnEspera,
} from "../utils/soporteDashboard.helpers";

// Las fechas se generan relativas al momento actual para que el tiempo relativo
// ("hace 12 min", "hace 2 h") se vea realista en cualquier momento.
const MS_POR_MINUTO = 60 * 1000;

const haceMinutos = (minutos: number): string =>
  new Date(Date.now() - minutos * MS_POR_MINUTO).toISOString();

const programadaEn = (diasDesdeHoy: number, hora: number): string => {
  const fecha = new Date();
  fecha.setDate(fecha.getDate() + diasDesdeHoy);
  fecha.setHours(hora, 0, 0, 0);
  return fecha.toISOString();
};

// Mock data de la "Cola de trabajo" del técnico remoto
const colaTrabajo: TicketColaItem[] = [
  {
    id_ticket: 1048,
    pin: "A82KD9",
    asunto: "Laptop no enciende tras actualización de Windows",
    estado: "Asignado",
    cliente: "Banco Metrópolis",
    sucursal: "Sede San Isidro",
    equipo: { codigo: "LT-BAN-12", modelo: "Dell Latitude 5440" },
    fecha_asignacion: haceMinutos(12),
    nota_estado: "Asignación automática",
  },
  {
    id_ticket: 1045,
    pin: "K3M7QP",
    asunto: "Error de acceso a la VPN corporativa",
    estado: "En_Progreso",
    cliente: "Logística Transandina",
    sucursal: "Hub Callao",
    equipo: { codigo: "PC-LOG-07", modelo: "HP EliteDesk 800 G6" },
    fecha_asignacion: haceMinutos(120),
    nota_estado: "Esperando cliente",
  },
  {
    id_ticket: 1041,
    pin: "X9T4LB",
    asunto: "Pantalla con líneas verticales",
    estado: "Derivado_InSitu",
    cliente: "Clínica San Lucas",
    sucursal: "Consultorios Norte",
    equipo: { codigo: "LT-CLI-05", modelo: "Lenovo ThinkPad E14" },
    fecha_asignacion: haceMinutos(60 * 26),
    nota_estado: "Visita: Sara G. · Repuesto",
  },
  {
    id_ticket: 1039,
    pin: "R5N2ZC",
    asunto: "Impresora multifuncional sin conexión a la red",
    estado: "Reabierto",
    cliente: "Corporación Retail Sur",
    sucursal: "Plaza Central",
    equipo: { codigo: "IMP-RET-02", modelo: "Epson EcoTank L6270" },
    fecha_asignacion: haceMinutos(60 * 5),
    nota_estado: "Cliente reporta reincidencia",
  },
  {
    id_ticket: 1036,
    pin: "H7W6YD",
    asunto: "Servidor de archivos con alta latencia en disco",
    estado: "En_Espera_Repuesto",
    cliente: "Constructora Habitual",
    sucursal: "Oficina Central",
    equipo: { codigo: "SRV-CON-01", modelo: "Dell PowerEdge T350" },
    fecha_asignacion: haceMinutos(60 * 52),
    nota_estado: "Repuesto: disco SAS 1.2 TB",
  },
];

// Mock data de "Chats activos" (2 mensajes sin leer en total)
const chatsActivos: ChatActivoItem[] = [
  {
    id_chat: 301,
    id_ticket: 1048,
    pin: "A82KD9",
    cliente_nombre: "Marco Quispe",
    empresa: "Banco Metrópolis",
    ultimo_mensaje: "Buenas, la laptop sigue sin encender. ¿Me pueden ayudar?",
    fecha_mensaje: haceMinutos(3),
    no_leidos: 1,
    estado_ticket: "Asignado",
  },
  {
    id_chat: 302,
    id_ticket: 1045,
    pin: "K3M7QP",
    cliente_nombre: "Lucía Ramírez",
    empresa: "Logística Transandina",
    ultimo_mensaje: "Ya reinicié el router, voy a probar la VPN nuevamente.",
    fecha_mensaje: haceMinutos(25),
    no_leidos: 1,
    estado_ticket: "En_Progreso",
  },
  {
    id_chat: 303,
    id_ticket: 1039,
    pin: "R5N2ZC",
    cliente_nombre: "Jorge Huamán",
    empresa: "Corporación Retail Sur",
    ultimo_mensaje: "Perfecto, quedo atento a su revisión remota.",
    fecha_mensaje: haceMinutos(65),
    no_leidos: 0,
    estado_ticket: "Reabierto",
  },
];

// Mock data de "Derivaciones in-situ" (citas con técnico de campo)
const derivacionesInSitu: DerivacionInSituItem[] = [
  {
    id_cita: 901,
    id_ticket: 1041,
    pin: "X9T4LB",
    asunto: "Pantalla con líneas verticales",
    sucursal: "Consultorios Norte",
    estado_ticket: "Derivado_InSitu",
    tecnico_asignado: "Sara Gutiérrez",
    fecha_programada: programadaEn(0, 9),
    franja_horaria: "09:00 - 11:00",
    observacion_estado: "Visita confirmada · lleva repuesto de pantalla",
  },
  {
    id_cita: 902,
    id_ticket: 1036,
    pin: "H7W6YD",
    asunto: "Servidor de archivos con alta latencia en disco",
    sucursal: "Oficina Central",
    estado_ticket: "En_Espera_Repuesto",
    tecnico_asignado: "Carlos Mendoza",
    fecha_programada: programadaEn(3, 14),
    franja_horaria: "14:00 - 16:00",
    observacion_estado: "A la espera del disco SAS del proveedor",
  },
  {
    // Ticket ya fuera de la cola remota (derivado y en manos de campo)
    id_cita: 903,
    id_ticket: 1030,
    pin: "M4P8VF",
    asunto: "Punto de red sin conectividad en piso 3",
    sucursal: "Sede San Isidro",
    estado_ticket: "Derivado_InSitu",
    tecnico_asignado: "Rodrigo Alarcón",
    fecha_programada: programadaEn(0, 15),
    franja_horaria: "15:00 - 17:00",
    observacion_estado: "Visita programada · requiere cableado",
  },
];

// Mock data de "Flujo semanal" (asignados vs. cerrados por día)
const flujoDias: FlujoDiarioItem[] = [
  { dia: "Lun", asignados: 12, cerrados: 9 },
  { dia: "Mar", asignados: 15, cerrados: 11 },
  { dia: "Mié", asignados: 14, cerrados: 13 },
  { dia: "Jue", asignados: 10, cerrados: 12 },
  { dia: "Vie", asignados: 18, cerrados: 15 },
  { dia: "Sáb", asignados: 5, cerrados: 6 },
  { dia: "Dom", asignados: 2, cerrados: 3 },
];

const DERIVADOS_SEMANA = 6;

export const soporteDashboardMockData: SoporteDashboardData = {
  // Los KPIs se derivan de la cola de trabajo para que siempre cuadren con los ítems mostrados
  kpis: {
    tickets_abiertos: colaTrabajo.filter((t) => esTicketAbierto(t.estado))
      .length,
    en_espera: colaTrabajo.filter((t) => esTicketEnEspera(t.estado)).length,
    en_chat_activo: chatsActivos.length,
    derivados_semana: DERIVADOS_SEMANA,
  },
  cola_trabajo: colaTrabajo,
  chats_activos: chatsActivos,
  derivaciones_insitu: derivacionesInSitu,
  flujo_semanal: {
    resumen: {
      asignados: flujoDias.reduce((total, d) => total + d.asignados, 0),
      cerrados: flujoDias.reduce((total, d) => total + d.cerrados, 0),
      derivados: DERIVADOS_SEMANA,
    },
    dias: flujoDias,
  },
};
