// hooks/useCoordinateCapture.js
import { useState, useCallback, useEffect } from "react";
import L from "leaflet";
import { useMapContext } from "./useMapContext";

/**
 * ✅ HOOK PARA CAPTURA DE COORDENADAS EN EL MAPA
 *
 * Maneja la detección de clicks en el mapa para capturar coordenadas,
 * marcadores temporales y comunicación con formularios.
 */
export const useCoordinateCapture = () => {
  const { mapInstance } = useMapContext();

  const [coordinateDetection, setCoordinateDetection] = useState(false);
  const [tempMarker, setTempMarker] = useState(null);
  const [capturedCoords, setCapturedCoords] = useState([]);

  // ✅ CREAR ÍCONO PARA MARCADOR TEMPORAL
  const createTempIcon = useCallback(() => {
    return L.divIcon({
      html: `<div style="background-color: #e74c3c; width: 16px; height: 16px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 6px rgba(231,76,60,0.5);"></div>`,
      iconSize: [22, 22],
      className: "temp-coordinate-icon",
    });
  }, []);

  // ✅ ACTIVAR MODO CAPTURA
  const startCapture = useCallback(() => {
    console.log("📍 Modo captura ACTIVADO");
    setCoordinateDetection(true);
    setCapturedCoords([]);

    if (mapInstance && !mapInstance._destroyed) {
      mapInstance.getContainer().style.cursor = "crosshair";
    }
  }, [mapInstance]);

  // ✅ DESACTIVAR MODO CAPTURA
  const stopCapture = useCallback(() => {
    console.log("📍 Modo captura DESACTIVADO");
    setCoordinateDetection(false);

    // Limpiar marcador temporal
    if (tempMarker && mapInstance && !mapInstance._destroyed) {
      try {
        mapInstance.removeLayer(tempMarker);
      } catch (error) {
        console.warn("Error removiendo marcador temporal:", error);
      }
      setTempMarker(null);
    }

    // Restaurar cursor
    if (mapInstance && !mapInstance._destroyed) {
      mapInstance.getContainer().style.cursor = "";
    }

    setCapturedCoords([]);
  }, [tempMarker, mapInstance]);

  // ✅ CAPTURAR UNA COORDENADA
  const captureCoordinate = useCallback(
    (coord) => {
      console.log("📌 Coordenada capturada:", coord);

      // Agregar a la lista de coordenadas capturadas
      setCapturedCoords((prev) => [...prev, coord]);

      // Limpiar marcador anterior si existe
      if (tempMarker && mapInstance && !mapInstance._destroyed) {
        try {
          mapInstance.removeLayer(tempMarker);
        } catch (error) {
          console.warn("Error removiendo marcador anterior:", error);
        }
      }

      // Crear nuevo marcador temporal
      if (mapInstance && !mapInstance._destroyed) {
        try {
          const newMarker = L.marker([coord.lat, coord.lng], {
            icon: createTempIcon(),
            zIndexOffset: 1000,
          }).addTo(mapInstance);

          // Popup con información
          const popupContent = `
            <div style="text-align: center;">
              <strong>Coordenada Capturada</strong><br/>
              <small>Lat: ${coord.lat.toFixed(6)}</small><br/>
              <small>Lng: ${coord.lng.toFixed(6)}</small>
            </div>
          `;

          newMarker.bindPopup(popupContent).openPopup();
          setTempMarker(newMarker);
        } catch (error) {
          console.error("Error creando marcador:", error);
        }
      }
    },
    [tempMarker, mapInstance, createTempIcon]
  );

  // ✅ LIMPIAR TODAS LAS COORDENADAS CAPTURADAS
  const clearCapturedCoords = useCallback(() => {
    console.log("🗑️ Limpiando coordenadas capturadas");
    setCapturedCoords([]);

    if (tempMarker && mapInstance && !mapInstance._destroyed) {
      try {
        mapInstance.removeLayer(tempMarker);
      } catch (error) {
        console.warn("Error removiendo marcador:", error);
      }
      setTempMarker(null);
    }
  }, [tempMarker, mapInstance]);

  // ✅ TOGGLE MODO CAPTURA
  const toggleCapture = useCallback(() => {
    if (coordinateDetection) {
      stopCapture();
    } else {
      startCapture();
    }
  }, [coordinateDetection, startCapture, stopCapture]);

  // ✅ OBTENER ÚLTIMA COORDENADA CAPTURADA
  const getLastCaptured = useCallback(() => {
    return capturedCoords.length > 0
      ? capturedCoords[capturedCoords.length - 1]
      : null;
  }, [capturedCoords]);

  // ✅ OBTENER TODAS LAS COORDENADAS
  const getAllCaptured = useCallback(() => {
    return [...capturedCoords];
  }, [capturedCoords]);

  // ✅ LIMPIAR AL DESMONTAR
  useEffect(() => {
    return () => {
      if (tempMarker && mapInstance && !mapInstance._destroyed) {
        try {
          mapInstance.removeLayer(tempMarker);
        } catch (error) {
          // Ignorar errores al desmontar
        }
      }

      if (mapInstance && !mapInstance._destroyed) {
        try {
          mapInstance.getContainer().style.cursor = "";
        } catch (error) {
          // Ignorar errores al desmontar
        }
      }
    };
  }, [tempMarker, mapInstance]);

  return {
    // Estado
    coordinateDetection,
    tempMarker,
    capturedCoords,

    // Acciones
    startCapture,
    stopCapture,
    toggleCapture,
    captureCoordinate,
    clearCapturedCoords,

    // Getters
    getLastCaptured,
    getAllCaptured,

    // Estado útil
    isCapturing: coordinateDetection,
    hasCaptures: capturedCoords.length > 0,
    captureCount: capturedCoords.length,
  };
};
