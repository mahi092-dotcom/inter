import { createServer } from "http";
import { env } from "@config/env.js";
import { logger } from "@utils/logger.js";
import { createApp } from "./app.js";

const app = createApp();
const httpServer = createServer(app);

// Socket.io (real-time interview streaming) attaches to httpServer in the
// Voice & Speech System module:
// import { initSocketServer } from "@/sockets/index.js";
// initSocketServer(httpServer);

httpServer.listen(env.PORT, () => {
  logger.info(`🚀 Server running in ${env.NODE_ENV} mode on port ${env.PORT}`);
  logger.info(`   Health check: http://localhost:${env.PORT}/health`);
});

function shutdown(signal: string) {
  logger.info(`${signal} received. Shutting down gracefully...`);
  httpServer.close(() => {
    logger.info("HTTP server closed.");
    process.exit(0);
  });

  // Force exit if shutdown hangs
  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

process.on("unhandledRejection", (reason) => {
  logger.error("Unhandled Promise Rejection:", reason);
});

process.on("uncaughtException", (error) => {
  logger.error("Uncaught Exception:", error);
  process.exit(1);
});
