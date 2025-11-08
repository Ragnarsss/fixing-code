import React, { useState } from "react";
import { useBuildingsContext } from "../../../hooks/useBuildingsContext";
import CreateBuildingForm from "../../Forms/CreateBuildingForm";
import BuildingList from "../BuildingList/BuildingList";
import RoutesPanel from "../RoutesPanel/RoutesPanel";
import {
  Drawer,
  Box,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Collapse,
  Divider,
  Chip,
  Badge,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Typography,
  Paper,
  Alert,
  IconButton,
  useTheme,
  useMediaQuery,
} from "@mui/material";
import {
  ExpandLess,
  ExpandMore,
  Apartment as ApartmentIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Route as RouteIcon,
  Directions as DirectionsIcon,
  Logout as LogoutIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Warning as WarningIcon,
  HourglassEmpty as LoadingIcon,
  Menu as MenuIcon,
} from "@mui/icons-material";

const SidePanel = ({ onOpenRouteCalculator }) => {
  // ✅ RESPONSIVE - Detectar modo móvil
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md")); // menor a 900px

  // ✅ ESTADO INTERNO DEL COMPONENTE (SOLO UI)
  const [activeMenu, setActiveMenu] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false); // Estado para Drawer móvil

  // ✅ ESTADO INTERNO PARA MODALES DE EDIFICIOS
  const [showCreateBuildingForm, setShowCreateBuildingForm] = useState(false);
  const [showBuildingList, setShowBuildingList] = useState(false);

  // ✅ ESTADO INTERNO PARA MODALES DE RUTAS
  const [showRoutesPanel, setShowRoutesPanel] = useState(false);

  // ✅ ESTADO PARA DIÁLOGOS
  const [logoutDialog, setLogoutDialog] = useState(false);

  // ✅ CONSUMIR CONTEXTO DIRECTAMENTE (solo datos, no UI)
  const { buildings, backendStatus } = useBuildingsContext();

  // ✅ HANDLERS INTERNOS PARA UI
  const toggleMenu = (menuName) => {
    setActiveMenu(activeMenu === menuName ? null : menuName);
  };

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleLogout = () => {
    setLogoutDialog(true);
  };

  const handleLogoutConfirm = () => {
    console.log("Cerrando sesión...");
    setLogoutDialog(false);
    console.log("✅ Sesión cerrada");
  };

  const handleLogoutCancel = () => {
    setLogoutDialog(false);
  };

  // ✅ HANDLERS INTERNOS PARA EDIFICIOS
  const handleAddBuilding = () => {
    console.log("🟢 Agregar Edificio clickeado");
    setShowCreateBuildingForm(true);
    setShowBuildingList(false);
    if (isMobile) setMobileOpen(false); // Cerrar drawer en móvil
  };

  const handleManageBuildings = () => {
    console.log("🏢 Gestionar Edificios clickeado");
    setShowBuildingList(true);
    setShowCreateBuildingForm(false);
    if (isMobile) setMobileOpen(false); // Cerrar drawer en móvil
  };

  const handleCloseCreateForm = () => {
    setShowCreateBuildingForm(false);
  };

  const handleCloseBuildingList = () => {
    setShowBuildingList(false);
  };

  // ✅ HANDLERS INTERNOS PARA RUTAS
  const handleManageRoutes = () => {
    console.log("🛣️ Gestionar Rutas clickeado");
    setShowRoutesPanel(true);
    if (isMobile) setMobileOpen(false); // Cerrar drawer en móvil
  };

  const handleCloseRoutesPanel = () => {
    setShowRoutesPanel(false);
  };

  // ✅ OBTENER STATUS Y ESTILO
  const getStatusConfig = () => {
    if (backendStatus === "error") {
      return {
        severity: "error",
        icon: <ErrorIcon />,
        text: "Error conectando al backend",
        color: "#e74c3c",
      };
    }

    if (backendStatus === "checking") {
      return {
        severity: "info",
        icon: <LoadingIcon />,
        text: "Conectando...",
        color: "#3498db",
      };
    }

    if (backendStatus === "connected" && buildings.length === 0) {
      return {
        severity: "warning",
        icon: <WarningIcon />,
        text: "Base de datos vacía",
        color: "#f39c12",
      };
    }

    return {
      severity: "success",
      icon: <CheckCircleIcon />,
      text: `Sistema listo - ${buildings.length} edificios`,
      color: "#2ecc71",
    };
  };

  const statusConfig = getStatusConfig();

  // ✅ CONTENIDO DEL DRAWER (compartido entre móvil y desktop)
  const drawerContent = (
    <Box sx={{ overflow: "auto", height: "100%", p: 2.5 }}>
      {/* SECCIÓN DE MENÚS */}
      <List component="nav" sx={{ mb: 2 }}>
        {/* MENÚ DE EDIFICIOS Y SALAS */}
        <ListItemButton
          onClick={() => toggleMenu("Edificios")}
          sx={{
            borderRadius: 1,
            mb: 1,
            backgroundColor:
              activeMenu === "Edificios"
                ? "rgba(52, 152, 219, 0.3)"
                : "rgba(255, 255, 255, 0.1)",
            border: "1px solid",
            borderColor:
              activeMenu === "Edificios"
                ? "rgba(52, 152, 219, 0.5)"
                : "rgba(255, 255, 255, 0.2)",
            "&:hover": {
              backgroundColor: "rgba(255, 255, 255, 0.15)",
              borderColor: "rgba(255, 255, 255, 0.3)",
            },
          }}
        >
          <ListItemIcon sx={{ color: "white", minWidth: 40 }}>
            <ApartmentIcon />
          </ListItemIcon>
          <ListItemText
            primary="Edificios y Salas"
            primaryTypographyProps={{
              fontSize: 14,
              fontWeight: 500,
            }}
          />
          {activeMenu === "Edificios" ? (
            <ExpandLess sx={{ color: "white" }} />
          ) : (
            <ExpandMore sx={{ color: "white" }} />
          )}
        </ListItemButton>
        <Collapse in={activeMenu === "Edificios"} timeout="auto" unmountOnExit>
          <Paper
            elevation={0}
            sx={{
              ml: 1,
              mb: 1,
              backgroundColor: "rgba(255, 255, 255, 0.95)",
              borderRadius: 1.5,
              overflow: "hidden",
            }}
          >
            <List component="div" disablePadding>
              <ListItemButton
                onClick={handleAddBuilding}
                sx={{
                  pl: 4,
                  color: "#2c3e50",
                  "&:hover": {
                    backgroundColor: "#3498db",
                    color: "white",
                    transform: "translateX(5px)",
                    transition: "all 0.3s ease",
                  },
                  borderBottom: "1px solid rgba(0, 0, 0, 0.1)",
                }}
              >
                <ListItemIcon sx={{ minWidth: 36 }}>
                  <AddIcon fontSize="small" sx={{ color: "inherit" }} />
                </ListItemIcon>
                <ListItemText
                  primary="Agregar Edificio"
                  primaryTypographyProps={{ fontSize: 13 }}
                />
              </ListItemButton>
              <ListItemButton
                onClick={handleManageBuildings}
                sx={{
                  pl: 4,
                  color: "#2c3e50",
                  "&:hover": {
                    backgroundColor: "#3498db",
                    color: "white",
                    transform: "translateX(5px)",
                    transition: "all 0.3s ease",
                  },
                }}
              >
                <ListItemIcon sx={{ minWidth: 36 }}>
                  <EditIcon fontSize="small" sx={{ color: "inherit" }} />
                </ListItemIcon>
                <ListItemText
                  primary="Gestionar Edificios y Salas"
                  primaryTypographyProps={{ fontSize: 13 }}
                />
              </ListItemButton>
            </List>
          </Paper>
        </Collapse>

        {/* MENÚ DE RUTAS */}
        <ListItemButton
          onClick={() => toggleMenu("Rutas")}
          sx={{
            borderRadius: 1,
            mb: 1,
            backgroundColor:
              activeMenu === "Rutas"
                ? "rgba(52, 152, 219, 0.3)"
                : "rgba(255, 255, 255, 0.1)",
            border: "1px solid",
            borderColor:
              activeMenu === "Rutas"
                ? "rgba(52, 152, 219, 0.5)"
                : "rgba(255, 255, 255, 0.2)",
            "&:hover": {
              backgroundColor: "rgba(255, 255, 255, 0.15)",
              borderColor: "rgba(255, 255, 255, 0.3)",
            },
          }}
        >
          <ListItemIcon sx={{ color: "white", minWidth: 40 }}>
            <RouteIcon />
          </ListItemIcon>
          <ListItemText
            primary="Rutas"
            primaryTypographyProps={{
              fontSize: 14,
              fontWeight: 500,
            }}
          />
          {activeMenu === "Rutas" ? (
            <ExpandLess sx={{ color: "white" }} />
          ) : (
            <ExpandMore sx={{ color: "white" }} />
          )}
        </ListItemButton>
        <Collapse in={activeMenu === "Rutas"} timeout="auto" unmountOnExit>
          <Paper
            elevation={0}
            sx={{
              ml: 1,
              mb: 1,
              backgroundColor: "rgba(255, 255, 255, 0.95)",
              borderRadius: 1.5,
              overflow: "hidden",
            }}
          >
            <List component="div" disablePadding>
              <ListItemButton
                onClick={handleManageRoutes}
                sx={{
                  pl: 4,
                  color: "#2c3e50",
                  "&:hover": {
                    backgroundColor: "#3498db",
                    color: "white",
                    transform: "translateX(5px)",
                    transition: "all 0.3s ease",
                  },
                  borderBottom: "1px solid rgba(0, 0, 0, 0.1)",
                }}
              >
                <ListItemIcon sx={{ minWidth: 36 }}>
                  <EditIcon fontSize="small" sx={{ color: "inherit" }} />
                </ListItemIcon>
                <ListItemText
                  primary="Gestionar Rutas"
                  primaryTypographyProps={{ fontSize: 13 }}
                />
              </ListItemButton>
              <ListItemButton
                onClick={() => {
                  console.log("🧭 Calcular Ruta Óptima clickeado");
                  if (onOpenRouteCalculator) {
                    setActiveMenu(null);
                    onOpenRouteCalculator();
                  }
                }}
                sx={{
                  pl: 4,
                  color: "#2c3e50",
                  "&:hover": {
                    backgroundColor: "#27ae60",
                    color: "white",
                    transform: "translateX(5px)",
                    transition: "all 0.3s ease",
                  },
                }}
              >
                <ListItemIcon sx={{ minWidth: 36 }}>
                  <DirectionsIcon fontSize="small" sx={{ color: "inherit" }} />
                </ListItemIcon>
                <ListItemText
                  primary="Calcular Ruta Óptima"
                  primaryTypographyProps={{ fontSize: 13 }}
                />
              </ListItemButton>
            </List>
          </Paper>
        </Collapse>
      </List>

      <Divider sx={{ my: 2, backgroundColor: "rgba(255, 255, 255, 0.2)" }} />

      {/* SECCIÓN DE STATUS */}
      <Paper
        elevation={2}
        sx={{
          p: 1.5,
          mb: 2.5,
          backgroundColor: statusConfig.color,
          borderRadius: 1,
        }}
      >
        <Alert
          severity={statusConfig.severity}
          icon={statusConfig.icon}
          sx={{
            backgroundColor: "transparent",
            color: "white",
            "& .MuiAlert-icon": {
              color: "white",
            },
            fontSize: 12,
            fontWeight: "bold",
            textAlign: "center",
          }}
        >
          {statusConfig.text}
        </Alert>
      </Paper>

      {/* BOTÓN DE CERRAR SESIÓN */}
      <Box sx={{ mt: "auto", pt: 2 }}>
        <Button
          fullWidth
          variant="contained"
          startIcon={<LogoutIcon />}
          onClick={handleLogout}
          sx={{
            background: "linear-gradient(135deg, #e74c3c, #c0392b)",
            color: "white",
            fontWeight: 500,
            fontSize: 14,
            py: 1.5,
            borderRadius: 1,
            textTransform: "none",
            transition: "all 0.3s ease",
            "&:hover": {
              background: "linear-gradient(135deg, #c0392b, #a93226)",
              transform: "translateY(-1px)",
              boxShadow: "0 4px 8px rgba(231, 76, 60, 0.3)",
            },
          }}
        >
          Cerrar Sesión
        </Button>
      </Box>
    </Box>
  );

  return (
    <>
      {/* BOTÓN HAMBURGUESA MÓVIL */}
      {isMobile && (
        <IconButton
          onClick={handleDrawerToggle}
          sx={{
            position: "fixed",
            top: 15,
            left: 15,
            zIndex: 1300,
            backgroundColor: "white",
            boxShadow: "0 4px 12px rgba(0, 0, 0, 0.3)",
            "&:hover": {
              backgroundColor: "#f5f5f5",
            },
          }}
        >
          <MenuIcon />
        </IconButton>
      )}

      {/* DRAWER MÓVIL (temporary) */}
      {isMobile && (
        <Drawer
          variant="temporary"
          anchor="left"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{
            keepMounted: true, // Mejor performance en móvil
          }}
          sx={{
            "& .MuiDrawer-paper": {
              width: "85vw",
              maxWidth: 320,
              boxSizing: "border-box",
              background: "linear-gradient(135deg, #2c3e50 0%, #34495e 100%)",
              color: "white",
              boxShadow: "4px 0 20px rgba(0, 0, 0, 0.5)",
            },
          }}
        >
          {drawerContent}
        </Drawer>
      )}

      {/* DRAWER DESKTOP (permanent) */}
      {!isMobile && (
        <Drawer
          variant="permanent"
          anchor="left"
          sx={{
            width: 280,
            flexShrink: 0,
            "& .MuiDrawer-paper": {
              width: 280,
              boxSizing: "border-box",
              background: "linear-gradient(135deg, #2c3e50 0%, #34495e 100%)",
              color: "white",
              boxShadow: "2px 0 10px rgba(0, 0, 0, 0.3)",
              transition: "box-shadow 0.3s ease",
              "&:hover": {
                boxShadow: "4px 0 15px rgba(0, 0, 0, 0.4)",
              },
            },
          }}
        >
          {drawerContent}
        </Drawer>
      )}

      {/* ✅ MODALES MANEJADOS INTERNAMENTE CON ESTADO LOCAL */}
      {showCreateBuildingForm && (
        <CreateBuildingForm onClose={handleCloseCreateForm} />
      )}

      {showBuildingList && <BuildingList onClose={handleCloseBuildingList} />}

      {showRoutesPanel && <RoutesPanel onClose={handleCloseRoutesPanel} />}

      {/* ✅ DIÁLOGO DE LOGOUT */}
      <Dialog
        open={logoutDialog}
        onClose={handleLogoutCancel}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Cerrar Sesión</DialogTitle>
        <DialogContent>
          <DialogContentText>
            ¿Estás seguro de que quieres cerrar sesión?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleLogoutCancel} color="inherit">
            Cancelar
          </Button>
          <Button
            onClick={handleLogoutConfirm}
            variant="contained"
            color="primary"
          >
            Cerrar Sesión
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default SidePanel;
