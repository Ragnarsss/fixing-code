import React, { useState, useEffect, useCallback } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import "./RouteForm.css";
import { SpatialUtils } from "../../utils/spatialUtils";
import { useMapContext } from "../../hooks/useMapContext";
import { useRoutesContext } from "../../hooks/useRoutesContext";
import { useExistingNodes } from "../../hooks/useExistingNodes";
import { useNotification } from "../../hooks/useNotification";
import {
  DEFAULT_ROUTE_TYPE,
  ROUTE_TYPE_OPTIONS,
} from "../../constants/routeTypes";
import {
  createRouteMarker,
  createPuntoData,
  updateMarkersWithColors,
  drawRouteLine,
  clearTempMarkers,
  getPointColor,
} from "../../utils/routeMarkers";
import { routeSchema } from "../../schemas/routeSchema";

/**
 * CreateRouteForm - Formulario de Creación de Rutas
 *
 * Componente SOLO para crear rutas nuevas
 * Responsabilidades:
 * - Renderizar formulario vacío
 * - Gestionar selección de puntos en el mapa
 * - Detectar y sugerir nodos existentes
 * - Validar y calcular distancias con Turf.js
 *
 * @param {Function} onSave - Callback al guardar ruta
 * @param {Function} onCancel - Callback al cancelar
 */
