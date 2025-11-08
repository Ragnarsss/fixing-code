import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
  TextField,
  Alert,
} from "@mui/material";

/**
 * Diálogo de confirmación para eliminar rutas con verificación de texto
 * Similar a DeleteBuildingDialog - requiere escribir "ELIMINAR"
 */
const DeleteRouteDialog = ({
  open,
  route,
  step,
  confirmInput,
  onConfirmInputChange,
  onConfirm,
  onCancel,
}) => {
  if (!route) return null;

  return (
    <Dialog open={open} onClose={onCancel} maxWidth="sm" fullWidth>
      <DialogTitle>🗑️ Eliminar Ruta</DialogTitle>
      <DialogContent>
        {step === "confirm" ? (
          <>
            <DialogContentText>
              ¿Estás seguro de que deseas eliminar la ruta "
              <strong>{route.nombre}</strong>"?
            </DialogContentText>
            <Alert severity="warning" sx={{ marginTop: 2 }}>
              Esta acción eliminará permanentemente la ruta y todos sus nodos.
            </Alert>
          </>
        ) : (
          <>
            <DialogContentText sx={{ marginBottom: 2 }}>
              Para confirmar la eliminación de la ruta "
              <strong>{route.nombre}</strong>", escribe{" "}
              <strong>ELIMINAR</strong> en el campo de abajo:
            </DialogContentText>
            <TextField
              autoFocus
              margin="dense"
              label='Escribe "ELIMINAR" para confirmar'
              type="text"
              fullWidth
              variant="outlined"
              value={confirmInput}
              onChange={(e) => onConfirmInputChange(e.target.value)}
              placeholder="ELIMINAR"
            />
            <Alert severity="error" sx={{ marginTop: 2 }}>
              ⚠️ Esta acción es <strong>irreversible</strong>
            </Alert>
          </>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onCancel} color="primary">
          Cancelar
        </Button>
        {step === "confirm" ? (
          <Button onClick={onConfirm} color="warning" variant="contained">
            Continuar
          </Button>
        ) : (
          <Button
            onClick={onConfirm}
            color="error"
            variant="contained"
            disabled={confirmInput !== "ELIMINAR"}
          >
            Eliminar Permanentemente
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default DeleteRouteDialog;
