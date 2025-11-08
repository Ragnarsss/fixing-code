import { api } from "./api";
import type { Building, ApiResponse } from "../types";

/**
 * buildingService - Servicio LIMPIO para edificios
 * El backend devuelve ApiResponse<T> que tiene estructura { success, data, message }
 * Aquí simplemente extraemos .data y devolvemos el tipo limpio
 */
export const buildingService = {
  /**
   * Obtener todos los edificios
   * Backend: GET /buildings -> ApiResponse<Building[]>
   */
  async getAllBuildings(): Promise<Building[]> {
    try {
      const response = await api.get<ApiResponse<Building[]>>("/buildings");
      return response.data || [];
    } catch (error) {
      console.error("❌ Error obteniendo edificios:", error);
      throw error;
    }
  },

  /**
   * Crear edificio
   * Backend: POST /buildings -> ApiResponse<Building>
   */
  async createBuilding(buildingData: Partial<Building>): Promise<Building> {
    try {
      const response = await api.post<ApiResponse<Building>>(
        "/buildings",
        buildingData
      );

      if (!response.data) {
        throw new Error("No se recibió el edificio creado");
      }

      return response.data;
    } catch (error) {
      console.error("❌ Error creando edificio:", error);
      throw error;
    }
  },

  /**
   * Actualizar edificio
   * Backend: PUT /buildings/:id -> ApiResponse<Building>
   */
  async updateBuilding(
    id: string | number,
    buildingData: Partial<Building>
  ): Promise<Building> {
    try {
      const response = await api.put<ApiResponse<Building>>(
        `/buildings/${id}`,
        buildingData
      );

      if (!response.data) {
        throw new Error("No se recibió el edificio actualizado");
      }

      return response.data;
    } catch (error) {
      console.error("❌ Error actualizando edificio:", error);
      throw error;
    }
  },

  /**
   * Eliminar edificio
   * Backend: DELETE /buildings/:id -> ApiResponse
   */
  async deleteBuilding(id: string | number): Promise<void> {
    try {
      await api.delete(`/buildings/${id}`);
    } catch (error) {
      console.error("❌ Error eliminando edificio:", error);
      throw error;
    }
  },
};
