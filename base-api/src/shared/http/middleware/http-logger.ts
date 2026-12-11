import type { RequestHandler } from "express";
import { pinoHttp } from "pino-http";
import type { PinoLogger } from "#/shared/infrastructure/logger/create-logger.ts";

export function httpLogger(logger: PinoLogger): RequestHandler {
  return pinoHttp({
    logger,
    genReqId: (_req, res) => String(res.getHeader("x-request-id")),
    customLogLevel: (_req, res, error) => {
      if (error !== undefined || res.statusCode >= 500) {
        return "error";
      }
      return res.statusCode >= 400 ? "warn" : "info";
    },
    autoLogging: { ignore: (req) => req.url.startsWith("/health") },
  });
}
