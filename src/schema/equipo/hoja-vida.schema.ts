import { z } from "zod";

export const TIPOS_COMPONENTE_OPTIONS = [
  { label: "Memoria RAM", value: "MEMORIA_RAM" },
  { label: "Almacenamiento SSD", value: "ALMACENAMIENTO_SSD" },
  { label: "Almacenamiento HDD", value: "ALMACENAMIENTO_HDD" },
  { label: "Fuente de Poder", value: "FUENTE_PODER" },
  { label: "Procesador", value: "PROCESADOR" },
  { label: "Tarjeta Gráfica", value: "TARJETA_GRAFICA" },
  { label: "Placa Base", value: "PLACA_BASE" },
] as const;

export const ESTADOS_LIBERACION_COMPONENTE_OPTIONS = [
  { label: "Disponible (Stock Central)", value: "DISPONIBLE" },
  { label: "En Mantenimiento / Revisión", value: "EN_MANTENIMIENTO" },
  { label: "Baja / Descarte Definitivo", value: "BAJA" },
] as const;

export const TIPOS_LICENCIA_OPTIONS = [
  { label: "Monousuario OEM", value: "Monousuario_OEM" },
  { label: "Pool Limitado", value: "Pool_Limitado" },
  { label: "Corporativa Flotante", value: "Corporativa_Flotante" },
  { label: "Empresarial Ilimitada", value: "Empresarial_Ilimitada" },
] as const;

// --- HARDWARE: LIBERAR COMPONENTE INSTALADO ---
export const liberarComponenteHardwareSchema = z.object({
  estado: z.string().min(1, "Selecciona el estado de destino"),
  motivo: z
    .string()
    .trim()
    .min(5, "El motivo es obligatorio (mínimo 5 caracteres)")
    .max(500, "Máximo 500 caracteres"),
});

export type LiberarComponenteHardwareFormValues = z.infer<
  typeof liberarComponenteHardwareSchema
>;

// --- HARDWARE: REGISTRAR E INSTALAR ---
export const registrarInstalarComponenteSchema = z.object({
  tipo_componente: z.string().trim().min(1, "Selecciona el tipo de componente"),
  marca_modelo: z
    .string()
    .trim()
    .min(1, "La marca y modelo son obligatorios")
    .max(150, "Máximo 150 caracteres"),
  numero_serie: z
    .string()
    .trim()
    .min(1, "El número de serie es obligatorio")
    .max(120, "Máximo 120 caracteres"),
  proveedor: z.string().trim().max(150, "Máximo 150 caracteres").optional(),
  fecha_compra: z.string().trim().optional(),
  url_factura: z.string().trim().max(255, "Máximo 255 caracteres").optional(),
  fecha_instalacion: z.string().trim().optional(),
  observaciones: z.string().trim().max(400, "Máximo 400 caracteres").optional(),
});

export type RegistrarInstalarComponenteFormValues = z.infer<
  typeof registrarInstalarComponenteSchema
>;

// --- HARDWARE: REGISTRAR Y REEMPLAZAR ---
export const registrarReemplazarComponenteSchema = z.object({
  tipo_componente: z.string().trim().min(1, "Selecciona el tipo de componente"),
  marca_modelo: z
    .string()
    .trim()
    .min(1, "La marca y modelo son obligatorios")
    .max(150, "Máximo 150 caracteres"),
  numero_serie: z
    .string()
    .trim()
    .min(1, "El número de serie es obligatorio")
    .max(120, "Máximo 120 caracteres"),
  proveedor: z.string().trim().max(150, "Máximo 150 caracteres").optional(),
  fecha_compra: z.string().trim().optional(),
  url_factura: z.string().trim().max(255, "Máximo 255 caracteres").optional(),
  fecha_reemplazo: z.string().trim().optional(),
  observaciones: z.string().trim().max(400, "Máximo 400 caracteres").optional(),
});

export type RegistrarReemplazarComponenteFormValues = z.infer<
  typeof registrarReemplazarComponenteSchema
>;

// --- SOFTWARE: REGISTRAR Y ASIGNAR ---
export const registrarAsignarSoftwareSchema = z.object({
  nombre_software: z
    .string()
    .trim()
    .min(1, "El nombre del software es obligatorio")
    .max(150, "Máximo 150 caracteres"),
  proveedor: z.string().trim().max(150, "Máximo 150 caracteres").optional(),
  licencia_especifica: z
    .string()
    .trim()
    .min(1, "La licencia / clave es obligatoria")
    .max(200, "Máximo 200 caracteres"),
  correo_asociado: z
    .string()
    .trim()
    .email("Ingresa un correo válido")
    .optional()
    .or(z.literal("")),
  password_enc: z.string().max(64, "Máximo 64 caracteres").optional(),
  url_factura: z.string().trim().max(255, "Máximo 255 caracteres").optional(),
  fecha_instalacion: z.string().trim().optional(),
  fecha_vencimiento: z.string().trim().optional(),
  observaciones: z.string().trim().max(400, "Máximo 400 caracteres").optional(),
});

export type RegistrarAsignarSoftwareFormValues = z.infer<
  typeof registrarAsignarSoftwareSchema
>;

// --- SOFTWARE: REGISTRAR Y REEMPLAZAR ---
export const registrarReemplazarSoftwareSchema = z.object({
  nombre_software: z
    .string()
    .trim()
    .min(1, "El nombre del software es obligatorio")
    .max(150, "Máximo 150 caracteres"),
  categoria: z.string().trim().max(100, "Máximo 100 caracteres").optional(),
  tipo_licencia: z.string().trim().optional(),
  proveedor: z.string().trim().max(150, "Máximo 150 caracteres").optional(),
  licencia_especifica: z
    .string()
    .trim()
    .min(1, "La licencia / clave es obligatoria")
    .max(200, "Máximo 200 caracteres"),
  correo_asociado: z
    .string()
    .trim()
    .email("Ingresa un correo válido")
    .optional()
    .or(z.literal("")),
  password_enc: z.string().max(64, "Máximo 64 caracteres").optional(),
  fecha_instalacion: z.string().trim().optional(),
  fecha_vencimiento: z.string().trim().optional(),
  motivo_cambio: z.string().trim().max(400, "Máximo 400 caracteres").optional(),
});

export type RegistrarReemplazarSoftwareFormValues = z.infer<
  typeof registrarReemplazarSoftwareSchema
>;