const CreateRouteForm = ({ onSave, onCancel }) => {
  // ✅ CONTEXTOS
  const { mapInstance } = useMapContext();
  const { routes: allRoutes, createRoute } = useRoutesContext();
  const { showWarning, showError, showSuccess } = useNotification();

  // ✅ HOOKS PERSONALIZADOS
  const {
    existingNodes,
    selectedExistingNode,
    showNodesPanel,
    checkForNearbyNodes,
    handleSelectExistingNode: selectNode,
    handleCancelNodeSelection,
    clearNodeSelection,
    hasNodes,
    nodesCount,
  } = useExistingNodes(allRoutes);

  // ✅ REACT HOOK FORM + ZOD VALIDATION
  const {
    register,
    handleSubmit: rhfHandleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(routeSchema),
    defaultValues: {
      nombre: "",
      tipo: DEFAULT_ROUTE_TYPE,
      distancia: 0,
      tiempo_estimado: 0,
      geometria: null,
      puntos_ruta: [],
    },
  });

  // Watch para obtener valores actuales
  const nombre = watch("nombre");
  const tipo = watch("tipo");
  const puntos_ruta = watch("puntos_ruta");
  const geometria = watch("geometria");

  // ✅ ESTADO LOCAL: Solo para gestión de UI del formulario
  const [mapClickHandler, setMapClickHandler] = useState(null);
  const [tempMarkers, setTempMarkers] = useState([]);
  const [tempLine, setTempLine] = useState(null);
  const [selectionActive, setSelectionActive] = useState(false);

  // ============================================
  // EFECTO: TECLA ESC PARA FINALIZAR SELECCIÓN
  // ============================================
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (e.key === "Escape" && selectionActive) {
        handleFinishWithESC();
      }
    };

    if (selectionActive) {
      document.addEventListener("keydown", handleKeyPress);
    }
    return () => {
      document.removeEventListener("keydown", handleKeyPress);
    };
  }, [selectionActive, puntos_ruta]);

  // ============================================
  // EFECTO: LIMPIAR AL DESMONTAR
  // ============================================
  useEffect(() => {
    return () => {
      clearTempMarkers(mapInstance, tempMarkers, tempLine);
      removeMapClickListener();
      clearNodeSelection();
    };
  }, []);

  // ============================================
  // EFECTO: CALCULAR DISTANCIA AUTOMÁTICAMENTE
  // ============================================
  useEffect(() => {
    if (puntos_ruta.length >= 2) {
      const distancia = calculateTotalDistance(puntos_ruta);
      const tiempo_estimado = Math.round(distancia / 80);

      setValue("distancia", distancia);
      setValue("tiempo_estimado", tiempo_estimado);
    } else if (puntos_ruta.length < 2) {
      setValue("distancia", 0);
      setValue("tiempo_estimado", 0);
    }
  }, [puntos_ruta, setValue]);

  // ✅ AGREGAR PUNTO CON DETECCIÓN DE NODOS
  const addPointToRoute = useCallback(
    (lat, lng) => {
      if (!mapInstance) return;

      const puntoCount = puntos_ruta.length;

      // Buscar nodos cercanos
      const { hasNearbyNodes } = checkForNearbyNodes(lat, lng);

      // Si hay nodos cercanos y no hay selección, esperar
      if (hasNearbyNodes && !selectedExistingNode?.selectedNode) {
        return;
      }

      // Determinar datos del punto
      const isExistingNode = !!selectedExistingNode?.selectedNode;
      const nodeData = selectedExistingNode?.selectedNode;

      const puntoFinal = isExistingNode
        ? {
            lat: nodeData.coordenadas.lat,
            lng: nodeData.coordenadas.lng,
            nombre: nodeData.nombre,
            tipo_punto: "intermedio",
            es_nodo_existente: true,
            id_punto_existente: nodeData.puntoId,
          }
        : {
            lat,
            lng,
            nombre: `Punto ${puntoCount + 1}`,
            tipo_punto: "intermedio",
            es_nodo_existente: false,
          };

      // Crear marcador
      const markerColor = getPointColor("intermedio", isExistingNode);
      const marker = createRouteMarker(
        mapInstance,
        puntoFinal.lat,
        puntoFinal.lng,
        {
          color: markerColor,
          isExistingNode,
          nombre: puntoFinal.nombre,
          index: puntoCount,
        }
      );

      setTempMarkers((prevMarkers) => [...prevMarkers, marker]);

      // Crear datos del punto
      const puntoData = createPuntoData(puntoFinal.lat, puntoFinal.lng, {
        orden: puntoCount + 1,
        nombre: puntoFinal.nombre,
        tipoPunto: "intermedio",
        esNodoExistente: puntoFinal.es_nodo_existente,
        idPuntoExistente: puntoFinal.id_punto_existente,
      });

      const updatedPuntos = [...puntos_ruta, puntoData];

      console.log(
        `✅ Punto ${puntoCount + 1} agregado. ${
          isExistingNode ? "🔗 Nodo existente" : "Nuevo punto"
        }. Total: ${updatedPuntos.length}`
      );

      clearNodeSelection();
      setValue("puntos_ruta", updatedPuntos, { shouldValidate: true });
    },
    [
      mapInstance,
      puntos_ruta,
      checkForNearbyNodes,
      selectedExistingNode,
      clearNodeSelection,
      setValue,
    ]
  );

  // ✅ WRAPPER: Seleccionar nodo y agregar punto
  const handleNodeSelection = (node) => {
    const selectedNode = selectNode(node);
    if (selectedNode) {
      setTimeout(() => {
        addPointToRoute(node.coordenadas.lat, node.coordenadas.lng);
      }, 100);
    }
  };

  // ✅ WRAPPER: Cancelar selección y agregar punto nuevo
  const handleNodeCancellation = () => {
    const coords = handleCancelNodeSelection();
    if (coords) {
      addPointToRoute(coords.lat, coords.lng);
    }
  };

  // ✅ ACTIVAR SELECCIÓN EN MAPA
  const handleActivateMapSelection = () => {
    console.log("🎯 ACTIVANDO SELECCIÓN - Con detección de nodos existentes");
    clearTempMarkers(mapInstance, tempMarkers, tempLine);
    removeMapClickListener();

    mapInstance.getContainer().style.cursor = "crosshair";
    setSelectionActive(true);

    const handler = (e) => {
      if (e?.latlng) {
        addPointToRoute(e.latlng.lat, e.latlng.lng);
      }
    };

    mapInstance.on("click", handler);
    setMapClickHandler(() => handler);

    console.log("✅ Mapa listo para recibir clics con detección de nodos");
  };

  // Calcular distancia total
  const calculateTotalDistance = (puntos) => {
    if (puntos.length < 2) return 0;
    try {
      const coordinates = puntos.map((p) => p.coordenadas.coordinates);
      const distancia = SpatialUtils.calculateRouteLength(coordinates);
      const distanciaRedondeada = Math.round(distancia);
      return distanciaRedondeada;
    } catch (error) {
      console.error("❌ Error calculando distancia con Turf:", error);
      let total = 0;
      for (let i = 0; i < puntos.length - 1; i++) {
        const [lngA, latA] = puntos[i].coordenadas.coordinates;
        const [lngB, latB] = puntos[i + 1].coordenadas.coordinates;
        total += SpatialUtils.calculateDistance(
          { lat: latA, lng: lngA },
          { lat: latB, lng: lngB }
        );
      }
      return Math.round(total);
    }
  };

  // Finalizar con ESC
  const handleFinishWithESC = () => {
    console.log("⏹️ FINALIZANDO con ESC. Puntos:", puntos_ruta.length);

    if (puntos_ruta.length < 2) {
      console.log("❌ Se necesitan al menos 2 puntos");
      handleDeactivateMapSelection();
      return;
    }

    const updatedPuntos = puntos_ruta.map((punto, index) => {
      let tipo_punto =
        index === 0
          ? "inicio"
          : index === puntos_ruta.length - 1
          ? "fin"
          : "intermedio";

      return {
        ...punto,
        tipo_punto,
        descripcion: `${
          tipo_punto === "inicio"
            ? "Inicio"
            : tipo_punto === "fin"
            ? "Fin"
            : `Punto ${index + 1}`
        } (${punto.coordenadas.coordinates[1].toFixed(
          4
        )}, ${punto.coordenadas.coordinates[0].toFixed(4)})`,
        nombre_punto:
          tipo_punto === "inicio"
            ? "Inicio"
            : tipo_punto === "fin"
            ? "Fin"
            : `Punto ${index + 1}`,
      };
    });

    // Crear geometría y calcular distancia/tiempo
    const coordinates = updatedPuntos.map((p) => p.coordenadas.coordinates);
    const geometriaCalculada = {
      type: "LineString",
      coordinates: coordinates,
    };

    const distancia = calculateTotalDistance(updatedPuntos);
    const tiempo_estimado = Math.round(distancia / 80);

    setValue("puntos_ruta", updatedPuntos);
    setValue("geometria", geometriaCalculada);
    setValue("distancia", distancia);
    setValue("tiempo_estimado", tiempo_estimado);

    const newMarkers = updateMarkersWithColors(
      mapInstance,
      updatedPuntos,
      tempMarkers
    );
    setTempMarkers(newMarkers);

    const newLine = drawRouteLine(mapInstance, updatedPuntos, tempLine);
    setTempLine(newLine);

    handleDeactivateMapSelection();
  };

  const handleDeactivateMapSelection = () => {
    removeMapClickListener();
    setSelectionActive(false);
    if (mapInstance?.getContainer()) {
      mapInstance.getContainer().style.cursor = "";
    }
  };

  const removeMapClickListener = () => {
    if (mapInstance) {
      mapInstance.off("click");
      setMapClickHandler(null);
    }
  };

  const handleClearPoints = () => {
    clearTempMarkers(mapInstance, tempMarkers, tempLine);
    setTempMarkers([]);
    setTempLine(null);
    removeMapClickListener();
    setValue("puntos_ruta", []);
    setValue("geometria", null);
    setValue("distancia", 0);
    setValue("tiempo_estimado", 0);
  };

  const handleRemoveLastPoint = () => {
    if (puntos_ruta.length === 0) return;

    const updatedMarkers = tempMarkers.slice(0, -1);
    const updatedPuntos = puntos_ruta.slice(0, -1);

    setTempMarkers(updatedMarkers);
    setValue("puntos_ruta", updatedPuntos);

    if (updatedPuntos.length < 2) {
      setValue("geometria", null);
      setValue("distancia", 0);
      setValue("tiempo_estimado", 0);
    }
  };

  // ✅ SUBMIT CON REACT HOOK FORM
  const onSubmit = async (data) => {
    if (puntos_ruta.length < 2) {
      showWarning("Se necesitan al menos 2 puntos para crear una ruta");
      return;
    }

    const coordinates = puntos_ruta.map((p) => p.coordenadas.coordinates);
    if (!SpatialUtils.isValidLineString(coordinates)) {
      showError("La geometría de la ruta no es válida");
      return;
    }

    let geometriaParaEnviar = geometria;
    if (!geometriaParaEnviar && puntos_ruta.length >= 2) {
      geometriaParaEnviar = {
        type: "LineString",
        coordinates: coordinates,
      };
    }

    const nombreParaEnviar =
      data.nombre.trim() ||
      `Ruta ${new Date().toLocaleDateString(
        "es-ES"
      )} ${new Date().toLocaleTimeString("es-ES", {
        hour: "2-digit",
        minute: "2-digit",
      })}`;

    const distancia = watch("distancia");
    const tiempo_estimado = watch("tiempo_estimado");

    let distanciaParaEnviar = distancia;
    let tiempoParaEnviar = tiempo_estimado;

    if (!distanciaParaEnviar && puntos_ruta.length >= 2) {
      distanciaParaEnviar = calculateTotalDistance(puntos_ruta);
      tiempoParaEnviar = Math.round(distanciaParaEnviar / 80);
    }

    const datosParaGuardar = {
      nombre: nombreParaEnviar,
      tipo: data.tipo,
      distancia: distanciaParaEnviar,
      tiempo_estimado: tiempoParaEnviar,
      geometria: geometriaParaEnviar,
      puntos_ruta: puntos_ruta,
    };

    console.log("✅ Enviando ruta al backend:", {
      nombre: datosParaGuardar.nombre,
      tipo: datosParaGuardar.tipo,
      distancia: datosParaGuardar.distancia,
      puntos: datosParaGuardar.puntos_ruta.length,
    });

    try {
      await createRoute(datosParaGuardar);
      clearTempMarkers(mapInstance, tempMarkers, tempLine);
      setTempMarkers([]);
      setTempLine(null);
      removeMapClickListener();
      showSuccess("Ruta creada exitosamente");
      onSave();
    } catch (error) {
      console.error("❌ Error al crear ruta:", error);
      showError(error.message || "Error al crear la ruta");
    }
  };

  const handleCancel = () => {
    clearTempMarkers(mapInstance, tempMarkers, tempLine);
    setTempMarkers([]);
    setTempLine(null);
    removeMapClickListener();
    clearNodeSelection();
    reset();
    onCancel();
  };

  if (selectionActive && !showNodesPanel) return null;

  // Panel de selección de nodos existentes
  if (showNodesPanel && selectedExistingNode) {
    return (
      <div className="node-selection-overlay">
        <div className="node-selection-panel">
          <div className="node-selection-header">
            <h3>🔗 Nodos Existentes Cercanos</h3>
            <button className="close-btn" onClick={handleCancelNodeSelection}>
              ×
            </button>
          </div>

          <div className="node-selection-info">
            <p>
              Se detectaron {selectedExistingNode.nearbyNodes.length} nodos
              existentes cerca de esta ubicación.
            </p>
            <p>
              <strong>¿Quieres usar uno de estos nodos existentes?</strong>
            </p>
          </div>

          <div className="existing-nodes-list">
            {selectedExistingNode.nearbyNodes.map((node, index) => (
              <div
                key={node.id}
                className="existing-node-item"
                onClick={() => handleNodeSelection(node)}
              >
                <div className="node-color">🔗</div>
                <div className="node-info">
                  <div className="node-name">{node.nombre}</div>
                  <div className="node-details">
                    De: {node.routeName} • {node.tipo_punto}
                  </div>
                  <div className="node-coords">
                    {node.coordenadas.lat.toFixed(6)},{" "}
                    {node.coordenadas.lng.toFixed(6)}
                  </div>
                </div>
                <div className="node-action">
                  <button className="select-node-btn">Usar este nodo</button>
                </div>
              </div>
            ))}
          </div>

          <div className="node-selection-actions">
            <button
              className="cancel-node-btn"
              onClick={handleNodeCancellation}
            >
              Crear nuevo punto
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Interfaz principal del formulario
  return (
    <div className="route-form-overlay">
      <div className="route-form-container">
        <div className="route-form-header">
          <h3>➕ Crear Nueva Ruta</h3>
          <button className="close-btn" onClick={handleCancel}>
            ×
          </button>
        </div>

        <form onSubmit={rhfHandleSubmit(onSubmit)} className="route-form">
          <div className="form-group">
            <label>Nombre de la Ruta (opcional)</label>
            <input
              type="text"
              {...register("nombre")}
              placeholder="Dejar vacío para nombre automático"
            />
            {errors.nombre && (
              <span className="error-message">{errors.nombre.message}</span>
            )}
          </div>

          <div className="form-group">
            <label>Tipo de Ruta</label>
            <select {...register("tipo")}>
              {ROUTE_TYPE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            {errors.tipo && (
              <span className="error-message">{errors.tipo.message}</span>
            )}
          </div>

          <div className="route-selection-section">
            <h4>🗺️ Seleccionar Puntos en el Mapa</h4>

            {hasNodes && (
              <div className="nodes-info">
                <p style={{ color: "#9b59b6", fontWeight: "bold" }}>
                  🔗 {nodesCount} nodos existentes detectados
                </p>
                <p style={{ fontSize: "12px", color: "#7f8c8d" }}>
                  Al hacer clic cerca de un nodo existente, podrás reutilizarlo
                </p>
              </div>
            )}

            <div className="selection-instructions">
              <p>
                1️⃣ <strong>Primero selecciona los puntos en el mapa</strong>
              </p>
              <p>2️⃣ Haz clic en "Activar Selección"</p>
              <p>3️⃣ Haz varios clics en el mapa para agregar puntos</p>
              <p>
                4️⃣ Presiona <strong>ESC</strong> para finalizar
              </p>
            </div>

            <div className="map-selection-controls">
              <button
                type="button"
                className="select-btn"
                onClick={handleActivateMapSelection}
                disabled={selectionActive}
              >
                🎯{" "}
                {selectionActive
                  ? "Seleccionando..."
                  : "Activar Selección en Mapa"}
              </button>
              <div className="point-actions">
                <button
                  type="button"
                  className="remove-btn"
                  onClick={handleRemoveLastPoint}
                  disabled={puntos_ruta.length === 0}
                >
                  ↩️ Eliminar Último
                </button>

                <button
                  type="button"
                  className="clear-btn"
                  onClick={handleClearPoints}
                  disabled={puntos_ruta.length === 0}
                >
                  🗑️ Limpiar Todos
                </button>
              </div>
            </div>

            <div className="points-counter">
              Puntos seleccionados: <strong>{puntos_ruta.length}</strong>
              {puntos_ruta.length >= 2 && (
                <span style={{ color: "#27ae60", marginLeft: "10px" }}>
                  📏 {watch("distancia")}m calculados
                </span>
              )}
            </div>

            {puntos_ruta.length > 0 && (
              <div className="selected-points">
                <h5>Puntos:</h5>
                {puntos_ruta.map((p, i) => (
                  <div key={i} className="point-item">
                    <span>
                      {i + 1}. {p.nombre_punto || `Punto ${i + 1}`}
                    </span>
                    <span>
                      {" "}
                      ({p.coordenadas.coordinates[1].toFixed(4)},{" "}
                      {p.coordenadas.coordinates[0].toFixed(4)})
                    </span>
                    <span> - {p.tipo_punto}</span>
                    {p.es_nodo_existente && (
                      <span style={{ color: "#9b59b6" }}> 🔗</span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {geometria && (
            <div className="route-details">
              <h4>📊 Detalles de Ruta (Turf.js)</h4>
              <div className="route-stats">
                <div className="stat-item">
                  <span className="stat-label">Distancia:</span>
                  <span className="stat-value">{watch("distancia")} m</span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">Tiempo estimado:</span>
                  <span className="stat-value">
                    {watch("tiempo_estimado")} min
                  </span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">Puntos:</span>
                  <span className="stat-value">{puntos_ruta.length}</span>
                </div>
              </div>
            </div>
          )}

          <div className="form-actions">
            <button type="button" className="cancel-btn" onClick={handleCancel}>
              Cancelar
            </button>
            <button
              type="submit"
              className="save-btn"
              disabled={isSubmitting || puntos_ruta.length < 2}
            >
              {isSubmitting ? "Creando..." : "Crear Ruta"}
            </button>
            {errors.puntos_ruta && (
              <span className="error-message">
                {errors.puntos_ruta.message}
              </span>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateRouteForm;
