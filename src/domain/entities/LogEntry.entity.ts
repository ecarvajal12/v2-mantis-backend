export type LogLevel =
  | "EMERG"
  | "ALERT"
  | "CRIT"
  | "ERR"
  | "WARN"
  | "NOTICE"
  | "INFO"
  | "DEBUG";

export type LogFacility =
  | "KERN"
  | "USER"
  | "MAIL"
  | "DAEMON"
  | "AUTH"
  | "SYSLOG"
  | "LPR"
  | "NEWS"
  | "UNKNOWN"
  | "LOCAL0" | "LOCAL1" | "LOCAL2" | "LOCAL3" | "LOCAL4" | "LOCAL5" | "LOCAL6" | "LOCAL7";

export class LogEntry {
  public readonly id: string;
  public readonly timestamp: Date;
  public readonly hostname: string;
  public readonly facility: LogFacility;
  public readonly level: LogLevel;
  public readonly process: string;
  public readonly pid: number | null;
  public readonly message: string;
  public readonly sourceFile: string;

  constructor(
    id: string,
    timestamp: Date,
    hostname: string,
    facility: LogFacility,
    level: LogLevel,
    process: string,
    pid: number | null,
    message: string,
    sourceFile: string
  ) {

    if (!message || message.trim().length === 0) {
      throw new Error("ERR_LOG_MESSAGE_REQUIRED");
    }

    if (isNaN(timestamp.getTime())) {
      throw new Error("ERR_INVALID_TIMESTAMP: Timestamp is invalid.");
    }

    if (timestamp.getTime() > Date.now() + 1000) {
      throw new Error("ERR_FUTURE_TIMESTAMP: Log timestamp cannot be in the future."); 
    }

    if (!hostname || hostname.trim().length === 0) {
      throw new Error("ERR_HOSTNAME_REQUIRED.");
    }

    if (!process || process.trim().length === 0) {
      throw new Error("ERR_PROCESS_REQUIRED.");
    }

    const validFacilities: string[] = [ 
      "KERN", "USER", "MAIL", "DAEMON", "AUTH", "SYSLOG", "LPR", "NEWS", "UNKNOWN",
      "LOCAL0", "LOCAL1", "LOCAL2", "LOCAL3", "LOCAL4", "LOCAL5", "LOCAL6", "LOCAL7"
    ];

    if (!validFacilities.includes(facility)) {
      throw new Error(`ERR_INVALID_FACILITY: Unknown log facility: ${facility}`);
    }

    const validLevels: string[] = [
      "EMERG", "ALERT", "CRIT", 
      "ERR", "WARN", "NOTICE", "INFO", "DEBUG"
    ];
    
    if (!validLevels.includes(level)) {
      throw new Error(`ERR_INVALID_LEVEL: Unknown log level: ${level}`);
    }

    this.id = id;
    this.timestamp = timestamp;
    this.hostname = hostname;
    this.facility = facility;
    this.level = level;
    this.process = process;
    this.pid = pid;
    this.message = message;
    this.sourceFile = sourceFile;
  }
}
