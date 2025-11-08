import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  MapPin,
  Building2,
  AlertCircle,
  CheckCircle2,
  Crosshair,
} from "lucide-react";
import { useBuildingContext } from "../../contexts/BuildingContext";
import { useMapContext } from "../../contexts/MapContext";
import {
  tiposEdificio,
  estadosEdificio,
} from "../../constants/buildingConstants";
import SpatialUtils from "@/utils/spatialUtils";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Alert, AlertDescription } from "../ui/alert";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";

// Campus UCN Coquimbo boundaries (aproximadas)
const CAMPUS_BOUNDARIES = [
  [-71.355622, -29.967316],
  [-71.346738, -29.967316],
  [-71.346738, -29.963208],
  [-71.355622, -29.963208],
  [-71.355622, -29.967316],
] as [number, number][];

const buildingFormSchema = z.object({
  nombre: z
    .string()
    .min(3, "El nombre debe tener al menos 3 caracteres")
    .max(100),
  descripcion: z.string().optional(),
  lat: z.number().min(-90, "Latitud inválida").max(90, "Latitud inválida"),
  lng: z.number().min(-180, "Longitud inválida").max(180, "Longitud inválida"),
  tipo: z.string().min(1, "Selecciona un tipo de edificio"),
  estado: z.string().min(1, "Selecciona un estado"),
});

type BuildingFormValues = z.infer<typeof buildingFormSchema>;

interface BuildingFormProps {
  buildingId?: string | number;
  onSuccess?: () => void;
}

