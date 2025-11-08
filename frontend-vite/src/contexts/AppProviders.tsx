import type { ReactNode } from "react";
import { BuildingProvider } from "./BuildingContext";
import { MapProvider } from "./MapContext";
import { RouteProvider } from "./RouteContext";

interface AppProvidersProps {
  children: ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <BuildingProvider>
      <RouteProvider>
        <MapProvider>{children}</MapProvider>
      </RouteProvider>
    </BuildingProvider>
  );
}
