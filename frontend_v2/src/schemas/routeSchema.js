// schemas/routeSchema.js
import { z } from "zod";

/**
 * ✅ SCHEMA DE VALIDACIÓN PARA RUTAS CON ZOD
 */

// Schema para un punto de ruta
export const routePointSchema = z.object({
  orden: z.number().int().positive(),
  tipo_punto: z.enum(["inicio", "fin", "intermedio"]),
  descripcion: z.string().optional(),
  nombre_punto: z.string().min(1, "Nombre del punto requerido"),
  coordenadas: z.object({
    type: z.literal("Point"),
    coordinates: z.tuple([
      z.number().min(-180).max(180), // lng
      z.number().min(-90).max(90), // lat
    ]),
  }),
  es_nodo_existente: z.boolean().optional(),
  id_punto_existente: z.number().optional(),
});

// Schema para geometría de ruta
export const routeGeometrySchema = z.object({
  type: z.literal("LineString"),
  coordinates: z
    .array(
      z.tuple([
        z.number().min(-180).max(180), // lng
        z.number().min(-90).max(90), // lat
      ])
    )
    .min(2, "La ruta debe tener al menos 2 puntos"),
});

// Schema principal de ruta
export const routeSchema = z
  .object({
    nombre: z
      .string()
      .min(3, "El nombre debe tener al menos 3 caracteres")
      .max(100, "El nombre no puede exceder 100 caracteres")
      .trim()
      .optional()
      .or(z.literal("")),

    tipo: z.string().min(1, "El tipo de ruta es requerido"),

    distancia: z
      .number()
      .positive("La distancia debe ser mayor a 0")
      .max(10000, "La distancia no puede exceder 10km")
      .optional()
      .or(z.literal(0)),

    tiempo_estimado: z.number().int().nonnegative().optional().or(z.literal(0)),

    geometria: routeGeometrySchema.optional().nullable(),

    puntos_ruta: z
      .array(routePointSchema)
      .min(2, "Se necesitan al menos 2 puntos para crear una ruta")
      .max(50, "Una ruta no puede tener más de 50 puntos"),
  })
  .refine(
    (data) => {
      // Si no hay geometría pero hay puntos, es válido (se generará)
      if (!data.geometria && data.puntos_ruta.length >= 2) {
        return true;
      }
      // Si hay geometría, validar que tenga el mismo número de puntos
      if (data.geometria && data.puntos_ruta.length > 0) {
        return data.geometria.coordinates.length === data.puntos_ruta.length;
      }
      return true;
    },
    {
      message: "La geometría debe coincidir con el número de puntos",
      path: ["geometria"],
    }
  );

// Schema para validación al agregar punto (más simple)
export const routePointAddSchema = z.object({
  lat: z.number().min(-90, "Latitud inválida").max(90, "Latitud inválida"),
  lng: z.number().min(-180, "Longitud inválida").max(180, "Longitud inválida"),
  nombre: z.string().min(1, "Nombre requerido"),
});

// Schema para edición
export const routeUpdateSchema = routeSchema.partial().extend({
  id: z.number().or(z.string()),
});
