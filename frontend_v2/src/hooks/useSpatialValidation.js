import { useState, useCallback, useEffect } from "react";
import { SpatialUtils } from "../utils/spatialUtils";
import { UCN_COQUIMBO_BOUNDS } from "../constants/mapConfig";

/**
 * ✅ HOOK PARA VALIDACIÓN ESPACIAL CON TURF.JS
 *
 * Proporciona funciones de validación geográfica y análisis espacial
 * usando Turf.js sin acoplar la lógica al componente Map.
 */
export const useSpatialValidation = () => {
  const [campusBoundsPolygon, setCampusBoundsPolygon] = useState(null);
  const [validationErrors, setValidationErrors] = useState([]);

  // ✅ INICIALIZAR POLÍGONO DEL CAMPUS
  useEffect(() => {
    if (UCN_COQUIMBO_BOUNDS && UCN_COQUIMBO_BOUNDS.length >= 2) {
      try {
        const polygonCoords = [
          [UCN_COQUIMBO_BOUNDS[0][1], UCN_COQUIMBO_BOUNDS[0][0]], // [lng, lat]
          [UCN_COQUIMBO_BOUNDS[1][1], UCN_COQUIMBO_BOUNDS[0][0]],
          [UCN_COQUIMBO_BOUNDS[1][1], UCN_COQUIMBO_BOUNDS[1][0]],
          [UCN_COQUIMBO_BOUNDS[0][1], UCN_COQUIMBO_BOUNDS[1][0]],
          [UCN_COQUIMBO_BOUNDS[0][1], UCN_COQUIMBO_BOUNDS[0][0]], // cerrar polígono
        ];
        setCampusBoundsPolygon(polygonCoords);
        console.log("✅ Polígono del campus inicializado con Turf");
      } catch (error) {
        console.error("❌ Error inicializando polígono del campus:", error);
      }
    }
  }, []);

  // ✅ VALIDAR SI UN PUNTO ESTÁ DENTRO DEL CAMPUS
  const validateCoordinates = useCallback(
    (lat, lng) => {
      if (!campusBoundsPolygon) return true; // Si no hay polígono, permitir todas

      try {
        const isValid = SpatialUtils.isPointInPolygon(
          lat,
          lng,
          campusBoundsPolygon
        );

        if (!isValid) {
          console.warn(`❌ Coordenadas fuera del campus: ${lat}, ${lng}`);
          setValidationErrors((prev) => [
            ...prev,
            {
              type: "out_of_bounds",
              lat,
              lng,
              message: "Coordenadas fuera de los límites del campus",
              timestamp: new Date().toISOString(),
            },
          ]);
        }

        return isValid;
      } catch (error) {
        console.error("❌ Error validando coordenadas:", error);
        return true; // En caso de error, permitir
      }
    },
    [campusBoundsPolygon]
  );

  // ✅ VALIDAR GEOMETRÍA DE LÍNEA (para rutas)
  const validateLineString = useCallback((coordinates) => {
    try {
      if (!coordinates || coordinates.length < 2) {
        return {
          valid: false,
          error: "Se requieren al menos 2 puntos para una ruta",
        };
      }

      const isValid = SpatialUtils.isValidLineString(coordinates);

      if (!isValid) {
        return {
          valid: false,
          error: "La geometría de la ruta no es válida",
        };
      }

      return { valid: true };
    } catch (error) {
      console.error("❌ Error validando LineString:", error);
      return {
        valid: false,
        error: error.message || "Error validando geometría",
      };
    }
  }, []);

  // ✅ VALIDAR TODOS LOS PUNTOS DE UNA RUTA
  const validateRoutePoints = useCallback(
    (points) => {
      const invalidPoints = [];

      points.forEach((point, index) => {
        const [lng, lat] = Array.isArray(point)
          ? point
          : [
              point.lng || point.coordinates[0],
              point.lat || point.coordinates[1],
            ];

        if (!validateCoordinates(lat, lng)) {
          invalidPoints.push({
            index,
            lat,
            lng,
            message: "Punto fuera de los límites del campus",
          });
        }
      });

      return {
        valid: invalidPoints.length === 0,
        invalidPoints,
        totalPoints: points.length,
      };
    },
    [validateCoordinates]
  );

  // ✅ CALCULAR DISTANCIA ENTRE DOS PUNTOS
  const calculateDistance = useCallback((point1, point2) => {
    try {
      return SpatialUtils.calculateDistance(point1, point2);
    } catch (error) {
      console.error("❌ Error calculando distancia:", error);
      return null;
    }
  }, []);

  // ✅ CALCULAR LONGITUD DE RUTA
  const calculateRouteLength = useCallback((coordinates) => {
    try {
      return SpatialUtils.calculateRouteLength(coordinates);
    } catch (error) {
      console.error("❌ Error calculando longitud de ruta:", error);
      return null;
    }
  }, []);

  // ✅ CALCULAR BOUNDING BOX
  const calculateBoundingBox = useCallback((points) => {
    try {
      return SpatialUtils.calculateBoundingBox(points);
    } catch (error) {
      console.error("❌ Error calculando bounding box:", error);
      return null;
    }
  }, []);

  // ✅ CALCULAR CENTROIDE
  const calculateCentroid = useCallback((points) => {
    try {
      return SpatialUtils.calculateCentroid(points);
    } catch (error) {
      console.error("❌ Error calculando centroide:", error);
      return null;
    }
  }, []);

  // ✅ ENCONTRAR PUNTO MÁS CERCANO
  const findNearestPoint = useCallback((targetPoint, points) => {
    try {
      return SpatialUtils.findNearestPoint(targetPoint, points);
    } catch (error) {
      console.error("❌ Error encontrando punto más cercano:", error);
      return null;
    }
  }, []);

  // ✅ LIMPIAR ERRORES DE VALIDACIÓN
  const clearValidationErrors = useCallback(() => {
    setValidationErrors([]);
  }, []);

  // ✅ OBTENER ESTADÍSTICAS DE VALIDACIÓN
  const getValidationStats = useCallback(() => {
    const totalErrors = validationErrors.length;
    const errorsByType = validationErrors.reduce((acc, error) => {
      acc[error.type] = (acc[error.type] || 0) + 1;
      return acc;
    }, {});

    return {
      totalErrors,
      errorsByType,
      hasErrors: totalErrors > 0,
    };
  }, [validationErrors]);

  return {
    // Estado
    campusBoundsPolygon,
    validationErrors,

    // Funciones de validación
    validateCoordinates,
    validateLineString,
    validateRoutePoints,

    // Funciones de cálculo
    calculateDistance,
    calculateRouteLength,
    calculateBoundingBox,
    calculateCentroid,
    findNearestPoint,

    // Utilidades
    clearValidationErrors,
    getValidationStats,

    // Información
    isReady: !!campusBoundsPolygon,
  };
};
