export class ApplicationError extends Error {
  public readonly statusCode: number;
  public readonly code: string;

  constructor(
    message: string,
    statusCode: number = 500,
    code: string = "INTERNAL_ERROR",
    public readonly details?: Record<string, any>
  ) {
    super(message);
    this.name = "ApplicationError";
    this.statusCode = statusCode;
    this.code = code;

    // Mantiene la funcionalidad correcta de prototipos y stack trace
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, ApplicationError);
    }
  }
}

/**
 * Error específico para manejar recursos no encontrados (HTTP 404).
 */
export class NotFoundError extends ApplicationError {
  constructor(
    message: string = "Resource not found",
    code: string = "NOT_FOUND_ERROR"
  ) {
    super(message, 404, code);
    this.name = "NotFoundError";
  }
}

/**
 * Error para manejar validaciones de datos fallidas (HTTP 400).
 */
export class ValidationError extends ApplicationError {
  constructor(
    message: string = "Validation failed",
    code: string = "VALIDATION_ERROR",
    details?: Record<string, any>
  ) {
    super(message, 400, code, details);
    this.name = "ValidationError";
  }
}
