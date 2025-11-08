import { buildingService } from "@/services/buildingService";
import geoServerAPI from "@/services/geoServerAPI";
import { roomService } from "@/services/roomService";
import type { Building } from "@/types";
import { createModuleLogger } from "@/utils/logger";
import SpatialUtils from "@/utils/spatialUtils";
import type { ReactNode } from "react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

const logger = createModuleLogger("BuildingContext");

interface Room {
  id: string | number;
  nombre_sala: string;
  piso: number;
  tipo_sala: string;
  accesible_silla_ruedas: boolean;
  id_edificio: string | number;
}

interface GeoServerFeature {
  type: string;
  geometry: {
    type: "Point" | "Polygon";
    coordinates: number[] | number[][][];
  };
  properties: {
    nombre?: string;
    descripcion?: string;
    categoria?: string;
    tipo?: string;
    estado?: string;
  };
}

interface BuildingAnalytics {
  total_edificios: number;
  edificios_validos: number;
  edificios_invalidos: number;
  total_salas: number;
  edificios_por_tipo: Record<string, number>;
  area_total: number;
  distancia_promedio_centro: number;
  distribucion_ubicacion: {
    puntos: number;
    poligonos: number;
  };
}

interface BuildingWithAnalysis extends Building {
  ubicacion_valida?: boolean;
  distancia_al_centro?: number;
  area_calculada?: number;
  es_poligono?: boolean;
  centroide?: [number, number] | null;
  bounding_box?: [number, number, number, number] | null;
  salas_analysis?: {
    total_salas: number;
    pisos_count: number;
    pisos: number[];
    densidad_salas: number;
  };
}

interface BuildingContextValue {
  // ============ ESTADO ============
  buildings: BuildingWithAnalysis[];
  loading: boolean;
  error: string | null;
  geoServerFeatures: GeoServerFeature[];
  buildingAnalytics: BuildingAnalytics | null;
  backendStatus: "checking" | "connected" | "error";

  // ============ EDIFICIOS ============
  loadBuildings: () => Promise<void>;
  createBuilding: (data: Omit<Building, "id">) => Promise<void>;
  updateBuilding: (
    id: string | number,
    data: Partial<Building>
  ) => Promise<void>;
  deleteBuilding: (id: string | number) => Promise<void>;
  getBuildingById: (id: string | number) => BuildingWithAnalysis | undefined;

  // ============ SALAS ============
  createRooms: (data: Omit<Room, "id">[]) => Promise<void>;
  updateRoom: (id: string | number, data: Partial<Room>) => Promise<void>;
  deleteRoom: (id: string | number) => Promise<void>;

  // ============ GEOSERVER ============
  loadGeoServerData: () => Promise<void>;
  syncGeoServerToBackend: () => Promise<void>;

  // ============ ANÁLISIS ESPACIAL ============
  findBuildingsNearPoint: (
    point: { lat: number; lng: number },
    maxDistance?: number
  ) => BuildingWithAnalysis[];
  getDensityStats: () => {
    total_edificios: number;
    total_salas: number;
    area_total: number;
    densidad_edificios: string;
    densidad_salas: string;
    edificios_por_hectarea: string;
  } | null;
  checkBackendHealth: () => Promise<void>;

  // ============ UTILIDADES ============
  hasBuildings: boolean;
  totalRooms: number;
  isValidBuilding: (building: Building) => boolean;
  turfEnabled: boolean;
}

const BuildingContext = createContext<BuildingContextValue | null>(null);

// Campus UCN Coquimbo boundaries
const CAMPUS_POLYGON: [number, number][] = [
  [-71.355622, -29.967316],
  [-71.346738, -29.967316],
  [-71.346738, -29.963208],
  [-71.355622, -29.963208],
  [-71.355622, -29.967316],
];

const CAMPUS_CENTER = { lat: -29.965262, lng: -71.35118 };
const AREA_CAMPUS_APROX = 200000; // 20 hectáreas en m²

