/**
 * Utilidades reutilizables para manejo de edificios
 */

/**
 * Extrae el ID de un edificio sin importar el formato
 * @param {Object} building - Objeto edificio
 * @returns {string|number} ID del edificio
 */
export const getBuildingId = (building) => {
  return building?.id || building?._id || building?.id_edificio;
};

/**
 * Extrae las coordenadas de un edificio
 * @param {Object} building - Objeto edificio
 * @returns {{lat: number, lng: number}} Coordenadas
 */
export const extractCoordinates = (building) => {
  if (building?.ubicacion?.type === "Point") {
    const [lng, lat] = building.ubicacion.coordinates;
    return { lat, lng };
  }
  return {
    lat: building?.lat || "",
    lng: building?.lng || "",
  };
};

/**
 * Prepara los datos del edificio para enviar al backend
 * @param {Object} formData - Datos del formulario
 * @returns {Object} Datos formateados para el backend
 */
export const prepareBuildingData = (formData) => {
  const lat = parseFloat(formData.lat);
  const lng = parseFloat(formData.lng);

  return {
    nombre: formData.nombre.trim(),
    descripcion: formData.descripcion?.trim() || "",
    lat,
    lng,
    tipo: formData.tipo,
    estado: formData.estado,
    ubicacion: {
      type: "Point",
      coordinates: [lng, lat],
    },
  };
};
