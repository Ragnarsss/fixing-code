import { useState, useEffect, useCallback } from "react";
import type { Route, RouteNode } from "@/types";
import { useRouteNodes } from "@/hooks/useRouteNodes";
import { useRouteMapInteraction } from "@/hooks/useRouteMapInteraction";
import { useRouteKeyboardShortcuts } from "@/hooks/useRouteKeyboardShortcuts";
import { SpatialUtils } from "@/utils/spatialUtils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  MapPin,
  X,
  Plus,
  Trash2,
  AlertCircle,
  Route as RouteIcon,
  Crosshair,
  Link2,
  Navigation,
} from "lucide-react";
import L from "leaflet";
import type { ExistingNode } from "@/hooks/useRouteNodes";

interface RouteFormData {
  nombre: string;
  tipo: "peatonal" | "vehicular" | "accesible" | "emergencia" | "rapida";
  distancia: number;
  tiempo_estimado: number;
  geometria: {
    type: "LineString";
    coordinates: [number, number][];
  } | null;
  puntos_ruta: RouteNode[];
}

interface RouteFormWithNodesProps {
  onSave: (data: RouteFormData) => void;
  onCancel: () => void;
  isVisible: boolean;
  route?: Route | null;
  isEditing?: boolean;
  mapInstance?: L.Map | null;
  existingRoutes?: Route[];
}

const ROUTE_TYPES = [
  { value: "peatonal", label: "🚶 Peatonal" },
  { value: "vehicular", label: "🚗 Vehicular" },
  { value: "accesible", label: "♿ Accesible" },
  { value: "emergencia", label: "🚨 Emergencia" },
  { value: "rapida", label: "⚡ Rápida" },
] as const;

