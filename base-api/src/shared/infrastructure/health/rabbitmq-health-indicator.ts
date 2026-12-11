import type { RabbitMqConnection } from "#/shared/infrastructure/rabbitmq/connect-rabbitmq.ts";
import type { HealthIndicator } from "./health-indicator.ts";

export class RabbitMqHealthIndicator implements HealthIndicator {
  readonly name = "rabbitmq";
  private readonly connection: RabbitMqConnection;

  constructor(connection: RabbitMqConnection) {
    this.connection = connection;
  }

  async check(): Promise<void> {
    const channel = await this.connection.createChannel();
    await channel.close();
  }
}
