// ⚠️ DEPRECATED: Este archivo está siendo migrado a constants/buildingCategories.js
// Usar las nuevas constantes centralizadas en su lugar
import {
  BUILDING_CATEGORIES_LIST,
  getBuildingIcon,
  BUILDING_STATES,
  BUILDING_STATE_LABELS,
} from "../../../constants/buildingCategories";

// Generar tiposEdificio desde las constantes centralizadas
export const tiposEdificio = BUILDING_CATEGORIES_LIST.map((category) => ({
  value: category,
  label: `${getBuildingIcon(category)} ${category}`,
}));

// Generar estadosEdificio desde las constantes centralizadas
export const estadosEdificio = [
  {
    value: BUILDING_STATES.ACTIVO,
    label: `✅ ${BUILDING_STATE_LABELS[BUILDING_STATES.ACTIVO]}`,
  },
  {
    value: BUILDING_STATES.EN_REPARACION,
    label: `🔧 ${BUILDING_STATE_LABELS[BUILDING_STATES.EN_REPARACION]}`,
  },
  {
    value: BUILDING_STATES.INACTIVO,
    label: `🚫 ${BUILDING_STATE_LABELS[BUILDING_STATES.INACTIVO]}`,
  },
  {
    value: BUILDING_STATES.EN_CONSTRUCCION,
    label: `🏗️ ${BUILDING_STATE_LABELS[BUILDING_STATES.EN_CONSTRUCCION]}`,
  },
];
