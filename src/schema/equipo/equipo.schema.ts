import { z } from "zod";

export const createEquipoSchema = z.object({
  nombre_equipo: z
    .string()
    .trim()
    .min(1, "El tag de activo es obligatorio")
    .max(100, "Máximo 100 caracteres"),
  num_serie: z
    .string()
    .trim()
    .min(1, "El número de serie es obligatorio")
    .max(100, "Máximo 100 caracteres"),
  tipo: z.string().trim().min(1, "El tipo de equipo es obligatorio"),
  marca_modelo: z
    .string()
    .trim()
    .min(1, "La marca y modelo son obligatorios")
    .max(150, "Máximo 150 caracteres"),
  id_cliente: z
    .number({ error: "Debes seleccionar un cliente" })
    .min(1, "Debes seleccionar un cliente"),
  id_sucursal: z
    .number({ error: "Debes seleccionar una sucursal" })
    .min(1, "Debes seleccionar una sucursal"),
  id_area: z
    .number({ error: "Debes seleccionar un área" })
    .min(1, "Debes seleccionar un área"),
  id_trabajador: z.number().nullable().optional(),
});

export type CreateEquipoFormValues = z.infer<typeof createEquipoSchema>;
