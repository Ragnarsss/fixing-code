// hooks/useRoutesContext.js
import { useContext } from "react";
import { RoutesContext } from "../contexts/RoutesContext";

/**
 * ✅ HOOK PERSONALIZADO PARA CONSUMIR ROUTES CONTEXT
 *
 * Permite acceder al contexto de rutas desde cualquier componente
 * dentro del RoutesProvider.
 *
 * @throws {Error} Si se usa fuera del RoutesProvider
 * @returns {Object} Context de rutas con state y métodos
 */
export const useRoutesContext = () => {
  const context = useContext(RoutesContext);

  if (context === undefined) {
    throw new Error(
      "⚠️ useRoutesContext debe usarse dentro de un RoutesProvider"
    );
  }

  return context;
};
