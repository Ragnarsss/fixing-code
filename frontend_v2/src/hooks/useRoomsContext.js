import { useContext } from "react";
import RoomsContext from "../contexts/RoomsContext";

export const useRoomsContext = () => {
  const context = useContext(RoomsContext);
  if (!context) {
    throw new Error("useRoomsContext debe usarse dentro de un RoomsProvider");
  }
  return context;
};
