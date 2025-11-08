import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
} from "@mui/material";

/**
 * Diálogo simple para eliminar una sala
 */
const DeleteRoomDialog = ({ open, room, building, onConfirm, onCancel }) => {
  if (!room || !building) return null;

  return (
    <Dialog open={open} onClose={onCancel} maxWidth="sm" fullWidth>
      <DialogTitle>⚠️ Eliminar Sala</DialogTitle>
      <DialogContent>
        <DialogContentText>
          ¿Estás seguro de que deseas eliminar la sala{" "}
          <strong>"{room.nombre_sala}"</strong> del edificio{" "}
          <strong>"{building.nombre}"</strong>?
        </DialogContentText>
        <DialogContentText style={{ marginTop: "10px", color: "#e67e22" }}>
          Esta acción no se puede deshacer.
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={onCancel} color="inherit">
          Cancelar
        </Button>
        <Button onClick={onConfirm} color="error" variant="contained">
          Eliminar Sala
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default DeleteRoomDialog;
