/**
 * Logger utility - Sistema de logging centralizado y configurable
 * Solo loguea en desarrollo, silencioso en producción
 */

const isDevelopment = import.meta.env.DEV;

type LogLevel = "info" | "warn" | "error" | "debug";

interface LoggerConfig {
  enabled: boolean;
  level: LogLevel;
  prefix?: string;
}

const config: LoggerConfig = {
  enabled: isDevelopment,
  level: "info",
};

/**
 * Formatea el mensaje con timestamp y prefijo
 */
const formatMessage = (
  level: LogLevel,
  message: string,
  prefix?: string
): string => {
  const timestamp = new Date().toLocaleTimeString("es-CL", { hour12: false });
  const levelEmoji = {
    info: "ℹ️",
    warn: "⚠️",
    error: "❌",
    debug: "🔍",
  };

  const parts = [
    `[${timestamp}]`,
    levelEmoji[level],
    prefix ? `[${prefix}]` : "",
    message,
  ].filter(Boolean);

  return parts.join(" ");
};

/**
 * Logger principal
 */
export const logger = {
  /**
   * Info - Información general del flujo
   */
  info: (message: string, data?: unknown, prefix?: string) => {
    if (!config.enabled) return;
    console.log(formatMessage("info", message, prefix));
    if (data) console.log(data);
  },

  /**
   * Warn - Advertencias que no son críticas
   */
  warn: (message: string, data?: unknown, prefix?: string) => {
    if (!config.enabled) return;
    console.warn(formatMessage("warn", message, prefix));
    if (data) console.warn(data);
  },

  /**
   * Error - Errores críticos (siempre se muestran)
   */
  error: (message: string, error?: unknown, prefix?: string) => {
    console.error(formatMessage("error", message, prefix));
    if (error) console.error(error);
  },

  /**
   * Debug - Solo en desarrollo con nivel debug
   */
  debug: (message: string, data?: unknown, prefix?: string) => {
    if (!config.enabled || config.level !== "debug") return;
    console.debug(formatMessage("debug", message, prefix));
    if (data) console.debug(data);
  },

  /**
   * Grupo de logs relacionados
   */
  group: (title: string, callback: () => void) => {
    if (!config.enabled) return;
    console.group(title);
    callback();
    console.groupEnd();
  },

  /**
   * Configurar logger
   */
  configure: (newConfig: Partial<LoggerConfig>) => {
    Object.assign(config, newConfig);
  },
};

/**
 * Loggers específicos por módulo
 */
export const createModuleLogger = (moduleName: string) => ({
  info: (message: string, data?: unknown) =>
    logger.info(message, data, moduleName),
  warn: (message: string, data?: unknown) =>
    logger.warn(message, data, moduleName),
  error: (message: string, error?: unknown) =>
    logger.error(message, error, moduleName),
  debug: (message: string, data?: unknown) =>
    logger.debug(message, data, moduleName),
});

// Loggers pre-configurados para módulos comunes
export const apiLogger = createModuleLogger("API");
export const mapLogger = createModuleLogger("MAP");
export const routeLogger = createModuleLogger("ROUTE");
export const buildingLogger = createModuleLogger("BUILDING");
export const spatialLogger = createModuleLogger("SPATIAL");

export default logger;
