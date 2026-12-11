import type { AppConfig } from "#/config/app-config.ts";
import { createContainer } from "./container.ts";
import { startHttpServer, stopHttpServer } from "./http-server.ts";

const SHUTDOWN_SIGNALS = ["SIGINT", "SIGTERM"] as const;

export async function startApplication(config: AppConfig): Promise<void> {
  const container = await createContainer(config);
  const server = await startHttpServer(container.httpApp, config.app.port).catch(
    async (error: unknown) => {
      await container.dispose();
      throw error;
    },
  );
  container.logger.info({ port: config.app.port, env: config.app.env }, "HTTP server started");

  let shuttingDown = false;
  const shutdown = async (signal: string): Promise<void> => {
    if (shuttingDown) {
      return;
    }
    shuttingDown = true;
    container.logger.info({ signal }, "Shutting down");
    const forceExitTimer = setTimeout(() => {
      container.logger.fatal({}, "Graceful shutdown timed out");
      process.exit(1);
    }, config.app.shutdownTimeoutMs);
    forceExitTimer.unref();
    await stopHttpServer(server);
    await container.dispose();
    process.exit(0);
  };

  for (const signal of SHUTDOWN_SIGNALS) {
    process.once(signal, (received) => void shutdown(received));
  }
}
