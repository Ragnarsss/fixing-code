import { createContext, useState, useCallback } from "react";
import { roomService } from "../services/roomService";

const RoomsContext = createContext(null);

export const RoomsProvider = ({ children }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // ✅ CREAR SALAS (una o múltiples)
  const createRooms = useCallback(async (roomsData) => {
    setLoading(true);
    setError(null);

    try {
      console.log("➕ Creando salas...", roomsData);
      const response = await roomService.createRooms(roomsData);
      console.log("✅ Salas creadas exitosamente");
      return response;
    } catch (err) {
      const errorMessage = err.message || "Error creando salas";
      console.error("❌ Error en RoomsContext.createRooms:", errorMessage);
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // ✅ ACTUALIZAR SALA
  const updateRoom = useCallback(async (roomId, roomData) => {
    setLoading(true);
    setError(null);

    try {
      console.log(`✏️ Actualizando sala ${roomId}...`);
      const response = await roomService.updateRoom(roomId, roomData);
      console.log("✅ Sala actualizada");
      return response;
    } catch (err) {
      const errorMessage = err.message || "Error actualizando sala";
      console.error("❌ Error en RoomsContext.updateRoom:", errorMessage);
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // ✅ ELIMINAR SALA
  const deleteRoom = useCallback(async (roomId) => {
    setLoading(true);
    setError(null);

    try {
      console.log(`🗑️ Eliminando sala ${roomId}...`);
      const response = await roomService.deleteRoom(roomId);
      console.log("✅ Sala eliminada");
      return response;
    } catch (err) {
      const errorMessage = err.message || "Error eliminando sala";
      console.error("❌ Error en RoomsContext.deleteRoom:", errorMessage);
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // ✅ OBTENER SALAS POR EDIFICIO
  const getRoomsByBuilding = useCallback(async (buildingId) => {
    setLoading(true);
    setError(null);

    try {
      console.log(`🔍 Obteniendo salas del edificio ${buildingId}...`);
      const response = await roomService.getRoomsByBuilding(buildingId);
      console.log("✅ Salas obtenidas");
      return response;
    } catch (err) {
      const errorMessage = err.message || "Error obteniendo salas";
      console.error(
        "❌ Error en RoomsContext.getRoomsByBuilding:",
        errorMessage
      );
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const contextValue = {
    // Estado
    loading,
    error,

    // Acciones CRUD
    createRooms,
    updateRoom,
    deleteRoom,
    getRoomsByBuilding,
  };

  return (
    <RoomsContext.Provider value={contextValue}>
      {children}
    </RoomsContext.Provider>
  );
};

export default RoomsContext;
