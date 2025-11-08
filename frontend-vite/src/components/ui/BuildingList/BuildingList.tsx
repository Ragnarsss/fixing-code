import { useState } from "react";
import {
  Building2,
  MapPin,
  Trash2,
  Edit,
  ChevronDown,
  Plus,
  Home,
  Accessibility,
} from "lucide-react";
import { useBuildingContext } from "../../../contexts/BuildingContext";
import { Card, CardContent, CardHeader, CardTitle } from "../card";
import { Button } from "../button";
import { Skeleton } from "../skeleton";
import { Badge } from "../badge";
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
import { Alert, AlertDescription } from "../alert";
import type { Building, Room } from "../../../types";

/**
 * BuildingList - Lista completa de edificios con gestión de salas
 */
export const BuildingList = () => {
  const { buildings, loading, error, deleteBuilding, hasBuildings } =
    useBuildingContext();

  const [expandedBuilding, setExpandedBuilding] = useState<string | null>(null);
  const [buildingToDelete, setBuildingToDelete] = useState<Building | null>(
    null
  );
  const [roomToDelete, setRoomToDelete] = useState<{
    room: Room;
    building: Building;
  } | null>(null);

  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <Card key={i}>
            <CardHeader>
              <Skeleton className="h-6 w-3/4" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3 mt-2" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  if (!hasBuildings || buildings.length === 0) {
    return (
      <Card className="building-list-empty">
        <CardContent className="building-list-empty-content">
          <Building2 className="building-list-empty-icon" />
          <h3 className="building-list-empty-title">No hay edificios</h3>
          <p className="building-list-empty-description">
            Crea el primer edificio usando el botón "Agregar Edificio"
          </p>
        </CardContent>
      </Card>
    );
  }

  const handleDeleteBuilding = async () => {
    if (!buildingToDelete?.id) return;

    try {
      await deleteBuilding(buildingToDelete.id);
      setBuildingToDelete(null);
    } catch (err) {
      console.error("Error eliminando edificio:", err);
    }
  };

  const handleDeleteRoom = async () => {
    if (!roomToDelete) return;

    try {
      // TODO: Implementar deleteRoom desde BuildingContext
      setRoomToDelete(null);
    } catch (err) {
      console.error("Error eliminando sala:", err);
    }
  };

  const toggleBuilding = (buildingId: string) => {
    setExpandedBuilding(expandedBuilding === buildingId ? null : buildingId);
  };

  const handleManageRooms = (_building: Building) => {
    // TODO: Abrir RoomManagement para este edificio
    closeAllModals();
  };

  return (
    <>
      <div className="building-list-container">
        {buildings.map((building) => {
          const buildingId = String(building.id);
          const isExpanded = expandedBuilding === buildingId;
          const rooms = building.salas || [];
          const roomCount = rooms.length;

          return (
            <Card key={buildingId} className="overflow-hidden">
              <CardHeader className="pb-3">
                <div className="building-item-header">
                  <div className="building-item-main">
                    <div className="building-item-icon-wrapper">
                      <Building2 className="building-item-icon" />
                    </div>
                    <div className="building-item-content">
                      <CardTitle className="building-item-title">
                        {building.nombre}
                      </CardTitle>
                      {building.descripcion && (
                        <p className="building-item-description">
                          {building.descripcion}
                        </p>
                      )}
                      <div className="building-item-badges">
                        <Badge
                          variant="secondary"
                          className="building-item-badge"
                        >
                          {building.categoria || "Sin categoría"}
                        </Badge>
                        {building.estado && (
                          <Badge
                            variant="outline"
                            className="building-item-badge"
                          >
                            {building.estado}
                          </Badge>
                        )}
                        <Badge
                          variant="outline"
                          className="building-item-badge"
                        >
                          <Home className="h-3 w-3 mr-1" />
                          {roomCount} {roomCount === 1 ? "sala" : "salas"}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  <div className="building-item-actions">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => toggleBuilding(buildingId)}
                    >
                      <ChevronDown
                        className={`h-4 w-4 transition-transform ${
                          isExpanded ? "rotate-180" : ""
                        }`}
                      />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 building-item-delete-btn"
                      onClick={() => setBuildingToDelete(building)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>

              {isExpanded && (
                <CardContent className="building-rooms-section">
                  <div className="building-rooms-header">
                    <h4 className="building-rooms-title">
                      <Home className="h-4 w-4" />
                      Salas ({roomCount})
                    </h4>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleManageRooms(building)}
                    >
                      <Plus className="h-3 w-3 mr-1" />
                      Agregar Sala
                    </Button>
                  </div>

                  {roomCount === 0 ? (
                    <div className="building-rooms-empty">
                      <p className="building-rooms-empty-text">
                        No hay salas registradas
                      </p>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleManageRooms(building)}
                      >
                        Crear primera sala
                      </Button>
                    </div>
                  ) : (
                    <div className="building-rooms-list">
                      {rooms.map((room) => (
                        <div key={room.id} className="room-item">
                          <div className="room-item-main">
                            <div className="room-item-icon-wrapper">
                              <MapPin className="h-4 w-4" />
                            </div>
                            <div className="room-item-content">
                              <p className="room-item-name">
                                {room.nombre_sala}
                              </p>
                              <div className="room-item-details">
                                <span>Piso {room.piso}</span>
                                <span>•</span>
                                <span className="capitalize">
                                  {room.tipo_sala}
                                </span>
                                {room.accesible_silla_ruedas && (
                                  <>
                                    <span>•</span>
                                    <Accessibility className="h-3 w-3" />
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="room-item-actions">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7"
                              onClick={() =>
                                console.log("Editar sala:", room.id)
                              }
                            >
                              <Edit className="h-3 w-3" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 room-item-delete-btn"
                              onClick={() =>
                                setRoomToDelete({ room, building })
                              }
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              )}
            </Card>
          );
        })}
      </div>

      {/* Dialog de confirmación para eliminar edificio */}
      <AlertDialog
        open={!!buildingToDelete}
        onOpenChange={() => setBuildingToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar edificio?</AlertDialogTitle>
            <AlertDialogDescription>
              Estás a punto de eliminar permanentemente el edificio "
              {buildingToDelete?.nombre}".
              {buildingToDelete?.salas && buildingToDelete.salas.length > 0 && (
                <span className="delete-dialog-warning">
                  ⚠️ Este edificio tiene {buildingToDelete.salas.length}{" "}
                  sala(s). También se eliminarán.
                </span>
              )}
              <span className="block mt-2">
                Esta acción no se puede deshacer.
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteBuilding}
              className="delete-dialog-button"
            >
              Eliminar permanentemente
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Dialog de confirmación para eliminar sala */}
      <AlertDialog
        open={!!roomToDelete}
        onOpenChange={() => setRoomToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar sala?</AlertDialogTitle>
            <AlertDialogDescription>
              Estás a punto de eliminar permanentemente la sala "
              {roomToDelete?.room.nombre_sala}" del edificio "
              {roomToDelete?.building.nombre}".
              <span className="block mt-2">
                Esta acción no se puede deshacer.
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteRoom}
              className="delete-dialog-button"
            >
              Eliminar sala
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default BuildingList;
