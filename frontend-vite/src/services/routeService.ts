import { api } from "./api";
import type { Route, ApiResponse } from "../types";

export const routeService = {
  async getAllRoutes(): Promise<Route[]> {
    const response = await api.get<ApiResponse<Route[]>>("/routes");
    return response.data || [];
  },

  async createRoute(routeData: Partial<Route>): Promise<Route> {
    const response = await api.post<ApiResponse<Route>>("/routes", routeData);
    if (!response.data) throw new Error("No se recibió la ruta");
    return response.data;
  },

  async updateRoute(
    id: string | number,
    routeData: Partial<Route>
  ): Promise<Route> {
    const response = await api.put<ApiResponse<Route>>(
      `/routes/${id}`,
      routeData
    );
    if (!response.data) throw new Error("No se recibió la ruta");
    return response.data;
  },

  async deleteRoute(id: string | number): Promise<void> {
    await api.delete(`/routes/${id}`);
  },
};
