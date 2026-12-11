import type { Env } from "./env.schema.ts";

export type AppConfig = {
  app: {
    env: Env["NODE_ENV"];
    isProduction: boolean;
    port: number;
    url: string;
    webUrl: string;
    defaultLocale: Env["DEFAULT_LOCALE"];
    shutdownTimeoutMs: number;
  };
  log: {
    level: Env["LOG_LEVEL"];
    pretty: boolean;
  };
  http: {
    corsOrigins: string[];
    bodyLimit: string;
    trustProxy: boolean;
  };
  health: {
    checkTimeoutMs: number;
  };
  database: {
    url: string;
  };
  redis: { enabled: true; url: string } | { enabled: false };
  rabbitMq: { enabled: true; url: string } | { enabled: false };
  search: { driver: "postgres" } | { driver: "elasticsearch"; elasticsearch: ElasticsearchConfig };
};

export type ElasticsearchConfig = {
  url: string;
  apiKey?: string;
};

export function toAppConfig(env: Env): AppConfig {
  return {
    app: {
      env: env.NODE_ENV,
      isProduction: env.NODE_ENV === "production",
      port: env.PORT,
      url: env.APP_URL,
      webUrl: env.WEB_URL,
      defaultLocale: env.DEFAULT_LOCALE,
      shutdownTimeoutMs: env.SHUTDOWN_TIMEOUT_MS,
    },
    log: { level: env.LOG_LEVEL, pretty: env.LOG_PRETTY },
    http: {
      corsOrigins: env.HTTP_CORS_ORIGINS.length > 0 ? env.HTTP_CORS_ORIGINS : [env.WEB_URL],
      bodyLimit: env.HTTP_BODY_LIMIT,
      trustProxy: env.HTTP_TRUST_PROXY,
    },
    health: { checkTimeoutMs: env.HEALTH_CHECK_TIMEOUT_MS },
    database: { url: env.DATABASE_URL },
    redis:
      env.CACHE_DRIVER === "redis" && env.REDIS_URL !== undefined
        ? { enabled: true, url: env.REDIS_URL }
        : { enabled: false },
    rabbitMq:
      env.MESSAGE_BUS_DRIVER === "rabbitmq" && env.RABBITMQ_URL !== undefined
        ? { enabled: true, url: env.RABBITMQ_URL }
        : { enabled: false },
    search: toSearchConfig(env),
  };
}

function toSearchConfig(env: Env): AppConfig["search"] {
  if (env.SEARCH_DRIVER !== "elasticsearch" || env.ELASTICSEARCH_URL === undefined) {
    return { driver: "postgres" };
  }
  const elasticsearch: ElasticsearchConfig =
    env.ELASTICSEARCH_API_KEY === undefined
      ? { url: env.ELASTICSEARCH_URL }
      : { url: env.ELASTICSEARCH_URL, apiKey: env.ELASTICSEARCH_API_KEY };
  return { driver: "elasticsearch", elasticsearch };
}
