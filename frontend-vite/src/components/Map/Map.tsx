import { useEffect } from "react";
import { useMapContext } from "../../contexts/MapContext";
import { useBuildingContext } from "../../contexts/BuildingContext";
import { useRouteContext } from "../../contexts/RouteContext";
import "./Map.css";

export const Map = () => {
  const { mapRef, isMapReady, invalidateSize } = useMapContext();
  const { buildings } = useBuildingContext();
  const { routes } = useRouteContext();

  useEffect(() => {
    if (isMapReady && invalidateSize) {
      const timer = setTimeout(() => {
        invalidateSize();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [isMapReady, invalidateSize]);

  return (
    <div className="map-container">
      <div ref={mapRef} className="map-element" />
      {!isMapReady && (
        <div className="map-loading">
          <p>Cargando mapa...</p>
        </div>
      )}
      {isMapReady && (
        <div className="map-info">
          <p>
            {buildings.length} edificios | {routes.length} rutas
          </p>
        </div>
      )}
    </div>
  );
};
