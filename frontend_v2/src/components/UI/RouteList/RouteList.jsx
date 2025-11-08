import React, { useState } from "react";
import { getRouteIcon, getRouteColor } from "../../../constants/routeTypes";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box,
  Typography,
  Card,
  CardContent,
  CardActions,
  IconButton,
  Chip,
  Divider,
  ToggleButtonGroup,
  ToggleButton,
  InputAdornment,
  Alert,
  Grid,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import SearchIcon from "@mui/icons-material/Search";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import VisibilityIcon from "@mui/icons-material/Visibility";
import RouteIcon from "@mui/icons-material/Route";
import AccessibleIcon from "@mui/icons-material/Accessible";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import DirectionsWalkIcon from "@mui/icons-material/DirectionsWalk";
import FlashOnIcon from "@mui/icons-material/FlashOn";
import DirectionsCarIcon from "@mui/icons-material/DirectionsCar";

const RouteList = ({
  routes = [],
  onEditRoute,
  onDeleteRoute,
  onClose,
  onSelectRoute,
}) => {
  const [filter, setFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  const filteredRoutes = routes.filter((route) => {
    const matchesFilter = filter === "all" || route.tipo === filter;
    const matchesSearch = route.nombre
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const handleRouteAction = (route, action) => {
    console.log(`🛣️ ${action} ruta:`, route.nombre);
    switch (action) {
      case "edit":
        if (onEditRoute) onEditRoute(route);
        break;
      case "delete":
        if (onDeleteRoute) onDeleteRoute(route);
        break;
      case "select":
        if (onSelectRoute) onSelectRoute(route);
        break;
      default:
        break;
    }
  };

  const getFilterIcon = (tipo) => {
    const icons = {
      accesible: <AccessibleIcon fontSize="small" />,
      emergencia: <LocalHospitalIcon fontSize="small" />,
      peatonal: <DirectionsWalkIcon fontSize="small" />,
      rapida: <FlashOnIcon fontSize="small" />,
      vehicular: <DirectionsCarIcon fontSize="small" />,
    };
    return icons[tipo] || <RouteIcon fontSize="small" />;
  };

  return (
    <Dialog open={true} onClose={onClose} maxWidth="lg" fullWidth>
      <DialogTitle
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          backgroundColor: "#1976d2",
          color: "white",
          pb: 2,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <RouteIcon />
          <Typography variant="h6">Gestión de Rutas</Typography>
        </Box>
        <IconButton onClick={onClose} sx={{ color: "white" }}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ p: 3 }}>
        {/* BARRA DE BÚSQUEDA */}
        <Box sx={{ mb: 3 }}>
          <TextField
            fullWidth
            placeholder="Buscar rutas..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
            sx={{ mb: 2 }}
          />

          {/* BOTONES DE FILTRO */}
          <Box
            sx={{
              display: "flex",
              gap: 1,
              flexWrap: "wrap",
              justifyContent: "center",
            }}
          >
            <Chip
              label="Todas"
              onClick={() => setFilter("all")}
              color={filter === "all" ? "primary" : "default"}
              variant={filter === "all" ? "filled" : "outlined"}
            />
            <Chip
              icon={<AccessibleIcon />}
              label="Accesibles"
              onClick={() => setFilter("accesible")}
              color={filter === "accesible" ? "primary" : "default"}
              variant={filter === "accesible" ? "filled" : "outlined"}
            />
            <Chip
              icon={<LocalHospitalIcon />}
              label="Emergencia"
              onClick={() => setFilter("emergencia")}
              color={filter === "emergencia" ? "error" : "default"}
              variant={filter === "emergencia" ? "filled" : "outlined"}
            />
            <Chip
              icon={<DirectionsWalkIcon />}
              label="Peatonales"
              onClick={() => setFilter("peatonal")}
              color={filter === "peatonal" ? "primary" : "default"}
              variant={filter === "peatonal" ? "filled" : "outlined"}
            />
            <Chip
              icon={<FlashOnIcon />}
              label="Rápidas"
              onClick={() => setFilter("rapida")}
              color={filter === "rapida" ? "warning" : "default"}
              variant={filter === "rapida" ? "filled" : "outlined"}
            />
            <Chip
              icon={<DirectionsCarIcon />}
              label="Vehiculares"
              onClick={() => setFilter("vehicular")}
              color={filter === "vehicular" ? "primary" : "default"}
              variant={filter === "vehicular" ? "filled" : "outlined"}
            />
          </Box>
        </Box>

        <Divider sx={{ mb: 3 }} />

        {/* CONTENIDO DE RUTAS */}
        {filteredRoutes.length === 0 ? (
          <Box
            sx={{
              textAlign: "center",
              py: 6,
              color: "text.secondary",
            }}
          >
            {routes.length === 0 ? (
              <>
                <RouteIcon sx={{ fontSize: 64, mb: 2, opacity: 0.3 }} />
                <Typography variant="h6" gutterBottom>
                  No hay rutas creadas
                </Typography>
                <Typography variant="body2">
                  Crea tu primera ruta para comenzar
                </Typography>
              </>
            ) : (
              <>
                <SearchIcon sx={{ fontSize: 64, mb: 2, opacity: 0.3 }} />
                <Typography variant="h6" gutterBottom>
                  No se encontraron rutas
                </Typography>
                <Typography variant="body2">
                  Intenta con otros filtros o términos de búsqueda
                </Typography>
              </>
            )}
          </Box>
        ) : (
          <Grid container spacing={2}>
            {filteredRoutes.map((route) => (
              <Grid item xs={12} sm={6} md={4} key={route.id}>
                <Card
                  sx={{
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    position: "relative",
                    overflow: "visible",
                    transition: "all 0.3s ease",
                    "&:hover": {
                      transform: "translateY(-4px)",
                      boxShadow: 6,
                    },
                  }}
                >
                  {/* Barra de color superior */}
                  <Box
                    sx={{
                      height: 6,
                      backgroundColor: getRouteColor(route.tipo),
                      position: "absolute",
                      top: 0,
                      left: 0,
                      right: 0,
                    }}
                  />

                  <CardContent sx={{ flexGrow: 1, pt: 2 }}>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1.5,
                        mb: 1.5,
                      }}
                    >
                      <Box
                        sx={{
                          fontSize: 32,
                          display: "flex",
                          alignItems: "center",
                        }}
                      >
                        {getRouteIcon(route.tipo)}
                      </Box>
                      <Box sx={{ flexGrow: 1 }}>
                        <Typography
                          variant="h6"
                          sx={{
                            fontSize: 16,
                            fontWeight: "bold",
                            mb: 0.5,
                          }}
                        >
                          {route.nombre}
                        </Typography>
                        <Chip
                          label={route.tipo}
                          size="small"
                          sx={{
                            backgroundColor: getRouteColor(route.tipo),
                            color: "white",
                            fontSize: 11,
                            height: 20,
                          }}
                        />
                      </Box>
                    </Box>

                    <Divider sx={{ my: 1.5 }} />

                    <Box sx={{ display: "flex", justifyContent: "space-around" }}>
                      <Box sx={{ textAlign: "center" }}>
                        <Typography variant="caption" color="text.secondary">
                          Distancia
                        </Typography>
                        <Typography variant="body2" fontWeight="bold">
                          {route.distancia}m
                        </Typography>
                      </Box>
                      <Divider orientation="vertical" flexItem />
                      <Box sx={{ textAlign: "center" }}>
                        <Typography variant="caption" color="text.secondary">
                          Tiempo
                        </Typography>
                        <Typography variant="body2" fontWeight="bold">
                          {route.tiempo_estimado}min
                        </Typography>
                      </Box>
                    </Box>
                  </CardContent>

                  <CardActions
                    sx={{
                      justifyContent: "space-between",
                      px: 2,
                      pb: 2,
                      backgroundColor: "#f5f5f5",
                    }}
                  >
                    <Button
                      size="small"
                      startIcon={<VisibilityIcon />}
                      onClick={() => handleRouteAction(route, "select")}
                      sx={{ textTransform: "none" }}
                    >
                      Ver
                    </Button>
                    <Box>
                      <IconButton
                        size="small"
                        color="primary"
                        onClick={() => handleRouteAction(route, "edit")}
                        title="Editar ruta"
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => handleRouteAction(route, "delete")}
                        title="Eliminar ruta"
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  </CardActions>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </DialogContent>

      <Divider />

      <DialogActions
        sx={{
          justifyContent: "space-between",
          px: 3,
          py: 2,
          backgroundColor: "#f5f5f5",
        }}
      >
        <Typography variant="body2" color="text.secondary">
          Mostrando {filteredRoutes.length} de {routes.length} rutas
        </Typography>
        <Button onClick={onClose} variant="contained">
          Cerrar
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default RouteList;
