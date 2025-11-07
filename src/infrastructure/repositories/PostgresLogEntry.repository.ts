import { PrismaClient, LogEntry as PrismaLogModel } from "@prisma/client";
import { ILogEntryRepository } from "../../domain/repositories/ILogEntry.repository";
import { LogEntry } from "../../domain/entities/LogEntry.entity";
import { LogLevel, LogFacility } from "../../domain/entities/LogEntry.entity";

/**
 * Transforma el modelo de DB (Prisma) a la Entidad de Dominio.
 */
const toDomainEntity = (model: PrismaLogModel): LogEntry => {
  return new LogEntry(
    model.id,
    model.timestamp,
    model.hostname,
    model.facility as LogFacility,
    model.level as LogLevel,
    model.process,
    model.pid,
    model.message,
    model.sourceFile
  );
};

/**
 * Transforma la Entidad de Dominio al formato de DB (para escritura).
 */
const toPrismaModel = (entity: LogEntry): Omit<PrismaLogModel, "ingestionTime"> => {
  return {
    id: entity.id,
    timestamp: entity.timestamp,
    hostname: entity.hostname,
    facility: entity.facility,
    level: entity.level,
    process: entity.process,
    pid: entity.pid,
    message: entity.message,
    sourceFile: entity.sourceFile,
  };
};

export class PostgresLogEntryRepository implements ILogEntryRepository {
  constructor(private readonly prismaClient: PrismaClient) {}

  /**
   * Guarda una única entrada de log.
   */
  public async save(log: LogEntry): Promise<LogEntry> {
    const data = toPrismaModel(log);
    await this.prismaClient.logEntry.create({ data });
    return log;
  }

  /**
   * Guarda múltiples entradas de log de manera eficiente (inserción por lotes).
   */
  public async saveBatch(logs: LogEntry[]): Promise<LogEntry[]> {
    const data = logs.map((log) => toPrismaModel(log));
    await this.prismaClient.logEntry.createMany({ data, skipDuplicates: true });
    return logs;
  }

  /**
   * Recupera entradas de log con criterios de paginación, filtrado y ordenación.
   */
  public async find(
    filter: {
      level?: LogLevel;
      facility?: LogFacility;
      hostname?: string;
      sourceFile?: string;
      startDate?: Date;
      endDate?: Date;
    },
    pagination: {
      page: number;
      limit: number;
    },
    sort: { 
      field: keyof LogEntry; 
      direction: "ASC" | "DESC" 
    }
  ): Promise<{ logs: LogEntry[]; total: number }> {
    const skip = (pagination.page - 1) * pagination.limit;
    const orderBy = { [sort.field]: sort.direction.toLowerCase() as "asc" | "desc" };

    // Construcción dinámica del objeto 'where' de Prisma
    const whereClause: any = {
      level: filter.level,
      facility: filter.facility,
      hostname: filter.hostname,
      sourceFile: filter.sourceFile,

      // Filtrado por rango de tiempo (timestamp)
      timestamp: {
        gte: filter.startDate,
        lte: filter.endDate,
      },
    };

    // 1. Obtener los registros filtrados y paginados
    const logModels = await this.prismaClient.logEntry.findMany({
      where: whereClause,
      orderBy: orderBy,
      skip: skip,
      take: pagination.limit,
    });

    // 2. Obtener el conteo total para la paginación
    const total = await this.prismaClient.logEntry.count({
      where: whereClause,
    });

    // 3. Mapear de modelos de DB a Entidades de Dominio
    const logs = logModels.map(toDomainEntity);

    return { logs, total };
  }
}
