// schemas/buildingSchema.js
import { z } from "zod";

/**
 * ✅ SCHEMA DE VALIDACIÓN PARA EDIFICIOS CON ZOD
 *
 * Validaciones profesionales y declarativas
 */
export const buildingSchema = z.object({
  nombre: z
    .string()
    .min(1, "El nombre del edificio es requerido")
    .min(3, "El nombre debe tener al menos 3 caracteres")
    .max(100, "El nombre no puede exceder 100 caracteres")
    .trim(),

  descripcion: z
    .string()
    .max(500, "La descripción no puede exceder 500 caracteres")
    .trim()
    .optional()
    .or(z.literal("")),

  lat: z
    .string()
    .min(1, "La latitud es requerida")
    .refine(
      (val) => !isNaN(parseFloat(val)),
      "La latitud debe ser un número válido"
    )
    .refine((val) => {
      const num = parseFloat(val);
      return num >= -90 && num <= 90;
    }, "La latitud debe estar entre -90 y 90")
    .refine((val) => {
      const num = parseFloat(val);
      return num >= -30.0 && num <= -29.9;
    }, "La latitud está fuera del área de UCN Coquimbo"),

  lng: z
    .string()
    .min(1, "La longitud es requerida")
    .refine(
      (val) => !isNaN(parseFloat(val)),
      "La longitud debe ser un número válido"
    )
    .refine((val) => {
      const num = parseFloat(val);
      return num >= -180 && num <= 180;
    }, "La longitud debe estar entre -180 y 180")
    .refine((val) => {
      const num = parseFloat(val);
      return num >= -71.4 && num <= -71.3;
    }, "La longitud está fuera del área de UCN Coquimbo"),

  tipo: z.string().min(1, "El tipo de edificio es requerido"),

  estado: z.string().min(1, "El estado es requerido"),
});

// Schema para edición (todos opcionales excepto ID)
export const buildingUpdateSchema = buildingSchema.partial().extend({
  id: z.number().or(z.string()),
});
