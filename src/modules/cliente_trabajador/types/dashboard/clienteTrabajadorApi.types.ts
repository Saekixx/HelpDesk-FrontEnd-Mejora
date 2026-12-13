// Contrato del backend para el Dashboard de CLIENTE_TRABAJADOR.
// Endpoints bajo `/dashboard/cliente-trabajador` (JWT + rol CLIENTE_TRABAJADOR).
// Estos tipos reflejan la respuesta tal cual (camelCase); las estructuras que
// consumen las tarjetas viven en `trabajadorDashboard.types.ts` y se obtienen con
// los adaptadores de `utils/trabajadorDashboard.helpers.ts`.
//
// Los estados llegan como `string` (claves del enum de Prisma, Ej: "En_Progreso") y se
// normalizan en los adaptadores, de modo que un estado nuevo del backend no rompa la UI.

// GET /dashboard/cliente-trabajador/kpis
export interface ClienteTrabajadorKpisApi {
  pendientesAsignacion: number; // Tickets sin técnico (Pendiente)
  enAtencion: number; // Asignado, En_Progreso, Reabierto o En_Espera_Repuesto
  visitaTecnicaEnEspera: number; // Derivado_InSitu
  cerradosTotal: number;
  cerradosEstaSemana: number; // Cerrados desde el lunes de la semana en curso (no es una variación)
  // Contexto básico del trabajador (cabecera del dashboard)
  nombreCompleto?: string | null;
  empresaNombre?: string | null;
  sucursalNombre?: string | null;
  areaNombre?: string | null;
}

// GET /dashboard/cliente-trabajador/tickets-recientes?limit=10 (1..30)
export interface ClienteTicketRecienteApi {
  idTicket: number;
  pin: string;
  asunto: string;
  estado: string;
  equipoNombre: string | null;
  equipoModelo: string | null;
  sucursalNombre: string | null;
  tecnicoRemotoNombre: string | null; // null mientras no tenga técnico remoto
  tecnicoInSituNombre: string | null; // null si el ticket no tiene cita in-situ
  createdAt: string | null;
  updatedAt: string | null;
}

// Cita in-situ vigente del ticket atendido
export interface ClienteCitaActivaApi {
  idCita: number;
  fechaProgramada: string; // YYYY-MM-DD (fecha calendario, sin hora)
  franjaHoraria: string; // Ej: "08:00 - 10:00"
  estadoCita: string; // Ej: "Pendiente", "En_Camino"
  tecnicoInSituNombre: string;
  sucursalNombre: string;
  observaciones: string | null;
}

// GET /dashboard/cliente-trabajador/tecnico-asignado (la respuesta completa puede ser `null`)
export interface ClienteTecnicoAsignadoApi {
  idUsuario: number;
  nombreCompleto: string;
  correo: string | null;
  telefono: string | null;
  ticketPin: string;
  ticketAsunto: string;
  ticketEstado: string;
  citaActiva: ClienteCitaActivaApi | null;
}

// Día de la serie de tickets creados
export interface ClienteVolumenDiaApi {
  fecha: string; // YYYY-MM-DD
  dia: string; // Ej: "Vie"
  creados: number;
}

// GET /dashboard/cliente-trabajador/volumen-tickets?days=7 (1..31)
export interface ClienteVolumenTicketsApi {
  registradosMes: number;
  enAtencionActiva: number;
  cerradosTotal: number;
  dias: ClienteVolumenDiaApi[]; // Del más antiguo al de hoy, un elemento por día
}

export type ClienteAvisoTipoApi =
  "INFO_ADICIONAL" | "VISITA_PROGRAMADA" | "ESPERA_REPUESTO" | "REABIERTO";

// GET /dashboard/cliente-trabajador/avisos
export interface ClienteAvisoImportanteApi {
  id: string; // Identificador estable con formato `<tipo>-<idTicket>` (Ej: "REABIERTO-128")
  tipo: ClienteAvisoTipoApi;
  titulo: string;
  detalle: string;
  pinTicket: string;
  asuntoTicket: string;
  estadoTicket: string;
  soporteNombre: string | null;
  fechaProgramada: string | null; // YYYY-MM-DD; solo en VISITA_PROGRAMADA
}
