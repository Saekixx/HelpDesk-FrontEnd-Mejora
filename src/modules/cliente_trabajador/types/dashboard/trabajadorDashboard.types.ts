// Estado real de un ticket, alineado con el enum de Prisma (backend).
// Se define localmente (igual que en soporte_remoto) para no acoplar módulos entre sí.
// Distinto de `TicketEstadoType` (@/types/ticket), que usa etiquetas visuales con espacios.
export type TicketEstado =
  | "Pendiente"
  | "Asignado"
  | "En_Progreso"
  | "Derivado_InSitu"
  | "En_Espera_Repuesto"
  | "Reabierto"
  | "Cerrado";

// Días de la semana usados en el volumen semanal (mismo formato que el dashboard de administrador)
export type DiaSemana = "Lun" | "Mar" | "Mié" | "Jue" | "Vie" | "Sáb" | "Dom";

// Configuración visual de un estado de ticket (etiqueta + clases Tailwind)
export interface ConfigEstadoTicketTrabajador {
  etiqueta: string; // Etiqueta legible en español (Ej: "En progreso")
  fondo: string; // Clase de fondo del badge (Ej: "bg-blue-50")
  texto: string; // Clase de color de texto del badge (Ej: "text-blue-700")
  borde: string; // Clase de borde del badge (Ej: "border-blue-200")
  barra: string; // Clase de color de la barra de progreso (Ej: "bg-blue-500")
}

// Contexto del trabajador autenticado (cabecera del dashboard)
export interface TrabajadorPerfilContexto {
  nombre_completo: string; // Ej: "María Torres"
  empresa: string; // Ej: "Distribuidora Andina SAC"
  sucursal: string; // Ej: "Sede Lima Norte"
  area: string; // Ej: "Administración"
}

// KPIs superiores del dashboard
export interface TrabajadorKpis {
  pendientes_asignacion: number; // Tickets que esperan técnico (pendiente o reabierto)
  en_atencion: number; // Tickets siendo atendidos (asignado o en progreso)
  visita_o_espera: number; // Tickets derivados in-situ o en espera de repuesto
  cerrados: number; // Tickets cerrados
  cerrados_semana_delta: number; // Variación de cerrados vs. la semana anterior (puede ser negativa)
}

// Grupo de KPI al que pertenece un estado de ticket (todas las claves de `TrabajadorKpis` que son conteos)
export type GrupoKpiTrabajador = Exclude<
  keyof TrabajadorKpis,
  "cerrados_semana_delta"
>;

// Ítem de "Mis tickets recientes"
export interface TicketRecienteItem {
  id_ticket: number;
  pin: string; // PIN de 6 caracteres (Ej: "K7A2P9")
  asunto: string;
  estado: TicketEstado;
  equipo_codigo: string; // Ej: "IMP-ADM-03"
  equipo_modelo: string; // Ej: "HP LaserJet Pro M404dn"
  sucursal: string;
  fecha_creacion: string; // ISO string
  tecnico_nombre: string; // Técnico remoto; "Sin asignar" si aún no tiene uno
  tecnico_insitu_nombre?: string; // Solo si el ticket fue derivado a soporte in-situ
}

// Visita técnica programada para un ticket derivado in-situ
export interface VisitaInSituInfo {
  id_cita: number;
  fecha_etiqueta: string; // Ej: "Mañana"
  franja_horaria: string; // Ej: "09:00 - 11:00"
  sucursal: string;
  descripcion: string;
  tecnico_nombre: string; // Ej: "Tec. Sara G."
  estado_badge: string; // Ej: "Confirmada"
}

// Técnico asignado al ticket destacado en el dashboard
export interface TecnicoAsignadoInfo {
  id_ticket: number;
  pin: string;
  asunto_ticket: string;
  nombre_completo: string;
  rol_etiqueta: string; // Ej: "SOPORTE TÉCNICO"
  en_linea: boolean;
  visita_insitu?: VisitaInSituInfo;
}

// Aviso importante que requiere atención del trabajador
export interface AvisoImportanteItem {
  id_aviso: number;
  id_ticket: number;
  pin: string;
  titulo: string; // Ej: "Visita técnica confirmada"
  subtitulo_ticket: string; // Asunto del ticket relacionado
  estado: TicketEstado;
  soporte_nombre: string;
  accion_texto: string; // Ej: "Ver cita"
}

// Punto del gráfico de volumen diario
export interface VolumenDiaItem {
  dia: DiaSemana;
  creados: number;
}

// Volumen de tickets: totales + detalle por día de la semana
export interface VolumenSemanal {
  creados_semana: number;
  registrados_mes: number;
  en_atencion_activa: number;
  cerrados_total: number;
  dias: VolumenDiaItem[];
}

// Objeto raíz que consume el DashboardPage de CLIENTE_TRABAJADOR
export interface TrabajadorDashboardData {
  perfil: TrabajadorPerfilContexto;
  kpis: TrabajadorKpis;
  tickets_recientes: TicketRecienteItem[];
  tecnico_asignado: TecnicoAsignadoInfo;
  avisos: AvisoImportanteItem[];
  volumen_semanal: VolumenSemanal;
}
