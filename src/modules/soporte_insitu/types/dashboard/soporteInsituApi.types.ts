// Contrato del backend para el Dashboard de SOPORTE_INSITU.
// Endpoints bajo `/dashboard/soporte-insitu` (JWT + rol SOPORTE_INSITU).
// Estos tipos reflejan la respuesta tal cual (camelCase); las estructuras que consumen las
// tarjetas viven en `insituDashboard.types.ts` y se obtienen con los adaptadores de
// `utils/insituDashboard.helpers.ts`.
//
// Los estados llegan como `string` (claves del enum de Prisma, Ej: "En_Camino") y se normalizan
// en los adaptadores, de modo que un estado nuevo del backend no rompa la UI.

// GET /dashboard/soporte-insitu/kpis
export interface SoporteInsituKpisApi {
  citasHoy: number;
  enCamino: number;
  completadasEstaSemana: number;
}

// GET /dashboard/soporte-insitu/cola-trabajo?queueLimit=10 (1..50)
export interface SoporteInsituColaCitaApi {
  idCita: number;
  idTicket: number;
  pin: string;
  asunto: string;
  estadoTicket: string; // Enum de Prisma (Ej: "Derivado_InSitu")
  estadoCita: string; // Enum de Prisma (Ej: "En_Camino")
  fechaProgramada: string; // YYYY-MM-DD (fecha calendario, sin hora)
  franjaHoraria: string; // Ej: "08:00 - 10:00"
  sucursalNombre: string;
  sucursalDireccion: string;
  clienteNombre: string;
  equipoCodigo: string;
  equipoModelo: string;
  observaciones?: string | null;
}

// Día del flujo de citas (GET /dashboard/soporte-insitu/flujo-citas?days=7)
export interface SoporteInsituFlujoDiaApi {
  fecha: string; // YYYY-MM-DD
  dia: string; // Ej: "Vie"
  asignadas: number;
  completadas: number;
}

// GET /dashboard/soporte-insitu/flujo-citas?days=7 (1..31)
export interface SoporteInsituFlujoSemanalApi {
  asignadasSemana: number;
  completadasSemana: number;
  dias: SoporteInsituFlujoDiaApi[];
}
