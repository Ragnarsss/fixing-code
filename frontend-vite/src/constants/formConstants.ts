import type { SelectOption } from "../types";

// ============================================
// BUILDING TYPES
// ============================================

export const tiposEdificio: SelectOption[] = [
  { value: "Baño", label: "🚻 Baño" },
  { value: "Sala de Clase", label: "📚 Sala de Clase" },
  { value: "Laboratorio", label: "🔬 Laboratorio" },
  { value: "Oficina Administracion", label: "📊 Oficina Administración" },
  { value: "Casino", label: "🍽️ Casino" },
  { value: "Cafeteria", label: "☕ Cafetería" },
  { value: "Biblioteca", label: "📖 Biblioteca" },
  { value: "Sala de Estudio", label: "💻 Sala de Estudio" },
  { value: "Gimnasio", label: "💪 Gimnasio" },
  { value: "Estacionamiento", label: "🅿️ Estacionamiento" },
  { value: "Oficina Profesor", label: "👨‍🏫 Oficina Profesor" },
  { value: "Centro de Salud", label: "🏥 Centro de Salud" },
  { value: "Académico", label: "🏫 Académico" },
  { value: "Administrativo", label: "📋 Administrativo" },
  { value: "Investigación", label: "🔍 Investigación" },
  { value: "Servicios", label: "🛠️ Servicios" },
  { value: "Deportivo", label: "⚽ Deportivo" },
  { value: "Cultural", label: "🎭 Cultural" },
];

// ============================================
// BUILDING STATES
// ============================================

export const estadosEdificio: SelectOption[] = [
  { value: "activo", label: "✅ Activo" },
  { value: "mantenimiento", label: "🔧 En Mantenimiento" },
  { value: "cerrado", label: "🚫 Cerrado" },
  { value: "construccion", label: "🏗️ En Construcción" },
];
