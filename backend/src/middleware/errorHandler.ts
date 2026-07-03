import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { AppError } from "@utils/AppError.js";
import { logger } from "@utils/logger.js";
import { env } from "@config/env.js";

export function notFoundHandler(req: Request, _res: Response, next: NextFunction) {
  next(AppError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ZodError) {
    logger.warn(`Validation error on ${req.method} ${req.originalUrl}`, { issues: err.issues });
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: err.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      })),
    });
  }

  if (err instanceof AppError) {
    if (err.statusCode >= 500) {
      logger.error(`${req.method} ${req.originalUrl} -> ${err.message}`, { stack: err.stack });
    } else {
      logger.warn(`${req.method} ${req.originalUrl} -> ${err.message}`);
    }
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
  }

  const error = err instanceof Error ? err : new Error("Unknown error");
  logger.error(`Unhandled error on ${req.method} ${req.originalUrl}: ${error.message}`, {
    stack: error.stack,
  });

  return res.status(500).json({
    success: false,
    message: env.NODE_ENV === "production" ? "Internal server error" : error.message,
    ...(env.NODE_ENV !== "production" ? { stack: error.stack } : {}),
  });
}
