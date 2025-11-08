import { UCN_COQUIMBO_BOUNDS } from "@/constants/mapConfig";
import type { Building, Route } from "@/types";
import { createModuleLogger } from "@/utils/logger";
import { SpatialUtils } from "@/utils/spatialUtils";
import L from "leaflet";
import type { ReactNode } from "react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

const logger = createModuleLogger("MapContext");

// Calcular centro del campus
const CAMPUS_CENTER: [number, number] = [
  (UCN_COQUIMBO_BOUNDS[0][0] + UCN_COQUIMBO_BOUNDS[1][0]) / 2,
  (UCN_COQUIMBO_BOUNDS[0][1] + UCN_COQUIMBO_BOUNDS[1][1]) / 2,
];

// Polígono del campus
const CAMPUS_POLYGON = [
  [UCN_COQUIMBO_BOUNDS[0][1], UCN_COQUIMBO_BOUNDS[0][0]],
  [UCN_COQUIMBO_BOUNDS[1][1], UCN_COQUIMBO_BOUNDS[0][0]],
  [UCN_COQUIMBO_BOUNDS[1][1], UCN_COQUIMBO_BOUNDS[1][0]],
  [UCN_COQUIMBO_BOUNDS[0][1], UCN_COQUIMBO_BOUNDS[1][0]],
  [UCN_COQUIMBO_BOUNDS[0][1], UCN_COQUIMBO_BOUNDS[0][0]],
] as [number, number][];

interface MapContextValue {
  // ============ MAPA ============
  mapRef: React.RefObject<HTMLDivElement | null>;
  map: L.Map | null;
  mapInstance: L.Map | null; // Alias para compatibilidad
  isReady: boolean;
  isMapReady: boolean; // Alias para compatibilidad
  invalidateSize: () => void; // Para redimensionar el mapa

  // ============ COORDENADAS ============
  captureMode: boolean;
  capturedCoords: { lat: number; lng: number } | null;
  startCapture: () => void;
  stopCapture: () => void;
  clearCoords: () => void;

  // ============ UTILIDADES ============
  fitToBounds: (bounds?: L.LatLngBoundsExpression) => void;
  flyTo: (lat: number, lng: number, zoom?: number) => void;
  resetView: () => void;
  validateCoords: (lat: number, lng: number) => boolean;
  findNearestBuilding: (
    lat: number,
    lng: number,
    buildings: Building[]
  ) => Building | null;
}

const MapContext = createContext<MapContextValue | null>(null);

interface MapProviderProps {
  children: ReactNode;
  buildings?: Building[];
  routes?: Route[];
}

