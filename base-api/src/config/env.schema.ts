import { z } from "zod";

const booleanFromString = z
  .enum(["true", "false"])
  .default("false")
  .transform((value) => value === "true");

const commaSeparatedList = z
  .string()
  .default("")
  .transform((value) =>
    value
      .split(",")
      .map((item) => item.trim())
      .filter((item) => item.length > 0),
  );

function optionalValue<T extends z.ZodType>(schema: T) {
  return z.preprocess((value) => (value === "" ? undefined : value), schema.optional());
}

export const SUPPORTED_LOCALES = ["vi", "en"] as const;

export const envSchema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    PORT: z.coerce.number().int().min(1).max(65_535).default(3000),
    APP_URL: z.url().default("http://localhost:3000"),
    WEB_URL: z.url().default("http://localhost:3001"),
    DEFAULT_LOCALE: z.enum(SUPPORTED_LOCALES).default("vi"),
    LOG_LEVEL: z
      .enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"])
      .default("info"),
    LOG_PRETTY: booleanFromString,
    HTTP_CORS_ORIGINS: commaSeparatedList,
    HTTP_BODY_LIMIT: z.string().default("1mb"),
    HTTP_TRUST_PROXY: booleanFromString,
    SHUTDOWN_TIMEOUT_MS: z.coerce.number().int().positive().default(10_000),
    HEALTH_CHECK_TIMEOUT_MS: z.coerce.number().int().positive().default(2_000),
    DATABASE_URL: z.url(),
    CACHE_DRIVER: z.enum(["redis", "memory"]).default("redis"),
    REDIS_URL: optionalValue(z.url()),
    MESSAGE_BUS_DRIVER: z.enum(["rabbitmq", "memory"]).default("rabbitmq"),
    RABBITMQ_URL: optionalValue(z.url()),
    SEARCH_DRIVER: z.enum(["postgres", "elasticsearch"]).default("postgres"),
    ELASTICSEARCH_URL: optionalValue(z.url()),
    ELASTICSEARCH_API_KEY: optionalValue(z.string()),
  })
  .superRefine((env, context) => {
    if (env.CACHE_DRIVER === "redis" && env.REDIS_URL === undefined) {
      context.addIssue({
        code: "custom",
        path: ["REDIS_URL"],
        message: "REDIS_URL is required when CACHE_DRIVER=redis",
      });
    }
    if (env.MESSAGE_BUS_DRIVER === "rabbitmq" && env.RABBITMQ_URL === undefined) {
      context.addIssue({
        code: "custom",
        path: ["RABBITMQ_URL"],
        message: "RABBITMQ_URL is required when MESSAGE_BUS_DRIVER=rabbitmq",
      });
    }
    if (env.SEARCH_DRIVER === "elasticsearch" && env.ELASTICSEARCH_URL === undefined) {
      context.addIssue({
        code: "custom",
        path: ["ELASTICSEARCH_URL"],
        message: "ELASTICSEARCH_URL is required when SEARCH_DRIVER=elasticsearch",
      });
    }
  });

export type Env = z.infer<typeof envSchema>;
