// hooks/useMapContext.js
import { useContext } from "react";
import { MapContext } from "../contexts/MapContext";

/**
 * ✅ HOOK PERSONALIZADO PARA CONSUMIR MAP CONTEXT
 *
 * Permite acceder al contexto del mapa desde cualquier componente
 * dentro del MapProvider.
 *
 * @throws {Error} Si se usa fuera del MapProvider
 * @returns {Object} Context del mapa con state y métodos
 */
export const useMapContext = () => {
  const context = useContext(MapContext);

  if (context === undefined) {
    throw new Error("⚠️ useMapContext debe usarse dentro de un MapProvider");
  }

  return context;
};
