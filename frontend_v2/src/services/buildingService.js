// services/buildingService.js
import { api } from "./api";

/**
 * Building Service - Capa de comunicación con el backend
 *
 * RESPONSABILIDAD:
 * - Llamadas HTTP simples al backend
 * - El interceptor de Axios maneja el formato de respuesta
 * - Los contextos manejan la lógica de negocio y transformación
 */
export const buildingService = {
  // ✅ Obtener todos los edificios (con salas incluidas)
  getAllBuildings: () => api.get("/buildings"),

  // ✅ Operaciones CRUD
  createBuilding: (buildingData) => api.post("/buildings", buildingData),
  updateBuilding: (id, buildingData) =>
    api.put(`/buildings/${id}`, buildingData),
  deleteBuilding: (id) => api.delete(`/buildings/${id}`),

  // ✅ Operaciones especiales
  syncWithGeoServer: (geoServerData) =>
    api.post("/buildings/sync", geoServerData),
  checkHealth: () => api.get("/health"),
};
