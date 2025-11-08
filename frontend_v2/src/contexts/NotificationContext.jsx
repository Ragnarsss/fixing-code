import { createContext, useState, useCallback } from "react";
import { Snackbar, Alert } from "@mui/material";

// ✅ Contexto para notificaciones globales
export const NotificationContext = createContext(null);

/**
 * Provider de Notificaciones
 * Sistema simplificado de Toast/Snackbar para feedback visual
 *
 * RESPONSABILIDADES:
 * - Mostrar mensajes de éxito/error/info/warning
 * - Auto-cierre configurable
 * - Gestión de cola de notificaciones
 *
 * USO:
 * const { showSuccess, showError, showInfo, showWarning } = useNotification();
 * showSuccess("Operación completada");
 * showError("Algo salió mal");
 */
export const NotificationProvider = ({ children }) => {
  const [notification, setNotification] = useState({
    open: false,
    message: "",
    severity: "info", // 'success' | 'error' | 'warning' | 'info'
    autoHideDuration: 6000,
  });

  // ✅ MOSTRAR NOTIFICACIÓN GENÉRICA
  const show = useCallback((message, severity = "info", duration = 6000) => {
    setNotification({
      open: true,
      message,
      severity,
      autoHideDuration: duration,
    });
  }, []);

  // ✅ ATAJOS PARA CADA TIPO
  const showSuccess = useCallback(
    (message, duration) => show(message, "success", duration),
    [show]
  );

  const showError = useCallback(
    (message, duration) => show(message, "error", duration),
    [show]
  );

  const showWarning = useCallback(
    (message, duration) => show(message, "warning", duration),
    [show]
  );

  const showInfo = useCallback(
    (message, duration) => show(message, "info", duration),
    [show]
  );

  // ✅ CERRAR NOTIFICACIÓN
  const hide = useCallback(() => {
    setNotification((prev) => ({ ...prev, open: false }));
  }, []);

  const handleClose = useCallback(
    (event, reason) => {
      // No cerrar si el usuario hace click fuera
      if (reason === "clickaway") return;
      hide();
    },
    [hide]
  );

  const contextValue = {
    show,
    showSuccess,
    showError,
    showWarning,
    showInfo,
    hide,
  };

  return (
    <NotificationContext.Provider value={contextValue}>
      {children}

      {/* ✅ SNACKBAR GLOBAL - Renderizado fuera de los componentes */}
      <Snackbar
        open={notification.open}
        autoHideDuration={notification.autoHideDuration}
        onClose={handleClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          onClose={handleClose}
          severity={notification.severity}
          variant="filled"
          sx={{ width: "100%" }}
        >
          {notification.message}
        </Alert>
      </Snackbar>
    </NotificationContext.Provider>
  );
};
