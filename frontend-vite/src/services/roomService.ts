import { api } from "./api";
import type { Room, ApiResponse } from "../types";

export const roomService = {
  async createRooms(roomsData: Partial<Room>[]): Promise<ApiResponse<Room[]>> {
    try {
      console.log("📤 Enviando salas al backend:", roomsData);
      const response = await api.post<ApiResponse<Room[]>>("/rooms", roomsData);
      console.log("✅ Salas guardadas:", response);
      return response;
    } catch (error) {
      console.error("❌ Error en roomService.createRooms:", error);
      throw error;
    }
  },

  async getRoomsByBuilding(
    buildingId: string | number
  ): Promise<ApiResponse<Room[]>> {
    try {
      const response = await api.get<ApiResponse<Room[]>>(
        `/rooms/building/${buildingId}`
      );
      return response;
    } catch (error) {
      console.error("Error obteniendo salas:", error);
      throw error;
    }
  },

  async updateRoom(
    roomId: string | number,
    roomData: Partial<Room>
  ): Promise<ApiResponse<Room>> {
    try {
      console.log("✏️ Actualizando sala:", roomId, roomData);
      const response = await api.put<ApiResponse<Room>>(
        `/rooms/${roomId}`,
        roomData
      );
      console.log("✅ Sala actualizada:", response);
      return response;
    } catch (error) {
      console.error("Error actualizando sala:", error);
      throw error;
    }
  },

  async deleteRoom(roomId: string | number): Promise<ApiResponse> {
    try {
      console.log("🗑️ Enviando solicitud para eliminar sala ID:", roomId);
      const response = await api.delete<ApiResponse>(`/rooms/${roomId}`);
      console.log("✅ Sala eliminada del backend:", response);
      return response;
    } catch (error) {
      console.error("❌ Error eliminando sala:", error);
      throw error;
    }
  },
};
