/**
 * Utilidades para extracción y validación de coordenadas
 */

import type { Building } from "@/types";

/**
 * Extrae coordenadas lat/lng de un edificio
 * Soporta formato GeoJSON Point y propiedades lat/lng
 */
export function extractBuildingCoordinates(
  building: Building
): { lat: number; lng: number } | null {
  // Formato GeoJSON Point
  if (building.ubicacion?.type === "Point") {
    const coords = building.ubicacion.coordinates;
    if (Array.isArray(coords) && coords.length === 2) {
      const [lng, lat] = coords;
      return { lat, lng };
    }
  }

  // Formato directo (legacy)
  if (
    typeof building.lat === "number" &&
    typeof building.lng === "number" &&
    !isNaN(building.lat) &&
    !isNaN(building.lng)
  ) {
    return { lat: building.lat, lng: building.lng };
  }

  return null;
}

/**
 * Valida que las coordenadas sean números válidos
 */
export function isValidCoordinate(value: unknown): value is number {
  return typeof value === "number" && !isNaN(value) && isFinite(value);
}

/**
 * Valida un par de coordenadas
 */
export function areValidCoordinates(lat: unknown, lng: unknown): lat is number {
  return isValidCoordinate(lat) && isValidCoordinate(lng);
}
