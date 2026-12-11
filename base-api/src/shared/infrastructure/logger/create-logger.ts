import { pino, type DestinationStream, type LoggerOptions } from "pino";
import type { AppConfig } from "#/config/app-config.ts";
import type { Logger } from "#/shared/application/logger.ts";
import { getRequestContext } from "#/shared/infrastructure/request-context/request-context.ts";
import { SENSITIVE_LOG_PATHS } from "./sensitive-log-paths.ts";

export type PinoLogger = pino.Logger;

export function createLogger(
  config: AppConfig["log"],
  destination?: DestinationStream,
): PinoLogger {
  const options: LoggerOptions = {
    level: config.level,
    redact: { paths: [...SENSITIVE_LOG_PATHS], censor: "[REDACTED]" },
    mixin: () => getRequestContext() ?? {},
    timestamp: pino.stdTimeFunctions.isoTime,
    formatters: { level: (label) => ({ level: label }) },
  };
  if (destination !== undefined) {
    return pino(options, destination);
  }
  if (config.pretty) {
    return pino({
      ...options,
      transport: { target: "pino-pretty", options: { singleLine: true } },
    });
  }
  return pino(options);
}

export function toApplicationLogger(logger: PinoLogger): Logger {
  return {
    debug: (context, message) => {
      logger.debug(context, message);
    },
    info: (context, message) => {
      logger.info(context, message);
    },
    warn: (context, message) => {
      logger.warn(context, message);
    },
    error: (context, message) => {
      logger.error(context, message);
    },
    fatal: (context, message) => {
      logger.fatal(context, message);
    },
    child: (bindings) => toApplicationLogger(logger.child(bindings)),
  };
}
