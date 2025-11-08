import React, { useState } from "react";
import { useRoutesContext } from "../../../hooks/useRoutesContext";
import { useMapContext } from "../../../hooks/useMapContext";
import { useNotification } from "../../../hooks/useNotification";
import CreateRouteForm from "../../Forms/CreateRouteForm";
import EditRouteForm from "../../Forms/EditRouteForm";
import RouteList from "../RouteList/RouteList";
import DeleteRouteDialog from "./DeleteRouteDialog";

/**
 * Panel de Gestión de Rutas
 * Responsabilidades:
 * - Gestionar estado local de UI (qué vista mostrar)
 * - Coordinar entre RouteList y RouteForm
 * - Manejar diálogos de confirmación
 * - Usar notificaciones toast para feedback
 */
function RoutesPanel({ onClose }) {
  // ✅ CONTEXTOS: Solo datos y acciones de negocio
  const {
    routes,
    deleteRoute,
    createRoute,
    updateRoute,
    loadRoutes,
    selectedRoute,
    setSelectedRoute,
  } = useRoutesContext();

  const { mapInstance } = useMapContext();
  const { showSuccess, showError, showWarning } = useNotification();

  // ✅ ESTADO LOCAL: Gestión de UI
  const [currentView, setCurrentView] = useState("list"); // "list" | "form"
  const [editingRoute, setEditingRoute] = useState(null);

  // ✅ ESTADO LOCAL: Diálogo de eliminación
  const [deleteDialog, setDeleteDialog] = useState({
    open: false,
    route: null,
    step: "confirm",
  });
  const [confirmInput, setConfirmInput] = useState("");

  // ============================================
  // HANDLERS DE NAVEGACIÓN ENTRE VISTAS
  // ============================================

  const handleAddRoute = () => {
    console.log("➕ Abriendo formulario para nueva ruta");
    setEditingRoute(null);
    setCurrentView("form");
  };

  const handleEditRoute = (route) => {
    console.log("✏️ Abriendo formulario para editar ruta:", route.nombre);
    setEditingRoute(route);
    setCurrentView("form");
  };

  const handleBackToList = () => {
    console.log("⬅️ Volviendo a la lista de rutas");
    setEditingRoute(null);
    setCurrentView("list");
  };

  // ============================================
  // HANDLERS DE ACCIONES DE RUTAS
  // ============================================

  const handleSaveRoute = async (routeData) => {
    try {
      if (editingRoute) {
        await updateRoute(editingRoute.id, routeData);
        showSuccess("Ruta actualizada exitosamente");
      } else {
        await createRoute(routeData);
        showSuccess("Ruta creada exitosamente");
      }

      // Volver a la lista
      handleBackToList();
      await loadRoutes();
    } catch (error) {
      console.error("Error al guardar ruta:", error);
      showError(error.message || "Error al guardar la ruta");
    }
  };

  // ✅ HANDLER INTERNO PARA ELIMINAR RUTA
  const handleDeleteRoute = (route) => {
    setDeleteDialog({
      open: true,
      route,
      step: "confirm",
    });
    setConfirmInput("");
  };

  const handleDeleteConfirm = () => {
    if (deleteDialog.step === "confirm") {
      setDeleteDialog((prev) => ({ ...prev, step: "prompt" }));
    } else if (deleteDialog.step === "prompt") {
      if (confirmInput !== "ELIMINAR") {
        showWarning('Escribe "ELIMINAR" para confirmar');
        setDeleteDialog({ open: false, route: null, step: "confirm" });
        setConfirmInput("");
        return;
      }
      performDelete();
    }
  };

  const performDelete = async () => {
    const route = deleteDialog.route;
    setDeleteDialog({ open: false, route: null, step: "confirm" });
    setConfirmInput("");

    try {
      await deleteRoute(route.id);

      // Si la ruta eliminada estaba seleccionada, limpiar selección
      if (selectedRoute && selectedRoute.id === route.id) {
        setSelectedRoute(null);
      }

      showSuccess(`Ruta "${route.nombre}" eliminada exitosamente`);
      await loadRoutes();
    } catch (err) {
      console.error("❌ Error al eliminar ruta:", err);
      showError(err.message || "Error al eliminar la ruta");
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialog({ open: false, route: null, step: "confirm" });
    setConfirmInput("");
  };

  // ✅ HANDLER INTERNO PARA SELECCIONAR RUTA (click en lista)
  const handleRouteClick = (route) => {
    console.log("🛣️ Ruta seleccionada:", route);
    setSelectedRoute(route);

    // Si hay mapInstance, hacer zoom a la ruta
    if (mapInstance && route.geometria && route.geometria.coordinates) {
      const coordinates = route.geometria.coordinates;
      if (coordinates.length > 0) {
        const bounds = coordinates.map((coord) => [coord[1], coord[0]]);
        mapInstance.fitBounds(bounds, { padding: [20, 20] });
      }
    }
  };

  // ============================================
  // RENDERIZADO
  // ============================================

  return (
    <>
      {/* ✅ FORMULARIO DE CREACIÓN - SEPARADO */}
      {currentView === "form" && !editingRoute && (
        <CreateRouteForm
          onSave={handleBackToList}
          onCancel={handleBackToList}
        />
      )}

      {/* ✅ FORMULARIO DE EDICIÓN - SEPARADO */}
      {currentView === "form" && editingRoute && (
        <EditRouteForm
          route={editingRoute}
          onSave={handleBackToList}
          onCancel={handleBackToList}
        />
      )}

      {/* ✅ LISTA DE RUTAS (modal interno) */}
      {currentView === "list" && (
        <RouteList
          routes={routes}
          onEditRoute={handleEditRoute}
          onDeleteRoute={handleDeleteRoute}
          onClose={onClose}
          onSelectRoute={handleRouteClick}
          onAddRoute={handleAddRoute}
        />
      )}

      {/* DIÁLOGO ELIMINAR RUTA */}
      <DeleteRouteDialog
        open={deleteDialog.open}
        route={deleteDialog.route}
        step={deleteDialog.step}
        confirmInput={confirmInput}
        onConfirmInputChange={setConfirmInput}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
      />
    </>
  );
}

export default RoutesPanel;
