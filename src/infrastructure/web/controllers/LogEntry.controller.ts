// src/infrastructure/web/controllers/LogEntry.controller.ts

import { Request, Response, Router, NextFunction } from 'express';
import { IngestLogEntryUseCase } from '../../../application/usecases/IngestLogEntry.usecase';
import { GetLogsUseCase } from '../../../application/usecases/GetLogs.usecase';
import { CreateLogEntryDTO, GetLogsQueryDTO } from '../../../application/dtos/LogEntry.dto';

// Interfaz para definir las dependencias que el controlador necesita
interface LogControllerDependencies {
    ingestLogEntryUseCase: IngestLogEntryUseCase;
    getLogsUseCase: GetLogsUseCase;
}

// -----------------------------------------------------------
// 1. Clase Controlador
// -----------------------------------------------------------

export class LogEntryController {
    private router: Router;
    private ingestLogEntryUseCase: IngestLogEntryUseCase;
    private getLogsUseCase: GetLogsUseCase;

    constructor(dependencies: LogControllerDependencies) {
        // Inyección de Dependencias (DI)
        this.ingestLogEntryUseCase = dependencies.ingestLogEntryUseCase;
        this.getLogsUseCase = dependencies.getLogsUseCase;
        
        this.router = Router();
        this.initializeRoutes();
    }

    // Inicializa los endpoints de Express
    private initializeRoutes() {
        // POST /api/v1/logs  -> Para enviar logs (Ingesta)
        this.router.post('/', this.ingestLogEntryHandler.bind(this));
        
        // GET /api/v1/logs   -> Para consultar logs (Paginación/Filtros)
        this.router.get('/', this.getLogsHandler.bind(this));
    }
    
    // -----------------------------------------------------------
    // 2. Handlers (Métodos de Ruta)
    // -----------------------------------------------------------

    // Handler para la ingesta de logs (POST /logs)
    private async ingestLogEntryHandler(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            // 1. Obtener y Validar la entrada HTTP
            // Se asume la validación (p. ej., con Joi o Zod) aquí o en un middleware previo
            const logData: CreateLogEntryDTO = req.body; 

            // 2. Ejecutar el Caso de Uso de Aplicación
            const persistedLog = await this.ingestLogEntryUseCase.execute(logData);

            // 3. Respuesta HTTP
            // Usamos 201 Created para la creación exitosa de un recurso
            res.status(201).json({
                success: true,
                id: persistedLog.id,
                message: 'Log entry successfully ingested.'
            });

        } catch (error) {
            // Si el Caso de Uso lanza un error de negocio, lo pasamos al middleware de errores.
            next(error); 
        }
    }

    // Handler para la consulta de logs (GET /logs)
    private async getLogsHandler(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            // 1. Obtener, Sanear y Mapear los Query Params a un DTO de consulta
            const queryParams: GetLogsQueryDTO = {
                level: req.query.level as string,
                limit: parseInt(req.query.limit as string || '20'),
                page: parseInt(req.query.page as string || '1'),
                // ... más filtros, asegurando la sanitización
            };

            // 2. Ejecutar el Caso de Uso de Consulta
            const result = await this.getLogsUseCase.execute(queryParams);

            // 3. Respuesta HTTP (Incluye metadata de paginación)
            res.status(200).json({
                success: true,
                data: result.logs,
                pagination: {
                    page: queryParams.page,
                    limit: queryParams.limit,
                    total: result.total,
                    totalPages: Math.ceil(result.total / queryParams.limit),
                }
            });

        } catch (error) {
            next(error);
        }
    }

    public getRouter(): Router {
        return this.router;
    }
}