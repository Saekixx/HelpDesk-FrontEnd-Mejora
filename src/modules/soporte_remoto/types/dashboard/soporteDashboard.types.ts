// Estado real de un ticket, alineado con el enum de Prisma (backend).
// Distinto de `TicketEstadoType` (@/types/ticket), que usa etiquetas visuales con espacios.
export type TicketEstado =
  | "Pendiente"
  | "Asignado"
  | "En_Progreso"
  | "Derivado_InSitu"
  | "En_Espera_Repuesto"
  | "Reabierto"
  | "Cerrado";

// Días de la semana usados en el flujo semanal (mismo formato que el dashboard de administrador)
export type DiaSemana = "Lun" | "Mar" | "Mié" | "Jue" | "Vie" | "Sáb" | "Dom";

// Configuración visual de un estado de ticket (etiqueta + clases Tailwind)
export interface ConfigEstadoTicket {
  etiqueta: string; // Etiqueta legible en español (Ej: "En progreso")
  fondo: string; // Clase de fondo del badge (Ej: "bg-blue-50")
  texto: string; // Clase de color de texto del badge (Ej: "text-blue-700")
  borde: string; // Clase de borde del badge (Ej: "border-blue-200")
  barra: string; // Clase de color de la barra de progreso (Ej: "bg-blue-500")
}

// KPIs superiores del dashboard
export interface SoporteKpis {
  tickets_abiertos: number; // Tickets abiertos asignados al técnico
  en_espera: number; // Tickets en espera (cliente o repuesto)
  en_chat_activo: number; // Tickets con una conversación de chat activa
  derivados_semana: number; // Tickets derivados a soporte in-situ durante la semana
}

// Ítem de la cola de trabajo
export interface TicketColaItem {
  id_ticket: number;
  pin: string; // PIN de 6 caracteres (Ej: "A82KD9")
  asunto: string;
  estado: TicketEstado;
  cliente: string; // Empresa solicitante
  sucursal: string;
  equipo: {
    codigo: string; // Ej: "LT-BAN-12"
    modelo: string; // Ej: "Dell Latitude 5440"
  };
  fecha_asignacion: string; // ISO string
  nota_estado?: string; // Ej: "Asignación automática", "Esperando cliente"
}

// Conversación de chat activa vinculada a un ticket
export interface ChatActivoItem {
  id_chat: number;
  id_ticket: number;
  pin: string;
  cliente_nombre: string;
  empresa: string;
  ultimo_mensaje: string;
  fecha_mensaje: string; // ISO string
  no_leidos: number; // Mensajes sin leer
  estado_ticket?: TicketEstado;
}

// Derivación a soporte in-situ (cita programada)
export interface DerivacionInSituItem {
  id_cita: number;
  id_ticket: number;
  pin: string;
  asunto: string;
  sucursal: string;
  estado_ticket: TicketEstado;
  tecnico_asignado: string; // Técnico in-situ responsable de la visita
  fecha_programada: string; // ISO string
  franja_horaria: string; // Ej: "09:00 - 11:00"
  observacion_estado: string; // Ej: "Visita confirmada", "Pendiente de repuesto"
}

// Punto del gráfico de flujo diario
export interface FlujoDiarioItem {
  dia: DiaSemana;
  fecha?: string; // Fecha calendario del punto (Ej: "2026-12-11"); útil cuando se piden más de 7 días
  asignados: number;
  cerrados: number;
}

// Flujo semanal: totales de la semana + detalle por día
export interface FlujoSemanal {
  resumen: {
    asignados: number;
    cerrados: number;
    derivados: number;
  };
  dias: FlujoDiarioItem[];
}

// Objeto raíz que consume el DashboardPage de SOPORTE_TECNICO
export interface SoporteDashboardData {
  kpis: SoporteKpis;
  cola_trabajo: TicketColaItem[];
  chats_activos: ChatActivoItem[];
  derivaciones_insitu: DerivacionInSituItem[];
  flujo_semanal: FlujoSemanal;
}
