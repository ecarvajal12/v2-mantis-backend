import { ILogEntryRepository } from "../../domain/repositories/ILogEntry.repository";
import { LogEntry, LogLevel, LogFacility } from "../../domain/entities/LogEntry.entity";
import { GetLogsQueryDTO } from "../dtos/LogEntry.dto";
import { ApplicationError } from "../../shared/errors/CustomErrors";

interface GetLogsResult {
  logs: LogEntry[];
  total: number;
}

export class GetLogsUseCase {
  // Función auxiliar como método estático privado para saneamiento
  private static removeUndefinedProps<T extends Record<string, any>>(obj: T): Partial<T> {
    return Object.fromEntries(
      Object.entries(obj).filter(([, value]) => value !== undefined)
    ) as Partial<T>;
  }

  constructor(
    private logRepository: ILogEntryRepository
  ) {}

  public async execute(query: GetLogsQueryDTO): Promise<GetLogsResult> {
    // 1. Valores por Defecto y Saneamiento
    const limit = query.limit && query.limit > 0 ? query.limit : 20;
    const page = query.page && query.page > 0 ? query.page : 1;

    // Creación del filtro "sucio"
    const rawFilter = {
      level: query.level as LogLevel | undefined,
      facility: query.facility as LogFacility | undefined,
      hostname: query.hostname,
      sourceFile: query.sourceFile,
      startDate: query.startDate ? new Date(query.startDate) : undefined,
      endDate: query.endDate ? new Date(query.endDate) : undefined,
    };

    // 2. Saneamiento: Crear el objeto final sin propiedades 'undefined'
    const filter = GetLogsUseCase.removeUndefinedProps(rawFilter);

    // 3. Validación de Límite (Regla de Aplicación)
    if (limit > 100) {
      // Usamos el error definido en shared/errors
      throw new ApplicationError(
        "ERR_LIMIT_EXCEEDED: El límite máximo de registros por consulta es 100.",
        400
      );
    }

    // 4. Ordenación
    const sort = {
      field: (query.sortBy || "timestamp") as keyof LogEntry,
      direction: (query.sortDirection || "DESC") as "ASC" | "DESC",
    };

    // 5. Ejecutar la operación find del Repositorio
    const { logs, total } = await this.logRepository.find(
      // El casting 'as any' puede ser necesario si el tipo Partial<T> no se resuelve perfectamente con la interfaz,
      filter as any,
      { page, limit },
      sort
    );

    // 6. Retornar
    return { logs, total };
  }
}