export function BuildingProvider({ children }: { children: ReactNode }) {
  const [buildings, setBuildings] = useState<BuildingWithAnalysis[]>([]);
  const [geoServerFeatures, setGeoServerFeatures] = useState<
    GeoServerFeature[]
  >([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [buildingAnalytics, setBuildingAnalytics] =
    useState<BuildingAnalytics | null>(null);
  const [backendStatus, setBackendStatus] = useState<
    "checking" | "connected" | "error"
  >("checking");

  // ============================================
  // ENRIQUECER EDIFICIOS CON ANÁLISIS TURF
  // ============================================
  const enrichBuildingWithAnalysis = useCallback(
    (building: Building): BuildingWithAnalysis => {
      const enriched: BuildingWithAnalysis = { ...building };

      try {
        if (!building.ubicacion) return enriched;

        // Análisis para Point
        if (building.ubicacion.type === "Point") {
          const [lng, lat] = building.ubicacion.coordinates;

          enriched.ubicacion_valida = SpatialUtils.isPointInPolygon(
            lat,
            lng,
            CAMPUS_POLYGON
          );

          enriched.distancia_al_centro = Math.round(
            SpatialUtils.calculateDistance({ lat, lng }, CAMPUS_CENTER)
          );

          enriched.centroide = [lng, lat];
        }
        // Análisis para Polygon
        else if (building.ubicacion.type === "Polygon") {
          enriched.es_poligono = true;

          const coords = building.ubicacion.coordinates[0];
          enriched.area_calculada = Math.round(
            SpatialUtils.calculatePolygonArea(coords)
          );

          const points = coords.map((c) => ({ lng: c[0], lat: c[1] }));
          enriched.centroide = SpatialUtils.calculateCentroid(points);
          enriched.bounding_box = SpatialUtils.calculateBoundingBox(points);
        }

        // Análisis de salas
        if (building.salas?.length) {
          const pisos = [...new Set(building.salas.map((s) => s.piso || 1))];
          enriched.salas_analysis = {
            total_salas: building.salas.length,
            pisos_count: pisos.length,
            pisos: pisos.sort((a, b) => a - b),
            densidad_salas:
              building.salas.length / (enriched.area_calculada || 1),
          };
        }
      } catch (error) {
        logger.error(`Error analizando edificio ${building.nombre}:`, error);
      }

      return enriched;
    },
    []
  );

  // ============================================
  // CALCULAR ANALÍTICAS GLOBALES
  // ============================================
  const calculateBuildingAnalytics = useCallback(
    (buildingsData: BuildingWithAnalysis[]) => {
      if (!buildingsData.length) {
        setBuildingAnalytics(null);
        return;
      }

      const analytics: BuildingAnalytics = {
        total_edificios: buildingsData.length,
        edificios_validos: 0,
        edificios_invalidos: 0,
        total_salas: 0,
        edificios_por_tipo: {},
        area_total: 0,
        distancia_promedio_centro: 0,
        distribucion_ubicacion: { puntos: 0, poligonos: 0 },
      };

      let totalDistancia = 0;
      let edificiosConDistancia = 0;

      buildingsData.forEach((building) => {
        // Validez
        if (building.ubicacion_valida) {
          analytics.edificios_validos++;
        } else {
          analytics.edificios_invalidos++;
        }

        // Tipo de geometría
        if (building.es_poligono) {
          analytics.distribucion_ubicacion.poligonos++;
          analytics.area_total += building.area_calculada || 0;
        } else {
          analytics.distribucion_ubicacion.puntos++;
        }

        // Tipo de edificio
        const tipo = building.tipo || "académico";
        analytics.edificios_por_tipo[tipo] =
          (analytics.edificios_por_tipo[tipo] || 0) + 1;

        // Salas
        analytics.total_salas += building.salas_analysis?.total_salas || 0;

        // Distancia
        if (building.distancia_al_centro) {
          totalDistancia += building.distancia_al_centro;
          edificiosConDistancia++;
        }
      });

      analytics.distancia_promedio_centro =
        edificiosConDistancia > 0
          ? Math.round(totalDistancia / edificiosConDistancia)
          : 0;

      setBuildingAnalytics(analytics);
      logger.info("Analytics calculadas:", analytics);
    },
    []
  );

  // ============================================
  // CARGAR EDIFICIOS DEL BACKEND
  // ============================================
  const loadBuildings = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await buildingService.getAllBuildings();
      const enrichedBuildings = response.map(enrichBuildingWithAnalysis);

      setBuildings(enrichedBuildings);
      calculateBuildingAnalytics(enrichedBuildings);
      setBackendStatus("connected");

      logger.info(
        `${enrichedBuildings.length} edificios cargados con análisis Turf`
      );
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Error cargando edificios";
      logger.error(message);
      setError(message);
      setBackendStatus("error");
    } finally {
      setLoading(false);
    }
  }, [enrichBuildingWithAnalysis, calculateBuildingAnalytics]);

  // ============================================
  // CREAR EDIFICIO
  // ============================================
  const createBuilding = useCallback(async (data: Omit<Building, "id">) => {
    try {
      setLoading(true);

      const response = await buildingService.createBuilding(data);
      setBuildings((prev) => [...prev, response]);

      logger.info(`Edificio creado: ${data.nombre}`);
    } catch (err) {
      logger.error("Error creando edificio:", err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // ============================================
  // ACTUALIZAR EDIFICIO
  // ============================================
  const updateBuilding = useCallback(
    async (id: string | number, data: Partial<Building>) => {
      try {
        setLoading(true);

        const response = await buildingService.updateBuilding(id, data);
        setBuildings((prev) =>
          prev.map((b) => (b.id === id ? { ...b, ...response } : b))
        );

        logger.info(`Edificio actualizado: ${id}`);
      } catch (err) {
        logger.error("Error actualizando edificio:", err);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // ============================================
  // ELIMINAR EDIFICIO
  // ============================================
  const deleteBuilding = useCallback(async (id: string | number) => {
    try {
      setLoading(true);

      await buildingService.deleteBuilding(id);
      setBuildings((prev) => prev.filter((b) => b.id !== id));

      logger.info(`Edificio eliminado: ${id}`);
    } catch (err) {
      logger.error("Error eliminando edificio:", err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // ============================================
  // OBTENER EDIFICIO POR ID
  // ============================================
  const getBuildingById = useCallback(
    (id: string | number) => buildings.find((b) => b.id === id),
    [buildings]
  );

  // ============================================
  // CREAR SALAS (MÚLTIPLES)
  // ============================================
  const createRooms = useCallback(
    async (roomsData: Omit<Room, "id">[]) => {
      try {
        setLoading(true);

        await roomService.createRooms(roomsData);
        await loadBuildings(); // Recargar edificios con salas actualizadas

        logger.info(`${roomsData.length} salas creadas`);
      } catch (err) {
        logger.error("Error creando salas:", err);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [loadBuildings]
  );

  // ============================================
  // ACTUALIZAR SALA
  // ============================================
  const updateRoom = useCallback(
    async (id: string | number, data: Partial<Room>) => {
      try {
        setLoading(true);

        await roomService.updateRoom(id, data);
        await loadBuildings();

        logger.info(`Sala actualizada: ${id}`);
      } catch (err) {
        logger.error("Error actualizando sala:", err);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [loadBuildings]
  );

  // ============================================
  // ELIMINAR SALA
  // ============================================
  const deleteRoom = useCallback(
    async (id: string | number) => {
      try {
        setLoading(true);

        await roomService.deleteRoom(id);
        await loadBuildings();

        logger.info(`Sala eliminada: ${id}`);
      } catch (err) {
        logger.error("Error eliminando sala:", err);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [loadBuildings]
  );

  // ============================================
  // CARGAR DATOS DE GEOSERVER
  // ============================================
  const loadGeoServerData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await geoServerAPI.getWFSFeatures();
      const features = (response?.features || []) as GeoServerFeature[];

      setGeoServerFeatures(features);
      logger.info(`${features.length} features de GeoServer cargados`);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Error cargando GeoServer";
      logger.error(message);
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  // ============================================
  // SINCRONIZAR GEOSERVER → BACKEND
  // ============================================
  const syncGeoServerToBackend = useCallback(async () => {
    try {
      setLoading(true);

      // Convertir features a buildings
      const buildingsToCreate = geoServerFeatures.map((feature) => ({
        nombre: feature.properties.nombre || "Sin nombre",
        descripcion: feature.properties.descripcion || "",
        categoria:
          feature.properties.categoria ||
          feature.properties.tipo ||
          "académico",
        estado: (feature.properties.estado as Building["estado"]) || "activo",
        ubicacion: feature.geometry,
      }));

      // Crear edificios en paralelo
      const results = await Promise.allSettled(
        buildingsToCreate.map((b) =>
          buildingService.createBuilding(b as Omit<Building, "id">)
        )
      );

      const success = results.filter((r) => r.status === "fulfilled").length;
      logger.info(
        `${success}/${geoServerFeatures.length} edificios sincronizados`
      );

      await loadBuildings();
    } catch (err) {
      logger.error("Error sincronizando GeoServer:", err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [geoServerFeatures, loadBuildings]);

  // ============================================
  // ENCONTRAR EDIFICIOS CERCANOS
  // ============================================
  const findBuildingsNearPoint = useCallback(
    (point: { lat: number; lng: number }, maxDistance = 200) => {
      try {
        const cercanos = buildings.filter((building) => {
          if (!building.ubicacion || building.ubicacion.type !== "Point")
            return false;

          const [lng, lat] = building.ubicacion.coordinates;
          const distance = SpatialUtils.calculateDistance(point, { lat, lng });
          return distance <= maxDistance;
        });

        // Ordenar por distancia
        cercanos.sort((a, b) => {
          const [lngA, latA] = a.ubicacion!.coordinates as [number, number];
          const [lngB, latB] = b.ubicacion!.coordinates as [number, number];

          const distA = SpatialUtils.calculateDistance(point, {
            lat: latA,
            lng: lngA,
          });
          const distB = SpatialUtils.calculateDistance(point, {
            lat: latB,
            lng: lngB,
          });

          return distA - distB;
        });

        logger.info(
          `${cercanos.length} edificios encontrados dentro de ${maxDistance}m`
        );
        return cercanos;
      } catch (error) {
        logger.error("Error en findBuildingsNearPoint:", error);
        return [];
      }
    },
    [buildings]
  );

  // ============================================
  // ESTADÍSTICAS DE DENSIDAD
  // ============================================
  const getDensityStats = useCallback(() => {
    if (!buildings.length || !buildingAnalytics) return null;

    const stats = {
      total_edificios: buildings.length,
      total_salas: buildingAnalytics.total_salas,
      area_total: buildingAnalytics.area_total,
      densidad_edificios: "0",
      densidad_salas: "0",
      edificios_por_hectarea: "0",
    };

    // Calcular densidad (asumiendo área aproximada del campus)
    stats.densidad_edificios = (
      (stats.total_edificios / AREA_CAMPUS_APROX) *
      10000
    ).toFixed(2);
    stats.densidad_salas = (
      (stats.total_salas / AREA_CAMPUS_APROX) *
      10000
    ).toFixed(2);
    stats.edificios_por_hectarea = (stats.total_edificios / 20).toFixed(1);

    return stats;
  }, [buildings, buildingAnalytics]);

  // ============================================
  // VERIFICAR SALUD DEL BACKEND
  // ============================================
  const checkBackendHealth = useCallback(async () => {
    try {
      logger.info("Verificando salud del backend...");
      await buildingService.getAllBuildings();
      setBackendStatus("connected");
      logger.info("Backend saludable");
    } catch (err) {
      logger.error("Backend no disponible:", err);
      setBackendStatus("error");
      throw err;
    }
  }, []);

  // ============================================
  // VALIDAR EDIFICIO
  // ============================================
  const isValidBuilding = useCallback((building: Building) => {
    return building && building.ubicacion !== undefined;
  }, []);

  // ============================================
  // CARGAR EDIFICIOS AL MONTAR
  // ============================================
  useEffect(() => {
    loadBuildings();

    // Verificar salud del backend periódicamente
    const healthCheckInterval = setInterval(() => {
      checkBackendHealth().catch(() => {
        // El error ya se maneja en checkBackendHealth
      });
    }, 30000); // Cada 30 segundos

    return () => clearInterval(healthCheckInterval);
  }, [loadBuildings, checkBackendHealth]);

  // ============================================
  // UTILIDADES
  // ============================================
  const totalRooms = buildings.reduce(
    (sum, b) => sum + (b.salas?.length || 0),
    0
  );

  const value: BuildingContextValue = {
    // Estado
    buildings,
    loading,
    error,
    geoServerFeatures,
    buildingAnalytics,
    backendStatus,

    // Edificios
    loadBuildings,
    createBuilding,
    updateBuilding,
    deleteBuilding,
    getBuildingById,

    // Salas
    createRooms,
    updateRoom,
    deleteRoom,

    // GeoServer
    loadGeoServerData,
    syncGeoServerToBackend,

    // Análisis espacial
    findBuildingsNearPoint,
    getDensityStats,
    checkBackendHealth,

    // Utilidades
    hasBuildings: buildings.length > 0,
    totalRooms,
    isValidBuilding,
    turfEnabled: true,
  };

  return (
    <BuildingContext.Provider value={value}>
      {children}
    </BuildingContext.Provider>
  );
}

export function useBuildingContext() {
  const context = useContext(BuildingContext);
  if (!context) {
    throw new Error(
      "useBuildingContext debe usarse dentro de BuildingProvider"
    );
  }
  return context;
}
