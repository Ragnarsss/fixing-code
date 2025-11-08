import React from "react";
import {
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  IconButton,
  Paper,
  Chip,
  Typography,
} from "@mui/material";
import ClearIcon from "@mui/icons-material/Clear";
import ApartmentIcon from "@mui/icons-material/Apartment";
import SchoolIcon from "@mui/icons-material/School";
import BusinessIcon from "@mui/icons-material/Business";
import WcIcon from "@mui/icons-material/Wc";
import LocalLibraryIcon from "@mui/icons-material/LocalLibrary";
import LocalCafeIcon from "@mui/icons-material/LocalCafe";
import RestaurantIcon from "@mui/icons-material/Restaurant";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import TheaterComedyIcon from "@mui/icons-material/TheaterComedy";
import SportsIcon from "@mui/icons-material/Sports";
import LocalParkingIcon from "@mui/icons-material/LocalParking";
import FitnessCenterIcon from "@mui/icons-material/FitnessCenter";
import ScienceIcon from "@mui/icons-material/Science";
import BiotechIcon from "@mui/icons-material/Biotech";
import AssignmentIcon from "@mui/icons-material/Assignment";
import PersonIcon from "@mui/icons-material/Person";
import MenuBookIcon from "@mui/icons-material/MenuBook";
import CreateIcon from "@mui/icons-material/Create";
import BuildIcon from "@mui/icons-material/Build";

/**
 * Mapeo de categorías a iconos Material-UI
 */
const CATEGORY_ICONS = {
  Académico: SchoolIcon,
  Administrativo: BusinessIcon,
  Baño: WcIcon,
  Biblioteca: LocalLibraryIcon,
  Cafeteria: LocalCafeIcon,
  Casino: RestaurantIcon,
  "Centro de Salud": LocalHospitalIcon,
  Cultural: TheaterComedyIcon,
  Deportivo: SportsIcon,
  Estacionamiento: LocalParkingIcon,
  Gimnasio: FitnessCenterIcon,
  Investigación: ScienceIcon,
  Laboratorio: BiotechIcon,
  "Oficina Administracion": AssignmentIcon,
  "Oficina Profesor": PersonIcon,
  "Sala de Clase": MenuBookIcon,
  "Sala de Estudio": CreateIcon,
  Servicios: BuildIcon,
};

/**
 * Mapeo de categorías a colores
 */
const CATEGORY_COLORS = {
  Académico: "#3498db",
  Administrativo: "#34495e",
  Baño: "#1abc9c",
  Biblioteca: "#9b59b6",
  Cafeteria: "#e67e22",
  Casino: "#f39c12",
  "Centro de Salud": "#e74c3c",
  Cultural: "#e91e63",
  Deportivo: "#27ae60",
  Estacionamiento: "#7f8c8d",
  Gimnasio: "#16a085",
  Investigación: "#8e44ad",
  Laboratorio: "#9b59b6",
  "Oficina Administracion": "#2c3e50",
  "Oficina Profesor": "#16a085",
  "Sala de Clase": "#3498db",
  "Sala de Estudio": "#27ae60",
  Servicios: "#95a5a6",
};

/**
 * Obtiene el icono para una categoría
 */
const getCategoryIcon = (category) => {
  return CATEGORY_ICONS[category] || ApartmentIcon;
};

/**
 * Obtiene el color para una categoría
 */
const getCategoryColor = (category) => {
  return CATEGORY_COLORS[category] || "#95a5a6";
};

/**
 * Componente para mostrar filtros del mapa usando MUI
 * Separado para mantener Map.js más limpio
 */
