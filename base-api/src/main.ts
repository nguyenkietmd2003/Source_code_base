import { startApplication } from "#/bootstrap/start-application.ts";
import { ConfigValidationError, loadConfigFromProcessEnv } from "#/config/load-config.ts";

try {
  await startApplication(loadConfigFromProcessEnv());
} catch (error) {
  const message = error instanceof ConfigValidationError ? error.message : String(error);
  process.stderr.write(`Failed to start application: ${message}\n`);
  if (error instanceof Error && !(error instanceof ConfigValidationError)) {
    process.stderr.write(`${error.stack ?? ""}\n`);
  }
  process.exit(1);
}
