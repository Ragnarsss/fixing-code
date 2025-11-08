export const CONFIRMATION_MESSAGES = {
  DELETE_BUILDING: (buildingName) =>
    `⚠️ ¿ESTÁS SEGURO DE QUE QUIERES ELIMINAR PERMANENTEMENTE?\n\n` +
    `Edificio: ${buildingName}\n\n` +
    `🚨 ESTA ACCIÓN NO SE PUEDE DESHACER 🚨\n\n` +
    `Escribe "ELIMINAR" para confirmar:`,
  DELETE_ROOM: (roomName, buildingName) =>
    `¿Estás seguro de que quieres eliminar la sala "${roomName}"?\n\n` +
    `Edificio: ${buildingName}\n\n` +
    `Esta acción no se puede deshacer.`,
  DELETE_ROUTE: (routeName) =>
    `¿Estás seguro de eliminar la ruta "${routeName}"?`,
  CONFIRM_DELETE_WORD: "ELIMINAR",
};

export const SUCCESS_MESSAGES = {
  BUILDING_CREATED: "✅ Edificio creado",
  BUILDING_UPDATED: "✅ Edificio actualizado",
  BUILDING_DELETED: (buildingName) =>
    `✅ Edificio "${buildingName}" eliminado permanentemente`,
  ROOM_CREATED: (count) => `✅ ${count} salas creadas exitosamente`,
  ROOM_UPDATED: "✅ Sala actualizada exitosamente",
  ROOM_DELETED: (roomName) => `✅ Sala "${roomName}" eliminada exitosamente`,
  ROUTE_CREATED: "✅ Ruta creada",
  ROUTE_UPDATED: "✅ Ruta actualizada",
  ROUTE_DELETED: "✅ Ruta eliminada",
  COORDS_CAPTURED: "✅ Coordenadas capturadas del mapa",
};

export const ERROR_MESSAGES = {
  BUILDING_NAME_REQUIRED: "❌ El nombre del edificio es requerido",
  COORDS_REQUIRED: "❌ Las coordenadas son requeridas",
  COORDS_INVALID: "❌ Las coordenadas deben ser números válidos",
  ROOM_NAME_REQUIRED: "Todas las salas deben tener un nombre",
  BUILDING_SELECT_REQUIRED: "Selecciona un edificio primero",
  BUILDING_NO_COORDS: "El edificio seleccionado no tiene coordenadas definidas",
  DELETE_CANCELLED:
    '❌ Eliminación cancelada. No se escribió "ELIMINAR" correctamente.',
  SAVE_ERROR: (entity) => `❌ Error al guardar ${entity}`,
  DELETE_ERROR: (entity) => `❌ Error al eliminar ${entity}`,
  UPDATE_ERROR: (entity) => `❌ Error al actualizar ${entity}`,
  GENERIC_ERROR: "❌ Ha ocurrido un error",
};

export const MAP_MESSAGES = {
  LOADING_MAP: "🗺️ Cargando mapa...",
  LOADING_BUILDINGS: "📍 Cargando edificios...",
  LOADING_GEOSERVER: "🌍 Cargando datos de GeoServer...",
  COORD_CAPTURE_ACTIVE: "📍 Modo captura ACTIVADO",
  COORD_CAPTURE_INACTIVE: "📍 Modo captura DESACTIVADO",
  COORD_CAPTURE_INDICATOR: "🎯 Modo Captura - Haz clic en el mapa",
  TURF_VALIDATION: "📍 Turf.js activado",
  OUT_OF_BOUNDS: "⚠️ Fuera del campus",
  WITHIN_CAMPUS: "Dentro del campus UCN",
  OUT_OF_CAMPUS_LIMITS: "FUERA de los límites del campus",
  NEAREST_BUILDING: (buildingName, distance) =>
    `🏢 Más cercano: ${buildingName} (${distance}m)`,
  VIEW_RESET: "🎯 Vista reseteada al Campus Guayacán",
};

export const UI_LABELS = {
  SAVE: "Guardar",
  CANCEL: "Cancelar",
  EDIT: "Editar",
  DELETE: "Eliminar",
  CREATE: "Crear",
  UPDATE: "Actualizar",
  CLOSE: "Cerrar",
  ADD: "Agregar",
  REMOVE: "Remover",
  SELECT: "Seleccionar",
  CLEAR: "Limpiar",
  BACK: "Volver",
  SEARCH: "Buscar",
  FILTER: "Filtrar",
  ALL: "Todas",
  NONE: "Ninguno",
  YES: "Sí",
  NO: "No",
};
export const FORM_LABELS = {
  BUILDING_NAME: "Nombre del Edificio",
  BUILDING_DESCRIPTION: "Descripción",
  BUILDING_TYPE: "Tipo de Edificio",
  BUILDING_STATE: "Estado",
  BUILDING_COORDINATES: "📍 Coordenadas",
  LATITUDE: "Latitud",
  LONGITUDE: "Longitud",
  ROOM_NAME: "Nombre de la Sala",
  ROOM_FLOOR: "Piso",
  ROOM_TYPE: "Tipo de Sala",
  ROUTE_NAME: "Nombre de la Ruta",
  ROUTE_TYPE: "Tipo de Ruta",
  ROUTE_DISTANCE: "Distancia",
  ROUTE_TIME: "Tiempo Estimado",
  CATEGORY: "Categoría",
};

export const ICON_STYLES = {
  DATABASE_BUILDING: {
    backgroundColor: "#ae279eff",
    width: "14px",
    height: "14px",
    borderRadius: "50%",
    border: "2px solid white",
    boxShadow: "0 2px 4px rgba(0,0,0,0.3)",
  },
  TEMP_COORDINATE: {
    backgroundColor: "#e74c3c",
    width: "16px",
    height: "16px",
    borderRadius: "50%",
    border: "3px solid white",
    boxShadow: "0 2px 6px rgba(231,76,60,0.5)",
  },
};

export const NUMERIC_LIMITS = {
  MIN_FLOOR: 1,
  MAX_FLOOR: 20,
  MIN_DISTANCE: 0,
  MAX_DISTANCE: 10000, // metros
  MIN_TIME: 0,
  MAX_TIME: 180, // minutos
};

export const PLACEHOLDERS = {
  BUILDING_NAME: "Ej: Departamento de Ingeniería",
  BUILDING_DESCRIPTION: "Descripción del edificio...",
  ROOM_NAME: "Ej: Aula 101, Laboratorio Física",
  ROUTE_NAME: "Ej: Ruta Principal Campus",
  SEARCH_ROUTES: "🔍 Buscar rutas...",
  LATITUDE: "Ej: -29.965000",
  LONGITUDE: "Ej: -71.350000",
};

export const LOADING_STATES = {
  IDLE: "idle",
  LOADING: "loading",
  SUCCESS: "success",
  ERROR: "error",
  CHECKING: "checking",
  CONNECTED: "connected",
};

export const SYSTEM_STATUS = {
  ERROR: "❌ Error conectando al backend",
  CHECKING: "🔍 Conectando...",
  EMPTY_DB: "⚠️ Base de datos vacía",
  READY: (count) => `✅ Sistema listo - ${count} edificios`,
};
