import { routeService } from "@/services/routeService";
import type { Route } from "@/types";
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

const logger = createModuleLogger("RouteContext");

interface RouteAnalytics {
  total_rutas: number;
  total_distancia: number;
  total_puntos: number;
  rutas_por_tipo: Record<string, number>;
  rutas_validas: number;
  rutas_invalidas: number;
  distancia_promedio: number;
  puntos_promedio: string;
  distribucion_longitud: {
    cortas: number; // < 100m
    medias: number; // 100-500m
    largas: number; // > 500m
  };
}

interface RouteWithAnalysis extends Route {
  distancia_turf?: number;
  tiempo_estimado_turf?: number;
  puntos_count?: number;
  es_valida?: boolean;
  bounding_box?: [number, number, number, number] | null;
  centroide?: [number, number] | null;
  metricas_puntos?: {
    inicio: number;
    fin: number;
    intermedios: number;
  };
}

interface RouteContextValue {
  // ============ ESTADO ============
  routes: RouteWithAnalysis[];
  loading: boolean;
  error: string | null;
  selectedRoute: RouteWithAnalysis | null;
  routeAnalytics: RouteAnalytics | null;

  // ============ RUTAS ============
  loadRoutes: () => Promise<void>;
  createRoute: (data: Partial<Route>) => Promise<void>;
  updateRoute: (id: string | number, data: Partial<Route>) => Promise<void>;
  deleteRoute: (id: string | number) => Promise<void>;
  selectRoute: (route: RouteWithAnalysis | null) => void;

  // ============ CÁLCULO DE RUTAS ============
  calculateOptimalRoute: (
    origen: { lat: number; lng: number },
    destino: { lat: number; lng: number },
    tipo_ruta?: string
  ) => Promise<{
    nombre: string;
    tipo: string;
    distancia: number;
    tiempo_estimado: number;
    geometria: {
      type: "LineString";
      coordinates: [number, number][];
    };
  }>;

  // ============ ANÁLISIS ESPACIAL ============
  findRoutesNearPoint: (
    point: { lat: number; lng: number },
    maxDistance?: number
  ) => RouteWithAnalysis[];
  getPerformanceStats: () => {
    total_rutas: number;
    total_distancia: number;
    distancia_promedio: number;
    rutas_validas: number;
    rutas_invalidas: number;
    eficiencia_geometrica: string;
  } | null;

  // ============ UTILIDADES ============
  hasRoutes: boolean;
  getRouteById: (id: string | number) => RouteWithAnalysis | undefined;
  getTotalDistance: () => number;
  getAverageTime: () => number;
  isValidRoute: (route: Route) => boolean;
  turfEnabled: boolean;
}

const RouteContext = createContext<RouteContextValue | null>(null);

