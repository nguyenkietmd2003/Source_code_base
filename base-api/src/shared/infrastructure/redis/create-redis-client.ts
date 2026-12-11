import { createClient } from "redis";
import type { Logger } from "#/shared/application/logger.ts";

function buildRedisClient(url: string) {
  return createClient({ url });
}

export type RedisClient = ReturnType<typeof buildRedisClient>;

export async function connectRedis(url: string, logger: Logger): Promise<RedisClient> {
  const client = buildRedisClient(url);
  client.on("error", (error: unknown) => {
    logger.error({ err: error }, "Redis client error");
  });
  await client.connect();
  return client;
}
