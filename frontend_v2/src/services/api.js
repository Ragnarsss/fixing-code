import axios from "axios";

// ✅ CONFIGURACIÓN BASE DE AXIOS
const API_BASE_URL = "http://localhost:3001/api";

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// ✅ INTERCEPTOR DE RESPUESTAS: Manejo centralizado según formato del backend
axiosInstance.interceptors.response.use(
  (response) => {
    // Backend siempre responde con { success, data, message?, count? }
    const { success, data, message } = response.data;

    if (success === false) {
      // Caso de error lógico (success: false)
      throw new Error(message || "Error en la operación");
    }

    // ✅ Retornar los datos directamente
    // Si data es null/undefined, retornar array vacío o null según tipo esperado
    if (data === null || data === undefined) {
      // Para endpoints que esperan arrays (GET /buildings, GET /routes)
      if (
        response.config.method === "get" &&
        (response.config.url.includes("/buildings") ||
          response.config.url.includes("/routes") ||
          response.config.url.includes("/rooms"))
      ) {
        return [];
      }
      return null;
    }

    return data;
  },
  (error) => {
    // Manejar errores de red o HTTP
    const message =
      error.response?.data?.message ||
      error.message ||
      "Error de conexión con el servidor";

    console.error("❌ Error API:", message);
    return Promise.reject(new Error(message));
  }
);

// ✅ API CLIENT: Interfaz simple para hacer peticiones
export const api = {
  get: (endpoint) => axiosInstance.get(endpoint),
  post: (endpoint, data) => axiosInstance.post(endpoint, data),
  put: (endpoint, data) => axiosInstance.put(endpoint, data),
  delete: (endpoint) => axiosInstance.delete(endpoint),
};

// ✅ EXPORT DE LA INSTANCIA (por si se necesita más control)
export default axiosInstance;
