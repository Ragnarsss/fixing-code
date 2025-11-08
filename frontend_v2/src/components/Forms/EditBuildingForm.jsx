import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { tiposEdificio, estadosEdificio } from "./constants/constants.ts";
import { useBuildingsContext } from "../../hooks/useBuildingsContext";
import { useNotification } from "../../hooks/useNotification";
import {
  getBuildingId,
  extractCoordinates,
  prepareBuildingData,
} from "../../utils/buildingUtils";
import { buildingSchema } from "../../schemas/buildingSchema";
import CoordinatesSection from "./CoordinatesSection";
import {
  BuildingFormProvider,
  useBuildingFormContext,
} from "../../contexts/BuildingFormContext";

/**
 * Componente interno que contiene la lógica del formulario
 * Debe estar dentro del BuildingFormProvider para acceder al context
 */
const EditBuildingFormContent = ({ building, onClose }) => {
  // ✅ CONSUMIR CONTEXTO SOLO PARA ACTUALIZAR
  const { updateBuilding } = useBuildingsContext();
  const { showError: showNotification } = useNotification();

  // ✅ CONSUMIR CONTEXT DEL FORMULARIO
  const {
    isCapturing,
    capturedCoords,
    errorDialog,
    handleValidateCoordinates,
    showError,
    closeError,
    clearCapturedCoords,
    stopCapture,
  } = useBuildingFormContext();

  // ✅ EXTRAER COORDENADAS INICIALES DEL EDIFICIO
  const { lat: initialLat, lng: initialLng } = extractCoordinates(building);

  // ✅ REACT HOOK FORM + ZOD
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({
    resolver: zodResolver(buildingSchema),
    defaultValues: {
      nombre: building.nombre || "",
      descripcion: building.descripcion || "",
      lat: initialLat.toString(),
      lng: initialLng.toString(),
      tipo: building.tipo || "Sala de Clase",
      estado: building.estado || "activo",
    },
  });

  // Watch lat/lng para validación espacial
  const lat = watch("lat");
  const lng = watch("lng");

  // ✅ ACTUALIZAR INPUTS cuando se capturen coordenadas
  useEffect(() => {
    if (capturedCoords.length === 0 || !isCapturing) return;

    const lastCoord = capturedCoords[capturedCoords.length - 1];
    console.log("📍 Coordenadas capturadas:", lastCoord);

    setValue("lat", lastCoord.lat.toString(), { shouldValidate: true });
    setValue("lng", lastCoord.lng.toString(), { shouldValidate: true });

    handleValidateCoordinates(lastCoord.lat, lastCoord.lng);
    stopCapture();
  }, [
    capturedCoords,
    isCapturing,
    setValue,
    handleValidateCoordinates,
    stopCapture,
  ]);

  // ✅ VALIDAR COORDENADAS cuando cambien
  useEffect(() => {
    if (lat && lng) {
      handleValidateCoordinates(lat, lng);
    }
  }, [lat, lng, handleValidateCoordinates]);

  // ✅ SUBMIT
  const onSubmit = async (data) => {
    const buildingData = prepareBuildingData(data);

    try {
      const buildingId = getBuildingId(building);
      await updateBuilding(buildingId, buildingData);
      onClose();
    } catch (error) {
      console.error("❌ Error al actualizar edificio:", error);
      showNotification(error.message || "Error al actualizar el edificio");
    }
  };

  const handleCancel = () => {
    if (isCapturing) stopCapture();
    clearCapturedCoords();
    reset();
    onClose();
  };

  // ✅ SI ESTÁ CAPTURANDO, NO MOSTRAR FORMULARIO
  if (isCapturing) return null;

  return (
    <div className="building-form-overlay">
      <div className="building-form-container">
        <div className="building-form-header">
          <h3>✏️ Editar Edificio</h3>
          <button className="close-btn" onClick={handleCancel}>
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="building-form">
          {/* NOMBRE */}
          <div className="form-group">
            <label>Nombre del Edificio *</label>
            <input
              type="text"
              {...register("nombre")}
              placeholder="Ej: Departamento de Ingeniería"
            />
            {errors.nombre && (
              <span className="error-message">{errors.nombre.message}</span>
            )}
          </div>

          {/* DESCRIPCIÓN */}
          <div className="form-group">
            <label>Descripción</label>
            <textarea
              {...register("descripcion")}
              placeholder="Descripción del edificio..."
              rows="3"
            />
            {errors.descripcion && (
              <span className="error-message">
                {errors.descripcion.message}
              </span>
            )}
          </div>

          {/* COORDENADAS - Componente Reutilizable */}
          <CoordinatesSection
            register={register}
            errors={errors}
            lat={lat}
            lng={lng}
          />

          {/* TIPO Y ESTADO */}
          <div className="form-row">
            <div className="form-group">
              <label>Tipo de Edificio *</label>
              <select {...register("tipo")}>
                {tiposEdificio.map((tipo) => (
                  <option key={tipo.value} value={tipo.value}>
                    {tipo.label}
                  </option>
                ))}
              </select>
              {errors.tipo && (
                <span className="error-message">{errors.tipo.message}</span>
              )}
            </div>

            <div className="form-group">
              <label>Estado *</label>
              <select {...register("estado")}>
                {estadosEdificio.map((estado) => (
                  <option key={estado.value} value={estado.value}>
                    {estado.label}
                  </option>
                ))}
              </select>
              {errors.estado && (
                <span className="error-message">{errors.estado.message}</span>
              )}
            </div>
          </div>

          {/* ACCIONES */}
          <div className="form-actions">
            <button type="button" className="cancel-btn" onClick={handleCancel}>
              Cancelar
            </button>
            <button
              type="submit"
              className="save-btn"
              disabled={isSubmitting || !isDirty}
            >
              {isSubmitting ? "Actualizando..." : "Actualizar Edificio"}
            </button>
          </div>
        </form>
      </div>

      {/* ✅ DIÁLOGO DE ERROR - Componente Reutilizable */}
      <ErrorDialog
        open={errorDialog.open}
        message={errorDialog.message}
        onClose={closeError}
      />
    </div>
  );
};

/**
 * Wrapper component que provee el context
 */
const EditBuildingForm = ({ building, onClose }) => {
  return (
    <BuildingFormProvider>
      <EditBuildingFormContent building={building} onClose={onClose} />
    </BuildingFormProvider>
  );
};

export default EditBuildingForm;
