export const ROUTE_TYPES = {
  PEATONAL: "peatonal",
  VEHICULAR: "vehicular",
  ACCESIBLE: "accesible",
  EMERGENCIA: "emergencia",
  RAPIDA: "rapida",
};

export const ROUTE_STYLES = {
  [ROUTE_TYPES.PEATONAL]: {
    color: "#27ae60",
    weight: 6,
    opacity: 0.8,
    dashArray: null,
  },
  [ROUTE_TYPES.VEHICULAR]: {
    color: "#e74c3c",
    weight: 5,
    opacity: 0.8,
    dashArray: null,
  },
  [ROUTE_TYPES.ACCESIBLE]: {
    color: "#3498db",
    weight: 6,
    opacity: 0.8,
    dashArray: null,
  },
  [ROUTE_TYPES.EMERGENCIA]: {
    color: "#f39c12",
    weight: 7,
    opacity: 0.9,
    dashArray: "5, 10",
  },
  [ROUTE_TYPES.RAPIDA]: {
    color: "#9b59b6",
    weight: 5,
    opacity: 0.8,
    dashArray: "10, 5",
  },
};

export const ROUTE_ICONS = {
  [ROUTE_TYPES.PEATONAL]: "🚶",
  [ROUTE_TYPES.VEHICULAR]: "🚗",
  [ROUTE_TYPES.ACCESIBLE]: "♿",
  [ROUTE_TYPES.EMERGENCIA]: "🚨",
  [ROUTE_TYPES.RAPIDA]: "⚡",
  default: "🛣️",
};
export const ROUTE_COLORS = {
  [ROUTE_TYPES.PEATONAL]: "#27ae60",
  [ROUTE_TYPES.VEHICULAR]: "#e74c3c",
  [ROUTE_TYPES.ACCESIBLE]: "#3498db",
  [ROUTE_TYPES.EMERGENCIA]: "#f39c12",
  [ROUTE_TYPES.RAPIDA]: "#9b59b6",
  default: "#f39c12",
};

export const ROUTE_LABELS = {
  [ROUTE_TYPES.PEATONAL]: "Peatonal",
  [ROUTE_TYPES.VEHICULAR]: "Vehicular",
  [ROUTE_TYPES.ACCESIBLE]: "Accesible",
  [ROUTE_TYPES.EMERGENCIA]: "Emergencia",
  [ROUTE_TYPES.RAPIDA]: "Rápida",
};

export const ROUTE_TYPE_OPTIONS = [
  { value: ROUTE_TYPES.PEATONAL, label: ROUTE_LABELS[ROUTE_TYPES.PEATONAL] },
  { value: ROUTE_TYPES.VEHICULAR, label: ROUTE_LABELS[ROUTE_TYPES.VEHICULAR] },
  { value: ROUTE_TYPES.ACCESIBLE, label: ROUTE_LABELS[ROUTE_TYPES.ACCESIBLE] },
  {
    value: ROUTE_TYPES.EMERGENCIA,
    label: ROUTE_LABELS[ROUTE_TYPES.EMERGENCIA],
  },
  { value: ROUTE_TYPES.RAPIDA, label: ROUTE_LABELS[ROUTE_TYPES.RAPIDA] },
];

export const getRouteStyle = (routeType) => {
  return ROUTE_STYLES[routeType] || ROUTE_STYLES[ROUTE_TYPES.PEATONAL];
};

export const getRouteIcon = (routeType) => {
  return ROUTE_ICONS[routeType] || ROUTE_ICONS.default;
};

export const getRouteColor = (routeType) => {
  return ROUTE_COLORS[routeType] || ROUTE_COLORS.default;
};

export const getRouteLabel = (routeType) => {
  return ROUTE_LABELS[routeType] || routeType;
};

export const DEFAULT_ROUTE_TYPE = ROUTE_TYPES.PEATONAL;
