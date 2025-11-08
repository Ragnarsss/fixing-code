import { api } from "./api";

/**
 * Room Service - Capa de comunicación con el backend
 *
 * RESPONSABILIDAD:
 * - Llamadas HTTP simples al backend
 * - El interceptor de Axios maneja el formato de respuesta
 * - Los contextos manejan la lógica de negocio y transformación
 */
export const roomService = {
  // ✅ Operaciones CRUD
  createRooms: (roomsData) => api.post("/rooms", roomsData),
  getRoomsByBuilding: (buildingId) => api.get(`/rooms/building/${buildingId}`),
  updateRoom: (roomId, roomData) => api.put(`/rooms/${roomId}`, roomData),
  deleteRoom: (roomId) => api.delete(`/rooms/${roomId}`),
};