export function MapProvider({
  children,
  buildings = [],
  routes = [],
}: MapProviderProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.Layer[]>([]);

  const [isReady, setIsReady] = useState(false);
  const [captureMode, setCaptureMode] = useState(false);
  const [capturedCoords, setCapturedCoords] = useState<{
    lat: number;
    lng: number;
  } | null>(null);

  // ============================================
  // INICIALIZAR MAPA
  // ============================================
  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    try {
      const map = L.map(mapRef.current, {
        center: CAMPUS_CENTER,
        zoom: 17,
        minZoom: 15,
        maxZoom: 20,
      });

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "© OpenStreetMap",
      }).addTo(map);

      map.setMaxBounds(L.latLngBounds(UCN_COQUIMBO_BOUNDS));

      mapInstanceRef.current = map;
      setIsReady(true);
      logger.info("Mapa inicializado");

      return () => {
        map.remove();
        mapInstanceRef.current = null;
        setIsReady(false);
      };
    } catch (error) {
      logger.error("Error inicializando mapa:", error);
    }
  }, []);

  // ============================================
  // RENDERIZAR MARCADORES DE EDIFICIOS
  // ============================================
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !isReady) return;

    // Limpiar marcadores anteriores
    markersRef.current.forEach((layer) => map.removeLayer(layer));
    markersRef.current = [];

    const icon = L.divIcon({
      html: '<div style="background:#9333ea;width:14px;height:14px;border-radius:50%;border:2px solid white;box-shadow:0 2px 4px rgba(0,0,0,0.3)"></div>',
      iconSize: [18, 18],
      className: "building-marker",
    });

    buildings.forEach((building) => {
      if (!building.ubicacion) return;

      try {
        let layer: L.Layer | null = null;

        if (building.ubicacion.type === "Point") {
          const [lng, lat] = building.ubicacion.coordinates;
          layer = L.marker([lat, lng], { icon });
        } else if (building.ubicacion.type === "Polygon") {
          const coords = building.ubicacion.coordinates[0].map(
            (c) => [c[1], c[0]] as [number, number]
          );
          layer = L.polygon(coords, {
            color: "#9333ea",
            weight: 2,
            fillOpacity: 0.2,
          });

          // Calcular área
          try {
            const area = SpatialUtils.calculatePolygonArea(
              building.ubicacion.coordinates[0]
            );
            layer.bindTooltip(`${Math.round(area)} m²`, {
              direction: "center",
            });
          } catch {
            // Ignorar error
          }
        }

        if (layer) {
          layer.bindPopup(`
            <div style="min-width:180px">
              <h4 style="margin:0 0 8px 0">${building.nombre}</h4>
              ${
                building.descripcion
                  ? `<p style="margin:4px 0;font-size:13px">${building.descripcion}</p>`
                  : ""
              }
              <p style="margin:4px 0;font-size:12px"><strong>Categoría:</strong> ${
                building.categoria || "N/A"
              }</p>
            </div>
          `);
          layer.addTo(map);
          markersRef.current.push(layer);
        }
      } catch (error) {
        logger.error(`Error renderizando ${building.nombre}:`, error);
      }
    });

    logger.info(`${markersRef.current.length} marcadores renderizados`);
  }, [buildings, isReady]);

  // ============================================
  // RENDERIZAR RUTAS
  // ============================================
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !isReady || !routes.length) return;

    routes.forEach((route) => {
      if (!route.geometria?.coordinates) return;

      try {
        const coords = route.geometria.coordinates.map(
          (c: number[]) => [c[1], c[0]] as [number, number]
        );
        const polyline = L.polyline(coords, {
          color: "#3b82f6",
          weight: 3,
          opacity: 0.7,
        });

        polyline.bindPopup(`
          <div style="min-width:160px">
            <h4 style="margin:0 0 8px 0">${route.nombre}</h4>
            ${
              route.descripcion
                ? `<p style="font-size:13px">${route.descripcion}</p>`
                : ""
            }
          </div>
        `);
        polyline.addTo(map);
        markersRef.current.push(polyline);
      } catch (error) {
        logger.error(`Error renderizando ruta ${route.nombre}:`, error);
      }
    });
  }, [routes, isReady]);

  // ============================================
  // MODO CAPTURA DE COORDENADAS
  // ============================================
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !captureMode) return;

    map.getContainer().style.cursor = "crosshair";

    const handleClick = (e: L.LeafletMouseEvent) => {
      const { lat, lng } = e.latlng;

      // Validar coordenadas
      const isValid = SpatialUtils.isPointInPolygon(lat, lng, CAMPUS_POLYGON);

      // Encontrar edificio más cercano
      let nearestInfo = "";
      try {
        const buildingPoints = buildings
          .filter((b) => b.ubicacion?.type === "Point")
          .map((b) => {
            const coords = b.ubicacion!.coordinates as [number, number];
            return {
              lat: coords[1],
              lng: coords[0],
              building: b,
            };
          });

        if (buildingPoints.length > 0) {
          const nearest = SpatialUtils.findNearestPoint(
            { lat, lng },
            buildingPoints
          );

          if (nearest?.building) {
            const distance = SpatialUtils.calculateDistance(
              { lat, lng },
              { lat: nearest.lat, lng: nearest.lng }
            );
            nearestInfo = `<p style="color:#27ae60;font-size:12px">🏢 Más cercano: ${
              nearest.building.nombre
            } (${Math.round(distance)}m)</p>`;
          }
        }
      } catch {
        // Ignorar error
      }

      // Marcador temporal
      const marker = L.marker([lat, lng], {
        icon: L.divIcon({
          html: '<div style="background:#ef4444;width:16px;height:16px;border-radius:50%;border:3px solid white;box-shadow:0 2px 6px rgba(239,68,68,0.5)"></div>',
          iconSize: [22, 22],
        }),
      });

      marker
        .bindPopup(
          `
        <div style="text-align:center">
          <h4>📍 Coordenadas Capturadas</h4>
          <p><strong>Lat:</strong> ${lat.toFixed(6)}</p>
          <p><strong>Lng:</strong> ${lng.toFixed(6)}</p>
          ${
            !isValid
              ? '<p style="color:#ef4444;font-weight:bold">⚠️ Fuera del campus</p>'
              : ""
          }
          ${nearestInfo}
          <button onclick="window.acceptCoords(${lat}, ${lng})" 
            style="background:${
              isValid ? "#27ae60" : "#ef4444"
            };color:white;border:none;padding:6px 12px;border-radius:4px;cursor:pointer;margin-top:6px">
            Usar coordenadas
          </button>
        </div>
      `
        )
        .openPopup()
        .addTo(map);

      markersRef.current.push(marker);
    };

    // Callback global
    interface WindowWithAcceptCoords extends Window {
      acceptCoords?: (lat: number, lng: number) => void;
    }

    (window as WindowWithAcceptCoords).acceptCoords = (
      lat: number,
      lng: number
    ) => {
      setCapturedCoords({ lat, lng });
      setCaptureMode(false);
      logger.info("Coordenadas capturadas:", { lat, lng });
    };

    map.on("click", handleClick);

    return () => {
      map.off("click", handleClick);
      map.getContainer().style.cursor = "";
      delete (window as WindowWithAcceptCoords).acceptCoords;
    };
  }, [captureMode, buildings, isReady]);

  // ============================================
  // UTILIDADES
  // ============================================
  const fitToBounds = useCallback((bounds?: L.LatLngBoundsExpression) => {
    const map = mapInstanceRef.current;
    if (!map) return;

    map.fitBounds(bounds || L.latLngBounds(UCN_COQUIMBO_BOUNDS), {
      padding: [50, 50],
      animate: true,
    });
  }, []);

  const flyTo = useCallback((lat: number, lng: number, zoom = 18) => {
    const map = mapInstanceRef.current;
    if (!map) return;
    map.flyTo([lat, lng], zoom);
  }, []);

  const resetView = useCallback(() => {
    fitToBounds();
  }, [fitToBounds]);

  const validateCoords = useCallback((lat: number, lng: number) => {
    return SpatialUtils.isPointInPolygon(lat, lng, CAMPUS_POLYGON);
  }, []);

  const findNearestBuilding = useCallback(
    (lat: number, lng: number, buildingsToSearch: Building[]) => {
      try {
        const buildingPoints = buildingsToSearch
          .filter((b) => b.ubicacion?.type === "Point")
          .map((b) => {
            const coords = b.ubicacion!.coordinates as [number, number];
            return {
              lat: coords[1],
              lng: coords[0],
              building: b,
            };
          });

        if (buildingPoints.length === 0) return null;

        const nearest = SpatialUtils.findNearestPoint(
          { lat, lng },
          buildingPoints
        );
        return nearest?.building || null;
      } catch {
        return null;
      }
    },
    []
  );

  const value: MapContextValue = {
    // Mapa
    mapRef,
    map: mapInstanceRef.current,
    mapInstance: mapInstanceRef.current, // Alias
    isReady,
    isMapReady: isReady, // Alias
    invalidateSize: () => mapInstanceRef.current?.invalidateSize(),

    // Coordenadas
    captureMode,
    capturedCoords,
    startCapture: () => setCaptureMode(true),
    stopCapture: () => setCaptureMode(false),
    clearCoords: () => setCapturedCoords(null),

    // Utilidades
    fitToBounds,
    flyTo,
    resetView,
    validateCoords,
    findNearestBuilding,
  };

  return <MapContext.Provider value={value}>{children}</MapContext.Provider>;
}

export function useMapContext() {
  const context = useContext(MapContext);
  if (!context) {
    throw new Error("useMapContext debe usarse dentro de MapProvider");
  }
  return context;
}
