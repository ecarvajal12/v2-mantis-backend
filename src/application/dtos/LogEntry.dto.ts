import { LogEntry, LogFacility, LogLevel } from "../../domain/entities/LogEntry.entity";

// DTO para la entrada (lo que se espera del cliente HTTP/colector)
export interface CreateLogEntryDTO {
  timestamp: Date;
  hostname: string;
  facility: LogFacility;
  level: LogLevel;
  process: string;
  message: string;
  sourceFile: string;
  pid?: number;
}

/**
 * DTO para la consulta de logs (Parámetros de Query HTTP).
 * Los campos son opcionales, ya que el Caso de Uso debe aplicar valores por defecto.
 */
export interface GetLogsQueryDTO {
  limit?: number;
  page?: number;
  sortBy?: keyof LogEntry; // Campo de LogEntry por el que ordenar (ej. 'timestamp')
  sortDirection?: "ASC" | "DESC";
  level?: LogLevel;
  facility?: LogFacility;
  hostname?: string;
  sourceFile?: string;
  startDate?: string;
  endDate?: string;
}
