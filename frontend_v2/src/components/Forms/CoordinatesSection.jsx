import React from "react";
import { useBuildingFormContext } from "../../contexts/BuildingFormContext";

/**
 * Componente reutilizable para la sección de coordenadas en formularios de edificios
 * Solo necesita props de React Hook Form (register, errors, lat, lng)
 * La lógica de captura y validación viene del BuildingFormContext
 */
const CoordinatesSection = ({ register, errors, lat, lng }) => {
  // ✅ Consumir context del formulario (NO props)
  const {
    isInCampus,
    capturedCoords,
    handleCaptureCoordinates,
    clearCapturedCoords,
  } = useBuildingFormContext();
  return (
    <div className="coordinates-section">
      <div className="section-header">
        <h4>📍 Coordenadas</h4>
        <button
          type="button"
          className="capture-btn"
          onClick={handleCaptureCoordinates}
        >
          🎯 Capturar del Mapa
        </button>
      </div>

      {capturedCoords.length > 0 && (
        <div className="captured-coords-info">
          <span>✅ Coordenadas capturadas del mapa</span>
          <button
            type="button"
            onClick={clearCapturedCoords}
            className="clear-capture-btn"
          >
            ×
          </button>
        </div>
      )}

      <div className="coordinates-inputs">
        <div className="form-group">
          <label>Latitud *</label>
          <input
            type="number"
            step="any"
            {...register("lat")}
            placeholder="Ej: -29.965000"
            className={
              lat && lng ? (isInCampus ? "input-valid" : "input-warning") : ""
            }
          />
          {errors.lat && (
            <span className="error-message">{errors.lat.message}</span>
          )}
        </div>

        <div className="form-group">
          <label>Longitud *</label>
          <input
            type="number"
            step="any"
            {...register("lng")}
            placeholder="Ej: -71.350000"
            className={
              lat && lng ? (isInCampus ? "input-valid" : "input-warning") : ""
            }
          />
          {errors.lng && (
            <span className="error-message">{errors.lng.message}</span>
          )}
        </div>
      </div>

      {lat && lng && (
        <div className={`validation-info ${isInCampus ? "valid" : "invalid"}`}>
          <div className="validation-icon">{isInCampus ? "✅" : "⚠️"}</div>
          <div className="validation-details">
            <strong>
              {isInCampus
                ? "Dentro del campus UCN"
                : "FUERA de los límites del campus"}
            </strong>
            <div className="validation-coords">
              📍 {parseFloat(lat).toFixed(6)}, {parseFloat(lng).toFixed(6)}
            </div>
            {!isInCampus && (
              <div className="validation-warning">
                Esta ubicación está fuera del Campus Guayacán
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default CoordinatesSection;
