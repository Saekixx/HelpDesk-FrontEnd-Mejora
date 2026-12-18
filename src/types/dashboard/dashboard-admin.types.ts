// Contrato exacto de GET /dashboard/admin
// No agregar campos que el backend no devuelva.

export interface DashboardAdminParams {
  startDate?: string;
  endDate?: string;
  id_cliente?: number;
}

export interface DashboardAdminKpis {
  ticketsEnProgreso: number;
  citasProgramadasHoy: number;
  totalClientes: {
    total: number;
    juridicas: number;
    naturales: number;
  };
  equiposOperativos: {
    operativos: number;
    total: number;
  };
}

export interface DashboardIncidenciaCliente {
  id_cliente: number;
  nombre_cliente: string;
  total_tickets: number;
  porcentaje: number;
}

export interface DashboardVolumenResumen {
  registrados: number;
  resueltos: number;
  tasaCierrePrimerContacto: number;
}

export interface DashboardVolumenDia {
  dia: string;
  creados: number;
  resueltos: number;
}

export interface DashboardVolumenRequerimientos {
  resumen: DashboardVolumenResumen;
  historialSemanal: DashboardVolumenDia[];
}

export interface DashboardAlertaLicencia {
  id_software: number;
  nombre_software: string;
  dias_para_vencer: number;
  puestos_asignados: number;
  estado_alerta: string;
}

export interface DashboardAdminData {
  kpis: DashboardAdminKpis;
  incidenciasPorCliente: DashboardIncidenciaCliente[];
  /**
   * El backend todavía no expone el detalle tipado de las citas.
   * Se mantiene como `unknown[]` para no inventar campos.
   */
  citasHoy: unknown[];
  volumenRequerimientos: DashboardVolumenRequerimientos;
  alertasLicencias: DashboardAlertaLicencia[];
}
