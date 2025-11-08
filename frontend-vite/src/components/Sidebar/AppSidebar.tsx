import {
  Building2,
  Route,
  Plus,
  List,
  Map,
  AlertCircle,
  CheckCircle2,
  Loader2,
  LogOut,
  Target,
  Network,
} from "lucide-react";
import { useState } from "react";
import { useBuildingContext } from "../../contexts/BuildingContext";
import { useRouteContext } from "../../contexts/RouteContext";
import { useMapContext } from "../../contexts/MapContext";
import "./AppSidebar.css";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarFooter,
} from "../ui/sidebar";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../ui/accordion";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import { Alert, AlertDescription } from "../ui/alert";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { Separator } from "../ui/separator";
import { BuildingList } from "../ui/BuildingList/BuildingList";
import { RouteList } from "../ui/RouteList/RouteList";
import { BuildingForm } from "../Forms/BuildingForm";
import { RouteFormWithNodes } from "../Forms/RouteFormWithNodes";

/**
 * AppSidebar - Componente autónomo que maneja su propio estado
 * Usa SidebarContext para manejar modales con Dialog de shadcn
 * Separación de responsabilidades: Sidebar maneja UI, Map maneja visualización
 */
export const AppSidebar = () => {
  const { buildings, loading: buildingsLoading } = useBuildingContext();
  const { routes, loading: routesLoading } = useRouteContext();
  const { mapInstance, startCapture, stopCapture } = useMapContext();

  // Calcular analytics localmente
  const buildingAnalytics = {
    total_edificios: buildings.length,
    total_salas: 0, // TODO: calcular desde salas si están disponibles
  };

  const routeAnalytics = {
    total_routes: routes.length,
    total_rutas: routes.length, // Alias para compatibilidad
    distancia_total: 0, // TODO: calcular desde geometrías
  };

  // Backend status simple basado en si los datos cargaron
  const backendStatus =
    buildingsLoading || routesLoading
      ? "checking"
      : buildings.length > 0
      ? "connected"
      : "error";

  // Estado local para manejar modales (reemplaza SidebarContext)
  const [showAddBuilding, setShowAddBuilding] = useState(false);
  const [showManageBuildings, setShowManageBuildings] = useState(false);
  const [showAddRoute, setShowAddRoute] = useState(false);
  const [showManageRoutes, setShowManageRoutes] = useState(false);

  // Estado local para controles del mapa (reemplaza MapControlsContext)
  const [coordinateDetectionActive, setCoordinateDetectionActive] =
    useState(false);
  const [showRouteNetwork, setShowRouteNetwork] = useState(false);

  const toggleCoordinateDetection = () => {
    const newState = !coordinateDetectionActive;
    setCoordinateDetectionActive(newState);
    if (newState) {
      startCapture();
    } else {
      stopCapture();
    }
  };

  const toggleRouteNetwork = () => {
    setShowRouteNetwork(!showRouteNetwork);
  };

  // Early return pattern para status config
  const getStatusConfig = () => {
    if (backendStatus === "error") {
      return {
        variant: "destructive" as const,
        icon: AlertCircle,
        text: "❌ Error de conexión",
        className: "border-red-500/50",
      };
    }

    if (backendStatus === "checking") {
      return {
        variant: "default" as const,
        icon: Loader2,
        text: "🔍 Conectando...",
        animate: true,
        className: "border-blue-500/50 bg-blue-50 dark:bg-blue-950",
      };
    }

    if (backendStatus === "connected") {
      return {
        variant: "default" as const,
        icon: CheckCircle2,
        text: "✅ Sistema listo",
        className: "border-green-500/50 bg-green-50 dark:bg-green-950",
      };
    }

    return {
      variant: "default" as const,
      icon: Loader2,
      text: "⏳ Inicializando...",
      animate: true,
      className: "border-blue-500/50 bg-blue-50 dark:bg-blue-950",
    };
  };

  const statusConfig = getStatusConfig();
  const StatusIcon = statusConfig.icon;

  const handleLogout = () => {
    // TODO: Implementar lógica de logout
  };

  return (
    <>
      <Sidebar className="border-r">
        <SidebarHeader className="border-b bg-gradient-to-br from-slate-900 to-slate-800 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-lg">
              <Map className="h-5 w-5" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-white">
                Interactive Map
              </span>
              <span className="text-xs text-slate-300">Campus UCN</span>
            </div>
          </div>
        </SidebarHeader>

        <SidebarContent className="overflow-y-auto">
          <div className="p-4">
            <Alert
              variant={statusConfig.variant}
              className={statusConfig.className}
            >
              <StatusIcon
                className={`h-4 w-4 ${
                  statusConfig.animate ? "animate-spin" : ""
                }`}
              />
              <AlertDescription className="text-xs ml-2 font-medium">
                {statusConfig.text}
              </AlertDescription>
            </Alert>
          </div>

          <Separator />

          <Accordion
            type="multiple"
            defaultValue={["buildings", "routes", "map-controls"]}
            className="px-2 py-2"
          >
            {/* Edificios */}
            <AccordionItem
              value="buildings"
              className="border rounded-lg mb-2 overflow-hidden"
            >
              <AccordionTrigger className="px-4 py-3 hover:no-underline hover:bg-accent/50 transition-colors">
                <div className="flex items-center gap-3 w-full">
                  <div className="flex h-9 w-9 items-center justify-center rounded-md bg-blue-100 dark:bg-blue-900">
                    <Building2 className="h-4 w-4 text-blue-600 dark:text-blue-300" />
                  </div>
                  <div className="flex-1 text-left">
                    <span className="font-semibold text-sm">
                      Edificios y Salas
                    </span>
                    {buildingAnalytics && (
                      <p className="text-xs text-muted-foreground">
                        {buildingAnalytics.total_salas} salas en{" "}
                        {buildingAnalytics.total_edificios} edificios
                      </p>
                    )}
                  </div>
                  {buildingAnalytics && (
                    <Badge variant="secondary" className="text-xs">
                      {buildingAnalytics.total_edificios}
                    </Badge>
                  )}
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-4 pb-4 space-y-3 bg-accent/20">
                <div className="space-y-2 pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full justify-start gap-2 h-9"
                    onClick={() => setShowAddBuilding(true)}
                  >
                    <Plus className="h-4 w-4" />
                    <span className="text-sm">Agregar Edificio</span>
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full justify-start gap-2 h-9"
                    onClick={() => setShowManageBuildings(true)}
                  >
                    <List className="h-4 w-4" />
                    <span className="text-sm">Gestionar Edificios y Salas</span>
                  </Button>
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Rutas */}
            <AccordionItem
              value="routes"
              className="border rounded-lg mb-2 overflow-hidden"
            >
              <AccordionTrigger className="px-4 py-3 hover:no-underline hover:bg-accent/50 transition-colors">
                <div className="flex items-center gap-3 w-full">
                  <div className="flex h-9 w-9 items-center justify-center rounded-md bg-purple-100 dark:bg-purple-900">
                    <Route className="h-4 w-4 text-purple-600 dark:text-purple-300" />
                  </div>
                  <div className="flex-1 text-left">
                    <span className="font-semibold text-sm">Rutas</span>
                    {routeAnalytics && routeAnalytics.total_rutas > 0 && (
                      <p className="text-xs text-muted-foreground">
                        {Math.round(routeAnalytics.distancia_total)}m total
                      </p>
                    )}
                  </div>
                  {routeAnalytics && routeAnalytics.total_rutas > 0 && (
                    <Badge variant="secondary" className="text-xs">
                      {routeAnalytics.total_rutas}
                    </Badge>
                  )}
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-4 pb-4 space-y-3 bg-accent/20">
                <div className="space-y-2 pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full justify-start gap-2 h-9"
                    onClick={() => setShowAddRoute(true)}
                  >
                    <Plus className="h-4 w-4" />
                    <span className="text-sm">Agregar Ruta</span>
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full justify-start gap-2 h-9"
                    onClick={() => setShowManageRoutes(true)}
                  >
                    <List className="h-4 w-4" />
                    <span className="text-sm">
                      Gestionar Rutas ({routeAnalytics?.total_rutas || 0})
                    </span>
                  </Button>
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Controles del Mapa */}
            <AccordionItem
              value="map-controls"
              className="border rounded-lg mb-2 overflow-hidden"
            >
              <AccordionTrigger className="px-4 py-3 hover:no-underline hover:bg-accent/50 transition-colors">
                <div className="flex items-center gap-3 w-full">
                  <div className="flex h-9 w-9 items-center justify-center rounded-md bg-green-100 dark:bg-green-900">
                    <Map className="h-4 w-4 text-green-600 dark:text-green-300" />
                  </div>
                  <div className="flex-1 text-left">
                    <span className="font-semibold text-sm">
                      Controles del Mapa
                    </span>
                    <p className="text-xs text-muted-foreground">
                      Herramientas interactivas
                    </p>
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-4 pb-4 space-y-3 bg-accent/20">
                <div className="space-y-2 pt-2">
                  <Button
                    variant={coordinateDetectionActive ? "default" : "outline"}
                    size="sm"
                    className="w-full justify-start gap-2 h-9"
                    onClick={toggleCoordinateDetection}
                  >
                    <Target className="h-4 w-4" />
                    <span className="text-sm">
                      {coordinateDetectionActive
                        ? "Desactivar Captura"
                        : "Capturar Coordenadas"}
                    </span>
                  </Button>
                  <Button
                    variant={showRouteNetwork ? "default" : "outline"}
                    size="sm"
                    className="w-full justify-start gap-2 h-9"
                    onClick={toggleRouteNetwork}
                  >
                    <Network className="h-4 w-4" />
                    <span className="text-sm">
                      {showRouteNetwork
                        ? "Ocultar Red"
                        : "Mostrar Red de Rutas"}
                    </span>
                  </Button>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </SidebarContent>

        <SidebarFooter className="border-t p-3 space-y-2">
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start gap-2 text-destructive hover:text-destructive hover:bg-destructive/10"
            onClick={handleLogout}
          >
            <LogOut className="h-4 w-4" />
            <span className="text-xs">Cerrar Sesión</span>
          </Button>
          <div className="text-center">
            <p className="text-[10px] text-muted-foreground">
              Powered by Turf.js & Leaflet
            </p>
          </div>
        </SidebarFooter>
      </Sidebar>

      {/* MODALES - Manejados localmente */}
      <Dialog open={showAddBuilding} onOpenChange={setShowAddBuilding}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              Agregar Edificio
            </DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto">
            <BuildingForm onSuccess={() => setShowAddBuilding(false)} />
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showManageBuildings} onOpenChange={setShowManageBuildings}>
        <DialogContent className="max-w-6xl max-h-[85vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              Gestionar Edificios y Salas
            </DialogTitle>
            <DialogDescription>
              Administra todos los edificios y salas del campus
            </DialogDescription>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto py-4">
            <BuildingList />
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showAddRoute} onOpenChange={setShowAddRoute}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Route className="h-5 w-5" />
              Agregar Ruta
            </DialogTitle>
            <DialogDescription>
              Crea una nueva ruta usando el mapa interactivo
            </DialogDescription>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto">
            <RouteFormWithNodes
              isVisible={showAddRoute}
              onSave={() => setShowAddRoute(false)}
              onCancel={() => setShowAddRoute(false)}
              mapInstance={mapInstance}
            />
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showManageRoutes} onOpenChange={setShowManageRoutes}>
        <DialogContent className="max-w-6xl max-h-[85vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Route className="h-5 w-5" />
              Gestionar Rutas
            </DialogTitle>
            <DialogDescription>
              Total: {routeAnalytics?.total_rutas || 0} rutas -{" "}
              {Math.round(routeAnalytics?.distancia_total || 0)}m
            </DialogDescription>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto py-4">
            <RouteList />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default AppSidebar;
