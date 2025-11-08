import { useState } from "react";
import {
  Route as RouteIcon,
  Navigation,
  AlertCircle,
  Trash2,
  Pencil,
  MapPin,
  Clock,
  Accessibility,
  Car,
  Footprints,
  Zap,
  Siren,
  X,
} from "lucide-react";
import type { Route } from "../../../types";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../card";
import { Button } from "../button";
import { Input } from "../input";
import { Badge } from "../badge";
import { Separator } from "../separator";
import { Skeleton } from "../skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../alert-dialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../dialog";

type RouteType =
  | "peatonal"
  | "vehicular"
  | "accesible"
  | "emergencia"
  | "rapida"
  | "all";

interface RouteTypeConfig {
  icon: typeof Footprints;
  color: string;
  bgColor: string;
  label: string;
}

const routeTypeConfigs: Record<Exclude<RouteType, "all">, RouteTypeConfig> = {
  peatonal: {
    icon: Footprints,
    color: "text-green-600",
    bgColor: "bg-green-100",
    label: "Peatonal",
  },
  vehicular: {
    icon: Car,
    color: "text-red-600",
    bgColor: "bg-red-100",
    label: "Vehicular",
  },
  accesible: {
    icon: Accessibility,
    color: "text-blue-600",
    bgColor: "bg-blue-100",
    label: "Accesible",
  },
  emergencia: {
    icon: Siren,
    color: "text-orange-600",
    bgColor: "bg-orange-100",
    label: "Emergencia",
  },
  rapida: {
    icon: Zap,
    color: "text-yellow-600",
    bgColor: "bg-yellow-100",
    label: "Rápida",
  },
};

interface RouteListProps {
  routes?: Route[];
  loading?: boolean;
  onEditRoute?: (route: Route) => void;
  onDeleteRoute?: (route: Route) => void;
  onSelectRoute?: (route: Route) => void;
  onClose?: () => void;
  isModal?: boolean;
}

export const RouteList = ({
  routes = [],
  loading = false,
  onEditRoute,
  onDeleteRoute,
  onSelectRoute,
  onClose,
  isModal = false,
}: RouteListProps) => {
  const [filter, setFilter] = useState<RouteType>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [routeToDelete, setRouteToDelete] = useState<Route | null>(null);

  // Filtrado de rutas
  const filteredRoutes = routes.filter((route) => {
    const routeType = route.tipo || route.tipo_ruta;
    const matchesFilter = filter === "all" || routeType === filter;
    const matchesSearch = route.nombre
      ?.toLowerCase()
      .includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const handleDeleteClick = (route: Route) => {
    setRouteToDelete(route);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (routeToDelete) {
      onDeleteRoute?.(routeToDelete);
      setDeleteDialogOpen(false);
      setRouteToDelete(null);
    }
  };

  const handleSelectRoute = (route: Route) => {
    onSelectRoute?.(route);
  };

  const handleEditRoute = (route: Route) => {
    onEditRoute?.(route);
  };

  const getRouteConfig = (tipo: string | undefined): RouteTypeConfig => {
    return (
      routeTypeConfigs[tipo as Exclude<RouteType, "all">] ||
      routeTypeConfigs.peatonal
    );
  };

  if (loading) {
    return (
      <div className="space-y-4 p-4">
        {[1, 2, 3].map((i) => (
          <Card key={i}>
            <CardHeader>
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-1/2 mt-2" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-10 w-full" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const content = (
    <>
      <div className="space-y-4">
        {/* Búsqueda */}
        <div className="space-y-3">
          <div className="relative">
            <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Buscar rutas por nombre..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9"
            />
          </div>

          {/* Filtros */}
          <div className="flex flex-wrap gap-2">
            <Button
              variant={filter === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter("all")}
            >
              Todas
            </Button>
            {(
              Object.keys(routeTypeConfigs) as Array<Exclude<RouteType, "all">>
            ).map((type) => {
              const config = routeTypeConfigs[type];
              const Icon = config.icon;
              return (
                <Button
                  key={type}
                  variant={filter === type ? "default" : "outline"}
                  size="sm"
                  onClick={() => setFilter(type)}
                  className="gap-1"
                >
                  <Icon className="h-3.5 w-3.5" />
                  {config.label}
                </Button>
              );
            })}
          </div>
        </div>

        <Separator />

        {/* Lista de rutas */}
        {filteredRoutes.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-10 text-center">
              {routes.length === 0 ? (
                <>
                  <RouteIcon className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">
                    No hay rutas creadas
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Crea tu primera ruta para comenzar
                  </p>
                </>
              ) : (
                <>
                  <AlertCircle className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">
                    No se encontraron rutas
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Intenta con otros filtros o términos de búsqueda
                  </p>
                </>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {filteredRoutes.map((route) => {
              const routeType = route.tipo || route.tipo_ruta;
              const config = getRouteConfig(routeType);
              const Icon = config.icon;

              return (
                <Card
                  key={route.id}
                  className="hover:shadow-md transition-shadow"
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${config.bgColor}`}>
                          <Icon className={`h-5 w-5 ${config.color}`} />
                        </div>
                        <div>
                          <CardTitle className="text-base">
                            {route.nombre}
                          </CardTitle>
                          <CardDescription className="flex items-center gap-2 mt-1">
                            <Badge variant="secondary" className="text-xs">
                              {config.label}
                            </Badge>
                          </CardDescription>
                        </div>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-3">
                    {/* Estadísticas */}
                    <div className="flex gap-4 text-sm">
                      <div className="flex items-center gap-1.5">
                        <Navigation className="h-4 w-4 text-muted-foreground" />
                        <span className="text-muted-foreground">
                          Distancia:
                        </span>
                        <span className="font-medium">
                          {route.distancia ? `${route.distancia}m` : "N/A"}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span className="text-muted-foreground">Tiempo:</span>
                        <span className="font-medium">
                          {route.tiempo_estimado
                            ? `${route.tiempo_estimado}min`
                            : "N/A"}
                        </span>
                      </div>
                    </div>

                    <Separator />

                    {/* Acciones */}
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleSelectRoute(route)}
                        className="flex-1"
                      >
                        <MapPin className="h-4 w-4 mr-1.5" />
                        Seleccionar
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEditRoute(route)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteClick(route)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* Resumen */}
        <div className="text-center text-sm text-muted-foreground py-2">
          Mostrando {filteredRoutes.length} de {routes.length} rutas
        </div>
      </div>

      {/* Dialog de confirmación de eliminación */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar ruta?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. La ruta "{routeToDelete?.nombre}
              " será eliminada permanentemente del sistema.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );

  if (isModal && onClose) {
    return (
      <Dialog open onOpenChange={onClose}>
        <DialogContent className="max-w-4xl max-h-[90vh]">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <DialogTitle className="flex items-center gap-2">
                <RouteIcon className="h-5 w-5" />
                Gestión de Rutas
              </DialogTitle>
              <Button variant="ghost" size="icon" onClick={onClose}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          </DialogHeader>
          <div className="overflow-y-auto max-h-[calc(90vh-100px)]">
            {content}
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return content;
};
