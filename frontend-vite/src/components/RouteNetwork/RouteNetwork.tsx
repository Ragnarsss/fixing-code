import { useMapContext } from "@/contexts/MapContext";
import { useRouteNetwork } from "@/hooks/useRouteNetwork";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { GitBranch, Locate, MapPin } from "lucide-react";

interface RouteNetworkProps {
  enabled: boolean;
}

export function RouteNetwork({ enabled }: RouteNetworkProps) {
  const { mapInstance } = useMapContext();

  const {
    sharedNodes,
    networkAnalysis,
    selectedNode,
    loading,
    setSelectedNode,
    calculateSharedNodes,
    analyzeNetwork,
    zoomToNode,
    getNodeColor,
  } = useRouteNetwork({
    mapInstance,
    enabled,
  });

  if (!enabled) return null;

  return (
    <div className="absolute top-4 right-4 z-[1000] w-96 max-h-[calc(100vh-2rem)]">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <GitBranch className="h-5 w-5" />
            Análisis de Red de Rutas
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Action Buttons */}
          <div className="flex gap-2">
            <Button
              onClick={calculateSharedNodes}
              disabled={loading}
              className="flex-1"
            >
              <MapPin className="mr-2 h-4 w-4" />
              Calcular Nodos
            </Button>
            <Button
              onClick={analyzeNetwork}
              disabled={loading}
              variant="secondary"
              className="flex-1"
            >
              <GitBranch className="mr-2 h-4 w-4" />
              Analizar Red
            </Button>
          </div>

          {/* Network Statistics */}
          {networkAnalysis && (
            <div className="space-y-2">
              <h3 className="text-sm font-semibold">Estadísticas de Red</h3>
              <div className="grid grid-cols-2 gap-2">
                <Card className="bg-muted">
                  <CardContent className="p-3">
                    <div className="text-2xl font-bold">
                      {networkAnalysis.conexiones_totales}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Conexiones Totales
                    </div>
                  </CardContent>
                </Card>
                <Card className="bg-muted">
                  <CardContent className="p-3">
                    <div className="text-2xl font-bold">
                      {networkAnalysis.total_nodos_compartidos}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Nodos Compartidos
                    </div>
                  </CardContent>
                </Card>
                <Card className="bg-muted">
                  <CardContent className="p-3">
                    <div className="text-2xl font-bold">
                      {networkAnalysis.ruta_mas_conectada?.conexiones || 0}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Máx. Conexiones
                    </div>
                  </CardContent>
                </Card>
                <Card className="bg-muted">
                  <CardContent className="p-3">
                    <div className="text-2xl font-bold">
                      {Object.keys(networkAnalysis.nodos_por_rutas).length}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Rutas Conectadas
                    </div>
                  </CardContent>
                </Card>
              </div>

              {networkAnalysis.ruta_mas_conectada && (
                <div className="flex items-start gap-2 p-3 bg-blue-50 dark:bg-blue-950 rounded-md border border-blue-200 dark:border-blue-800">
                  <GitBranch className="h-4 w-4 text-blue-600 dark:text-blue-400 mt-0.5" />
                  <div className="text-xs text-blue-800 dark:text-blue-200">
                    <strong>{networkAnalysis.ruta_mas_conectada.nombre}</strong>{" "}
                    es la ruta más conectada con{" "}
                    <strong>
                      {networkAnalysis.ruta_mas_conectada.conexiones}
                    </strong>{" "}
                    conexiones
                  </div>
                </div>
              )}
            </div>
          )}

          <Separator />

          {/* Shared Nodes List */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold">
              Nodos Compartidos ({sharedNodes.length})
            </h3>
            <ScrollArea className="h-[300px] pr-4">
              {sharedNodes.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground text-sm">
                  No hay nodos compartidos calculados.
                  <br />
                  Haz clic en "Calcular Nodos" para comenzar.
                </div>
              ) : (
                <div className="space-y-2">
                  {sharedNodes.map((node) => (
                    <Card
                      key={node.id}
                      className={`cursor-pointer transition-colors ${
                        selectedNode?.id === node.id
                          ? "bg-primary/10 border-primary"
                          : "hover:bg-muted"
                      }`}
                      onClick={() => setSelectedNode(node)}
                    >
                      <CardContent className="p-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <div
                                className="w-3 h-3 rounded-full flex-shrink-0"
                                style={{
                                  backgroundColor: getNodeColor(
                                    node.total_rutas
                                  ),
                                }}
                              />
                              <span className="text-sm font-medium truncate">
                                Nodo {node.id.slice(0, 8)}
                              </span>
                            </div>
                            <div className="text-xs text-muted-foreground space-y-1">
                              <div className="flex items-center gap-1">
                                <MapPin className="h-3 w-3" />
                                <span className="truncate">
                                  {node.coordenadas.lng.toFixed(6)},{" "}
                                  {node.coordenadas.lat.toFixed(6)}
                                </span>
                              </div>
                              <div className="flex flex-wrap gap-1 mt-2">
                                {node.rutas.slice(0, 3).map((ruta) => (
                                  <Badge
                                    key={`${ruta.routeId}-${ruta.orden}`}
                                    variant="outline"
                                    className="text-xs px-1 py-0"
                                  >
                                    {ruta.routeName}
                                  </Badge>
                                ))}
                                {node.rutas.length > 3 && (
                                  <Badge
                                    variant="secondary"
                                    className="text-xs px-1 py-0"
                                  >
                                    +{node.rutas.length - 3}
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-1">
                            <Badge variant="secondary">
                              {node.total_rutas} rutas
                            </Badge>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={(e) => {
                                e.stopPropagation();
                                zoomToNode(node);
                              }}
                            >
                              <Locate className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </ScrollArea>
          </div>

          {/* Selected Node Details */}
          {selectedNode && (
            <>
              <Separator />
              <div className="space-y-2">
                <h3 className="text-sm font-semibold">Detalles del Nodo</h3>
                <Card className="bg-muted">
                  <CardContent className="p-3 space-y-2">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-4 h-4 rounded-full"
                        style={{
                          backgroundColor: getNodeColor(
                            selectedNode.total_rutas
                          ),
                        }}
                      />
                      <span className="text-sm font-medium">
                        Nodo {selectedNode.id.slice(0, 12)}...
                      </span>
                    </div>
                    <div className="text-xs space-y-1">
                      <div>
                        <span className="text-muted-foreground">
                          Coordenadas:
                        </span>{" "}
                        <code className="bg-background px-1 py-0.5 rounded">
                          {selectedNode.coordenadas.lng.toFixed(6)},{" "}
                          {selectedNode.coordenadas.lat.toFixed(6)}
                        </code>
                      </div>
                      <div>
                        <span className="text-muted-foreground">
                          Conexiones:
                        </span>{" "}
                        {selectedNode.total_rutas} rutas
                      </div>
                      <div className="pt-2">
                        <span className="text-muted-foreground">
                          Rutas conectadas:
                        </span>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {selectedNode.rutas.map((ruta) => (
                            <Badge
                              key={`${ruta.routeId}-${ruta.orden}`}
                              variant="outline"
                            >
                              {ruta.routeName}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      className="w-full mt-2"
                      onClick={() => zoomToNode(selectedNode)}
                    >
                      <Locate className="mr-2 h-3 w-3" />
                      Centrar en Mapa
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
