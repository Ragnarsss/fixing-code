import * as turf from "@turf/turf";
import type { Coordinates, PointWithBuilding } from "../types";

export const SpatialUtils = {
  /**
   * Calcular distancia entre dos puntos usando Turf.js
   */
  calculateDistance(point1: Coordinates, point2: Coordinates): number {
    try {
      if (!point1 || !point2) {
        console.warn("❌ Puntos inválidos para calcular distancia");
        return Infinity;
      }

      const { lat: lat1, lng: lng1 } = point1;
      const { lat: lat2, lng: lng2 } = point2;

      // Validar que las coordenadas sean números
      if (
        typeof lat1 !== "number" ||
        typeof lng1 !== "number" ||
        typeof lat2 !== "number" ||
        typeof lng2 !== "number" ||
        isNaN(lat1) ||
        isNaN(lng1) ||
        isNaN(lat2) ||
        isNaN(lng2)
      ) {
        console.warn("❌ Coordenadas inválidas para calcular distancia:", {
          point1,
          point2,
        });
        return Infinity;
      }

      // Usar Turf.js para cálculo más preciso
      const from = turf.point([lng1, lat1]);
      const to = turf.point([lng2, lat2]);
      const distance = turf.distance(from, to, { units: "meters" });

      return distance;
    } catch (error) {
      console.error("❌ Error calculando distancia:", error);
      return Infinity;
    }
  },

  /**
   * Calcular longitud total de una ruta
   */
  calculateRouteLength(
    coordinates: [number, number][],
    units = "meters" as const
  ): number {
    if (!coordinates || coordinates.length < 2) return 0;
    try {
      const line = turf.lineString(coordinates);
      return turf.length(line, { units });
    } catch (error) {
      console.error("Error calculando longitud de ruta:", error);
      return 0;
    }
  },

  /**
   * Verificar si un punto está dentro de un polígono
   */
  isPointInPolygon(
    lat: number,
    lng: number,
    polygonCoords: [number, number][]
  ): boolean {
    try {
      const turfPolygon = turf.polygon([polygonCoords]);
      const testPoint = turf.point([lng, lat]);
      return turf.booleanPointInPolygon(testPoint, turfPolygon);
    } catch (error) {
      console.error("Error verificando punto en polígono:", error);
      return false;
    }
  },

  /**
   * Calcular área de un polígono
   */
  calculatePolygonArea(polygonCoords: [number, number][]): number {
    try {
      const turfPolygon = turf.polygon([polygonCoords]);
      return turf.area(turfPolygon);
    } catch (error) {
      console.error("Error calculando área:", error);
      return 0;
    }
  },

  /**
   * Encontrar el punto más cercano de una lista
   */
  findNearestPoint(
    targetPoint: Coordinates,
    points: PointWithBuilding[]
  ): PointWithBuilding | null {
    try {
      if (!targetPoint || !points || !points.length) {
        console.warn("❌ Puntos inválidos para encontrar el más cercano");
        return null;
      }

      let nearestPoint: PointWithBuilding | null = null;
      let minDistance = Infinity;

      // Filtrar puntos válidos
      const validPoints = points.filter(
        (point) =>
          point &&
          typeof point.lat === "number" &&
          typeof point.lng === "number" &&
          !isNaN(point.lat) &&
          !isNaN(point.lng)
      );

      if (validPoints.length === 0) {
        console.warn("❌ No hay puntos válidos para comparar");
        return null;
      }

      for (const point of validPoints) {
        try {
          const distance = this.calculateDistance(targetPoint, point);

          if (distance < minDistance) {
            minDistance = distance;
            nearestPoint = point;
          }
        } catch (error) {
          console.warn(
            "❌ Error calculando distancia para punto:",
            point,
            error
          );
          continue;
        }
      }

      if (nearestPoint) {
        console.log(
          `📍 Punto más cercano encontrado: ${
            nearestPoint.building?.nombre || "N/A"
          } (${Math.round(minDistance)}m)`
        );
      }
      return nearestPoint;
    } catch (error) {
      console.error("❌ Error en findNearestPoint:", error);
      return null;
    }
  },

  /**
   * Calcular punto a lo largo de una línea
   */
  pointAlongLine(
    coordinates: [number, number][],
    distance: number,
    units = "meters" as const
  ): [number, number] | null {
    try {
      const line = turf.lineString(coordinates);
      const pointOnLine = turf.along(line, distance, { units });
      return pointOnLine.geometry.coordinates as [number, number];
    } catch (error) {
      console.error("Error calculando punto en línea:", error);
      return null;
    }
  },

  /**
   * Calcular rumbo entre dos puntos
   */
  calculateBearing(point1: Coordinates, point2: Coordinates): number {
    try {
      return turf.bearing([point1.lng, point1.lat], [point2.lng, point2.lat]);
    } catch (error) {
      console.error("Error calculando rumbo:", error);
      return 0;
    }
  },

  /**
   * Calcular destino desde un punto con rumbo y distancia
   */
  calculateDestination(
    startPoint: Coordinates,
    distance: number,
    bearing: number,
    units = "meters" as const
  ): [number, number] | null {
    try {
      const destinationPoint = turf.destination(
        [startPoint.lng, startPoint.lat],
        distance,
        bearing,
        { units }
      );
      return destinationPoint.geometry.coordinates as [number, number];
    } catch (error) {
      console.error("Error calculando destino:", error);
      return null;
    }
  },

  /**
   * Calcular centroide de un conjunto de puntos
   */
  calculateCentroid(points: Coordinates[]): [number, number] | null {
    try {
      const turfPoints = points.map((p) => turf.point([p.lng, p.lat]));
      const centroidPoint = turf.centroid({
        type: "FeatureCollection",
        features: turfPoints,
      });
      return centroidPoint.geometry.coordinates as [number, number];
    } catch (error) {
      console.error("Error calculando centroide:", error);
      return null;
    }
  },

  /**
   * Calcular bounding box
   */
  calculateBoundingBox(
    points: Coordinates[]
  ): [number, number, number, number] | null {
    try {
      const turfPoints = points.map((p) => turf.point([p.lng, p.lat]));
      const bboxCoords = turf.bbox({
        type: "FeatureCollection",
        features: turfPoints,
      });
      return bboxCoords as [number, number, number, number];
    } catch (error) {
      console.error("Error calculando bounding box:", error);
      return null;
    }
  },

  /**
   * Validar geometría de línea
   */
  isValidLineString(coordinates: [number, number][]): boolean {
    try {
      if (!coordinates || coordinates.length < 2) return false;
      const line = turf.lineString(coordinates);
      return line !== null;
    } catch {
      return false;
    }
  },

  /**
   * Simplificar línea (reducir puntos)
   */
  simplifyLine(
    coordinates: [number, number][],
    tolerance = 0.0001,
    highQuality = false
  ): [number, number][] {
    try {
      const line = turf.lineString(coordinates);
      const simplified = turf.simplify(line, { tolerance, highQuality });
      return simplified.geometry.coordinates as [number, number][];
    } catch {
      console.error("Error simplificando línea");
      return coordinates;
    }
  },

  /**
   * Calcular distancia de un punto a una línea (segmento)
   */
  calculateDistanceToLine(
    point: Coordinates,
    lineStart: Coordinates,
    lineEnd: Coordinates
  ): number {
    try {
      const pt = turf.point([point.lng, point.lat]);
      const line = turf.lineString([
        [lineStart.lng, lineStart.lat],
        [lineEnd.lng, lineEnd.lat],
      ]);
      const distance = turf.pointToLineDistance(pt, line, { units: "meters" });
      return distance;
    } catch (error) {
      console.error("Error calculando distancia punto-línea:", error);
      return Infinity;
    }
  },
};

export default SpatialUtils;