const MapFilters = ({
  categoryFilter,
  setCategoryFilter,
  categories,
  clearAllFilters,
}) => {
  const IconComponent = categoryFilter
    ? getCategoryIcon(categoryFilter)
    : ApartmentIcon;
  const categoryColor = categoryFilter
    ? getCategoryColor(categoryFilter)
    : "#95a5a6";

  return (
    <Paper
      elevation={3}
      sx={{
        position: "absolute",
        top: { xs: 10, sm: 10 },
        right: { xs: 10, sm: 10 },
        left: { xs: 10, sm: "auto" },
        zIndex: 1000,
        padding: { xs: 1.5, sm: 2 },
        display: "flex",
        flexDirection: "column",
        gap: { xs: 1.5, sm: 2 },
        backgroundColor: "white",
        minWidth: { xs: "auto", sm: 280 },
        maxWidth: { xs: "calc(100% - 20px)", sm: 320 },
        // Optimizaciones móviles
        touchAction: "manipulation",
      }}
    >
      {/* ENCABEZADO */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Typography
          variant="h6"
          sx={{ display: "flex", alignItems: "center", gap: 1 }}
        >
          <ApartmentIcon />
          Filtros
        </Typography>
        {categoryFilter && (
          <IconButton
            onClick={clearAllFilters}
            color="error"
            size="small"
            title="Limpiar filtro"
          >
            <ClearIcon />
          </IconButton>
        )}
      </Box>

      {/* FILTRO ACTUAL */}
      {categoryFilter && (
        <Chip
          icon={<IconComponent />}
          label={categoryFilter}
          onDelete={clearAllFilters}
          sx={{
            backgroundColor: categoryColor,
            color: "white",
            fontWeight: "bold",
            "& .MuiChip-icon": {
              color: "white",
            },
            "& .MuiChip-deleteIcon": {
              color: "white",
              "&:hover": {
                color: "rgba(255, 255, 255, 0.7)",
              },
            },
          }}
        />
      )}

      {/* SELECTOR DE CATEGORÍA */}
      <FormControl size="small" fullWidth>
        <InputLabel id="category-filter-label">
          Categoría de Edificio
        </InputLabel>
        <Select
          labelId="category-filter-label"
          id="category-filter"
          value={categoryFilter}
          label="Categoría de Edificio"
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <MenuItem value="">
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <ApartmentIcon fontSize="small" />
              <em>Todas las categorías</em>
            </Box>
          </MenuItem>
          {categories.map((category) => {
            const CategoryIcon = getCategoryIcon(category);
            const color = getCategoryColor(category);
            return (
              <MenuItem key={category} value={category}>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    width: "100%",
                  }}
                >
                  <CategoryIcon fontSize="small" sx={{ color: color }} />
                  <Typography sx={{ flexGrow: 1 }}>{category}</Typography>
                  <Box
                    sx={{
                      width: 12,
                      height: 12,
                      borderRadius: "50%",
                      backgroundColor: color,
                      border: "1px solid rgba(0,0,0,0.1)",
                    }}
                  />
                </Box>
              </MenuItem>
            );
          })}
        </Select>
      </FormControl>

      {/* LEYENDA DE COLORES */}
      {!categoryFilter && categories.length > 0 && (
        <Box sx={{ mt: 1 }}>
          <Typography
            variant="caption"
            color="textSecondary"
            sx={{ mb: 1, display: "block" }}
          >
            Categorías disponibles:
          </Typography>
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              gap: 0.5,
              maxHeight: 120,
              overflowY: "auto",
            }}
          >
            {categories.slice(0, 6).map((category) => {
              const CategoryIcon = getCategoryIcon(category);
              const color = getCategoryColor(category);
              return (
                <Chip
                  key={category}
                  icon={<CategoryIcon />}
                  label={category}
                  size="small"
                  onClick={() => setCategoryFilter(category)}
                  sx={{
                    backgroundColor: `${color}15`,
                    color: color,
                    fontWeight: 500,
                    border: `1px solid ${color}40`,
                    cursor: "pointer",
                    "&:hover": {
                      backgroundColor: `${color}30`,
                    },
                    "& .MuiChip-icon": {
                      color: color,
                    },
                  }}
                />
              );
            })}
            {categories.length > 6 && (
              <Typography
                variant="caption"
                color="textSecondary"
                sx={{ mt: 0.5, ml: 1 }}
              >
                +{categories.length - 6} más
              </Typography>
            )}
          </Box>
        </Box>
      )}
    </Paper>
  );
};

export default MapFilters;
