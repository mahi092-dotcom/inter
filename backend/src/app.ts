import "express-async-errors";
import express, { type Application } from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import { env } from "@config/env.js";
import { logger } from "@utils/logger.js";
import { errorHandler, notFoundHandler } from "@middleware/errorHandler.js";

export function createApp(): Application {
  const app = express();

  // Trust Railway's reverse proxy so req.ip / rate-limit / secure cookies work correctly
  app.set("trust proxy", 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: "cross-origin" },
    })
  );

  app.use(
    cors({
      origin: env.CLIENT_URL,
      credentials: true,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
    })
  );

  app.use(compression());
  app.use(express.json({ limit: "2mb" }));
  app.use(express.urlencoded({ extended: true, limit: "2mb" }));

  app.use(
    morgan(env.NODE_ENV === "production" ? "combined" : "dev", {
      stream: { write: (message: string) => logger.http?.(message.trim()) ?? logger.info(message.trim()) },
    })
  );

  const globalLimiter = rateLimit({
    windowMs: env.RATE_LIMIT_WINDOW_MS,
    max: env.RATE_LIMIT_MAX_REQUESTS,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: "Too many requests, please try again later." },
  });
  app.use("/api", globalLimiter);

  app.get("/health", (_req, res) => {
    res.status(200).json({
      success: true,
      status: "ok",
      timestamp: new Date().toISOString(),
      env: env.NODE_ENV,
    });
  });

  // -----------------------------------------------------------------------
  // Feature routes are mounted here module-by-module as they're built:
  // app.use("/api/v1/auth", authRoutes);
  // app.use("/api/v1/jobs", jobRoutes);
  // app.use("/api/v1/candidates", candidateRoutes);
  // app.use("/api/v1/interviews", interviewRoutes);
  // ...
  // -----------------------------------------------------------------------

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
