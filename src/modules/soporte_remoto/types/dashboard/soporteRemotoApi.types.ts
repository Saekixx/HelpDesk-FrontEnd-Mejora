// Contrato del backend para el Dashboard de SOPORTE_TECNICO (soporte remoto).
// Endpoints bajo `/dashboard/soporte-remoto` (JWT + rol SOPORTE_TECNICO).
// Estos tipos reflejan la respuesta tal cual (camelCase); las estructuras que
// consumen las tarjetas viven en `soporteDashboard.types.ts` y se obtienen con
// los adaptadores de `utils/soporteDashboard.helpers.ts`.

// GET /dashboard/soporte-remoto/kpis
export interface SoporteRemotoKpisApi {
  ticketsAbiertos: number;
  enEspera: number;
  derivadosEstaSemana: number;
}

// GET /dashboard/soporte-remoto/cola-trabajo?queueLimit=10 (1..50)
export interface SoporteColaTicketApi {
  idTicket: number;
  pin: string;
  asunto: string;
  estado: string; // Enum de Prisma (Ej: "En_Progreso"); se normaliza en el adaptador
  clienteNombre: string;
  sucursalNombre: string;
  equipoCodigo: string;
  equipoModelo: string;
  createdAt: string | null;
  updatedAt: string | null;
  contextoEtiqueta?: string | null; // Ej: "Esperando cliente"
}

// GET /dashboard/soporte-remoto/derivaciones-insitu
export interface SoporteDerivacionInSituApi {
  idCita: number;
  idTicket: number;
  pin: string;
  asunto: string;
  sucursalNombre: string;
  estadoTicket: string;
  estadoCita: string;
  tecnicoInSituNombre: string;
  fechaProgramada: string;
  franjaHoraria: string; // Ej: "09:00 - 11:00"
  observaciones?: string | null;
}

// Día del flujo semanal (GET /dashboard/soporte-remoto/flujo-tickets?days=7)
export interface SoporteFlujoDiaApi {
  fecha: string; // Ej: "2026-12-11"
  dia: string; // Ej: "Vie"
  asignados: number;
  cerrados: number;
}

// GET /dashboard/soporte-remoto/flujo-tickets?days=7 (1..31)
export interface SoporteFlujoSemanalApi {
  asignadosSemana: number;
  cerradosSemana: number;
  derivadosInSituTotal: number;
  dias: SoporteFlujoDiaApi[];
}
