// src/infrastructure/web/server.ts

import express, { Application, Request, Response, NextFunction } from "express";
import { PrismaClient } from "@prisma/client";
import { config } from "dotenv";

// 1. Dependencias de la Arquitectura Limpia
import { LogEntryController } from "./controllers/LogEntry.controller";
import { PostgresLogEntryRepository } from "../repositories/PostgresLogEntry.repository";
import { IngestLogEntryUseCase } from "../../application/usecases/IngestLogEntry.usecase";
import { GetLogsUseCase } from "../../application/usecases/GetLogs.usecase";
// Importamos las clases de error para el middleware
import {
  ApplicationError,
  NotFoundError,
} from "../../shared/errors/CustomErrors";

// Cargar variables de entorno
config();

class Server {
  private app: Application;
  private readonly PORT: number = parseInt(process.env.PORT || "3000", 10);
  private prisma: PrismaClient;

  constructor() {
    this.app = express();
    // Inicializa el cliente de DB que se compartirá
    this.prisma = new PrismaClient({
      log: ["error", "warn"], // Opcional: Configuración para el logging de Prisma
    });

    this.setupMiddleware();
    this.setupDependenciesAndRoutes();
    // El manejo de errores debe ser el último middleware
    this.setupErrorHandling();
  }

  /**
   * Configura middlewares transversales.
   */
  private setupMiddleware(): void {
    this.app.use(express.json()); // Permite a Express parsear cuerpos JSON
    // Otros middlewares: CORS, Helmet, rate limiting, etc.
  }

  /**
   * Configura la Inyección de Dependencia (DI) y monta las rutas.
   */
  private setupDependenciesAndRoutes(): void {
    console.log("🏗️ Configurando Inyección de Dependencia...");

    // 1. Infraestructura: Inicializa la dependencia de DB
    const logRepository = new PostgresLogEntryRepository(this.prisma);

    // 2. Aplicación: Inyecta el repositorio en los Casos de Uso
    const ingestLogEntryUseCase = new IngestLogEntryUseCase(logRepository);
    const getLogsUseCase = new GetLogsUseCase(logRepository);

    // 3. Web/Controlador: Inyecta los Casos de Uso
    const logController = new LogEntryController({
      ingestLogEntryUseCase,
      getLogsUseCase,
    });

    // Montar las rutas
    this.app.use("/api/v1/logs", logController.getRouter());

    // Manejo de rutas no encontradas (404)
    this.app.use((req: Request, res: Response, next: NextFunction) => {
      // Lanza un error controlado de tipo NotFoundError
      next(
        new NotFoundError(
          `Endpoint no encontrado: ${req.method} ${req.originalUrl}`
        )
      );
    });
  }

  /**
   * Configura el middleware centralizado para el manejo de errores.
   * Este middleware captura todos los errores pasados vía next(error).
   */
  private setupErrorHandling(): void {
    this.app.use(
      (err: Error, req: Request, res: Response, next: NextFunction) => {
        // Siempre loggear el error completo para fines internos
        console.error(
          `[ERROR] ${new Date().toISOString()}: ${err.name} - ${err.message}`,
          err
        );

        // Manejo de errores de negocio y aplicación (Errores Controlados)
        if (err instanceof ApplicationError) {
          return res.status(err.statusCode).json({
            success: false,
            code: err.code, // Código estandarizado de la aplicación
            message: err.message,
            details: err.details,
          });
        }

        // Manejo de errores de validación de JSON (express.json)
        if (err instanceof SyntaxError && "body" in err) {
          return res.status(400).json({
            success: false,
            code: "INVALID_JSON",
            message: "Solicitud con formato JSON inválido o incompleto.",
          });
        }

        // Manejo de errores genéricos (500 Internal Server Error)
        return res.status(500).json({
          success: false,
          code: "UNEXPECTED_ERROR",
          message: "Ocurrió un error inesperado en el servidor.",
        });
      }
    );
  }

  /**
   * Inicia el servidor y configura el cierre elegante.
   */
  public start(): void {
    this.app.listen(this.PORT, () => {
      console.log(
        `✅ Servidor de Backend corriendo en el puerto: ${this.PORT}`
      );
      console.log(`🌐 API URL: http://localhost:${this.PORT}/api/v1/logs`);
    });

    // Manejo de cierre elegante de la DB (shutdown hook)
    process.on("SIGINT", async () => {
      await this.prisma.$disconnect();
      console.log(
        "🔌 Conexión a la base de datos cerrada y proceso terminado."
      );
      process.exit(0);
    });
  }
}

// -----------------------------------------------------------
// Ejecución del Servidor
// -----------------------------------------------------------

const server = new Server();
server.start();
