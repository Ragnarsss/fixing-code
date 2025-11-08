// hooks/useExistingNodes.js
import { useState, useEffect, useCallback } from "react";
import { SpatialUtils } from "../utils/spatialUtils";

/**
 * ✅ HOOK PARA DETECCIÓN Y GESTIÓN DE NODOS EXISTENTES
 *
 * Extrae y gestiona nodos de rutas existentes para reutilizarlos
 * al crear nuevas rutas, evitando duplicación de puntos.
 */
export const useExistingNodes = (existingRoutes = []) => {
  const [existingNodes, setExistingNodes] = useState([]);
  const [selectedExistingNode, setSelectedExistingNode] = useState(null);
  const [showNodesPanel, setShowNodesPanel] = useState(false);

  // ✅ EXTRAER NODOS DE RUTAS EXISTENTES
  const extractNodesFromRoutes = useCallback((routes) => {
    const allPoints = [];

    routes.forEach((route) => {
      // Early return: Si no hay puntos en la ruta
      if (!route.puntos_ruta || !Array.isArray(route.puntos_ruta)) return;

      route.puntos_ruta.forEach((punto) => {
        // Early return: Si no hay coordenadas válidas
        if (!punto.coordenadas?.coordinates) return;

        const [lng, lat] = punto.coordenadas.coordinates;

        allPoints.push({
          id: `route-${route.id}-point-${punto.orden}`,
          routeId: route.id,
          routeName: route.nombre,
          puntoId: punto.id,
          orden: punto.orden,
          tipo_punto: punto.tipo_punto,
          coordenadas: { lng, lat },
          nombre: punto.nombre_punto || `Punto ${punto.orden}`,
          es_inicio: punto.tipo_punto === "inicio",
          es_fin: punto.tipo_punto === "fin",
        });
      });
    });

    return allPoints;
  }, []);

  // ✅ CARGAR NODOS AL CAMBIAR RUTAS
  useEffect(() => {
    // Early return: Si no hay rutas
    if (!existingRoutes || existingRoutes.length === 0) {
      setExistingNodes([]);
      return;
    }

    const nodes = extractNodesFromRoutes(existingRoutes);
    setExistingNodes(nodes);
    console.log(`📍 ${nodes.length} nodos existentes detectados`);
  }, [existingRoutes, extractNodesFromRoutes]);

  // ✅ BUSCAR NODOS CERCANOS CON EARLY RETURNS
  const findNearbyNodes = useCallback(
    (lat, lng, toleranceMeters = 15) => {
      // Early return: Si no hay nodos
      if (existingNodes.length === 0) return [];

      // Early return: Si las coordenadas no son válidas
      if (!lat || !lng || isNaN(lat) || isNaN(lng)) return [];

      const nearby = existingNodes.filter((node) => {
        const distance = SpatialUtils.calculateDistance(
          { lat, lng },
          { lat: node.coordenadas.lat, lng: node.coordenadas.lng }
        );
        return distance <= toleranceMeters;
      });

      // Ordenar por distancia (más cercano primero)
      return nearby.sort((a, b) => {
        const distA = SpatialUtils.calculateDistance(
          { lat, lng },
          { lat: a.coordenadas.lat, lng: a.coordenadas.lng }
        );
        const distB = SpatialUtils.calculateDistance(
          { lat, lng },
          { lat: b.coordenadas.lat, lng: b.coordenadas.lng }
        );
        return distA - distB;
      });
    },
    [existingNodes]
  );

  // ✅ SELECCIONAR NODO EXISTENTE
  const handleSelectExistingNode = useCallback(
    (node) => {
      // Early return: Si no hay selección activa
      if (!selectedExistingNode) return null;

      setSelectedExistingNode((prev) => ({
        ...prev,
        selectedNode: node,
      }));

      // Cerrar panel
      setShowNodesPanel(false);

      console.log("🔗 Nodo existente seleccionado:", node.nombre);
      return node;
    },
    [selectedExistingNode]
  );

  // ✅ CANCELAR SELECCIÓN DE NODO
  const handleCancelNodeSelection = useCallback(() => {
    const coords = selectedExistingNode?.coordenadas;

    setSelectedExistingNode(null);
    setShowNodesPanel(false);

    console.log("❌ Selección de nodo cancelada");
    return coords; // Retornar coordenadas para crear punto nuevo
  }, [selectedExistingNode]);

  // ✅ INICIAR DETECCIÓN DE NODOS CERCANOS
  const checkForNearbyNodes = useCallback(
    (lat, lng) => {
      const nearbyNodes = findNearbyNodes(lat, lng);

      // Early return: Si no hay nodos cercanos, crear punto nuevo
      if (nearbyNodes.length === 0) {
        return { hasNearbyNodes: false, nearbyNodes: [] };
      }

      // Hay nodos cercanos, mostrar panel de selección
      setSelectedExistingNode({
        coordenadas: { lat, lng },
        nearbyNodes: nearbyNodes,
      });
      setShowNodesPanel(true);

      console.log(`🔍 ${nearbyNodes.length} nodos cercanos encontrados`);
      return { hasNearbyNodes: true, nearbyNodes };
    },
    [findNearbyNodes]
  );

  // ✅ LIMPIAR ESTADO
  const clearNodeSelection = useCallback(() => {
    setSelectedExistingNode(null);
    setShowNodesPanel(false);
  }, []);

  // ✅ OBTENER ESTADÍSTICAS
  const getNodesStats = useCallback(() => {
    const totalNodes = existingNodes.length;
    const nodesByType = existingNodes.reduce((acc, node) => {
      acc[node.tipo_punto] = (acc[node.tipo_punto] || 0) + 1;
      return acc;
    }, {});

    return {
      totalNodes,
      nodesByType,
      hasNodes: totalNodes > 0,
    };
  }, [existingNodes]);

  return {
    // Estado
    existingNodes,
    selectedExistingNode,
    showNodesPanel,

    // Funciones principales
    findNearbyNodes,
    checkForNearbyNodes,
    handleSelectExistingNode,
    handleCancelNodeSelection,

    // Utilidades
    clearNodeSelection,
    getNodesStats,

    // Info
    hasNodes: existingNodes.length > 0,
    nodesCount: existingNodes.length,
  };
};
