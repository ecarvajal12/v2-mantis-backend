import { LogEntry } from "../../domain/entities/LogEntry.entity";
import { ILogEntryRepository } from "../../domain/repositories/ILogEntry.repository";
import { CreateLogEntryDTO } from "../dtos/LogEntry.dto";
import { v4 as uuidv4 } from "uuid";

export class IngestLogEntryUseCase {
  constructor(
    private logRepository: ILogEntryRepository
  ) {}

  public async execute(data: CreateLogEntryDTO): Promise<LogEntry> {
    if (data.level === "EMERG") {
      console.warn(`🚨 ALERTA DE EMERGENCIA: ${data.hostname} - ${data.message}`);
    }
    
    const logId = uuidv4();

    try {
      const newLogEntry = new LogEntry(
        logId,
        data.timestamp,
        data.hostname,
        data.facility,
        data.level,
        data.process,
        data.pid || null,
        data.message,
        data.sourceFile
      );

      return this.logRepository.save(newLogEntry);
    } catch (error) {
      console.error(`Error al construir la entidad LogEntry: ${error}`);
      throw error;
    }
  }
}
