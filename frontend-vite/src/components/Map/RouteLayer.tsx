import { useRouteLayer } from "@/hooks/useRouteLayer";
import type { Route } from "@/types";
import type L from "leaflet";

interface RouteLayerProps {
  mapInstance: L.Map | null;
  routes: Route[];
  onRouteClick?: (route: Route) => void;
  selectedRouteId?: string | number | null;
}

/**
 * Componente declarativo para renderizar rutas en el mapa
 * Toda la lógica está en el hook useRouteLayer
 */
export function RouteLayer({
  mapInstance,
  routes,
  onRouteClick,
  selectedRouteId,
}: RouteLayerProps) {
  useRouteLayer({
    mapInstance,
    routes,
    onRouteClick,
    selectedRouteId,
  });

  // Este componente no renderiza nada en el DOM de React
  // Todo se renderiza directamente en el mapa de Leaflet
  return null;
}
