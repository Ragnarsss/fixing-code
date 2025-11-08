import React, { useState, useEffect } from "react";
import { useBuildingsContext } from "../../../hooks/useBuildingsContext";
import { useRoomsContext } from "../../../hooks/useRoomsContext";
import { useNotification } from "../../../hooks/useNotification";
import {
  ROOM_TYPES_LIST,
  DEFAULT_ROOM_TYPE,
} from "../../../constants/roomTypes";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
  Alert,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Checkbox,
  FormControlLabel,
  Box,
  Typography,
  IconButton,
  Chip,
  Paper,
  Divider,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import SaveIcon from "@mui/icons-material/Save";
import EditIcon from "@mui/icons-material/Edit";
import ApartmentIcon from "@mui/icons-material/Apartment";
import MeetingRoomIcon from "@mui/icons-material/MeetingRoom";

const RoomManagement = ({ onClose, roomId = null, buildingId = null }) => {
  const { buildings, loadBuildings } = useBuildingsContext();
  const {
    rooms: allRooms,
    createRooms,
    updateRoom: updateRoomInDB,
    deleteRoom: deleteRoomFromDB,
  } = useRoomsContext();
  const { showSuccess, showError, showWarning, showInfo } = useNotification();

  const [selectedBuildingId, setSelectedBuildingId] = useState("");
  const [selectedBuildingData, setSelectedBuildingData] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState({
    open: false,
    roomToDelete: null,
  });

  useEffect(() => {
    if (roomId) {
      const existingRoom = allRooms.find((r) => r.id === roomId);
      if (existingRoom) {
        setRooms([existingRoom]);
        setIsEditing(true);
        if (existingRoom.id_edificio) {
          setSelectedBuildingId(existingRoom.id_edificio.toString());
        }
      }
    } else {
      setRooms([
        {
          nombre_sala: "",
          piso: 1,
          tipo_sala: DEFAULT_ROOM_TYPE,
          accesible_silla_ruedas: false,
        },
      ]);
      setIsEditing(false);
      if (buildingId) {
        setSelectedBuildingId(buildingId.toString());
      }
    }
  }, [roomId, buildingId, allRooms]);

  useEffect(() => {
    if (selectedBuildingId) {
      const building = buildings.find(
        (b) => b.id.toString() === selectedBuildingId
      );
      setSelectedBuildingData(building);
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
        tipo_sala: DEFAULT_ROOM_TYPE,
        accesible_silla_ruedas: false,
      },
    ]);
  };

  const removeRoom = (index) => {
    if (rooms.length > 1) {
      const updatedRooms = rooms.filter((_, i) => i !== index);
      setRooms(updatedRooms);
    }
  };

  const updateRoom = (index, field, value) => {
    const updatedRooms = rooms.map((room, i) =>
      i === index ? { ...room, [field]: value } : room
    );
    setRooms(updatedRooms);
  };

  const getBuildingCoordinates = (building) => {
    if (!building) return { longitud: null, latitud: null };
    return {
      longitud: building.longitud || building.lng || building.x || -58.381592,
      latitud: building.latitud || building.lat || building.y || -34.603722,
    };
  };

  const handleSave = async () => {
    if (!selectedBuildingId || !selectedBuildingData) {
      showWarning("Selecciona un edificio primero");
      return;
    }

    const invalidRooms = rooms.filter((room) => !room.nombre_sala.trim());
    if (invalidRooms.length > 0) {
      showWarning("Todas las salas deben tener un nombre");
      return;
    }

    const coords = getBuildingCoordinates(selectedBuildingData);

    if (!coords.longitud || !coords.latitud) {
      showError("El edificio seleccionado no tiene coordenadas definidas");
      return;
    }

    const roomsToSave = rooms.map((room) => ({
      ...room,
      id_edificio: parseInt(selectedBuildingId),
      piso: parseInt(room.piso) || 1,
      longitud: coords.longitud,
      latitud: coords.latitud,
    }));

    try {
      await createRooms(roomsToSave);
      await loadBuildings();
      showSuccess(
        `${rooms.length} sala${rooms.length > 1 ? "s" : ""} creada${
          rooms.length > 1 ? "s" : ""
        } exitosamente`
      );
      setTimeout(() => onClose(), 1500);
    } catch (error) {
      showError(error.message || "Error al guardar las salas");
    }
  };

  const handleUpdate = async () => {
    if (rooms.length === 0) return;

    const room = rooms[0];
    if (!room.nombre_sala.trim()) {
      showWarning("La sala debe tener un nombre");
      return;
    }

    const coords = getBuildingCoordinates(selectedBuildingData);

    if (!coords.longitud || !coords.latitud) {
      showError("El edificio seleccionado no tiene coordenadas definidas");
      return;
    }

    const roomToUpdate = {
      ...room,
      id_edificio: parseInt(selectedBuildingId),
      piso: parseInt(room.piso) || 1,
      longitud: coords.longitud,
      latitud: coords.latitud,
    };

    try {
      await updateRoomInDB(room.id, roomToUpdate);
      await loadBuildings();
      showSuccess("Sala actualizada exitosamente");
      setTimeout(() => onClose(), 1500);
    } catch (error) {
      showError(error.message || "Error al actualizar la sala");
    }
  };

  const handleDelete = async () => {
    if (rooms.length === 0 || !rooms[0].id) return;
    const room = rooms[0];
    setDeleteDialog({
      open: true,
      roomToDelete: room,
    });
  };

  const handleDeleteConfirm = async () => {
    const room = deleteDialog.roomToDelete;
    setDeleteDialog({ open: false, roomToDelete: null });

    try {
      await deleteRoomFromDB(room.id);
      await loadBuildings();
      showSuccess("Sala eliminada exitosamente");
      setTimeout(() => onClose(), 1500);
    } catch (error) {
      showError(error.message || "Error al eliminar la sala");
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialog({ open: false, roomToDelete: null });
  };

  return (
    <>
      <Dialog
        open={true}
        onClose={onClose}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            minHeight: "70vh",
            maxHeight: "90vh",
          },
        }}
      >
        <DialogTitle
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            backgroundColor: "#1976d2",
            color: "white",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            {isEditing ? <EditIcon /> : <MeetingRoomIcon />}
            <Typography variant="h6">
              {isEditing ? "Editar Sala" : "Gestión de Salas"}
            </Typography>
          </Box>
          <IconButton onClick={onClose} sx={{ color: "white" }}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ paddingTop: 3 }}>
          <Paper elevation={2} sx={{ padding: 2, marginBottom: 3 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
              <ApartmentIcon color="primary" />
              <Typography variant="subtitle1" sx={{ fontWeight: "bold" }}>
                Edificio
              </Typography>
            </Box>
            <FormControl fullWidth>
              <InputLabel id="building-select-label">
                Selecciona un edificio
              </InputLabel>
              <Select
                labelId="building-select-label"
                value={selectedBuildingId}
                onChange={(e) => setSelectedBuildingId(e.target.value)}
                disabled={isEditing}
                label="Selecciona un edificio"
              >
                <MenuItem value="">
                  <em>Selecciona un edificio</em>
                </MenuItem>
                {buildings.map((building) => (
                  <MenuItem key={building.id} value={building.id}>
                    {building.nombre}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {selectedBuildingData && (
              <Alert severity="info" sx={{ marginTop: 2 }}>
                Edificio seleccionado:{" "}
                <strong>{selectedBuildingData.nombre}</strong>
              </Alert>
            )}
          </Paper>

          <Box>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                mb: 2,
              }}
            >
              <Typography variant="h6">
                {isEditing ? "Editando Sala" : "Salas a Agregar"}
              </Typography>
              {!isEditing && (
                <Button
                  startIcon={<AddIcon />}
                  variant="contained"
                  color="success"
                  onClick={addRoom}
                  size="small"
                >
                  Agregar Sala
                </Button>
              )}
            </Box>

            {rooms.map((room, index) => (
              <Paper
                key={room.id || index}
                elevation={3}
                sx={{
                  padding: 2,
                  marginBottom: 2,
                  border: "1px solid #e0e0e0",
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 2,
                  }}
                >
                  <Chip
                    label={`Sala ${index + 1}`}
                    color="primary"
                    size="small"
                  />
                  {!isEditing && rooms.length > 1 && (
                    <IconButton
                      onClick={() => removeRoom(index)}
                      color="error"
                      size="small"
                    >
                      <DeleteIcon />
                    </IconButton>
                  )}
                </Box>

                <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                  <TextField
                    fullWidth
                    label="Nombre de la Sala *"
                    value={room.nombre_sala}
                    onChange={(e) =>
                      updateRoom(index, "nombre_sala", e.target.value)
                    }
                    placeholder="Ej: Aula 101, Laboratorio Física"
                    required
                  />

                  <Box sx={{ display: "flex", gap: 2 }}>
                    <TextField
                      label="Piso *"
                      type="number"
                      value={room.piso}
                      onChange={(e) =>
                        updateRoom(index, "piso", e.target.value)
                      }
                      inputProps={{ min: 1, max: 20 }}
                      required
                      sx={{ flex: 1 }}
                    />

                    <FormControl sx={{ flex: 2 }}>
                      <InputLabel id={`tipo-sala-${index}`}>
                        Tipo de Sala *
                      </InputLabel>
                      <Select
                        labelId={`tipo-sala-${index}`}
                        value={room.tipo_sala}
                        onChange={(e) =>
                          updateRoom(index, "tipo_sala", e.target.value)
                        }
                        label="Tipo de Sala *"
                        required
                      >
                        {ROOM_TYPES_LIST.map((tipo) => (
                          <MenuItem key={tipo} value={tipo}>
                            {tipo}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Box>

                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={room.accesible_silla_ruedas}
                        onChange={(e) =>
                          updateRoom(
                            index,
                            "accesible_silla_ruedas",
                            e.target.checked
                          )
                        }
                      />
                    }
                    label="♿ Accesible para silla de ruedas"
                  />
                </Box>
              </Paper>
            ))}
          </Box>
        </DialogContent>

        <Divider />
        <DialogActions sx={{ padding: 2, backgroundColor: "#f5f5f5" }}>
          {isEditing ? (
            <>
              <Button onClick={onClose} color="inherit">
                Cancelar
              </Button>
              <Button
                onClick={handleDelete}
                color="error"
                variant="outlined"
                startIcon={<DeleteIcon />}
              >
                Eliminar
              </Button>
              <Button
                onClick={handleUpdate}
                variant="contained"
                color="primary"
                startIcon={<SaveIcon />}
                disabled={!rooms[0]?.nombre_sala.trim()}
              >
                Actualizar
              </Button>
            </>
          ) : (
            <>
              <Button onClick={onClose} color="inherit">
                Cancelar
              </Button>
              <Button
                onClick={handleSave}
                variant="contained"
                color="success"
                startIcon={<SaveIcon />}
                disabled={
                  !selectedBuildingId ||
                  rooms.some((room) => !room.nombre_sala.trim())
                }
              >
                Guardar {rooms.length} Sala{rooms.length !== 1 ? "s" : ""}
              </Button>
            </>
          )}
        </DialogActions>
      </Dialog>

      <Dialog
        open={deleteDialog.open}
        onClose={handleDeleteCancel}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>🗑️ Confirmar Eliminación</DialogTitle>
        <DialogContent>
          <DialogContentText>
            ¿Estás seguro de que quieres eliminar la sala "
            {deleteDialog.roomToDelete?.nombre_sala}"?
          </DialogContentText>
          <Alert severity="warning" sx={{ marginTop: 2 }}>
            Esta acción no se puede deshacer
          </Alert>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDeleteCancel} color="primary">
            Cancelar
          </Button>
          <Button
            onClick={handleDeleteConfirm}
            color="error"
            variant="contained"
          >
            Eliminar
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default RoomManagement;
