import React from "react";
import {
  Box,
  Alert,
  CircularProgress,
  Chip,
  IconButton,
  Typography,
  Backdrop,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";

/**
 * Componente para mostrar indicadores de estado del mapa usando MUI
 * Loading, errores, modo captura, validaciones, etc.
 */
const MapIndicators = ({
  isMapReady,
  buildingsLoading,
  buildingsError,
  routesError,
  coordinateDetection,
  validationErrors,
  clearValidationErrors,
}) => {
  return (
    <>
      {/* LOADING DEL MAPA - Backdrop de MUI */}
      <Backdrop
        open={!isMapReady}
        sx={{
          position: "absolute",
          zIndex: 1000,
          backgroundColor: "rgba(0, 0, 0, 0.7)",
        }}
      >
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 2,
          }}
        >
          <CircularProgress size={60} sx={{ color: "#27ae60" }} />
          <Typography variant="h6" sx={{ color: "white" }}>
            🗺️ Cargando mapa...
          </Typography>
        </Box>
      </Backdrop>

      {/* LOADING DE EDIFICIOS - Alert compacto */}
      {buildingsLoading && (
        <Alert
          severity="info"
          icon={<LocationOnIcon />}
          sx={{
            position: "absolute",
            top: 10,
            left: 10,
            zIndex: 1000,
            minWidth: 250,
          }}
        >
          Cargando edificios...
        </Alert>
      )}

      {/* ERROR DE EDIFICIOS */}
      {buildingsError && (
        <Alert
          severity="error"
          icon={<ErrorOutlineIcon />}
          sx={{
            position: "absolute",
            top: 10,
            left: 10,
            zIndex: 1000,
            minWidth: 300,
          }}
        >
          {buildingsError}
        </Alert>
      )}

      {/* ERROR DE RUTAS */}
      {routesError && (
        <Alert
          severity="error"
          icon={<ErrorOutlineIcon />}
          sx={{
            position: "absolute",
            top: 70,
            left: 10,
            zIndex: 1000,
            minWidth: 300,
          }}
        >
          Error en rutas: {routesError}
        </Alert>
      )}

      {/* MODO CAPTURA DE COORDENADAS - Chip de MUI */}
      {coordinateDetection && (
        <Chip
          icon={<LocationOnIcon />}
          label="Modo Captura - Haz clic en el mapa"
          color="success"
          sx={{
            position: "absolute",
            top: 10,
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 1000,
            fontSize: "1rem",
            padding: "10px 5px",
            height: "auto",
          }}
        />
      )}

      {/* VALIDACIONES ESPACIALES */}
      {validationErrors.length > 0 && (
        <Alert
          severity="warning"
          icon={<WarningAmberIcon />}
          action={
            <IconButton
              aria-label="close"
              color="inherit"
              size="small"
              onClick={clearValidationErrors}
            >
              <CloseIcon fontSize="inherit" />
            </IconButton>
          }
          sx={{
            position: "absolute",
            top: 130,
            left: 10,
            zIndex: 1000,
            minWidth: 300,
          }}
        >
          {validationErrors.length} advertencia(s) de validación
        </Alert>
      )}
    </>
  );
};

export default MapIndicators;
