// utils/routeMarkers.js

/**
 * ✅ UTILIDADES PARA CREACIÓN DE MARCADORES DE RUTA
 *
 * Funciones auxiliares para crear marcadores de Leaflet
 * y gestionar puntos de ruta.
 */

/**
 * Crear marcador de punto de ruta con Leaflet
 */
export const createRouteMarker = (mapInstance, lat, lng, options = {}) => {
  const {
    color = "#95a5a6",
    isExistingNode = false,
    nombre = "Punto",
    index = 0,
  } = options;

  if (!mapInstance || !window.L) {
    console.error("❌ MapInstance o Leaflet no disponible");
    return null;
  }

  const marker = window.L.marker([lat, lng], {
    icon: window.L.divIcon({
      html: `
        <div style="
          background-color: ${color}; 
          width: 18px; 
          height: 18px; 
          border-radius: 50%; 
          border: 3px solid white; 
          box-shadow: 0 2px 6px rgba(0,0,0,0.3);
          ${isExistingNode ? "animation: pulse 2s infinite;" : ""}
        "></div>
      `,
      iconSize: [24, 24],
      className: `temp-route-point ${isExistingNode ? "existing-node" : ""}`,
    }),
  }).addTo(mapInstance);

  // Popup informativo
  const popupContent = createMarkerPopup(
    lat,
    lng,
    nombre,
    index,
    isExistingNode
  );
  marker.bindPopup(popupContent).openPopup();

  return marker;
};

/**
 * Crear contenido del popup del marcador
 */
export const createMarkerPopup = (lat, lng, nombre, index, isExistingNode) => {
  let content = `
    <div style="text-align: center;">
      <strong>${nombre}</strong><br>
      Lat: ${lat.toFixed(6)}<br>
      Lng: ${lng.toFixed(6)}<br>
      <small>Punto ${index + 1}</small>
  `;

  if (isExistingNode) {
    content += `
      <br><small style="color: #9b59b6; font-weight: bold;">
        🔗 Nodo Existente
      </small>
    `;
  }

  content += `</div>`;
  return content;
};

/**
 * Obtener color según tipo de punto
 */
export const getPointColor = (tipoPunto, isExistingNode = false) => {
  if (isExistingNode) return "#9b59b6"; // Púrpura para nodos existentes

  switch (tipoPunto) {
    case "inicio":
      return "#27ae60"; // Verde
    case "fin":
      return "#e74c3c"; // Rojo
    case "intermedio":
      return "#3498db"; // Azul
    default:
      return "#95a5a6"; // Gris
  }
};

/**
 * Crear objeto de punto de ruta
 */
export const createPuntoData = (lat, lng, options = {}) => {
  const {
    orden = 1,
    nombre = `Punto ${orden}`,
    tipoPunto = "intermedio",
    esNodoExistente = false,
    idPuntoExistente = null,
    descripcion = null,
  } = options;

  return {
    orden,
    tipo_punto: tipoPunto,
    descripcion:
      descripcion || `${nombre} (${lat.toFixed(4)}, ${lng.toFixed(4)})`,
    nombre_punto: nombre,
    coordenadas: {
      type: "Point",
      coordinates: [lng, lat],
    },
    es_nodo_existente: esNodoExistente,
    ...(idPuntoExistente && { id_punto_existente: idPuntoExistente }),
  };
};

/**
 * Actualizar marcadores con colores según tipo
 */
export const updateMarkersWithColors = (
  mapInstance,
  puntos,
  existingMarkers = []
) => {
  if (!mapInstance) return [];

  // Limpiar marcadores existentes
  existingMarkers.forEach((marker) => {
    if (mapInstance.hasLayer(marker)) {
      mapInstance.removeLayer(marker);
    }
  });

  // Crear nuevos marcadores
  const newMarkers = puntos.map((punto, index) => {
    const [lng, lat] = punto.coordenadas.coordinates;
    const color = getPointColor(punto.tipo_punto, punto.es_nodo_existente);

    return createRouteMarker(mapInstance, lat, lng, {
      color,
      isExistingNode: punto.es_nodo_existente,
      nombre: punto.nombre_punto,
      index,
    });
  });

  return newMarkers;
};

/**
 * Dibujar línea de ruta
 */
export const drawRouteLine = (mapInstance, puntos, existingLine = null) => {
  // Early return: Validaciones
  if (!mapInstance || !puntos || puntos.length < 2) {
    console.warn("⚠️ No se puede dibujar línea: faltan datos");
    return null;
  }

  // Limpiar línea existente
  if (existingLine && mapInstance.hasLayer(existingLine)) {
    mapInstance.removeLayer(existingLine);
  }

  // Crear coordenadas para la línea
  const coordinates = puntos.map((p) => [
    p.coordenadas.coordinates[1], // lat
    p.coordenadas.coordinates[0], // lng
  ]);

  // Crear y agregar línea
  const line = window.L.polyline(coordinates, {
    color: "#e74c3c",
    weight: 5,
    opacity: 0.8,
  }).addTo(mapInstance);

  return line;
};

/**
 * Limpiar todos los marcadores temporales
 */
export const clearTempMarkers = (mapInstance, markers = [], line = null) => {
  if (!mapInstance) return;

  // Limpiar marcadores
  markers.forEach((marker) => {
    if (mapInstance.hasLayer(marker)) {
      mapInstance.removeLayer(marker);
    }
  });

  // Limpiar línea
  if (line && mapInstance.hasLayer(line)) {
    mapInstance.removeLayer(line);
  }
};
