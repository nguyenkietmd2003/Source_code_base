import { connect, type ChannelModel } from "amqplib";
import type { Logger } from "#/shared/application/logger.ts";

export type RabbitMqConnection = ChannelModel;

export async function connectRabbitMq(url: string, logger: Logger): Promise<RabbitMqConnection> {
  const connection = await connect(url);
  connection.on("error", (error: unknown) => {
    logger.error({ err: error }, "RabbitMQ connection error");
  });
  connection.on("close", () => {
    logger.warn({}, "RabbitMQ connection closed");
  });
  return connection;
}
