import { ApiResponse, NestedPaginatedResponse } from "@/types/api.types";

export type EstadoEquipoApi =
  "Activo" | "En_Almacen" | "En_Mantenimiento" | "Retirado" | string;

export type AsignacionEquipoApi = "Asignados" | "Sin Asignar" | string;

export interface EquipoClienteRel {
  id_cliente: number;
  nombre_principal: string;
}

export interface EquipoSucursalRel {
  id_sucursal: number;
  nombre_sucursal: string;
}

export interface EquipoAreaRel {
  id_area: number;
  nombre_area: string;
}

export interface EquipoTrabajadorRel {
  id_usuario: number;
  nombre: string;
  apellido: string;
  correo: string;
}

export interface EquipoBackendItem {
  id_equipo: number;
  tipo: string;
  marca: string;
  nombre_equipo: string;
  num_serie: string;
  ult_revision?: string | null;
  rev_programada?: string | null;
  id_trabajador?: number | null;
  id_cliente: number;
  id_sucursal: number;
  id_area: number;
  is_active: boolean;
  createdAt?: string;
  updatedAt?: string;
  estado: EstadoEquipoApi;
  cliente?: EquipoClienteRel | null;
  sucursal?: EquipoSucursalRel | null;
  area?: EquipoAreaRel | null;
  trabajador?: EquipoTrabajadorRel | null;
}

// Modelo de presentación (view-model) usado por la tabla de equipos.
// Se mantiene separado de `EquipoBackendItem` porque agrega campos calculados.
export interface EquipoTableItem {
  id_equipo: string;
  tag: string;
  modelo_equipo: string;
  asignado_a: string;
  detalles_asignacion: string;
  is_assigned: boolean;
  estado: "Activo" | "En Almacén" | "En Mantenimiento" | "Baja";
}

export interface GetEquiposParams {
  search?: string;
  id_cliente?: number;
  id_sucursal?: number;
  id_area?: number;
  estado?: EstadoEquipoApi;
  asignacion?: AsignacionEquipoApi;
  page?: number;
  limit?: number;
}

export type EquiposPaginatedResponse =
  NestedPaginatedResponse<EquipoBackendItem>;
export type EquiposApiResponse = ApiResponse<EquiposPaginatedResponse>;

export interface EquipoSucursalDetalle {
  id_sucursal: number;
  nombre_sucursal: string;
  direccion?: string | null;
  encargado?: string | null;
}

export interface EquipoTrabajadorDetalle {
  id_usuario: number;
  nombre: string;
  apellido: string;
  correo: string;
  telefono?: string | null;
}

export interface TecnicoResponsableItem {
  id_usuario: number;
  nombre: string;
  apellido: string;
}

export interface EquipoComponenteHardware {
  id_RH: number;
  id_hardware: number;
  tipo_componente: string;
  marca_modelo: string;
  numero_serie: string;
  proveedor?: string | null;
  url_factura?: string | null;
  salud_smart?: string | null;
  motivo_instalacion?: string | null;
  fecha_instalacion?: string | null;
  tecnico_responsable?: TecnicoResponsableItem | null;
  is_active: boolean;
}

export interface EquipoHardwareDetalle {
  componentes_actuales: EquipoComponenteHardware[];
  historial: EquipoComponenteHardware[];
}

export interface EquipoSoftwareAsignado {
  id_software_equipos: number;
  id_software: number;
  nombre_software: string;
  categoria?: string | null;
  tipo_licencia: string;
  licencia_asignada?: string | null;
  correo_asociado?: string | null;
  password_enc?: string | null;
  fecha_instalacion?: string | null;
  vencimiento?: string | null;
  observaciones?: string | null;
  is_active: boolean;
}

export interface EquipoHojaVida {
  id_equipo: number;
  nombre_equipo: string;
  tipo: string;
  marca_modelo: string;
  estado: string;
  num_serie: string;
  ult_revision?: string | null;
  rev_programada?: string | null;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
  cliente?: EquipoClienteRel | null;
  sucursal?: EquipoSucursalDetalle | null;
  area?: EquipoAreaRel | null;
  trabajador?: EquipoTrabajadorDetalle | null;
  hardware: EquipoHardwareDetalle;
  software: EquipoSoftwareAsignado[];
}
