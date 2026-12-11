import cors from "cors";
import express, { type Express, type Router } from "express";
import helmet from "helmet";
import type { AppConfig } from "#/config/app-config.ts";
import type { Logger } from "#/shared/application/logger.ts";
import type { PinoLogger } from "#/shared/infrastructure/logger/create-logger.ts";
import { errorHandler } from "./middleware/error-handler.ts";
import { httpLogger } from "./middleware/http-logger.ts";
import { notFoundHandler } from "./middleware/not-found-handler.ts";
import { requestId } from "./middleware/request-id.ts";

export const API_PREFIX = "/api/v1";

export type HttpAppDependencies = {
  config: AppConfig["http"];
  logger: Logger;
  pinoLogger: PinoLogger;
  healthRouter: Router;
  apiRouters: readonly Router[];
};

export function createHttpApp(dependencies: HttpAppDependencies): Express {
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", dependencies.config.trustProxy);
  app.use(requestId());
  app.use(httpLogger(dependencies.pinoLogger));
  app.use(helmet());
  app.use(cors({ origin: dependencies.config.corsOrigins, credentials: true }));
  app.use(express.json({ limit: dependencies.config.bodyLimit }));
  app.use("/health", dependencies.healthRouter);
  for (const router of dependencies.apiRouters) {
    app.use(API_PREFIX, router);
  }
  app.use(notFoundHandler());
  app.use(errorHandler(dependencies.logger));
  return app;
}
