import type { Express } from "express";
import type { AppConfig } from "#/config/app-config.ts";
import type { Logger } from "#/shared/application/logger.ts";
import { createHealthRouter } from "#/shared/http/health.routes.ts";
import { createHttpApp } from "#/shared/http/create-http-app.ts";
import { createPrismaClient } from "#/shared/infrastructure/database/create-prisma-client.ts";
import { ElasticsearchHealthIndicator } from "#/shared/infrastructure/health/elasticsearch-health-indicator.ts";
import { DatabaseHealthIndicator } from "#/shared/infrastructure/health/database-health-indicator.ts";
import type { HealthIndicator } from "#/shared/infrastructure/health/health-indicator.ts";
import { HealthService } from "#/shared/infrastructure/health/health-service.ts";
import { RabbitMqHealthIndicator } from "#/shared/infrastructure/health/rabbitmq-health-indicator.ts";
import { RedisHealthIndicator } from "#/shared/infrastructure/health/redis-health-indicator.ts";
import {
  createLogger,
  toApplicationLogger,
  type PinoLogger,
} from "#/shared/infrastructure/logger/create-logger.ts";
import { connectRabbitMq } from "#/shared/infrastructure/rabbitmq/connect-rabbitmq.ts";
import { connectRedis } from "#/shared/infrastructure/redis/create-redis-client.ts";
import { ResourceRegistry } from "./resource-registry.ts";

export type Container = {
  config: AppConfig;
  logger: Logger;
  httpApp: Express;
  dispose(): Promise<void>;
};

export type ContainerOverrides = {
  pinoLogger?: PinoLogger;
};

export async function createContainer(
  config: AppConfig,
  overrides: ContainerOverrides = {},
): Promise<Container> {
  const pinoLogger = overrides.pinoLogger ?? createLogger(config.log);
  const logger = toApplicationLogger(pinoLogger);
  const resources = new ResourceRegistry(logger);

  try {
    const healthIndicators = await createInfrastructure(config, logger, resources);
    const healthService = new HealthService(healthIndicators, config.health.checkTimeoutMs);
    const httpApp = createHttpApp({
      config: config.http,
      logger,
      pinoLogger,
      healthRouter: createHealthRouter(healthService),
      apiRouters: [],
    });
    return { config, logger, httpApp, dispose: () => resources.disposeAll() };
  } catch (error) {
    await resources.disposeAll();
    throw error;
  }
}

async function createInfrastructure(
  config: AppConfig,
  logger: Logger,
  resources: ResourceRegistry,
): Promise<HealthIndicator[]> {
  const prisma = createPrismaClient(config.database);
  resources.add("database", () => prisma.$disconnect());
  const indicators: HealthIndicator[] = [new DatabaseHealthIndicator(prisma)];

  if (config.redis.enabled) {
    const redis = await connectRedis(config.redis.url, logger);
    resources.add("redis", async () => {
      await redis.close();
    });
    indicators.push(new RedisHealthIndicator(redis));
  }

  if (config.rabbitMq.enabled) {
    const rabbitMq = await connectRabbitMq(config.rabbitMq.url, logger);
    resources.add("rabbitmq", () => rabbitMq.close());
    indicators.push(new RabbitMqHealthIndicator(rabbitMq));
  }

  if (config.search.driver === "elasticsearch") {
    indicators.push(new ElasticsearchHealthIndicator(config.search.elasticsearch));
  }

  return indicators;
}