export function RouteProvider({ children }: { children: ReactNode }) {
  const [routes, setRoutes] = useState<RouteWithAnalysis[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedRoute, setSelectedRoute] = useState<RouteWithAnalysis | null>(
    null
  );
  const [routeAnalytics, setRouteAnalytics] = useState<RouteAnalytics | null>(
    null
  );

  // ============================================
  // ENRIQUECER RUTAS CON ANÁLISIS TURF
  // ============================================
  const enrichRouteWithAnalysis = useCallback(
    (route: Route): RouteWithAnalysis => {
      const enriched: RouteWithAnalysis = { ...route };

      try {
        if (!route.geometria?.coordinates) return enriched;

        const coordinates = route.geometria.coordinates;
        enriched.puntos_count = coordinates.length;

        if (coordinates.length >= 2) {
          // Calcular distancia real con Turf
          enriched.distancia_turf = Math.round(
            SpatialUtils.calculateRouteLength(coordinates)
          );

          // Calcular tiempo estimado (80m/min caminando)
          enriched.tiempo_estimado_turf = Math.round(
            enriched.distancia_turf / 80
          );

          // Validar geometría
          enriched.es_valida = SpatialUtils.isValidLineString(coordinates);

          // Calcular bounding box y centroide
          const points = coordinates.map((coord) => ({
            lng: coord[0],
            lat: coord[1],
          }));
          enriched.bounding_box = SpatialUtils.calculateBoundingBox(points);
          enriched.centroide = SpatialUtils.calculateCentroid(points);

          // Mantener compatibilidad
          enriched.distancia = enriched.distancia_turf;
          enriched.tiempo_estimado = enriched.tiempo_estimado_turf;
        }

        // Analizar puntos de ruta
        if (route.puntos_ruta?.length) {
          const puntosInicio = route.puntos_ruta.filter(
            (p) => p.tipo_punto === "inicio"
          );
          const puntosFin = route.puntos_ruta.filter(
            (p) => p.tipo_punto === "fin"
          );
          const puntosIntermedios = route.puntos_ruta.filter(
            (p) => p.tipo_punto === "intermedio"
          );

          enriched.metricas_puntos = {
            inicio: puntosInicio.length,
            fin: puntosFin.length,
            intermedios: puntosIntermedios.length,
          };
        }
      } catch (error) {
        logger.error(`Error analizando ruta ${route.nombre}:`, error);
      }

      return enriched;
    },
    []
  );

  // ============================================
  // CALCULAR ANALÍTICAS GLOBALES
  // ============================================
  const calculateRouteAnalytics = useCallback(
    (routesData: RouteWithAnalysis[]) => {
      if (!routesData.length) {
        setRouteAnalytics(null);
        return;
      }

      const analytics: RouteAnalytics = {
        total_rutas: routesData.length,
        total_distancia: 0,
        total_puntos: 0,
        rutas_por_tipo: {},
        rutas_validas: 0,
        rutas_invalidas: 0,
        distancia_promedio: 0,
        puntos_promedio: "0",
        distribucion_longitud: { cortas: 0, medias: 0, largas: 0 },
      };

      routesData.forEach((route) => {
        // Distancia total
        analytics.total_distancia += route.distancia_turf || 0;
        analytics.total_puntos += route.puntos_count || 0;

        // Conteo por tipo
        const tipo = route.tipo || route.tipo_ruta || "peatonal";
        analytics.rutas_por_tipo[tipo] =
          (analytics.rutas_por_tipo[tipo] || 0) + 1;

        // Validación
        if (route.es_valida) {
          analytics.rutas_validas++;
        } else {
          analytics.rutas_invalidas++;
        }

        // Distribución por longitud
        const distancia = route.distancia_turf || 0;
        if (distancia < 100) analytics.distribucion_longitud.cortas++;
        else if (distancia <= 500) analytics.distribucion_longitud.medias++;
        else analytics.distribucion_longitud.largas++;
      });

      // Cálculos promedios
      analytics.distancia_promedio = Math.round(
        analytics.total_distancia / analytics.total_rutas
      );
      analytics.puntos_promedio = (
        analytics.total_puntos / analytics.total_rutas
      ).toFixed(1);

      setRouteAnalytics(analytics);
      logger.info("Analytics de rutas calculadas:", analytics);
    },
    []
  );

  // ============================================
  // CARGAR RUTAS
  // ============================================
  const loadRoutes = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await routeService.getAllRoutes();
      const enrichedRoutes = (response || []).map(enrichRouteWithAnalysis);

      setRoutes(enrichedRoutes);
      calculateRouteAnalytics(enrichedRoutes);

      logger.info(`${enrichedRoutes.length} rutas cargadas con análisis Turf`);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Error cargando rutas";
      logger.error(message);
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [enrichRouteWithAnalysis, calculateRouteAnalytics]);

  // ============================================
  // CREAR RUTA
  // ============================================
  const createRoute = useCallback(
    async (data: Partial<Route>) => {
      try {
        setLoading(true);

        // Validación con Turf
        if (data.geometria?.coordinates) {
          const coordinates = data.geometria.coordinates;

          // Validar geometría
          if (!SpatialUtils.isValidLineString(coordinates)) {
            throw new Error("La geometría de la ruta no es válida");
          }

          // Validar que tenga al menos 2 puntos
          if (coordinates.length < 2) {
            throw new Error("La ruta debe tener al menos 2 puntos");
          }

          // Calcular distancia con Turf si no viene
          if (!data.distancia) {
            data.distancia = Math.round(
              SpatialUtils.calculateRouteLength(coordinates)
            );
          }

          // Calcular tiempo estimado si no viene
          if (!data.tiempo_estimado) {
            data.tiempo_estimado = Math.round(data.distancia / 80);
          }
        }

        const response = await routeService.createRoute(data);
        if (response) {
          const enriched = enrichRouteWithAnalysis(response);
          setRoutes((prev) => [...prev, enriched]);
        }

        await loadRoutes(); // Recargar para recalcular analytics

        logger.info(`Ruta creada con Turf: ${data.nombre}`);
      } catch (err) {
        logger.error("Error creando ruta:", err);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [enrichRouteWithAnalysis, loadRoutes]
  );

  // ============================================
  // ACTUALIZAR RUTA
  // ============================================
  const updateRoute = useCallback(
    async (id: string | number, data: Partial<Route>) => {
      try {
        setLoading(true);

        const response = await routeService.updateRoute(id, data);
        setRoutes((prev) =>
          prev.map((r) => (r.id === id ? { ...r, ...response } : r))
        );

        logger.info(`Ruta actualizada: ${id}`);
      } catch (err) {
        logger.error("Error actualizando ruta:", err);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // ============================================
  // ELIMINAR RUTA
  // ============================================
  const deleteRoute = useCallback(
    async (id: string | number) => {
      try {
        setLoading(true);

        await routeService.deleteRoute(id);
        setRoutes((prev) => prev.filter((r) => r.id !== id));

        // Deseleccionar si está seleccionada
        if (selectedRoute?.id === id) {
          setSelectedRoute(null);
        }

        logger.info(`Ruta eliminada: ${id}`);
      } catch (err) {
        logger.error("Error eliminando ruta:", err);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [selectedRoute]
  );

  // ============================================
  // SELECCIONAR RUTA
  // ============================================
  const selectRoute = useCallback((route: RouteWithAnalysis | null) => {
    setSelectedRoute(route);
    logger.info(`Ruta seleccionada: ${route?.nombre || "ninguna"}`);
  }, []);

  // ============================================
  // CALCULAR RUTA ÓPTIMA
  // ============================================
  const calculateOptimalRoute = useCallback(
    async (
      origen: { lat: number; lng: number },
      destino: { lat: number; lng: number },
      tipo_ruta = "peatonal"
    ) => {
      try {
        setLoading(true);
        setError(null);

        // Validar puntos
        const distanciaDirecta = SpatialUtils.calculateDistance(
          origen,
          destino
        );
        if (distanciaDirecta < 10) {
          throw new Error(
            "Los puntos de origen y destino están demasiado cerca"
          );
        }

        logger.info("Calculando ruta óptima con Turf...", {
          origen,
          destino,
          tipo_ruta,
        });

        // Calcular ruta directa simple (puede mejorarse con algoritmos más complejos)
        const distancia = Math.round(distanciaDirecta);
        const tiempo_estimado = Math.round(distancia / 80);

        const rutaOptima = {
          nombre: `Ruta ${tipo_ruta}`,
          tipo: tipo_ruta,
          distancia,
          tiempo_estimado,
          geometria: {
            type: "LineString" as const,
            coordinates: [
              [origen.lng, origen.lat],
              [destino.lng, destino.lat],
            ] as [number, number][],
          },
        };

        logger.info("Ruta óptima calculada");
        return rutaOptima;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Error calculando ruta óptima";
        logger.error(message);
        setError(message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // ============================================
  // ENCONTRAR RUTAS CERCANAS
  // ============================================
  const findRoutesNearPoint = useCallback(
    (point: { lat: number; lng: number }, maxDistance = 100) => {
      try {
        const rutasCercanas = routes.filter((route) => {
          if (!route.geometria?.coordinates) return false;

          const coordinates = route.geometria.coordinates;
          let minDistance = Infinity;

          // Calcular distancia del punto a cada segmento de la ruta
          for (let i = 0; i < coordinates.length - 1; i++) {
            const segmentStart = {
              lng: coordinates[i][0],
              lat: coordinates[i][1],
            };
            const segmentEnd = {
              lng: coordinates[i + 1][0],
              lat: coordinates[i + 1][1],
            };

            const distanceToSegment = SpatialUtils.calculateDistanceToLine(
              point,
              segmentStart,
              segmentEnd
            );

            if (distanceToSegment < minDistance) {
              minDistance = distanceToSegment;
            }
          }

          return minDistance <= maxDistance;
        });

        logger.info(
          `${rutasCercanas.length} rutas encontradas dentro de ${maxDistance}m`
        );
        return rutasCercanas;
      } catch (error) {
        logger.error("Error en findRoutesNearPoint:", error);
        return [];
      }
    },
    [routes]
  );

  // ============================================
  // ESTADÍSTICAS DE RENDIMIENTO
  // ============================================
  const getPerformanceStats = useCallback(() => {
    if (!routes.length || !routeAnalytics) return null;

    const stats = {
      total_rutas: routes.length,
      total_distancia: routeAnalytics.total_distancia,
      distancia_promedio: routeAnalytics.distancia_promedio,
      rutas_validas: routeAnalytics.rutas_validas,
      rutas_invalidas: routeAnalytics.rutas_invalidas,
      eficiencia_geometrica: "0",
    };

    // Calcular eficiencia geométrica (relación distancia directa vs real)
    let totalEficiencia = 0;
    let rutasConEficiencia = 0;

    routes.forEach((route) => {
      if (
        route.geometria?.coordinates &&
        route.geometria.coordinates.length >= 2
      ) {
        const coordinates = route.geometria.coordinates;
        const distanciaDirecta = SpatialUtils.calculateDistance(
          { lng: coordinates[0][0], lat: coordinates[0][1] },
          {
            lng: coordinates[coordinates.length - 1][0],
            lat: coordinates[coordinates.length - 1][1],
          }
        );

        if (distanciaDirecta > 0 && route.distancia_turf) {
          const eficiencia = (distanciaDirecta / route.distancia_turf) * 100;
          totalEficiencia += eficiencia;
          rutasConEficiencia++;
        }
      }
    });

    stats.eficiencia_geometrica =
      rutasConEficiencia > 0
        ? (totalEficiencia / rutasConEficiencia).toFixed(1)
        : "0";

    return stats;
  }, [routes, routeAnalytics]);

  // ============================================
  // VALIDAR RUTA
  // ============================================
  const isValidRoute = useCallback((route: Route) => {
    return (
      route &&
      route.geometria !== undefined &&
      (route.geometria?.coordinates?.length ?? 0) >= 2
    );
  }, []);

  // ============================================
  // OBTENER RUTA POR ID
  // ============================================
  const getRouteById = useCallback(
    (id: string | number) => routes.find((r) => r.id === id),
    [routes]
  );

  // ============================================
  // CARGAR RUTAS AL MONTAR
  // ============================================
  useEffect(() => {
    loadRoutes();
  }, [loadRoutes]);

  // ============================================
  // UTILIDADES
  // ============================================
  const getTotalDistance = useCallback(() => {
    return routes.reduce((sum, r) => sum + (r.distancia || 0), 0);
  }, [routes]);

  const getAverageTime = useCallback(() => {
    const validRoutes = routes.filter((r) => r.tiempo_estimado);
    if (validRoutes.length === 0) return 0;

    const total = validRoutes.reduce(
      (sum, r) => sum + (r.tiempo_estimado || 0),
      0
    );
    return Math.round(total / validRoutes.length);
  }, [routes]);

  const value: RouteContextValue = {
    // Estado
    routes,
    loading,
    error,
    selectedRoute,
    routeAnalytics,

    // Rutas
    loadRoutes,
    createRoute,
    updateRoute,
    deleteRoute,
    selectRoute,

    // Cálculo de rutas
    calculateOptimalRoute,

    // Análisis espacial
    findRoutesNearPoint,
    getPerformanceStats,

    // Utilidades
    hasRoutes: routes.length > 0,
    getRouteById,
    getTotalDistance,
    getAverageTime,
    isValidRoute,
    turfEnabled: true,
  };

  return (
    <RouteContext.Provider value={value}>{children}</RouteContext.Provider>
  );
}

export function useRouteContext() {
  const context = useContext(RouteContext);
  if (!context) {
    throw new Error("useRouteContext debe usarse dentro de RouteProvider");
  }
  return context;
}
