import type { RedisClient } from "#/shared/infrastructure/redis/create-redis-client.ts";
import type { HealthIndicator } from "./health-indicator.ts";

export class RedisHealthIndicator implements HealthIndicator {
  readonly name = "redis";
  private readonly client: RedisClient;

  constructor(client: RedisClient) {
    this.client = client;
  }

  async check(): Promise<void> {
    await this.client.ping();
  }
}
