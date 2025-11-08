import { api } from "./api";

/**
 * Route Service - Capa de comunicación con el backend
 *
 * RESPONSABILIDAD:
 * - Llamadas HTTP simples al backend
 * - El interceptor de Axios maneja el formato de respuesta
 * - Los contextos manejan la lógica de negocio y transformación
 */
export const routeService = {
  // ✅ Obtener todas las rutas
  getAllRoutes: () => api.get("/routes"),

  // ✅ Operaciones CRUD
  createRoute: (routeData) => api.post("/routes", routeData),
  updateRoute: (routeId, routeData) => api.put(`/routes/${routeId}`, routeData),
  deleteRoute: (routeId) => api.delete(`/routes/${routeId}`),

  // ✅ Operaciones especiales
  calculateRoute: (origen, destino, tipo_ruta = "peatonal") =>
    api.post("/routes/calculate", { origen, destino, tipo_ruta }),
};
