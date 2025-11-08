// ============================================
// BUILDING TYPES
// ============================================

export interface Building {
  id?: string | number;
  _id?: string;
  id_edificio?: number;
  nombre: string;
  descripcion?: string;
  categoria?: string;
  tipo?: string;
  estado?: string;
  lat?: number;
  lng?: number;
  ubicacion?: GeoJSONPoint | GeoJSONPolygon;
  salas?: Room[];
}

// ============================================
// ROOM TYPES
// ============================================

export interface Room {
  id?: string | number;
  id_sala?: number;
  nombre_sala: string;
  tipo_sala?: string;
  capacidad?: number;
  piso?: number;
  accesible_silla_ruedas?: boolean;
  edificio_id?: string | number;
  id_edificio?: string | number;
  edificio?: Building;
  longitud?: number;
  latitud?: number;
}

// ============================================
// ROUTE TYPES
// ============================================

export interface Route {
  id?: string | number;
  nombre: string;
  descripcion?: string;
  origen: string;
  destino: string;
  tipo?: "peatonal" | "vehicular" | "accesible" | "emergencia" | "rapida";
  tipo_ruta?: "peatonal" | "vehicular" | "accesible" | "emergencia" | "rapida";
  distancia?: number;
  tiempo_estimado?: number;
  estado?: "activo" | "inactivo" | "mantenimiento";
  geometria?: GeoJSONLineString;
  puntos_ruta?: RouteNode[];
}

export interface RouteNode {
  id?: string | number;
  puntoId?: string | number;
  routeId?: string | number;
  routeName?: string;
  nombre?: string;
  nombre_punto?: string;
  orden: number;
  tipo?: "inicio" | "intermedio" | "fin";
  tipo_punto?: "inicio" | "intermedio" | "fin";
  coordenadas: GeoJSONPoint & {
    lat?: number;
    lng?: number;
  };
  descripcion?: string;
  es_inicio?: boolean;
  es_fin?: boolean;
  es_nodo_existente?: boolean;
  id_punto_existente?: string | number;
}

// ============================================
// GEOJSON TYPES
// ============================================

export interface GeoJSONPoint {
  type: "Point";
  coordinates: [number, number]; // [lng, lat]
}

export interface GeoJSONLineString {
  type: "LineString";
  coordinates: [number, number][]; // [[lng, lat], ...]
}

export interface GeoJSONPolygon {
  type: "Polygon";
  coordinates: [number, number][][]; // [[[lng, lat], ...]]
}

// ============================================
// COORDINATE TYPES
// ============================================

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface MapBounds {
  southWest: Coordinates;
  northEast: Coordinates;
}

// ============================================
// FORM DATA TYPES
// ============================================

export interface BuildingFormData {
  nombre: string;
  descripcion?: string;
  categoria: string;
  estado?: string;
  lat: number;
  lng: number;
}

export interface RoomFormData {
  nombre_sala: string;
  tipo_sala?: string;
  capacidad?: number;
  piso?: number;
  edificio_id?: string | number;
}

export interface RouteFormData {
  nombre: string;
  descripcion?: string;
  origen: string;
  destino: string;
  tipo_ruta?: "peatonal" | "vehicular" | "accesible";
  puntos_ruta?: RouteNode[];
}

// ============================================
// API RESPONSE TYPES
// ============================================

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

// ============================================
// STATUS TYPES
// ============================================

export type BackendStatus = "checking" | "connected" | "error";
export type GeoServerStatus = "checking" | "connected" | "error";

// ============================================
// SELECT OPTION TYPES
// ============================================

export interface SelectOption {
  value: string;
  label: string;
}

// ============================================
// VALIDATION ERROR TYPES
// ============================================

export interface ValidationError {
  type: string;
  lat?: number;
  lng?: number;
  message: string;
}

// ============================================
// POINT WITH BUILDING TYPES
// ============================================

export interface PointWithBuilding extends Coordinates {
  building?: Building;
}
