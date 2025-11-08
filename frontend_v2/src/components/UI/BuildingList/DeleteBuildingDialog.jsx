import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
  TextField,
} from "@mui/material";

/**
 * Diálogo para eliminar un edificio (dos pasos: confirmación + prompt)
 * Paso 1: Confirmación simple
 * Paso 2: Escribir "ELIMINAR" para confirmar
 */
const DeleteBuildingDialog = ({
  open,
  building,
  step,
  confirmInput,
  onConfirmInputChange,
  onConfirm,
  onCancel,
}) => {
  if (!building) return null;

  return (
    <Dialog open={open} onClose={onCancel} maxWidth="sm" fullWidth>
      <DialogTitle>
        {step === "confirm"
          ? "⚠️ Confirmar Eliminación"
          : "🔒 Verificación Final"}
      </DialogTitle>
      <DialogContent>
        {step === "confirm" ? (
          <>
            <DialogContentText>
              ¿Estás seguro de que deseas eliminar el edificio{" "}
              <strong>"{building.nombre}"</strong>?
            </DialogContentText>
            <DialogContentText style={{ marginTop: "10px", color: "#e74c3c" }}>
              ⚠️ Esta acción también eliminará todas las salas asociadas.
            </DialogContentText>
          </>
        ) : (
          <>
            <DialogContentText>
              Para confirmar la eliminación de{" "}
              <strong>"{building.nombre}"</strong>, escribe{" "}
              <strong>ELIMINAR</strong> en el campo de abajo:
            </DialogContentText>
            <TextField
              autoFocus
              margin="dense"
              fullWidth
              variant="outlined"
              value={confirmInput}
              onChange={(e) => onConfirmInputChange(e.target.value)}
              placeholder="Escribe ELIMINAR"
              sx={{ marginTop: 2 }}
            />
          </>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onCancel} color="inherit">
          Cancelar
        </Button>
        <Button
          onClick={onConfirm}
          color="error"
          variant="contained"
          disabled={step === "prompt" && confirmInput !== "ELIMINAR"}
        >
          {step === "confirm" ? "Continuar" : "Eliminar Definitivamente"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default DeleteBuildingDialog;
