import { useContext } from "react";
import BuildingsContext from "../contexts/BuildingsContext";

export const useBuildingsContext = () => {
  const context = useContext(BuildingsContext);
  if (!context) {
    throw new Error(
      "useBuildingsContext debe usarse dentro de un BuildingsProvider"
    );
  }
  return context;
};
