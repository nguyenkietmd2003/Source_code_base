import type { z } from "zod";
import { toAppConfig, type AppConfig } from "./app-config.ts";
import { envSchema } from "./env.schema.ts";

export class ConfigValidationError extends Error {
  readonly issues: string[];

  constructor(issues: string[]) {
    super(`Invalid environment configuration:\n${issues.join("\n")}`);
    this.name = "ConfigValidationError";
    this.issues = issues;
  }
}

export function loadConfig(source: Record<string, string | undefined>): AppConfig {
  const result = envSchema.safeParse(source);
  if (!result.success) {
    throw new ConfigValidationError(formatIssues(result.error));
  }
  return toAppConfig(result.data);
}

export function loadConfigFromProcessEnv(): AppConfig {
  return loadConfig(process.env);
}

function formatIssues(error: z.ZodError): string[] {
  return error.issues.map((issue) => `- ${issue.path.join(".")}: ${issue.message}`);
}
