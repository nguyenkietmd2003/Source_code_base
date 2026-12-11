import type { Express, Router } from "express";
import { loadConfig } from "#/config/load-config.ts";
import { toApplicationLogger, createLogger } from "#/shared/infrastructure/logger/create-logger.ts";
import { createHealthRouter } from "#/shared/http/health.routes.ts";
import { createHttpApp } from "#/shared/http/create-http-app.ts";
import type { HealthIndicator } from "#/shared/infrastructure/health/health-indicator.ts";
import { HealthService } from "#/shared/infrastructure/health/health-service.ts";
import { buildTestEnv } from "./test-env.ts";

export type TestHttpAppOptions = {
  indicators?: HealthIndicator[];
  apiRouters?: Router[];
  env?: Record<string, string>;
};

export function buildTestHttpApp(options: TestHttpAppOptions = {}): Express {
  const config = loadConfig(buildTestEnv(options.env));
  const pinoLogger = createLogger(config.log);
  return createHttpApp({
    config: config.http,
    logger: toApplicationLogger(pinoLogger),
    pinoLogger,
    healthRouter: createHealthRouter(new HealthService(options.indicators ?? [], 100)),
    apiRouters: options.apiRouters ?? [],
  });
}
