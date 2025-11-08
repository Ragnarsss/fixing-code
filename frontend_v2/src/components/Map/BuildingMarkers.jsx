import { useEffect } from "react";
import L from "leaflet";
import { SpatialUtils } from "../../utils/spatialUtils";

/**
 * Configuración de ícono para edificios de base de datos
 */
const createDatabaseIcon = () =>
  L.divIcon({
    html: `<div style="background-color: #ae279eff;
                width: 14px; height: 14px;
               border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>`,
    iconSize: [18, 18],
    className: "database-building-icon",
  });

/**
 * Hook para renderizar marcadores de edificios en el mapa
 * Maneja la creación, actualización y limpieza de capas de Leaflet
 */
export const useBuildingMarkers = (mapInstance, buildings, isMapReady) => {
  useEffect(() => {
    if (!mapInstance || !isMapReady || !buildings) return;

    const layers = [];

    buildings.forEach((building) => {
      if (!building.ubicacion) return;

      let layer = null;

      try {
        // Renderizar como punto
        if (building.ubicacion.type === "Point") {
          const [lng, lat] = building.ubicacion.coordinates;
          layer = L.marker([lat, lng], { icon: createDatabaseIcon() });
        }
        // Renderizar como polígono
        else if (building.ubicacion.type === "Polygon") {
          const coords = building.ubicacion.coordinates[0].map((c) => [
            c[1],
            c[0],
          ]);
          layer = L.polygon(coords, {
            color: "#27ae60",
            weight: 3,
            fillOpacity: 0.3,
            className: "building-polygon",
          });
        }

        if (layer) {
          // Calcular área para polígonos
          let areaInfo = "";
          if (building.ubicacion.type === "Polygon") {
            try {
              const area = SpatialUtils.calculatePolygonArea(
                building.ubicacion.coordinates[0]
              );
              areaInfo = `<p><strong>Área aproximada:</strong> ${Math.round(
                area
              )} m²</p>`;
            } catch (error) {
              console.error("Error calculando área:", error);
            }
          }

          // Crear popup con información del edificio
          const popup = `
            <div style="min-width:200px;">
              <h4>${building.nombre || "Sin nombre"}</h4>
              <p><strong>Descripción:</strong> ${
                building.descripcion || "Sin descripción"
              }</p>
              <p><strong>Categoría:</strong> ${
                building.categoria || building.tipo || "No especificada"
              }</p>
              ${areaInfo}
            </div>`;

          layer.bindPopup(popup).addTo(mapInstance);
          layers.push(layer);
        }
      } catch (error) {
        console.error(
          "❌ Error renderizando edificio:",
          building.nombre,
          error
        );
      }
    });

    console.log(`🏢 ${layers.length} edificios renderizados en el mapa`);

    // Cleanup: remover todas las capas cuando el componente se desmonte o buildings cambien
    return () => {
      layers.forEach((layer) => {
        if (mapInstance.hasLayer(layer)) {
          mapInstance.removeLayer(layer);
        }
      });
    };
  }, [mapInstance, buildings, isMapReady]);
};
