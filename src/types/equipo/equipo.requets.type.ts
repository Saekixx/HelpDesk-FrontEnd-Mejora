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

export interface MontarComponenteStockDTO {
  id_hardware: number;
  fecha_instalacion?: string;
  observaciones?: string;
}

export interface RegistrarInstalarComponenteDTO {
  tipo_componente: string;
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
  tipo_componente: string;
  marca_modelo: string;
  numero_serie: string;
  proveedor?: string;
  fecha_compra?: string;
  url_factura?: string;
  fecha_reemplazo?: string;
  observaciones?: string;
}
