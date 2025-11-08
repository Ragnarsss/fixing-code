/**
 * Constantes para íconos del mapa
 * Centralizadas para evitar duplicación y facilitar mantenimiento
 */

export const ICON_STYLES = {
  database: {
    backgroundColor: "#ae279eff",
    width: 14,
    height: 14,
    borderRadius: "50%",
    border: "2px solid white",
    boxShadow: "0 2px 4px rgba(0,0,0,0.3)",
  },
  tempCoordinate: {
    backgroundColor: "#e74c3c",
    width: 16,
    height: 16,
    borderRadius: "50%",
    border: "3px solid white",
    boxShadow: "0 2px 6px rgba(231,76,60,0.5)",
  },
} as const;

export const ICON_SIZES = {
  database: [18, 18] as [number, number],
  tempCoordinate: [22, 22] as [number, number],
} as const;

export const ICON_CLASSES = {
  database: "database-building-icon",
  tempCoordinate: "temp-coordinate-icon",
  buildingPolygon: "building-polygon",
} as const;

/**
 * Genera HTML para un ícono de divIcon de Leaflet
 */
export function createIconHTML(
  styles: (typeof ICON_STYLES)[keyof typeof ICON_STYLES]
): string {
  return `<div style="
    background-color: ${styles.backgroundColor};
    width: ${styles.width}px;
    height: ${styles.height}px;
    border-radius: ${styles.borderRadius};
    border: ${styles.border};
    box-shadow: ${styles.boxShadow};
  "></div>`;
}
