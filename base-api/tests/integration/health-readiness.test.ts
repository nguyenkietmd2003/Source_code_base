import { PostgreSqlContainer, type StartedPostgreSqlContainer } from "@testcontainers/postgresql";
import { RabbitMQContainer, type StartedRabbitMQContainer } from "@testcontainers/rabbitmq";
import { RedisContainer, type StartedRedisContainer } from "@testcontainers/redis";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createContainer, type Container } from "#/bootstrap/container.ts";
import { loadConfig } from "#/config/load-config.ts";
import { buildTestEnv } from "#tests/support/test-env.ts";
import { readErrorBody, readSuccessBody } from "#tests/support/response-body.ts";

describe("health readiness against real infrastructure", () => {
  let postgres: StartedPostgreSqlContainer;
  let redis: StartedRedisContainer;
  let rabbitMq: StartedRabbitMQContainer;
  let container: Container;

  beforeAll(async () => {
    [postgres, redis, rabbitMq] = await Promise.all([
      new PostgreSqlContainer("postgres:18-alpine").start(),
      new RedisContainer("redis:8-alpine").start(),
      new RabbitMQContainer("rabbitmq:4-management-alpine").start(),
    ]);
    const config = loadConfig(
      buildTestEnv({
        DATABASE_URL: postgres.getConnectionUri(),
        REDIS_URL: redis.getConnectionUrl(),
        RABBITMQ_URL: rabbitMq.getAmqpUrl(),
        HEALTH_CHECK_TIMEOUT_MS: "1000",
      }),
    );
    container = await createContainer(config);
  });

  afterAll(async () => {
    await container.dispose();
    await Promise.all([postgres.stop(), redis.stop(), rabbitMq.stop()]);
  });

  it("reports every dependency as up", async () => {
    const response = await request(container.httpApp).get("/health/ready");

    expect(response.status).toBe(200);
    expect(readSuccessBody(response).data).toMatchObject({
      status: "ok",
      checks: [
        { name: "database", status: "up" },
        { name: "redis", status: "up" },
        { name: "rabbitmq", status: "up" },
      ],
    });
  });

  it("reports the database as down when it stops", async () => {
    await postgres.stop();

    const response = await request(container.httpApp).get("/health/ready");

    expect(response.status).toBe(503);
    expect(readErrorBody(response).details).toEqual([
      expect.objectContaining({ name: "database", status: "down" }),
    ]);
  });
});
