import React from "react";
import { NotificationProvider } from "../contexts/NotificationContext";
import { MapProvider } from "../contexts/MapContext";
import { BuildingsProvider } from "../contexts/BuildingsContext";
import { RoomsProvider } from "../contexts/RoomsContext";
import { RoutesProvider } from "../contexts/RoutesContext";

/**
 * AppProviders - Wrapper para todos los Context Providers
 * ✅ Elimina "Provider Hell" en App.js
 * ✅ Centraliza la configuración de contextos
 * ✅ Facilita agregar/remover providers en el futuro
 *
 * ORDEN DE PROVIDERS:
 * 1. NotificationProvider - Base para notificaciones globales
 * 2. MapProvider - Gestión del mapa
 * 3. BuildingsProvider - Datos de edificios (usa notificaciones)
 * 4. RoomsProvider - Datos de salas (usa notificaciones)
 * 5. RoutesProvider - Datos de rutas (usa notificaciones)
 */
export const AppProviders = ({ children }) => {
  return (
    <NotificationProvider>
      <MapProvider>
        <BuildingsProvider>
          <RoomsProvider>
            <RoutesProvider>{children}</RoutesProvider>
          </RoomsProvider>
        </BuildingsProvider>
      </MapProvider>
    </NotificationProvider>
  );
};

export default AppProviders;
