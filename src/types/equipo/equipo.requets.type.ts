import { TipoComponenteApi } from "@/types/hardware/hardware.types";
import { TipoLicenciaApi } from "@/types/software/software.type";

export interface CreateEquipoDTO {
  nombre_equipo: string;
  num_serie: string;
  tipo: string;
  marca_modelo: string;
  id_cliente: number;
  id_sucursal: number;
  id_area: number;
  id_trabajador?: number | null;
}

export interface AssignEquipoDTO {
  id_trabajador: number;
  observaciones?: string;
}

// --- HARDWARE EN EQUIPO ---

export interface MontarComponenteStockDTO {
  id_hardware: number;
  fecha_instalacion?: string;
  observaciones?: string;
}

export interface RegistrarInstalarComponenteDTO {
  tipo_componente: TipoComponenteApi;
  marca_modelo: string;
  numero_serie: string;
  proveedor?: string;
  fecha_compra?: string;
  url_factura?: string;
  fecha_instalacion?: string;
  observaciones?: string;
}

export interface ReemplazarComponenteStockDTO {
  id_hardware_nuevo: number;
  fecha_reemplazo?: string;
  observaciones?: string;
}

export interface RegistrarReemplazarComponenteDTO {
  tipo_componente: TipoComponenteApi;
  marca_modelo: string;
  numero_serie: string;
  proveedor?: string;
  fecha_compra?: string;
  url_factura?: string;
  fecha_reemplazo?: string;
  observaciones?: string;
}

// --- SOFTWARE EN EQUIPO ---

export interface AsignarSoftwareStockDTO {
  id_software: number;
  licencia_especifica?: string;
  observaciones?: string;
}

export interface RegistrarAsignarSoftwareDTO {
  nombre_software: string;
  proveedor?: string;
  licencia_especifica?: string;
  correo_asociado?: string;
  password_enc?: string;
  url_factura?: string;
  fecha_instalacion?: string;
  fecha_vencimiento?: string;
  observaciones?: string;
}

export interface ReemplazarSoftwareStockDTO {
  id_software: number;
  licencia_especifica?: string;
  fecha_instalacion?: string;
  motivo_cambio?: string;
}

export interface RegistrarReemplazarSoftwareDTO {
  nombre_software: string;
  categoria?: string;
  tipo_licencia?: TipoLicenciaApi;
  proveedor?: string;
  licencia_especifica?: string;
  correo_asociado?: string;
  password_enc?: string;
  fecha_instalacion?: string;
  fecha_vencimiento?: string;
  motivo_cambio?: string;
}
