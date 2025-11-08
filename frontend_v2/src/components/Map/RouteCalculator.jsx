import React, { useState, useCallback, useEffect } from "react";
import {
  Paper,
  Typography,
  Box,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  IconButton,
  Divider,
  Alert,
  CircularProgress,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import DirectionsIcon from "@mui/icons-material/Directions";
import MyLocationIcon from "@mui/icons-material/MyLocation";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import RouteIcon from "@mui/icons-material/Route";
import {
  ROUTE_TYPE_OPTIONS,
  getRouteIcon,
  getRouteColor,
} from "../../constants/routeTypes";
import { useRoutesContext } from "../../hooks/useRoutesContext";
import { useMapContext } from "../../hooks/useMapContext";
import { useNotification } from "../../hooks/useNotification";

/**
 * RouteCalculator - Componente para calcular rutas óptimas
 *
 * Funcionalidades:
 * - Selección interactiva de origen y destino en el mapa
 * - Selección de tipo de ruta (peatonal, vehicular, accesible)
 * - Cálculo de ruta óptima usando routeService.calculateRoute
 * - Visualización de la ruta calculada en el mapa
 * - Información de distancia y tiempo estimado
 */
const RouteCalculator = ({ onClose }) => {
  const { mapInstance } = useMapContext();
  const { showSuccess, showError, showWarning } = useNotification();
  const { calculateOptimalRoute } = useRoutesContext();

  // ✅ ESTADO LOCAL
  const [origen, setOrigen] = useState(null);
  const [destino, setDestino] = useState(null);
  const [tipoRuta, setTipoRuta] = useState("peatonal");
  const [selectingPoint, setSelectingPoint] = useState(null); // "origen" | "destino" | null
  const [calculatedRoute, setCalculatedRoute] = useState(null);
  const [calculating, setCalculating] = useState(false);
  const [routeLine, setRouteLine] = useState(null);
  const [markers, setMarkers] = useState([]);

  // ============================================
  // LIMPIAR AL DESMONTAR
  // ============================================
  useEffect(() => {
    return () => {
      clearMapElements();
      if (mapInstance) {
        mapInstance.getContainer().style.cursor = "";
        mapInstance.off("click");
      }
    };
  }, []);

  // ============================================
  // SELECCIONAR PUNTO EN EL MAPA
  // ============================================
  const handleSelectPoint = useCallback(
    (pointType) => {
      if (!mapInstance) {
        showError("Mapa no disponible");
        return;
      }

      setSelectingPoint(pointType);
      mapInstance.getContainer().style.cursor = "crosshair";

      const clickHandler = (e) => {
        const { lat, lng } = e.latlng;

        // Crear marcador
        const marker = window.L.marker([lat, lng], {
          icon: window.L.divIcon({
            html: `<div style="
              background-color: ${
                pointType === "origen" ? "#27ae60" : "#e74c3c"
              };
              width: 24px;
              height: 24px;
              border-radius: 50%;
              border: 3px solid white;
              box-shadow: 0 2px 8px rgba(0,0,0,0.3);
              display: flex;
              align-items: center;
              justify-content: center;
              color: white;
              font-weight: bold;
              font-size: 14px;
            ">${pointType === "origen" ? "O" : "D"}</div>`,
            iconSize: [24, 24],
            iconAnchor: [12, 12],
          }),
        }).addTo(mapInstance);

        // Agregar popup
        marker
          .bindPopup(pointType === "origen" ? "Origen" : "Destino")
          .openPopup();

        // Actualizar estado
        if (pointType === "origen") {
          setOrigen({ lat, lng });
          // Limpiar marcador anterior si existe
          setMarkers((prev) => {
            const [_, destinoMarker] = prev;
            return [marker, destinoMarker];
          });
        } else {
          setDestino({ lat, lng });
          setMarkers((prev) => {
            const [origenMarker] = prev;
            return [origenMarker, marker];
          });
        }

        // Limpiar handler
        mapInstance.getContainer().style.cursor = "";
        mapInstance.off("click", clickHandler);
        setSelectingPoint(null);
      };

      mapInstance.on("click", clickHandler);
    },
    [mapInstance, showError]
  );

  // ============================================
  // CALCULAR RUTA ÓPTIMA
  // ============================================
  const handleCalculateRoute = async () => {
    if (!origen || !destino) {
      showWarning("Selecciona origen y destino primero");
      return;
    }

    setCalculating(true);
    setCalculatedRoute(null);

    try {
      console.log("🔍 Calculando ruta óptima:", { origen, destino, tipoRuta });

      const result = await calculateOptimalRoute(origen, destino, tipoRuta);

      if (!result || !result.geometria) {
        showError("No se pudo calcular la ruta");
        return;
      }

      setCalculatedRoute(result);

      // Visualizar ruta en el mapa
      if (mapInstance && result.geometria.coordinates) {
        // Limpiar línea anterior
        if (routeLine) {
          mapInstance.removeLayer(routeLine);
        }

        // Dibujar nueva ruta
        const coordinates = result.geometria.coordinates;
        const latLngs = coordinates.map((coord) => [coord[1], coord[0]]);

        const color = getRouteColor(tipoRuta);
        const line = window.L.polyline(latLngs, {
          color: color,
          weight: 6,
          opacity: 0.8,
          dashArray: tipoRuta === "emergencia" ? "10, 10" : null,
        }).addTo(mapInstance);

        // Popup con información
        const midpoint = Math.floor(latLngs.length / 2);
        line
          .bindPopup(
            `
          <div style="min-width: 200px;">
            <h4>${getRouteIcon(tipoRuta)} Ruta ${tipoRuta}</h4>
            <p><strong>Distancia:</strong> ${result.distancia}m</p>
            <p><strong>Tiempo estimado:</strong> ${
              result.tiempo_estimado
            } min</p>
            <p><strong>Puntos:</strong> ${result.puntos_ruta?.length || 0}</p>
          </div>
        `,
            { offset: [0, -10] }
          )
          .openPopup(latLngs[midpoint]);

        setRouteLine(line);

        // Ajustar vista del mapa
        mapInstance.fitBounds(latLngs, { padding: [50, 50] });
      }

      showSuccess("Ruta calculada exitosamente");
    } catch (error) {
      console.error("❌ Error calculando ruta:", error);
      showError(error.message || "Error al calcular la ruta");
    } finally {
      setCalculating(false);
    }
  };

  // ============================================
  // LIMPIAR TODO
  // ============================================
  const clearMapElements = useCallback(() => {
    if (!mapInstance) return;

    // Limpiar marcadores
    markers.forEach((marker) => {
      if (marker) mapInstance.removeLayer(marker);
    });

    // Limpiar línea de ruta
    if (routeLine) {
      mapInstance.removeLayer(routeLine);
    }

    setMarkers([]);
    setRouteLine(null);
  }, [mapInstance, markers, routeLine]);

  const handleReset = () => {
    clearMapElements();
    setOrigen(null);
    setDestino(null);
    setCalculatedRoute(null);
    setSelectingPoint(null);
    if (mapInstance) {
      mapInstance.getContainer().style.cursor = "";
      mapInstance.off("click");
    }
  };

  // ============================================
  // RENDERIZADO
  // ============================================
  return (
    <Paper
      elevation={6}
      sx={{
        position: "absolute",
        top: 80,
        left: 20,
        zIndex: 1000,
        padding: 3,
        minWidth: 350,
        maxWidth: 400,
        backgroundColor: "white",
      }}
    >
      {/* ENCABEZADO */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 2,
        }}
      >
        <Typography
          variant="h6"
          sx={{ display: "flex", alignItems: "center", gap: 1 }}
        >
          <DirectionsIcon color="primary" />
          Calcular Ruta Óptima
        </Typography>
        <IconButton onClick={onClose} size="small">
          <CloseIcon />
        </IconButton>
      </Box>

      <Divider sx={{ mb: 2 }} />

      {/* SELECCIÓN DE ORIGEN */}
      <Box sx={{ mb: 2 }}>
        <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: "bold" }}>
          1. Seleccionar Origen
        </Typography>
        <Button
          variant={origen ? "outlined" : "contained"}
          fullWidth
          startIcon={<MyLocationIcon />}
          onClick={() => handleSelectPoint("origen")}
          disabled={selectingPoint === "origen"}
          color={origen ? "success" : "primary"}
        >
          {selectingPoint === "origen"
            ? "Haz clic en el mapa..."
            : origen
            ? `Origen: ${origen.lat.toFixed(5)}, ${origen.lng.toFixed(5)}`
            : "Seleccionar Origen"}
        </Button>
      </Box>

      {/* SELECCIÓN DE DESTINO */}
      <Box sx={{ mb: 2 }}>
        <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: "bold" }}>
          2. Seleccionar Destino
        </Typography>
        <Button
          variant={destino ? "outlined" : "contained"}
          fullWidth
          startIcon={<LocationOnIcon />}
          onClick={() => handleSelectPoint("destino")}
          disabled={selectingPoint === "destino"}
          color={destino ? "error" : "primary"}
        >
          {selectingPoint === "destino"
            ? "Haz clic en el mapa..."
            : destino
            ? `Destino: ${destino.lat.toFixed(5)}, ${destino.lng.toFixed(5)}`
            : "Seleccionar Destino"}
        </Button>
      </Box>

      {/* TIPO DE RUTA */}
      <Box sx={{ mb: 2 }}>
        <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: "bold" }}>
          3. Tipo de Ruta
        </Typography>
        <FormControl fullWidth size="small">
          <InputLabel>Tipo de Ruta</InputLabel>
          <Select
            value={tipoRuta}
            label="Tipo de Ruta"
            onChange={(e) => setTipoRuta(e.target.value)}
          >
            {ROUTE_TYPE_OPTIONS.map((option) => {
              const icon = getRouteIcon(option.value);
              const color = getRouteColor(option.value);
              return (
                <MenuItem key={option.value} value={option.value}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <span>{icon}</span>
                    <Typography>{option.label}</Typography>
                    <Box
                      sx={{
                        width: 12,
                        height: 12,
                        borderRadius: "50%",
                        backgroundColor: color,
                        ml: "auto",
                      }}
                    />
                  </Box>
                </MenuItem>
              );
            })}
          </Select>
        </FormControl>
      </Box>

      <Divider sx={{ mb: 2 }} />

      {/* BOTONES DE ACCIÓN */}
      <Box sx={{ display: "flex", gap: 1, mb: 2 }}>
        <Button
          variant="contained"
          fullWidth
          startIcon={
            calculating ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              <RouteIcon />
            )
          }
          onClick={handleCalculateRoute}
          disabled={!origen || !destino || calculating}
        >
          {calculating ? "Calculando..." : "Calcular Ruta"}
        </Button>
        <Button variant="outlined" onClick={handleReset} disabled={calculating}>
          Limpiar
        </Button>
      </Box>

      {/* RESULTADO */}
      {calculatedRoute && (
        <Alert severity="success" sx={{ mt: 2 }}>
          <Typography variant="body2" sx={{ fontWeight: "bold", mb: 1 }}>
            {getRouteIcon(tipoRuta)} Ruta {tipoRuta} calculada
          </Typography>
          <Typography variant="body2">
            <strong>Distancia:</strong> {calculatedRoute.distancia}m
          </Typography>
          <Typography variant="body2">
            <strong>Tiempo estimado:</strong> {calculatedRoute.tiempo_estimado}{" "}
            min
          </Typography>
          <Typography variant="body2">
            <strong>Puntos:</strong> {calculatedRoute.puntos_ruta?.length || 0}
          </Typography>
        </Alert>
      )}

      {/* INSTRUCCIONES */}
      {!origen && !destino && (
        <Alert severity="info" sx={{ mt: 2 }}>
          <Typography variant="caption">
            Haz clic en los botones de Origen y Destino, luego selecciona los
            puntos en el mapa.
          </Typography>
        </Alert>
      )}
    </Paper>
  );
};

export default RouteCalculator;
