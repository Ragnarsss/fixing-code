import React, { useState } from "react";
import {
  Box,
  Typography,
  Button,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Chip,
  Paper,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import MeetingRoomIcon from "@mui/icons-material/MeetingRoom";
import AccessibleIcon from "@mui/icons-material/Accessible";
import { useRoomsContext } from "../../../hooks/useRoomsContext";
import { useNotification } from "../../../hooks/useNotification";
import DeleteRoomDialog from "./DeleteRoomDialog";

/**
 * Lista de salas de un edificio usando MUI
 * ✅ Maneja internamente la eliminación de salas
 * ✅ Solo emite evento onEdit para abrir RoomManagement
 */
const RoomsList = ({ salas, building, onEdit }) => {
  // ✅ CONTEXTO
  const { deleteRoom: deleteRoomFromDB } = useRoomsContext();
  const { showSuccess, showError } = useNotification();

  // ✅ ESTADO LOCAL
  const [deletingRoomId, setDeletingRoomId] = useState(null);
  const [deleteDialog, setDeleteDialog] = useState({
    open: false,
    room: null,
  });

  // ✅ HANDLERS INTERNOS
  const handleDeleteClick = (room) => {
    setDeleteDialog({ open: true, room });
  };

  const handleDeleteConfirm = async () => {
    const room = deleteDialog.room;
    setDeleteDialog({ open: false, room: null });
    setDeletingRoomId(room.id);

    try {
      await deleteRoomFromDB(room.id);
      showSuccess(`Sala "${room.nombre_sala}" eliminada exitosamente`);
    } catch (error) {
      console.error("❌ Error al eliminar sala:", error);
      showError(error.message || "Error al eliminar la sala");
    } finally {
      setDeletingRoomId(null);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialog({ open: false, room: null });
  };
  return (
    <Box>
      {/* HEADER */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 2,
        }}
      >
        <Typography variant="subtitle1" sx={{ fontWeight: "bold" }}>
          <MeetingRoomIcon
            sx={{ verticalAlign: "middle", marginRight: 1 }}
            fontSize="small"
          />
          Salas del Edificio ({salas.length})
        </Typography>
        <Button
          startIcon={<AddIcon />}
          variant="contained"
          size="small"
          color="success"
          onClick={() => onEdit(null, building.id)}
        >
          Agregar Sala
        </Button>
      </Box>

      {/* DELETE DIALOG */}
      <DeleteRoomDialog
        open={deleteDialog.open}
        room={deleteDialog.room}
        building={building}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
      />

      {/* LISTA DE SALAS */}
      {salas.length === 0 ? (
        <Paper
          elevation={0}
          sx={{
            padding: 3,
            textAlign: "center",
            backgroundColor: "#f5f5f5",
          }}
        >
          <Typography variant="body2" color="text.secondary">
            No hay salas registradas en este edificio
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Usa el botón "Agregar Sala" para crear la primera
          </Typography>
        </Paper>
      ) : (
        <List dense>
          {salas.map((room) => {
            const isRoomDeleting = deletingRoomId === room.id;
            return (
              <ListItem
                key={room.id}
                sx={{
                  border: "1px solid #e0e0e0",
                  borderRadius: 1,
                  marginBottom: 1,
                  backgroundColor: isRoomDeleting ? "#ffebee" : "white",
                }}
              >
                <ListItemText
                  primary={
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                      }}
                    >
                      <Typography variant="body1" sx={{ fontWeight: "bold" }}>
                        {room.nombre_sala}
                      </Typography>
                      {room.accesible_silla_ruedas && (
                        <AccessibleIcon fontSize="small" color="primary" />
                      )}
                    </Box>
                  }
                  secondary={
                    <Box sx={{ display: "flex", gap: 1, marginTop: 0.5 }}>
                      <Chip
                        label={`Piso ${room.piso}`}
                        size="small"
                        variant="outlined"
                      />
                      <Chip
                        label={room.tipo_sala}
                        size="small"
                        color="secondary"
                        variant="outlined"
                      />
                      <Typography variant="caption" color="text.secondary">
                        ID: {room.id}
                      </Typography>
                    </Box>
                  }
                />
                <ListItemSecondaryAction>
                  <IconButton
                    edge="end"
                    aria-label="editar"
                    onClick={() => onEdit(room.id, building.id)}
                    disabled={isRoomDeleting}
                    size="small"
                    sx={{ marginRight: 1 }}
                  >
                    <EditIcon />
                  </IconButton>
                  <IconButton
                    edge="end"
                    aria-label="eliminar"
                    onClick={() => handleDeleteClick(room)}
                    disabled={isRoomDeleting}
                    color="error"
                    size="small"
                  >
                    {isRoomDeleting ? "⏳" : <DeleteIcon />}
                  </IconButton>
                </ListItemSecondaryAction>
              </ListItem>
            );
          })}
        </List>
      )}
    </Box>
  );
};

export default RoomsList;
