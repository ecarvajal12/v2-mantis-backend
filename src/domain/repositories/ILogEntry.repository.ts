import { LogEntry, LogLevel, LogFacility } from "../entities/LogEntry.entity";

export interface ILogEntryRepository {
  save(log: LogEntry): Promise<LogEntry>;
  saveBatch(logs: LogEntry[]): Promise<LogEntry[]>;
  find(
    filter: {
      level?: LogLevel;
      facility?: LogFacility;
      hostname?: string;
      startDate?: Date;
      endDate?: Date;
    },
    pagination: {
      page: number;
      limit: number;
    },
    sort: {
      field: keyof LogEntry;
      direction: "ASC" | "DESC";
    }
  ): Promise<{ logs: LogEntry[]; total: number }>;
}
