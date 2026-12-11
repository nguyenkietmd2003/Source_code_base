import type { PrismaClient } from "#/generated/prisma/client.ts";
import type { HealthIndicator } from "./health-indicator.ts";

export class DatabaseHealthIndicator implements HealthIndicator {
  readonly name = "database";
  private readonly prisma: PrismaClient;

  constructor(prisma: PrismaClient) {
    this.prisma = prisma;
  }

  async check(): Promise<void> {
    await this.prisma.$queryRaw`SELECT 1`;
  }
}
