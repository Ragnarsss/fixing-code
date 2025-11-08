// components/UI/BuildingList/BuildingList.jsx
import React, { useState } from "react";
import { Box, Typography, IconButton, Paper, Container } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { useBuildingsContext } from "../../../hooks/useBuildingsContext";
import { useNotification } from "../../../hooks/useNotification";
import EditBuildingForm from "../../Forms/EditBuildingForm";
import RoomManagement from "../RoomManagement/RoomManagement";
import BuildingCard from "./BuildingCard";
import RoomsList from "./RoomsList";
import DeleteBuildingDialog from "./DeleteBuildingDialog";
import "./BuildingList.css";

function BuildingList({ onClose }) {
  // ✅ CONTEXTO
  const { buildings, deleteBuilding } = useBuildingsContext();
  const { showSuccess, showError, showWarning } = useNotification();

  // ✅ ESTADO LOCAL (UI) - SIMPLIFICADO
  const [deletingId, setDeletingId] = useState(null);
  const [expandedBuilding, setExpandedBuilding] = useState(null);
  const [editingBuilding, setEditingBuilding] = useState(null);

  // ✅ ESTADO PARA GESTIÓN DE SALAS - SIMPLIFICADO
  const [showRoomManagement, setShowRoomManagement] = useState(false);
  const [roomManagementProps, setRoomManagementProps] = useState({
    roomId: null,
    buildingId: null,
  });

  // ✅ ESTADO PARA DIÁLOGOS
  const [deleteDialog, setDeleteDialog] = useState({
    open: false,
    building: null,
    step: "confirm",
  });
  const [confirmInput, setConfirmInput] = useState("");

  // ✅ HANDLER INTERNO PARA ELIMINAR EDIFICIO
  const handleDelete = (building) => {
    setDeleteDialog({
      open: true,
      building,
      step: "confirm",
    });
    setConfirmInput("");
  };

  const handleDeleteConfirm = () => {
    if (deleteDialog.step === "confirm") {
      setDeleteDialog((prev) => ({ ...prev, step: "prompt" }));
    } else if (deleteDialog.step === "prompt") {
      if (confirmInput !== "ELIMINAR") {
        showWarning('Escribe "ELIMINAR" para confirmar');
        setDeleteDialog({ open: false, building: null, step: "confirm" });
        setConfirmInput("");
        return;
      }
      performDelete();
    }
  };

  const performDelete = async () => {
    const building = deleteDialog.building;
    const buildingId = building.id || building._id || building.id_edificio;
    const buildingName = building.nombre;

    setDeletingId(buildingId);
    setDeleteDialog({ open: false, building: null, step: "confirm" });
    setConfirmInput("");

    try {
      await deleteBuilding(buildingId);
      showSuccess(`Edificio "${buildingName}" eliminado exitosamente`);
    } catch (error) {
      showError(error.message || "Error al eliminar el edificio");
    } finally {
      setDeletingId(null);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialog({ open: false, building: null, step: "confirm" });
    setConfirmInput("");
  };

  // ✅ HANDLER PARA EDITAR EDIFICIO
  const handleEditBuilding = (building) => {
    setEditingBuilding(building);
  };

  const handleCloseEditForm = () => {
    setEditingBuilding(null);
  };

  const toggleBuildingExpansion = (buildingId) => {
    setExpandedBuilding(expandedBuilding === buildingId ? null : buildingId);
  };

  // ✅ HANDLER PARA GESTIÓN DE SALAS - SIMPLIFICADO
  const handleRoomEdit = (roomId, buildingId) => {
    setRoomManagementProps({ roomId, buildingId });
    setShowRoomManagement(true);
  };

  const handleCloseRoomManagement = () => {
    setShowRoomManagement(false);
    setRoomManagementProps({ roomId: null, buildingId: null });
    loadBuildings(); // Recargar para actualizar lista
  };

  return (
    <>
      {/* MODAL PRINCIPAL CON MUI */}
      <Box
        sx={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          backgroundColor: "rgba(0, 0, 0, 0.5)",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          zIndex: 2000,
        }}
      >
        <Paper
          elevation={24}
          sx={{
            width: "90%",
            maxWidth: "1200px",
            maxHeight: "90vh",
            display: "flex",
            flexDirection: "column",
            borderRadius: 2,
          }}
        >
          {/* HEADER */}
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: 3,
              borderBottom: "1px solid #e0e0e0",
            }}
          >
            <Typography variant="h5" component="h2" sx={{ fontWeight: "bold" }}>
              📝 Gestionar Edificios
            </Typography>
            <IconButton onClick={onClose} aria-label="cerrar">
              <CloseIcon />
            </IconButton>
          </Box>

          {/* CONTENIDO */}
          <Box
            sx={{
              flexGrow: 1,
              overflow: "auto",
              padding: 3,
            }}
          >
            {buildings.length === 0 ? (
              <Paper
                elevation={0}
                sx={{
                  padding: 6,
                  textAlign: "center",
                  backgroundColor: "#f5f5f5",
                }}
              >
                <Typography variant="h6" gutterBottom>
                  🏗️ No hay edificios registrados
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Crea el primer edificio usando el botón "Agregar Edificio"
                </Typography>
              </Paper>
            ) : (
              <Container maxWidth="lg">
                {buildings.map((building) => {
                  const buildingId =
                    building.id || building._id || building.id_edificio;
                  const isDeleting = deletingId === buildingId;
                  const isExpanded = expandedBuilding === buildingId;
                  const salas = building.salas || [];

                  return (
                    <BuildingCard
                      key={buildingId}
                      building={building}
                      isExpanded={isExpanded}
                      isDeleting={isDeleting}
                      onToggleExpand={toggleBuildingExpansion}
                      onEdit={handleEditBuilding}
                      onDelete={handleDelete}
                      onManageRooms={() => handleRoomEdit(null, buildingId)}
                    >
                      {/* LISTA DE SALAS - SIMPLIFICADA */}
                      <RoomsList
                        salas={salas}
                        building={building}
                        onEdit={handleRoomEdit}
                      />
                    </BuildingCard>
                  );
                })}
              </Container>
            )}
          </Box>

          {/* FOOTER */}
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: 2,
              borderTop: "1px solid #e0e0e0",
              backgroundColor: "#f5f5f5",
            }}
          >
            <Typography variant="body2" color="text.secondary">
              Total: {buildings.length} edificio(s)
            </Typography>
            <Typography variant="caption" color="error">
              ⚠️ La eliminación es permanente e irreversible
            </Typography>
          </Box>
        </Paper>
      </Box>

      {/* FORMULARIO DE EDICIÓN */}
      {editingBuilding && (
        <EditBuildingForm
          building={editingBuilding}
          onClose={handleCloseEditForm}
        />
      )}

      {/* GESTIÓN DE SALAS - SIMPLIFICADO */}
      {showRoomManagement && (
        <RoomManagement
          roomId={roomManagementProps.roomId}
          buildingId={roomManagementProps.buildingId}
          onClose={handleCloseRoomManagement}
        />
      )}

      {/* DIÁLOGO ELIMINAR EDIFICIO */}
      <DeleteBuildingDialog
        open={deleteDialog.open}
        building={deleteDialog.building}
        step={deleteDialog.step}
        confirmInput={confirmInput}
        onConfirmInputChange={setConfirmInput}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
      />
    </>
  );
}

export default BuildingList;
