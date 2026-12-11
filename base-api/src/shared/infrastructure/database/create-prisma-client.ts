import { PrismaPg } from "@prisma/adapter-pg";
import type { AppConfig } from "#/config/app-config.ts";
import { PrismaClient } from "#/generated/prisma/client.ts";

export function createPrismaClient(config: AppConfig["database"]): PrismaClient {
  return new PrismaClient({ adapter: new PrismaPg({ connectionString: config.url }) });
}
