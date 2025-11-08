import { useState, useEffect } from "react";
import type { Building, Room } from "@/types";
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
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Plus, X, Save, Trash2, Building2 } from "lucide-react";

const TIPOS_SALA = [
  "Sala Normal",
  "Laboratorio",
  "Sala Conferencia",
  "Oficina Administrativa",
  "Oficina Profesor",
  "Sala Estudio",
  "Sala Reuniones",
  "Taller",
  "Auditorio",
  "Cocina",
  "Almacen",
  "Baño",
  "Otro",
] as const;

interface RoomManagementProps {
  buildings: Building[];
  onSaveRooms: (rooms: Room[]) => Promise<void>;
  onUpdateRoom: (roomId: number | string, room: Room) => Promise<void>;
  onDeleteRoom: (roomId: number | string) => Promise<void>;
  onClose: () => void;
  existingRooms?: Room[];
  selectedBuilding?: Building | null;
}

export function RoomManagement({
  buildings,
  onSaveRooms,
  onUpdateRoom,
  onDeleteRoom,
  onClose,
  existingRooms = [],
  selectedBuilding = null,
}: RoomManagementProps) {
  const [selectedBuildingId, setSelectedBuildingId] = useState("");
  const [selectedBuildingData, setSelectedBuildingData] =
    useState<Building | null>(null);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [isEditing, setIsEditing] = useState(false);

  // Inicialización
  useEffect(() => {
    if (existingRooms.length > 0) {
      // Modo edición
      setRooms(existingRooms);
      setIsEditing(true);
      if (existingRooms[0]?.id_edificio) {
        setSelectedBuildingId(existingRooms[0].id_edificio.toString());
      }
    } else {
      // Modo creación
      setRooms([
        {
          nombre_sala: "",
          piso: 1,
          tipo_sala: "Sala Normal",
          accesible_silla_ruedas: false,
        },
      ]);
      setIsEditing(false);

      // Detectar edificio automáticamente
      if (selectedBuilding) {
        console.log("🏢 Edificio detectado automáticamente:", selectedBuilding);
        setSelectedBuildingId(selectedBuilding.id?.toString() || "");
        setSelectedBuildingData(selectedBuilding);
      }
    }
  }, [existingRooms, selectedBuilding]);

  // Cuando se selecciona un edificio
  useEffect(() => {
    if (selectedBuildingId) {
      const building = buildings.find(
        (b) => b.id?.toString() === selectedBuildingId
      );
      setSelectedBuildingData(building || null);
      console.log("🏢 Edificio seleccionado:", building);
    } else {
      setSelectedBuildingData(null);
    }
  }, [selectedBuildingId, buildings]);

  const addRoom = () => {
    setRooms([
      ...rooms,
      {
        nombre_sala: "",
        piso: 1,
        tipo_sala: "Sala Normal",
        accesible_silla_ruedas: false,
      },
    ]);
  };

  const removeRoom = (index: number) => {
    if (rooms.length > 1) {
      setRooms(rooms.filter((_, i) => i !== index));
    }
  };

  const updateRoom = (
    index: number,
    field: keyof Room,
    value: string | number | boolean
  ) => {
    setRooms(
      rooms.map((room, i) => (i === index ? { ...room, [field]: value } : room))
    );
  };

  const getBuildingCoordinates = (building: Building | null) => {
    if (!building)
      return {
        longitud: null as number | null,
        latitud: null as number | null,
      };

    const lng =
      building.lng ||
      (Array.isArray(building.ubicacion?.coordinates)
        ? building.ubicacion?.coordinates[0]
        : null);
    const lat =
      building.lat ||
      (Array.isArray(building.ubicacion?.coordinates)
        ? building.ubicacion?.coordinates[1]
        : null);

    return {
      longitud: typeof lng === "number" ? lng : -58.381592,
      latitud: typeof lat === "number" ? lat : -34.603722,
    };
  };

  const handleSave = async () => {
    if (!selectedBuildingId || !selectedBuildingData) {
      alert("Selecciona un edificio primero");
      return;
    }

    const invalidRooms = rooms.filter((room) => !room.nombre_sala.trim());
    if (invalidRooms.length > 0) {
      alert("Todas las salas deben tener un nombre");
      return;
    }

    const coords = getBuildingCoordinates(selectedBuildingData);

    if (!coords.longitud || !coords.latitud) {
      alert("El edificio seleccionado no tiene coordenadas definidas");
      return;
    }

    console.log("📍 Usando coordenadas del edificio:", coords);

    const roomsToSave: Room[] = rooms.map((room) => ({
      ...room,
      id_edificio: parseInt(selectedBuildingId),
      piso: parseInt(room.piso?.toString() || "1"),
      longitud: coords.longitud as number,
      latitud: coords.latitud as number,
    }));

    try {
      await onSaveRooms(roomsToSave);
      alert(`${rooms.length} salas creadas exitosamente`);
      onClose();
    } catch (error) {
      alert("Error al guardar las salas: " + (error as Error).message);
    }
  };

  const handleUpdate = async () => {
    if (rooms.length === 0) return;

    const room = rooms[0];
    if (!room.nombre_sala.trim()) {
      alert("La sala debe tener un nombre");
      return;
    }

    const coords = getBuildingCoordinates(selectedBuildingData);

    if (!coords.longitud || !coords.latitud) {
      alert("El edificio seleccionado no tiene coordenadas definidas");
      return;
    }

    const roomToUpdate: Room = {
      ...room,
      id_edificio: parseInt(selectedBuildingId),
      piso: parseInt(room.piso?.toString() || "1"),
      longitud: coords.longitud as number,
      latitud: coords.latitud as number,
    };

    try {
      await onUpdateRoom(room.id!, roomToUpdate);
      alert("✅ Sala actualizada exitosamente");
      onClose();
    } catch (error) {
      alert("❌ Error al actualizar la sala: " + (error as Error).message);
    }
  };

  const handleDelete = async () => {
    if (rooms.length === 0 || !rooms[0].id) return;

    const room = rooms[0];
    const confirmDelete = window.confirm(
      `¿Estás seguro de que quieres eliminar la sala "${room.nombre_sala}"?`
    );

    if (confirmDelete) {
      try {
        await onDeleteRoom(room.id!);
        alert("✅ Sala eliminada exitosamente");
        onClose();
      } catch (error) {
        alert("❌ Error al eliminar la sala: " + (error as Error).message);
      }
    }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh]">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              {isEditing ? "Editar Sala" : "Gestión de Salas"}
            </DialogTitle>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>

        <ScrollArea className="max-h-[calc(90vh-120px)]">
          <div className="space-y-6 p-1">
            {/* Selección de Edificio */}
            <div className="space-y-2">
              <Label htmlFor="building">Edificio *</Label>
              <Select
                value={selectedBuildingId}
                onValueChange={setSelectedBuildingId}
                disabled={isEditing || (!!selectedBuilding && !isEditing)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecciona un edificio" />
                </SelectTrigger>
                <SelectContent>
                  {buildings.map((building) => (
                    <SelectItem
                      key={building.id}
                      value={building.id?.toString() || ""}
                    >
                      {building.nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Separator />

            {/* Lista de Salas */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-semibold">
                  {isEditing ? "Editando Sala" : "Salas a Agregar"}
                </h4>
                {!isEditing && (
                  <Button type="button" onClick={addRoom} size="sm">
                    <Plus className="mr-2 h-4 w-4" />
                    Agregar Sala
                  </Button>
                )}
              </div>

              <div className="space-y-4">
                {rooms.map((room, index) => (
                  <Card key={room.id || index}>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-base">
                          {isEditing
                            ? `Editando: ${room.nombre_sala}`
                            : `Sala ${index + 1}`}
                          {room.id && (
                            <Badge variant="outline" className="ml-2">
                              ID: {room.id}
                            </Badge>
                          )}
                        </CardTitle>
                        {!isEditing && rooms.length > 1 && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => removeRoom(index)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </CardHeader>

                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor={`nombre-${index}`}>
                            Nombre de la Sala *
                          </Label>
                          <Input
                            id={`nombre-${index}`}
                            value={room.nombre_sala}
                            onChange={(e) =>
                              updateRoom(index, "nombre_sala", e.target.value)
                            }
                            placeholder="Ej: Aula 101, Laboratorio Física"
                            required
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor={`piso-${index}`}>Piso *</Label>
                          <Input
                            id={`piso-${index}`}
                            type="number"
                            min="1"
                            max="20"
                            value={room.piso || 1}
                            onChange={(e) =>
                              updateRoom(
                                index,
                                "piso",
                                parseInt(e.target.value)
                              )
                            }
                            required
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor={`tipo-${index}`}>Tipo de Sala *</Label>
                        <Select
                          value={room.tipo_sala || "Sala Normal"}
                          onValueChange={(value) =>
                            updateRoom(index, "tipo_sala", value)
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {TIPOS_SALA.map((tipo) => (
                              <SelectItem key={tipo} value={tipo}>
                                {tipo}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id={`accesible-${index}`}
                          checked={room.accesible_silla_ruedas || false}
                          onCheckedChange={(checked: boolean) =>
                            updateRoom(index, "accesible_silla_ruedas", checked)
                          }
                        />
                        <Label
                          htmlFor={`accesible-${index}`}
                          className="text-sm font-normal"
                        >
                          Accesible para silla de ruedas
                        </Label>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        </ScrollArea>

        <CardFooter className="flex justify-between">
          {isEditing ? (
            <>
              <Button
                type="button"
                onClick={handleDelete}
                variant="destructive"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Eliminar
              </Button>
              <div className="flex gap-2">
                <Button type="button" variant="outline" onClick={onClose}>
                  Cancelar
                </Button>
                <Button
                  type="button"
                  onClick={handleUpdate}
                  disabled={
                    !selectedBuildingId || !rooms[0]?.nombre_sala.trim()
                  }
                >
                  <Save className="mr-2 h-4 w-4" />
                  Actualizar
                </Button>
              </div>
            </>
          ) : (
            <>
              <Button type="button" variant="outline" onClick={onClose}>
                Cancelar
              </Button>
              <Button
                type="button"
                onClick={handleSave}
                disabled={
                  !selectedBuildingId ||
                  rooms.some((room) => !room.nombre_sala.trim())
                }
              >
                <Save className="mr-2 h-4 w-4" />
                Guardar {rooms.length} Sala{rooms.length > 1 ? "s" : ""}
              </Button>
            </>
          )}
        </CardFooter>
      </DialogContent>
    </Dialog>
  );
}
