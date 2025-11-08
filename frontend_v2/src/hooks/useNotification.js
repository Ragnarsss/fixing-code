import { useContext } from "react";
import { NotificationContext } from "../contexts/NotificationContext";

/**
 * Hook para usar notificaciones en cualquier componente
 *
 * @returns {Object} Métodos para mostrar notificaciones
 *
 * @example
 * const { showSuccess, showError } = useNotification();
 *
 * try {
 *   await someOperation();
 *   showSuccess("Operación exitosa");
 * } catch (error) {
 *   showError(error.message);
 * }
 */
export const useNotification = () => {
  const context = useContext(NotificationContext);

  if (!context) {
    throw new Error(
      "useNotification debe usarse dentro de un NotificationProvider"
    );
  }

  return context;
};