export const BuildingForm = ({ buildingId, onSuccess }: BuildingFormProps) => {
  const { buildings, createBuilding, updateBuilding } = useBuildingContext();
  const {
    captureMode,
    capturedCoords,
    startCapture,
    stopCapture,
    clearCoords,
  } = useMapContext();
  const [isInCampus, setIsInCampus] = useState<boolean | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isEditing = !!buildingId;
  const building = isEditing
    ? buildings.find((b) => b.id === buildingId)
    : null;

  const form = useForm<BuildingFormValues>({
    resolver: zodResolver(buildingFormSchema),
    defaultValues: {
      nombre: "",
      descripcion: "",
      lat: 0,
      lng: 0,
      tipo: "Sala de Clase",
      estado: "activo",
    },
  });

  // Cargar datos del edificio si estamos editando
  useEffect(() => {
    if (isEditing && building) {
      let lat = 0;
      let lng = 0;

      if (building.ubicacion && building.ubicacion.type === "Point") {
        [lng, lat] = building.ubicacion.coordinates;
      } else {
        lat = building.lat || 0;
        lng = building.lng || 0;
      }

      form.reset({
        nombre: building.nombre || "",
        descripcion: building.descripcion || "",
        lat,
        lng,
        tipo: building.tipo || "Sala de Clase",
        estado: building.estado || "activo",
      });
    }
  }, [isEditing, building, form]);

  // Usar coordenadas capturadas del mapa
  useEffect(() => {
    if (capturedCoords && captureMode) {
      form.setValue("lat", capturedCoords.lat);
      form.setValue("lng", capturedCoords.lng);
      validateCampusBoundaries(capturedCoords.lat, capturedCoords.lng);
      // Limpiar coordenadas después de usarlas
      clearCoords();
    }
  }, [capturedCoords, captureMode, form, clearCoords]);

  // Validar si las coordenadas están dentro del campus
  const validateCampusBoundaries = (lat: number, lng: number) => {
    if (!lat || !lng) {
      setIsInCampus(null);
      return;
    }

    try {
      const inCampus = SpatialUtils.isPointInPolygon(
        lat,
        lng,
        CAMPUS_BOUNDARIES
      );
      setIsInCampus(inCampus);
    } catch (error) {
      console.error("Error validando coordenadas:", error);
      setIsInCampus(false);
    }
  };

  // Validar coordenadas cuando cambian
  useEffect(() => {
    const subscription = form.watch((value, { name }) => {
      if (name === "lat" || name === "lng") {
        if (value.lat && value.lng) {
          validateCampusBoundaries(value.lat, value.lng);
        }
      }
    });
    return () => subscription.unsubscribe();
  }, [form]);

  const handleCaptureCoordinates = () => {
    // Toggle coordinate detection usando el contexto
    if (captureMode) {
      stopCapture();
    } else {
      startCapture();
    }
  };

  const onSubmit = async (data: BuildingFormValues) => {
    setIsSubmitting(true);

    try {
      // Limpiar coordenadas capturadas si existen
      if (capturedCoords) {
        clearCoords();
      }

      const buildingData = {
        nombre: data.nombre.trim(),
        descripcion: data.descripcion?.trim() || "",
        lat: data.lat,
        lng: data.lng,
        tipo: data.tipo,
        estado: data.estado,
        ubicacion: {
          type: "Point" as const,
          coordinates: [data.lng, data.lat] as [number, number],
        },
      };

      if (isEditing && buildingId) {
        await updateBuilding(buildingId, buildingData);
      } else {
        await createBuilding(buildingData);
      }

      form.reset();
      clearCoords();
      onSuccess?.();
    } catch (error) {
      console.error("Error al guardar edificio:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Building2 className="h-5 w-5" />
          {isEditing ? "Editar Edificio" : "Crear Edificio"}
        </CardTitle>
        <CardDescription>
          {isEditing
            ? "Actualiza la información del edificio"
            : "Completa el formulario para agregar un nuevo edificio al campus"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Nombre */}
            <FormField
              control={form.control}
              name="nombre"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre del Edificio *</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Ej: Departamento de Ingeniería"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Descripción */}
            <FormField
              control={form.control}
              name="descripcion"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descripción</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Descripción del edificio..."
                      rows={3}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Coordenadas */}
            <div className="coordinate-section">
              <div className="coordinate-header">
                <div className="coordinate-header-title">
                  <MapPin className="h-4 w-4" />
                  <span>Coordenadas</span>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleCaptureCoordinates}
                  disabled={captureMode}
                >
                  <Crosshair className="h-4 w-4 mr-2" />
                  {captureMode ? "Capturando..." : "Capturar del Mapa"}
                </Button>
              </div>

              {capturedCoords && (
                <Alert>
                  <CheckCircle2 className="h-4 w-4" />
                  <AlertDescription>
                    Coordenadas capturadas: {capturedCoords.lat.toFixed(6)},{" "}
                    {capturedCoords.lng.toFixed(6)}
                  </AlertDescription>
                </Alert>
              )}

              <div className="coordinate-grid">
                <FormField
                  control={form.control}
                  name="lat"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Latitud *</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          step="any"
                          placeholder="-29.965000"
                          {...field}
                          onChange={(e) =>
                            field.onChange(parseFloat(e.target.value))
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="lng"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Longitud *</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          step="any"
                          placeholder="-71.350000"
                          {...field}
                          onChange={(e) =>
                            field.onChange(parseFloat(e.target.value))
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Validación del campus */}
              {isInCampus !== null && (
                <Alert
                  variant={isInCampus ? "default" : "destructive"}
                  className={`campus-validation-alert ${
                    isInCampus ? "success" : "error"
                  }`}
                >
                  {isInCampus ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      <AlertDescription>
                        <div className="validation-content">
                          <span className="validation-title">
                            Dentro del campus UCN
                          </span>
                          <span className="validation-coords">
                            📍 {form.getValues("lat").toFixed(6)},{" "}
                            {form.getValues("lng").toFixed(6)}
                          </span>
                        </div>
                      </AlertDescription>
                    </>
                  ) : (
                    <>
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>
                        <div className="validation-content">
                          <span className="validation-title">
                            FUERA de los límites del campus
                          </span>
                          <span className="validation-coords">
                            Esta ubicación está fuera del Campus Guayacán
                          </span>
                        </div>
                      </AlertDescription>
                    </>
                  )}
                </Alert>
              )}
            </div>

            {/* Tipo y Estado */}
            <div className="coordinate-grid">
              <FormField
                control={form.control}
                name="tipo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tipo de Edificio *</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecciona un tipo" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {tiposEdificio.map((tipo) => (
                          <SelectItem key={tipo.value} value={tipo.value}>
                            {tipo.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="estado"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Estado *</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecciona un estado" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {estadosEdificio.map((estado) => (
                          <SelectItem key={estado.value} value={estado.value}>
                            {estado.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Botones */}
            <div className="form-actions">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  form.reset();
                  clearCoords();
                  onSuccess?.();
                }}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting
                  ? "Guardando..."
                  : isEditing
                  ? "Actualizar Edificio"
                  : "Crear Edificio"}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};
