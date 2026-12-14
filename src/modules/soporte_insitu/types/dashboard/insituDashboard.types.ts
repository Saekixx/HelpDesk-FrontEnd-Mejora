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

// Estado real de una cita de soporte, alineado con el enum de Prisma (backend).
export type CitaSoporteEstado =
  "Pendiente" | "En_Camino" | "Completada" | "Cancelada" | "Reprogramada";

// Días de la semana usados en el resumen semanal (mismo formato que el resto de dashboards)
export type DiaSemana = "Lun" | "Mar" | "Mié" | "Jue" | "Vie" | "Sáb" | "Dom";

// Tono visual de una alerta de campo
export type TonoAlertaCampo = "ambar" | "naranja" | "esmeralda";

// Configuración visual de un estado de ticket (etiqueta + clases Tailwind)
export interface ConfigEstadoTicketInsitu {
  etiqueta: string; // Etiqueta legible en español (Ej: "En espera de repuesto")
  fondo: string; // Clase de fondo del badge (Ej: "bg-orange-50")
  texto: string; // Clase de color de texto del badge (Ej: "text-orange-700")
  borde: string; // Clase de borde del badge (Ej: "border-orange-300")
}

// Configuración visual de un estado de cita (etiqueta + clases Tailwind)
export interface ConfigEstadoCita {
  etiqueta: string; // Etiqueta legible en español (Ej: "En camino")
  fondo: string; // Clase de fondo del badge (Ej: "bg-sky-50")
  texto: string; // Clase de color de texto del badge (Ej: "text-sky-700")
  borde: string; // Clase de borde del badge (Ej: "border-sky-200")
}

// Perfil del técnico in-situ autenticado
export interface InsituPerfilContexto {
  nombre_completo: string; // Ej: "Sara Gutiérrez"
  zona_principal: string; // Ej: "Zona Norte"
}

// KPIs superiores del dashboard
export interface InsituKpis {
  visitas_programadas_hoy: number; // Citas del día (incluye las ya completadas)
  sucursales_hoy: number; // Sedes distintas a visitar hoy
  ruta_resumen: string; // Ej: "Lima Norte → Hub Callao"
  tickets_derivados_asignados: number; // Tickets derivados asignados al técnico
  derivados_insitu_count: number; // Tickets en estado Derivado_InSitu
  en_espera_repuesto_count: number; // Tickets en estado En_Espera_Repuesto
  citas_completadas_hoy: number;
  completadas_semana_delta: number; // Diferencia de completadas vs. la semana anterior (puede ser negativa)
}

// Visita programada del día ("Mis visitas de hoy")
export interface VisitaHoyItem {
  id_cita: number;
  id_ticket: number;
  pin: string; // PIN de 6 caracteres (Ej: "M4P8VF")
  asunto: string;
  franja_horaria: string; // Ej: "09:00-12:00"
  cliente_nombre: string; // Empresa solicitante
  sucursal_nombre: string;
  zona_nombre: string; // El backend no informa zona: con datos reales llega vacío
  sucursal_direccion?: string; // Dirección de la sucursal (solo con datos del backend)
  equipo_codigo: string; // Ej: "SW-AND-03"
  equipo_modelo: string; // Ej: "Cisco Catalyst 2960"
  estado_cita: CitaSoporteEstado;
  estado_ticket: TicketEstado;
}

// Sede/zona a visitar, orientada a mostrarse en el mapa (sin concepto de "parada")
export interface SedeMapaItem {
  id_sucursal: number;
  nombre_sucursal: string;
  cliente_nombre: string;
  zona_nombre: string;
  direccion: string;
  encargado: string; // Persona de contacto en la sede
  telefono: string;
  latitud: number;
  longitud: number;
  franja_horaria: string; // Rango total de visitas del día en la sede (Ej: "10:30-15:00")
  visitas_count: number; // Visitas programadas hoy en la sede
  tickets_pins: string[]; // PINs de los tickets a atender en la sede
}

// Alerta de campo (repuestos pendientes, nuevas derivaciones, repuestos listos)
export interface AlertaCampoItem {
  id_alerta: number;
  id_ticket: number;
  pin: string;
  titulo: string;
  detalle_equipo: string; // Ej: "SRV-CON-01 · Dell PowerEdge T350"
  estado_badge_texto: string; // Ej: "En espera de repuesto"
  tono: TonoAlertaCampo;
  meta_izquierda: string; // Ej: "Disco SAS 1.2 TB"
  meta_derecha: string; // Ej: "Llega en 2 días"
}

// Punto del gráfico semanal de campo
export interface SemanaCampoDiaItem {
  dia: DiaSemana;
  programadas: number;
  completadas: number;
}

// Resumen semanal de campo: totales + detalle por día
export interface SemanaCampo {
  completadas_semana: number;
  programadas_semana: number;
  // El backend de in-situ no expone este dato: si falta, la tarjeta no muestra el contador
  en_espera_repuesto_semana?: number;
  dias: SemanaCampoDiaItem[];
}

// KPIs que entrega realmente el backend (`/kpis`)
export interface InsituKpisResumen {
  citas_hoy: number;
  en_camino: number;
  completadas_semana: number;
}

// Objeto raíz que consume el DashboardPage de SOPORTE_INSITU
export interface InsituDashboardData {
  perfil: InsituPerfilContexto;
  kpis: InsituKpis;
  visitas_hoy: VisitaHoyItem[];
  sedes_mapa: SedeMapaItem[];
  alertas_campo: AlertaCampoItem[];
  semana_campo: SemanaCampo;
}
