// hooks/useRouteRenderer.js
// ✅ HOOK PARA RENDERIZAR RUTAS EN EL MAPA (reemplaza el anti-patrón RouteLayer)
import { useEffect, useState, useRef, useCallback } from "react";
import L from "leaflet";
import { SpatialUtils } from "../utils/spatialUtils";
import { useMapContext } from "./useMapContext";
import {
  getRouteStyle as getRouteStyleConfig,
  DEFAULT_ROUTE_TYPE,
} from "../constants/routeTypes";

export const useRouteRenderer = (routes, onRouteClick) => {
  const { mapInstance } = useMapContext();
  const [routeLayers, setRouteLayers] = useState([]);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const previousRoutesRef = useRef([]);

  // ✅ EARLY RETURNS
  const isReady = mapInstance && routes;

  // ✅ CREAR ICONOS PARA PUNTOS DE RUTA
  const createRoutePointIcon = useCallback((pointType, isSelected = false) => {
    const colors = {
      inicio: "#27ae60",
      fin: "#e74c3c",
      intermedio: "#3498db",
    };

    const size = isSelected ? 20 : 16;
    const border = isSelected ? 4 : 3;

    return L.divIcon({
      html: `
        <div style="
          background-color: ${colors[pointType] || "#95a5a6"};
          width: ${size}px;
          height: ${size}px;
          border-radius: 50%;
          border: ${border}px solid white;
          box-shadow: 0 2px 6px rgba(0,0,0,0.3);
          ${isSelected ? "animation: pulse 1.5s infinite;" : ""}
        "></div>
      `,
      iconSize: [size + 8, size + 8],
      className: `route-point-${pointType} ${isSelected ? "selected" : ""}`,
    });
  }, []);

  // ✅ CREAR POPUP CON MÉTRICAS TURF
  const createRoutePopup = useCallback((route) => {
    let metricsHTML = "";

    try {
      if (route.geometria && route.geometria.coordinates.length >= 2) {
        const coordinates = route.geometria.coordinates;
        const length = SpatialUtils.calculateRouteLength(coordinates);
        const bearing =
          coordinates.length >= 2
            ? SpatialUtils.calculateBearing(
                { lng: coordinates[0][0], lat: coordinates[0][1] },
                { lng: coordinates[1][0], lat: coordinates[1][1] }
              ).toFixed(1)
            : "N/A";

        metricsHTML = `
          <div class="route-metrics">
            <div class="metric-item">
              <span class="metric-label">📏 Longitud:</span>
              <span class="metric-value">${Math.round(length)}m</span>
            </div>
            <div class="metric-item">
              <span class="metric-label">🧭 Rumbo:</span>
              <span class="metric-value">${bearing}°</span>
            </div>
            <div class="metric-item">
              <span class="metric-label">📍 Puntos:</span>
              <span class="metric-value">${
                route.puntos_ruta?.length || coordinates.length
              }</span>
            </div>
          </div>
        `;
      }
    } catch (error) {
      console.error("❌ Error calculando métricas:", error);
    }

    return `
      <div class="route-popup">
        <h4>${route.nombre || "Ruta sin nombre"}</h4>
        <div class="route-info">
          <p><strong>Tipo:</strong> ${route.tipo || DEFAULT_ROUTE_TYPE}</p>
          <p><strong>Distancia:</strong> ${route.distancia || 0}m</p>
          <p><strong>Tiempo:</strong> ${route.tiempo_estimado || 0}min</p>
        </div>
        ${metricsHTML}
      </div>
    `;
  }, []);

  // ✅ CLEANUP LAYERS
  const cleanupLayers = useCallback(() => {
    if (!mapInstance || routeLayers.length === 0) return;

    routeLayers.forEach((layer) => {
      if (mapInstance.hasLayer(layer)) {
        mapInstance.removeLayer(layer);
      }
    });
    setRouteLayers([]);
  }, [mapInstance, routeLayers]);

  // ✅ RENDERIZAR RUTAS
  useEffect(() => {
    // EARLY RETURN: Sin mapa o sin rutas
    if (!isReady) {
      cleanupLayers();
      return;
    }

    // EARLY RETURN: Rutas no cambiaron
    const routesChanged =
      JSON.stringify(routes) !== JSON.stringify(previousRoutesRef.current);
    if (!routesChanged && routeLayers.length > 0) return;

    console.log(`🛣️ Renderizando ${routes.length} rutas`);

    // Limpiar capas anteriores
    cleanupLayers();

    const newLayers = [];

    routes.forEach((route) => {
      // EARLY RETURN: Sin geometría
      if (
        !route.geometria?.coordinates ||
        route.geometria.coordinates.length < 2
      ) {
        console.warn(`❌ Ruta inválida: ${route.nombre}`);
        return;
      }

      try {
        const coordinates = route.geometria.coordinates;
        const style = getRouteStyleConfig(route.tipo);
        const latLngs = coordinates.map((coord) => [coord[1], coord[0]]);

        // Crear línea de ruta
        const routeLine = L.polyline(latLngs, {
          ...style,
          className: `route-line route-${route.tipo}`,
        });

        routeLine.bindPopup(createRoutePopup(route));
        routeLine.on("click", (e) => {
          L.DomEvent.stopPropagation(e);
          setSelectedRoute(route);
          onRouteClick?.(route);
        });

        routeLine.addTo(mapInstance);
        newLayers.push(routeLine);

        // Crear puntos de ruta
        if (route.puntos_ruta?.length > 0) {
          route.puntos_ruta.forEach((punto, index) => {
            // EARLY RETURN: Sin coordenadas
            if (!punto.coordenadas?.coordinates) return;

            const [lng, lat] = punto.coordenadas.coordinates;
            const isSelected = selectedRoute?.id === route.id;

            const pointMarker = L.marker([lat, lng], {
              icon: createRoutePointIcon(punto.tipo_punto, isSelected),
              zIndexOffset: isSelected ? 1000 : 500,
            });

            pointMarker.bindPopup(`
              <div class="point-popup">
                <h5>${punto.nombre_punto || `Punto ${index + 1}`}</h5>
                <p><strong>Tipo:</strong> ${punto.tipo_punto}</p>
                <p><strong>Coordenadas:</strong><br>${lat.toFixed(
                  6
                )}, ${lng.toFixed(6)}</p>
                <p><strong>Orden:</strong> ${punto.orden || index + 1}</p>
              </div>
            `);

            pointMarker.addTo(mapInstance);
            newLayers.push(pointMarker);
          });
        }

        console.log(`✅ Ruta "${route.nombre}" renderizada`);
      } catch (error) {
        console.error(`❌ Error renderizando ruta ${route.nombre}:`, error);
      }
    });

    setRouteLayers(newLayers);
    previousRoutesRef.current = routes;

    // Cleanup al desmontar
    return () => {
      newLayers.forEach((layer) => {
        if (mapInstance.hasLayer(layer)) {
          mapInstance.removeLayer(layer);
        }
      });
    };
  }, [
    isReady,
    routes,
    selectedRoute,
    onRouteClick,
    createRoutePopup,
    createRoutePointIcon,
    cleanupLayers,
    mapInstance,
  ]);

  // ✅ DESTACAR RUTA SELECCIONADA
  useEffect(() => {
    // EARLY RETURN: Sin capas
    if (!mapInstance || routeLayers.length === 0) return;

    routeLayers.forEach((layer) => {
      if (layer instanceof L.Polyline) {
        const isSelected =
          selectedRoute &&
          routes.some(
            (r) =>
              r.id === selectedRoute.id &&
              layer.getLatLngs().length === r.geometria?.coordinates?.length
          );

        if (isSelected) {
          layer.setStyle({ weight: 8, opacity: 1 });
          layer.bringToFront();
        } else {
          const originalStyle = getRouteStyleConfig(DEFAULT_ROUTE_TYPE);
          layer.setStyle({
            weight: originalStyle.weight,
            opacity: originalStyle.opacity,
          });
        }
      }
    });
  }, [selectedRoute, routeLayers, mapInstance, routes]);

  return {
    selectedRoute,
    setSelectedRoute,
    routeLayers,
  };
};
