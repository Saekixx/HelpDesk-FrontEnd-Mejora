export interface SoporteInsituKpisApi {
  citasHoy: number;
  enCamino: number;
  completadasEstaSemana: number;
}

export interface SoporteInsituColaCitaApi {
  idCita: number;
  idTicket: number;
  pin: string;
  asunto: string;
  estadoTicket: string;
  estadoCita: string;
  fechaProgramada: string;
  franjaHoraria: string;
  sucursalNombre: string;
  sucursalDireccion: string;
  clienteNombre: string;
  equipoCodigo: string;
  equipoModelo: string;
  observaciones?: string;
}

export interface SoporteInsituFlujoDiaApi {
  fecha: string;
  dia: string;
  asignadas: number;
  completadas: number;
}

export interface SoporteInsituFlujoSemanalApi {
  asignadasSemana: number;
  completadasSemana: number;
  dias: SoporteInsituFlujoDiaApi[];
}
