import { GEO_SERVER_CONFIG } from "../constants/mapConfig";

interface WFSResponse {
  type: string;
  features: unknown[];
  totalFeatures?: number;
  numberMatched?: number;
  numberReturned?: number;
  timeStamp?: string;
  crs?: {
    type: string;
    properties: {
      name: string;
    };
  };
}

/**
 * API para conectarse con GeoServer WFS
 */
export const geoServerAPI = {
  /**
   * Obtener features desde GeoServer WFS
   */
  async getWFSFeatures(): Promise<WFSResponse> {
    try {
      const { baseUrl, workspace, layerName } = GEO_SERVER_CONFIG;
      const wfsUrl = `${baseUrl}/wfs?service=WFS&version=1.1.0&request=GetFeature&typeName=${workspace}:${layerName}&outputFormat=application/json`;

      console.log("🌍 Consultando GeoServer WFS:", wfsUrl);

      const response = await fetch(wfsUrl, {
        method: "GET",
        headers: {
          Accept: "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(
          `GeoServer error: ${response.status} ${response.statusText}`
        );
      }

      const data: WFSResponse = await response.json();
      console.log(
        `✅ ${data.features?.length || 0} features recibidos de GeoServer`
      );

      return data;
    } catch (error) {
      console.error("❌ Error consultando GeoServer WFS:", error);
      throw error;
    }
  },

  /**
   * Verificar disponibilidad de GeoServer
   */
  async checkGeoServerHealth(): Promise<boolean> {
    try {
      const { baseUrl } = GEO_SERVER_CONFIG;
      const response = await fetch(`${baseUrl}/web/`, {
        method: "HEAD",
      });

      return response.ok;
    } catch {
      return false;
    }
  },
};

export default geoServerAPI;
