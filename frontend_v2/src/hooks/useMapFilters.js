// hooks/useMapFilters.js
import { useState, useCallback, useMemo } from "react";

/**
 * ✅ HOOK PARA GESTIÓN DE FILTROS DEL MAPA
 *
 * Maneja filtros de categorías y otros criterios de visualización
 * de forma centralizada y reutilizable.
 */
export const useMapFilters = (initialCategory = "") => {
  const [categoryFilter, setCategoryFilter] = useState(initialCategory);
  const [originFilter, setOriginFilter] = useState("");
  const [destinationFilter, setDestinationFilter] = useState("");
  const [customFilters, setCustomFilters] = useState({});

  // ✅ FILTRAR EDIFICIOS POR CATEGORÍA
  const filterBuildings = useCallback(
    (buildings) => {
      if (!categoryFilter) return buildings;

      return buildings.filter(
        (building) =>
          building.categoria === categoryFilter ||
          building.tipo === categoryFilter
      );
    },
    [categoryFilter]
  );

  // ✅ FILTRAR RUTAS POR ORIGEN Y DESTINO
  const filterRoutes = useCallback(
    (routes) => {
      let filtered = [...routes];

      if (originFilter) {
        filtered = filtered.filter(
          (route) =>
            route.origen?.toLowerCase().includes(originFilter.toLowerCase()) ||
            route.nombre?.toLowerCase().includes(originFilter.toLowerCase())
        );
      }

      if (destinationFilter) {
        filtered = filtered.filter(
          (route) =>
            route.destino
              ?.toLowerCase()
              .includes(destinationFilter.toLowerCase()) ||
            route.nombre
              ?.toLowerCase()
              .includes(destinationFilter.toLowerCase())
        );
      }

      return filtered;
    },
    [originFilter, destinationFilter]
  );

  // ✅ LIMPIAR FILTRO DE CATEGORÍA
  const clearCategoryFilter = useCallback(() => {
    setCategoryFilter("");
  }, []);

  // ✅ LIMPIAR FILTROS DE RUTAS
  const clearRouteFilters = useCallback(() => {
    setOriginFilter("");
    setDestinationFilter("");
  }, []);

  // ✅ LIMPIAR TODOS LOS FILTROS
  const clearAllFilters = useCallback(() => {
    setCategoryFilter("");
    setOriginFilter("");
    setDestinationFilter("");
    setCustomFilters({});
  }, []);

  // ✅ AGREGAR FILTRO PERSONALIZADO
  const addCustomFilter = useCallback((key, value) => {
    setCustomFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
  }, []);

  // ✅ REMOVER FILTRO PERSONALIZADO
  const removeCustomFilter = useCallback((key) => {
    setCustomFilters((prev) => {
      const newFilters = { ...prev };
      delete newFilters[key];
      return newFilters;
    });
  }, []);

  // ✅ APLICAR FILTROS PERSONALIZADOS A UNA LISTA
  const applyCustomFilters = useCallback(
    (items, filterFn) => {
      if (Object.keys(customFilters).length === 0) return items;
      return items.filter((item) => filterFn(item, customFilters));
    },
    [customFilters]
  );

  // ✅ VERIFICAR SI HAY FILTROS ACTIVOS
  const hasActiveFilters = useMemo(() => {
    return (
      !!categoryFilter ||
      !!originFilter ||
      !!destinationFilter ||
      Object.keys(customFilters).length > 0
    );
  }, [categoryFilter, originFilter, destinationFilter, customFilters]);

  // ✅ OBTENER RESUMEN DE FILTROS ACTIVOS
  const getActiveFiltersCount = useMemo(() => {
    let count = 0;
    if (categoryFilter) count++;
    if (originFilter) count++;
    if (destinationFilter) count++;
    count += Object.keys(customFilters).length;
    return count;
  }, [categoryFilter, originFilter, destinationFilter, customFilters]);

  // ✅ OBTENER DESCRIPCIÓN DE FILTROS ACTIVOS
  const getActiveFiltersDescription = useMemo(() => {
    const descriptions = [];

    if (categoryFilter) {
      descriptions.push(`Categoría: ${categoryFilter}`);
    }
    if (originFilter) {
      descriptions.push(`Origen: ${originFilter}`);
    }
    if (destinationFilter) {
      descriptions.push(`Destino: ${destinationFilter}`);
    }

    Object.entries(customFilters).forEach(([key, value]) => {
      descriptions.push(`${key}: ${value}`);
    });

    return descriptions.join(", ");
  }, [categoryFilter, originFilter, destinationFilter, customFilters]);

  return {
    // Estado de filtros
    categoryFilter,
    originFilter,
    destinationFilter,
    customFilters,

    // Setters
    setCategoryFilter,
    setOriginFilter,
    setDestinationFilter,

    // Funciones de filtrado
    filterBuildings,
    filterRoutes,
    applyCustomFilters,

    // Gestión de filtros
    clearCategoryFilter,
    clearRouteFilters,
    clearAllFilters,
    addCustomFilter,
    removeCustomFilter,

    // Estado útil
    hasActiveFilters,
    activeFiltersCount: getActiveFiltersCount,
    activeFiltersDescription: getActiveFiltersDescription,
  };
};
