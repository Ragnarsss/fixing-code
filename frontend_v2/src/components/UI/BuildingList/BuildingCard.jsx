import React from "react";
import {
  Card,
  CardContent,
  CardActions,
  Typography,
  Button,
  Chip,
  Box,
  IconButton,
  Collapse,
  Divider,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import MeetingRoomIcon from "@mui/icons-material/MeetingRoom";

/**
 * Tarjeta individual de edificio usando MUI
 */
const BuildingCard = ({
  building,
  isExpanded,
  isDeleting,
  onToggleExpand,
  onEdit,
  onDelete,
  onManageRooms,
  children, // Para la lista de salas
}) => {
  const buildingId = building.id || building._id || building.id_edificio;
  const salas = building.salas || [];

  return (
    <Card
      elevation={3}
      sx={{
        marginBottom: 2,
        transition: "all 0.3s ease",
        "&:hover": {
          boxShadow: 6,
        },
      }}
    >
      <CardContent>
        {/* HEADER */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            marginBottom: 1,
          }}
        >
          <Typography variant="h6" component="h3" sx={{ fontWeight: "bold" }}>
            {building.nombre}
          </Typography>
          <IconButton
            size="small"
            onClick={() => onToggleExpand(buildingId)}
            aria-label="expandir"
          >
            {isExpanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
          </IconButton>
        </Box>

        {/* DESCRIPCIÓN */}
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ marginBottom: 2 }}
        >
          {building.descripcion || "Sin descripción"}
        </Typography>

        {/* METADATA */}
        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
          <Chip
            label={building.tipo || "Sin tipo"}
            size="small"
            color="primary"
            variant="outlined"
          />
          <Chip
            icon={<MeetingRoomIcon />}
            label={`${salas.length} sala${salas.length !== 1 ? "s" : ""}`}
            size="small"
            color="info"
          />
        </Box>

        {/* SECCIÓN DE SALAS EXPANDIBLE */}
        <Collapse in={isExpanded} timeout="auto" unmountOnExit>
          <Divider sx={{ marginY: 2 }} />
          {children}
        </Collapse>
      </CardContent>

      {/* ACCIONES */}
      <CardActions sx={{ justifyContent: "space-between", padding: 2 }}>
        <Button
          startIcon={<EditIcon />}
          variant="outlined"
          size="small"
          onClick={() => onEdit(building)}
          disabled={isDeleting}
        >
          Editar
        </Button>
        <Button
          startIcon={isExpanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
          variant="text"
          size="small"
          onClick={() => onToggleExpand(buildingId)}
        >
          {isExpanded ? "Ocultar" : "Ver"} Salas
        </Button>
        <Button
          startIcon={<DeleteIcon />}
          variant="contained"
          color="error"
          size="small"
          onClick={() => onDelete(building)}
          disabled={isDeleting}
        >
          {isDeleting ? "Eliminando..." : "Eliminar"}
        </Button>
      </CardActions>
    </Card>
  );
};

export default BuildingCard;