export function RouteFormWithNodes({
  onSave,
  onCancel,
  isVisible,
  route = null,
  isEditing = false,
  mapInstance = null,
  existingRoutes = [],
}: RouteFormWithNodesProps) {
  // Estado del formulario
  const [formData, setFormData] = useState<RouteFormData>({
    nombre: "",
    tipo: "peatonal",
    distancia: 0,
    tiempo_estimado: 0,
    geometria: null,
    puntos_ruta: [],
  });

  const [mapAvailable, setMapAvailable] = useState(false);
  const [existingNodes, setExistingNodes] = useState<ExistingNode[]>([]);
  const [selectedExistingNode, setSelectedExistingNode] = useState<{
    coordenadas: { lat: number; lng: number };
    nearbyNodes: ExistingNode[];
    selectedNode?: ExistingNode;
  } | null>(null);
  const [showNodesPanel, setShowNodesPanel] = useState(false);

  // ✨ Custom Hooks para separación de responsabilidades
  const { extractNodesFromRoutes, findNearbyNodes, calculateTotalDistance } =
    useRouteNodes({ existingNodes });

  const {
    selectionActive,
    clearTempMarkers,
    removeMapClickListener,
    updateMarkersWithColors,
    drawRouteLine,
    handleActivateMapSelection,
    handleDeactivateMapSelection: deactivateMapSelection,
    addMarkerToMap,
  } = useRouteMapInteraction({
    mapInstance,
    onPointClick: (lat, lng) => addPointToRoute(lat, lng),
  });

  // Hook para atajos de teclado (ESC para finalizar selección)
  // El hook maneja internamente el event listener, no necesita ser llamado explícitamente
  useRouteKeyboardShortcuts({
    selectionActive,
    puntos: formData.puntos_ruta,
    calculateDistance: calculateTotalDistance,
    onFinish: (updatedPuntos, geometria, distancia) => {
      const tiempo_estimado = Math.round(distancia / 80);
      setFormData((prev) => ({
        ...prev,
        puntos_ruta: updatedPuntos,
        geometria,
        distancia,
        tiempo_estimado,
      }));
      updateMarkersWithColors(updatedPuntos);
      drawRouteLine(updatedPuntos);
    },
    onDeactivate: deactivateMapSelection,
  });

  // Verificar si el mapa está disponible
  useEffect(() => {
    setMapAvailable(!!mapInstance);
  }, [mapInstance]);

  // Cargar nodos existentes de las rutas
  useEffect(() => {
    if (existingRoutes.length > 0) {
      const nodes = extractNodesFromRoutes(existingRoutes);
      setExistingNodes(nodes);
    }
  }, [existingRoutes, extractNodesFromRoutes]);

  // Inicializar formulario
  useEffect(() => {
    if (isVisible) {
      if (route && isEditing) {
        setFormData({
          nombre: route.nombre || "",
          tipo: (route.tipo ||
            route.tipo_ruta ||
            "peatonal") as RouteFormData["tipo"],
          distancia: route.distancia || 0,
          tiempo_estimado: route.tiempo_estimado || 0,
          geometria: route.geometria || null,
          puntos_ruta: route.puntos_ruta || [],
        });
      } else {
        setFormData({
          nombre: "",
          tipo: "peatonal",
          distancia: 0,
          tiempo_estimado: 0,
          geometria: null,
          puntos_ruta: [],
        });
        clearTempMarkers();
        removeMapClickListener();
        setSelectedExistingNode(null);
        setShowNodesPanel(false);
      }
    }
  }, [isVisible, route, isEditing, clearTempMarkers, removeMapClickListener]);
  // Limpiar al cerrar formulario
  useEffect(() => {
    if (!isVisible) {
      clearTempMarkers();
      removeMapClickListener();
      setSelectedExistingNode(null);
      setShowNodesPanel(false);
    }
  }, [isVisible, clearTempMarkers, removeMapClickListener]);

  // Calcular distancia automáticamente
  useEffect(() => {
    if (formData.puntos_ruta.length >= 2) {
      const distancia = calculateTotalDistance(formData.puntos_ruta);
      const tiempo_estimado = Math.round(distancia / 80);

      setFormData((prev) => ({
        ...prev,
        distancia,
        tiempo_estimado,
      }));
    } else if (formData.puntos_ruta.length < 2) {
      setFormData((prev) => ({
        ...prev,
        distancia: 0,
        tiempo_estimado: 0,
      }));
    }
  }, [formData.puntos_ruta, calculateTotalDistance]);

  // Agregar punto con detección de nodos existentes
  const addPointToRoute = useCallback(
    (lat: number, lng: number) => {
      if (!mapInstance) return;

      const puntoCount = formData.puntos_ruta.length;
      const nearbyNodes = findNearbyNodes(lat, lng);

      if (nearbyNodes.length > 0 && !selectedExistingNode) {
        setSelectedExistingNode({
          coordenadas: { lat, lng },
          nearbyNodes: nearbyNodes,
        });
        setShowNodesPanel(true);
        return;
      }

      interface PuntoFinal {
        lat: number;
        lng: number;
        nombre: string;
        tipo_punto: "intermedio";
        es_nodo_existente: boolean;
        id_punto_existente?: number;
      }

      let puntoFinal: PuntoFinal;
      let markerColor = "#95a5a6";

      if (selectedExistingNode?.selectedNode) {
        puntoFinal = {
          ...selectedExistingNode.selectedNode,
          lat: selectedExistingNode.selectedNode.coordenadas.lat,
          lng: selectedExistingNode.selectedNode.coordenadas.lng,
          nombre:
            selectedExistingNode.selectedNode.nombre ??
            `Punto ${puntoCount + 1}`,
          tipo_punto: "intermedio",
          es_nodo_existente: true,
          id_punto_existente: selectedExistingNode.selectedNode.puntoId,
        };
        markerColor = "#9b59b6";
      } else {
        puntoFinal = {
          lat,
          lng,
          nombre: `Punto ${puntoCount + 1}`,
          tipo_punto: "intermedio",
          es_nodo_existente: false,
        };
      }

      // Usar el hook para agregar marker
      addMarkerToMap(puntoFinal.lat, puntoFinal.lng, {
        nombre: puntoFinal.nombre,
        orden: puntoCount + 1,
        color: markerColor,
        esNodoExistente: puntoFinal.es_nodo_existente,
      });

      const updatedPuntos = [
        ...formData.puntos_ruta,
        {
          orden: puntoCount + 1,
          tipo_punto: puntoFinal.tipo_punto as "intermedio",
          descripcion: `${puntoFinal.nombre} (${puntoFinal.lat.toFixed(
            4
          )}, ${puntoFinal.lng.toFixed(4)})`,
          nombre_punto: puntoFinal.nombre,
          coordenadas: {
            type: "Point" as const,
            coordinates: [puntoFinal.lng, puntoFinal.lat] as [number, number],
          },
          es_nodo_existente: puntoFinal.es_nodo_existente,
          id_punto_existente: puntoFinal.id_punto_existente,
        },
      ];

      setFormData((prev) => ({
        ...prev,
        puntos_ruta: updatedPuntos,
      }));

      setSelectedExistingNode(null);
      setShowNodesPanel(false);
    },
    [
      mapInstance,
      findNearbyNodes,
      selectedExistingNode,
      formData.puntos_ruta,
      addMarkerToMap,
    ]
  );

  // Handlers del formulario
  const handleClearPoints = () => {
    clearTempMarkers();
    removeMapClickListener();
    setFormData((prev) => ({
      ...prev,
      puntos_ruta: [],
      geometria: null,
      distancia: 0,
      tiempo_estimado: 0,
    }));
  };

  const handleRemoveLastPoint = () => {
    if (formData.puntos_ruta.length === 0) return;

    const updatedPuntos = formData.puntos_ruta.slice(0, -1);

    setFormData((prev) => ({
      ...prev,
      puntos_ruta: updatedPuntos,
    }));

    // Re-dibujar markers
    if (updatedPuntos.length > 0) {
      updateMarkersWithColors(updatedPuntos);
      if (updatedPuntos.length >= 2) {
        drawRouteLine(updatedPuntos);
      }
    } else {
      clearTempMarkers();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.puntos_ruta.length < 2) {
      alert("❌ Se necesitan al menos 2 puntos para crear una ruta");
      return;
    }

    const coordinates = formData.puntos_ruta.map(
      (p) => p.coordenadas.coordinates
    );
    if (!SpatialUtils.isValidLineString(coordinates)) {
      alert("❌ La geometría de la ruta no es válida");
      return;
    }

    let geometriaParaEnviar = formData.geometria;
    if (!geometriaParaEnviar && formData.puntos_ruta.length >= 2) {
      geometriaParaEnviar = {
        type: "LineString",
        coordinates: coordinates as [number, number][],
      };
    }

    const nombreParaEnviar =
      formData.nombre.trim() ||
      `Ruta ${new Date().toLocaleDateString(
        "es-ES"
      )} ${new Date().toLocaleTimeString("es-ES", {
        hour: "2-digit",
        minute: "2-digit",
      })}`;

    const datosParaGuardar = {
      ...formData,
      nombre: nombreParaEnviar,
      geometria: geometriaParaEnviar,
    };

    clearTempMarkers();
    removeMapClickListener();
    onSave(datosParaGuardar);
  };

  const handleCancel = () => {
    clearTempMarkers();
    removeMapClickListener();
    setSelectedExistingNode(null);
    setShowNodesPanel(false);

    if (!isEditing) {
      setFormData({
        nombre: "",
        tipo: "peatonal",
        distancia: 0,
        tiempo_estimado: 0,
        geometria: null,
        puntos_ruta: [],
      });
    }

    onCancel();
  };

  if (!isVisible) return null;
  if (selectionActive && !showNodesPanel) return null;

  // Panel de selección de nodos existentes
  if (showNodesPanel && selectedExistingNode) {
    return (
      <Dialog open={showNodesPanel} onOpenChange={setShowNodesPanel}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Link2 className="h-5 w-5" />
              Nodos Existentes Cercanos
            </DialogTitle>
            <DialogDescription>
              Se detectaron {selectedExistingNode.nearbyNodes.length} nodos
              existentes cerca de esta ubicación. ¿Quieres usar uno de estos
              nodos?
            </DialogDescription>
          </DialogHeader>

          <ScrollArea className="max-h-[400px] pr-4">
            <div className="space-y-2">
              {selectedExistingNode.nearbyNodes.map((node) => (
                <Card
                  key={node.id}
                  className="cursor-pointer transition-colors hover:bg-accent"
                  onClick={() => {
                    setSelectedExistingNode((prev) =>
                      prev ? { ...prev, selectedNode: node } : null
                    );
                    setShowNodesPanel(false);
                    setTimeout(() => {
                      addPointToRoute(
                        node.coordenadas.lat,
                        node.coordenadas.lng
                      );
                    }, 100);
                  }}
                >
                  <CardHeader className="pb-3">
                    <CardTitle className="flex items-center gap-2 text-base">
                      <Link2 className="h-4 w-4 text-purple-500" />
                      {node.nombre}
                    </CardTitle>
                    <CardDescription>
                      De: {node.routeName} • {node.tipo_punto}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-xs text-muted-foreground font-mono">
                      {node.coordenadas.lat.toFixed(6)},{" "}
                      {node.coordenadas.lng.toFixed(6)}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </ScrollArea>

          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setSelectedExistingNode(null);
                setShowNodesPanel(false);
                if (selectedExistingNode?.coordenadas) {
                  addPointToRoute(
                    selectedExistingNode.coordenadas.lat,
                    selectedExistingNode.coordenadas.lng
                  );
                }
              }}
            >
              Crear nuevo punto
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  // Interfaz principal del formulario
  return (
    <div className="route-form-container">
      <Card className="route-form-card">
        <div className="route-form-header">
          <CardTitle>
            <RouteIcon className="h-5 w-5" />
            {isEditing ? "Editar Ruta" : "Crear Ruta"}
          </CardTitle>
          <Button variant="ghost" size="icon" onClick={handleCancel}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="route-form-scroll">
          <form onSubmit={handleSubmit} className="form-container">
            {/* Nombre de la Ruta */}
            <div className="form-field-group">
              <Label htmlFor="nombre">Nombre de la Ruta (opcional)</Label>
              <Input
                id="nombre"
                name="nombre"
                value={formData.nombre}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, nombre: e.target.value }))
                }
                placeholder="Dejar vacío para nombre automático"
              />
            </div>

            {/* Tipo de Ruta */}
            <div className="form-field-group">
              <Label htmlFor="tipo">Tipo de Ruta</Label>
              <Select
                value={formData.tipo}
                onValueChange={(value) =>
                  setFormData((prev) => ({
                    ...prev,
                    tipo: value as RouteFormData["tipo"],
                  }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ROUTE_TYPES.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Separator />

            {/* Sección de Selección de Puntos */}
            <div className="route-points-section">
              <div className="route-points-header">
                <MapPin className="h-5 w-5" />
                <h4>Seleccionar Puntos en el Mapa</h4>
              </div>

              {existingNodes.length > 0 && (
                <Alert>
                  <Link2 className="h-4 w-4" />
                  <AlertDescription>
                    <strong style={{ color: "hsl(var(--primary))" }}>
                      {existingNodes.length} nodos existentes detectados
                    </strong>
                    <br />
                    Al hacer clic cerca de un nodo existente, podrás
                    reutilizarlo
                  </AlertDescription>
                </Alert>
              )}

              {!mapAvailable && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    El mapa no está disponible
                  </AlertDescription>
                </Alert>
              )}

              <div className="route-instructions-alert">
                <ol className="route-instructions-list">
                  <li>
                    <span>1️⃣</span>
                    <span>Haz clic en "Activar Selección"</span>
                  </li>
                  <li>
                    <span>2️⃣</span>
                    <span>Haz varios clics en el mapa para agregar puntos</span>
                  </li>
                  <li>
                    <span>3️⃣</span>
                    <span>
                      Presiona <Badge variant="outline">ESC</Badge> para
                      finalizar
                    </span>
                  </li>
                  <li>
                    <Link2 className="h-4 w-4 mt-0.5" />
                    <strong>Detección automática de nodos existentes</strong>
                  </li>
                </ol>
              </div>

              <div className="route-action-buttons">
                <Button
                  type="button"
                  onClick={handleActivateMapSelection}
                  disabled={!mapAvailable || selectionActive}
                >
                  <Crosshair className="mr-2 h-4 w-4" />
                  {selectionActive ? "Seleccionando..." : "Activar Selección"}
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  onClick={handleRemoveLastPoint}
                  disabled={formData.puntos_ruta.length === 0}
                >
                  <Navigation className="mr-2 h-4 w-4 rotate-180" />
                  Eliminar Último
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  onClick={handleClearPoints}
                  disabled={formData.puntos_ruta.length === 0}
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Limpiar
                </Button>
              </div>

              <div className="route-stats-container">
                <div className="route-stat-item">
                  <span className="route-stat-label">Puntos</span>
                  <span className="route-stat-value">
                    {formData.puntos_ruta.length}
                  </span>
                </div>
                {formData.puntos_ruta.length >= 2 && (
                  <div className="route-stat-item">
                    <span className="route-stat-label">Distancia</span>
                    <span className="route-stat-value">
                      {formData.distancia}
                      <span className="route-stat-unit">m</span>
                    </span>
                  </div>
                )}
              </div>

              {/* Lista de Puntos */}
              {formData.puntos_ruta.length > 0 && (
                <div>
                  <div className="route-points-header">
                    <h4>Puntos de la Ruta</h4>
                    <Badge className="route-points-badge">
                      {formData.puntos_ruta.length}
                    </Badge>
                  </div>
                  <div className="route-points-list">
                    {formData.puntos_ruta.map((p, i) => (
                      <div key={i} className="route-point-item">
                        <div className="route-point-number">{i + 1}</div>
                        <div className="route-point-info">
                          <p className="route-point-name">{p.nombre_punto}</p>
                          <p className="route-point-coords">
                            ({p.coordenadas.coordinates[1].toFixed(4)},{" "}
                            {p.coordenadas.coordinates[0].toFixed(4)})
                          </p>
                        </div>
                        <Badge variant="secondary">{p.tipo_punto}</Badge>
                        {p.es_nodo_existente && (
                          <Badge variant="default">
                            <Link2 className="h-3 w-3" />
                          </Badge>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Detalles de Ruta con Turf.js */}
            {formData.geometria && (
              <Card>
                <CardHeader>
                  <CardTitle>
                    <RouteIcon className="h-4 w-4" />
                    Detalles de Ruta (Turf.js)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="route-stats-container">
                    <div className="route-stat-item">
                      <span className="route-stat-label">Distancia</span>
                      <span className="route-stat-value">
                        {formData.distancia}
                        <span className="route-stat-unit">m</span>
                      </span>
                    </div>
                    <div className="route-stat-item">
                      <span className="route-stat-label">Tiempo</span>
                      <span className="route-stat-value">
                        {formData.tiempo_estimado}
                        <span className="route-stat-unit">min</span>
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </form>
        </div>

        <CardFooter className="form-actions">
          <Button type="button" variant="outline" onClick={handleCancel}>
            Cancelar
          </Button>
          <Button
            type="submit"
            onClick={handleSubmit}
            disabled={formData.puntos_ruta.length < 2}
          >
            <Plus className="mr-2 h-4 w-4" />
            {isEditing ? "Actualizar" : "Crear"} Ruta
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
