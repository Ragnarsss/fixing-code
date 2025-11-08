// contexts/MapContext.jsx
import React, {
  createContext,
  useRef,
  useState,
  useEffect,
  useCallback,
} from "react";
import L from "leaflet";
import { MAP_ZOOM_LIMITS, UCN_COQUIMBO_BOUNDS } from "../constants/mapConfig";

// ✅ CREAR CONTEXTO DE MAPA
export const MapContext = createContext(undefined);

// ✅ PROVIDER DE MAPA
export const MapProvider = ({ children }) => {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const [isMapReady, setIsMapReady] = useState(false);

  // ✅ INICIALIZAR MAPA
  const initializeMap = useCallback((bounds) => {
    if (!mapRef.current) {
      console.error("❌ Contenedor del mapa no encontrado");
      return null;
    }

    // Verificar si el mapa ya está inicializado
    if (mapInstanceRef.current) {
      console.log("🗺️ Mapa ya inicializado, retornando instancia existente");
      return mapInstanceRef.current;
    }

    // Verificar si el contenedor ya tiene un mapa
    if (mapRef.current._leaflet_id) {
      console.log("⚠️ Contenedor ya tiene un mapa, limpiando primero");
      const container = mapRef.current;
      container._leaflet_id = null;
      container.innerHTML = "";
    }

    try {
      console.log("🗺️ Inicializando mapa con bounds:", bounds);

      const map = L.map(mapRef.current, {
        minZoom: MAP_ZOOM_LIMITS.min,
        maxZoom: MAP_ZOOM_LIMITS.max,
        zoomControl: true,
        attributionControl: true,
        maxBoundsViscosity: 0.8,
        zoomSnap: 0.5,
        zoomDelta: 0.5,
        wheelPxPerZoomLevel: 80,
      });

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "© OpenStreetMap contributors",
        minZoom: MAP_ZOOM_LIMITS.min,
        maxZoom: MAP_ZOOM_LIMITS.max,
      }).addTo(map);

      const boundsLatLng = L.latLngBounds(bounds);
      map.fitBounds(boundsLatLng, {
        padding: [50, 50],
        maxZoom: MAP_ZOOM_LIMITS.default,
        animate: false,
      });

      map.setMaxBounds(boundsLatLng);

      console.log("✅ Vista inicial establecida:", {
        bounds: bounds,
        center: map.getCenter(),
        zoom: map.getZoom(),
      });

      // Evento para debug
      map.on("load", function () {
        console.log("✅ Mapa cargado completamente");
        console.log("📊 Estado inicial:", {
          center: map.getCenter(),
          zoom: map.getZoom(),
          bounds: map.getBounds(),
        });
      });

      mapInstanceRef.current = map;
      setIsMapReady(true);

      // Forzar redimensionado
      setTimeout(() => {
        if (map && !map._destroyed) {
          try {
            map.invalidateSize(true);
            console.log("🔄 Mapa redimensionado");
          } catch (sizeError) {
            console.error("❌ Error en invalidateSize:", sizeError);
          }
        }
      }, 500);

      return map;
    } catch (error) {
      console.error("❌ Error crítico inicializando mapa:", error);

      // Limpieza completa en caso de error
      if (mapRef.current) {
        mapRef.current._leaflet_id = null;
        mapRef.current.innerHTML = "";
      }
      mapInstanceRef.current = null;
      setIsMapReady(false);

      return null;
    }
  }, []);

  // ✅ FUNCIÓN PARA REAJUSTAR EL MAPA A LOS BOUNDS
  const fitToBounds = useCallback((bounds, options = {}) => {
    if (
      mapInstanceRef.current &&
      bounds &&
      !mapInstanceRef.current._destroyed
    ) {
      try {
        mapInstanceRef.current.fitBounds(bounds, {
          padding: [20, 20],
          maxZoom: 18,
          ...options,
        });
        console.log("🎯 Mapa ajustado a bounds:", bounds);
      } catch (error) {
        console.error("❌ Error en fitToBounds:", error);
      }
    }
  }, []);

  // ✅ FUNCIÓN PARA HACER ZOOM A UN PUNTO
  const flyTo = useCallback((latlng, zoom = 18, options = {}) => {
    if (
      mapInstanceRef.current &&
      latlng &&
      !mapInstanceRef.current._destroyed
    ) {
      try {
        mapInstanceRef.current.flyTo(latlng, zoom, {
          duration: 1,
          ...options,
        });
        console.log("✈️ Volando a:", latlng);
      } catch (error) {
        console.error("❌ Error en flyTo:", error);
      }
    }
  }, []);

  // ✅ FUNCIÓN PARA RESETEAR VISTA AL CAMPUS
  const resetView = useCallback(() => {
    if (mapInstanceRef.current && !mapInstanceRef.current._destroyed) {
      try {
        const boundsLatLng = L.latLngBounds(UCN_COQUIMBO_BOUNDS);
        mapInstanceRef.current.fitBounds(boundsLatLng, {
          padding: [50, 50],
          maxZoom: MAP_ZOOM_LIMITS.default,
          animate: true,
        });
        console.log("🏠 Vista reseteada al campus");
      } catch (error) {
        console.error("❌ Error en resetView:", error);
      }
    }
  }, []);

  // ✅ FUNCIÓN PARA LIMPIAR COMPLETAMENTE
  const cleanupMap = useCallback(() => {
    if (mapInstanceRef.current && !mapInstanceRef.current._destroyed) {
      try {
        mapInstanceRef.current.remove();
        console.log("🧹 Mapa limpiado");
      } catch (error) {
        console.error("❌ Error limpiando mapa:", error);
      }
    }
    mapInstanceRef.current = null;

    if (mapRef.current) {
      mapRef.current._leaflet_id = null;
      mapRef.current.innerHTML = "";
    }

    setIsMapReady(false);
  }, []);

  // ✅ FUNCIÓN PARA OBTENER CENTRO ACTUAL
  const getCenter = useCallback(() => {
    if (mapInstanceRef.current && !mapInstanceRef.current._destroyed) {
      return mapInstanceRef.current.getCenter();
    }
    return null;
  }, []);

  // ✅ FUNCIÓN PARA OBTENER ZOOM ACTUAL
  const getZoom = useCallback(() => {
    if (mapInstanceRef.current && !mapInstanceRef.current._destroyed) {
      return mapInstanceRef.current.getZoom();
    }
    return null;
  }, []);

  // ✅ LIMPIEZA AL DESMONTAR
  useEffect(() => {
    return () => {
      cleanupMap();
    };
  }, [cleanupMap]);

  // ✅ VALOR DEL CONTEXTO
  const value = {
    // Referencias
    mapRef,
    mapInstance: mapInstanceRef.current,
    isMapReady,

    // Funciones de control
    initializeMap,
    fitToBounds,
    flyTo,
    resetView,
    cleanupMap,
    getCenter,
    getZoom,

    // Constantes útiles
    bounds: UCN_COQUIMBO_BOUNDS,
    zoomLimits: MAP_ZOOM_LIMITS,
  };

  return <MapContext.Provider value={value}>{children}</MapContext.Provider>;
};
