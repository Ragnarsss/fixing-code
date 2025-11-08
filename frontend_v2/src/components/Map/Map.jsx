import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useCallback, useEffect, useState } from "react";
import "./Map.css";

import { BUILDING_CATEGORIES_LIST } from "../../constants/buildingCategories";
import { UCN_COQUIMBO_BOUNDS } from "../../constants/mapConfig";
import { useBuildingsContext } from "../../hooks/useBuildingsContext";
import { useCoordinateCapture } from "../../hooks/useCoordinateCapture";
import { useGeoServer } from "../../hooks/useGeoServer";
import { useMapContext } from "../../hooks/useMapContext";
import { useMapFilters } from "../../hooks/useMapFilters";
import { useRouteRenderer } from "../../hooks/useRouteRenderer";
import { useRoutesContext } from "../../hooks/useRoutesContext";
import { useSpatialValidation } from "../../hooks/useSpatialValidation";
import RouteNetwork from "../RouteNetwork/RouteNetwork";
import SidePanel from "../UI/SidePanel/SidePanel";
import { useBuildingMarkers } from "./BuildingMarkers";
import MapFilters from "./MapFilters";
import MapIndicators from "./MapIndicators";
import RouteCalculator from "./RouteCalculator";

// Configuración de íconos de Leaflet (solo una vez)
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

/**
 * Componente principal del mapa
 * Responsabilidad: Orquestar contextos, hooks y componentes hijos
 * NO contiene lógica de renderizado de marcadores (delegada a useBuildingMarkers)
 */
function Map() {
  // ✅ CONTEXTOS
  const { mapRef, initializeMap, mapInstance, isMapReady } = useMapContext();
  const {
    buildings,
    loading: buildingsLoading,
    error: buildingsError,
  } = useBuildingsContext();
  const {
    routes,
    error: routesError,
    selectedRoute,
    setSelectedRoute,
  } = useRoutesContext();

  // ✅ HOOKS DE FUNCIONALIDAD
  const { calculateBoundingBox, validationErrors, clearValidationErrors } =
    useSpatialValidation(buildings);
  const { isCapturing: coordinateDetection } = useCoordinateCapture();
  const {
    categoryFilter,
    setCategoryFilter,
    filteredBuildings,
    clearAllFilters,
  } = useMapFilters(buildings, routes);
  const { loadWFSData } = useGeoServer();

  // ✅ ESTADO LOCAL (solo UI)
  const [mapInitialized, setMapInitialized] = useState(false);
  const [showRouteNetwork, setShowRouteNetwork] = useState(false);
  const [showRouteCalculator, setShowRouteCalculator] = useState(false);

  // ✅ HANDLER PARA CLICK EN RUTA
  const handleRouteClick = useCallback(
    (route) => {
      console.log("🛣️ Ruta seleccionada:", route);
      setSelectedRoute(route);

      if (mapInstance && route.geometria?.coordinates?.length > 0) {
        try {
          const points = route.geometria.coordinates.map((coord) => ({
            lng: coord[0],
            lat: coord[1],
          }));
          const bbox = calculateBoundingBox(points);

          if (bbox) {
            const bounds = L.latLngBounds(
              [bbox[1], bbox[0]], // [minLat, minLng]
              [bbox[3], bbox[2]] // [maxLat, maxLng]
            );
            mapInstance.fitBounds(bounds, { padding: [20, 20] });
          }
        } catch (error) {
          console.error("❌ Error calculando bounds:", error);
        }
      }
    },
    [mapInstance, setSelectedRoute, calculateBoundingBox]
  );

  // ✅ RENDERIZAR RUTAS EN EL MAPA
  useRouteRenderer(routes, handleRouteClick);

  // ✅ RENDERIZAR MARCADORES DE EDIFICIOS
  useBuildingMarkers(mapInstance, filteredBuildings, isMapReady);

  // ✅ INICIALIZAR MAPA (solo una vez) - ANTES DEL EARLY RETURN
  useEffect(() => {
    if (mapInitialized || !mapRef.current || mapInstance) return;

    console.log("🔄 Inicializando mapa...");

    const timer = setTimeout(() => {
      try {
        initializeMap(UCN_COQUIMBO_BOUNDS);
        setMapInitialized(true);
        console.log("✅ Mapa inicializado exitosamente");
      } catch (error) {
        console.error("❌ Error inicializando mapa:", error);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [mapInitialized, mapRef, initializeMap, mapInstance]);

  // ✅ CARGAR DATOS DE GEOSERVER (opcional)
  useEffect(() => {
    if (!isMapReady || !mapInstance) return;

    console.log("🌍 Cargando datos de GeoServer...");
    const timer = setTimeout(() => {
      loadWFSData(mapInstance, "edificio");
    }, 1000);

    return () => clearTimeout(timer);
  }, [isMapReady, mapInstance, loadWFSData]);

  return (
    <div className="container">
      {/* ✅ PANEL LATERAL - Solo visible cuando el mapa está listo */}
      {isMapReady && mapInstance && (
        <SidePanel onOpenRouteCalculator={() => setShowRouteCalculator(true)} />
      )}

      {/* ✅ RED DE RUTAS */}
      {showRouteNetwork && isMapReady && (
        <RouteNetwork
          onNodeClick={(node) => {
            console.log("🔗 Nodo seleccionado:", node);
            if (mapInstance) {
              mapInstance.setView(
                [node.coordenadas.lat, node.coordenadas.lng],
                18
              );
            }
          }}
          onRouteClick={(routeInfo) => {
            console.log("🛣️ Ruta seleccionada desde nodo:", routeInfo);
            const fullRoute = routes.find((r) => r.id === routeInfo.routeId);
            if (fullRoute) {
              setSelectedRoute(fullRoute);
              handleRouteClick(fullRoute);
            }
          }}
        />
      )}

      {/* CONTENEDOR DEL MAPA */}
      <div className="Mapa">
        {/* ✅ FILTROS DEL MAPA - Solo visible cuando está listo */}
        {isMapReady && (
          <MapFilters
            categoryFilter={categoryFilter}
            setCategoryFilter={setCategoryFilter}
            categories={BUILDING_CATEGORIES_LIST}
            clearAllFilters={clearAllFilters}
          />
        )}

        {/* ✅ CALCULADOR DE RUTAS - Solo visible cuando está activado */}
        {isMapReady && showRouteCalculator && (
          <RouteCalculator onClose={() => setShowRouteCalculator(false)} />
        )}

        {/* ✅ CONTENEDOR DEL MAPA */}
        <div ref={mapRef} className="map-container"></div>

        {/* ✅ INDICADORES DE ESTADO */}
        <MapIndicators
          isMapReady={isMapReady}
          buildingsLoading={buildingsLoading}
          buildingsError={buildingsError}
          routesError={routesError}
          coordinateDetection={coordinateDetection}
          validationErrors={validationErrors}
          clearValidationErrors={clearValidationErrors}
        />
      </div>
    </div>
  );
}

export default Map;
