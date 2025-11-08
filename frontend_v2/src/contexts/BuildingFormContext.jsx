import React, { createContext, useContext, useState, useEffect } from "react";
import { useCoordinateCapture } from "../hooks/useCoordinateCapture";
import { useSpatialValidation } from "../hooks/useSpatialValidation";

/**
 * Context para compartir la lógica del formulario de edificios
 * NO maneja React Hook Form - solo lógica de captura y validación
 */
const BuildingFormContext = createContext(null);

/**
 * Provider que maneja captura de coordenadas y validación espacial
 * Los formularios hijos consumen este estado pero manejan su propio setValue
 */
export const BuildingFormProvider = ({ children }) => {
  // Estado local para validación
  const [isInCampus, setIsInCampus] = useState(true);
  const [errorDialog, setErrorDialog] = useState({
    open: false,
    message: "",
  });

  // Hooks de captura y validación
  const {
    isCapturing,
    capturedCoords,
    startCapture,
    stopCapture,
    clearCapturedCoords,
  } = useCoordinateCapture();

  const { validateCoordinates, isReady: validationReady } =
    useSpatialValidation();

  // ✅ VALIDAR COORDENADAS (sin modificar formulario)
  const handleValidateCoordinates = (lat, lng) => {
    if (!lat || !lng || !validationReady) return;

    const latNum = parseFloat(lat);
    const lngNum = parseFloat(lng);

    if (isNaN(latNum) || isNaN(lngNum)) {
      setIsInCampus(false);
      return;
    }

    const isValid = validateCoordinates(latNum, lngNum);
    setIsInCampus(isValid);
    console.log(`📍 Validación: ${isValid ? "DENTRO" : "FUERA"} del campus`);
  };

  // ✅ INICIAR CAPTURA
  const handleCaptureCoordinates = () => {
    clearCapturedCoords();
    startCapture();
  };

  // ✅ MANEJO DE ERRORES
  const showError = (message) => {
    setErrorDialog({ open: true, message });
  };

  const closeError = () => {
    setErrorDialog({ open: false, message: "" });
  };

  const value = {
    // Estado
    isInCampus,
    isCapturing,
    capturedCoords, // ⚠️ Los formularios consumen esto para actualizar sus inputs
    errorDialog,

    // Funciones
    handleValidateCoordinates,
    handleCaptureCoordinates,
    showError,
    closeError,
    clearCapturedCoords,
    stopCapture,
  };

  return (
    <BuildingFormContext.Provider value={value}>
      {children}
    </BuildingFormContext.Provider>
  );
};

/**
 * Hook para consumir el context del formulario de edificios
 */
export const useBuildingFormContext = () => {
  const context = useContext(BuildingFormContext);

  if (!context) {
    throw new Error(
      "useBuildingFormContext debe usarse dentro de BuildingFormProvider"
    );
  }

  return context;
};
