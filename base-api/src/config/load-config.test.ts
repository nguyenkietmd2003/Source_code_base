import { describe, expect, it } from "vitest";
import { buildTestEnv } from "#tests/support/test-env.ts";
import { ConfigValidationError, loadConfig } from "./load-config.ts";

describe("loadConfig", () => {
  it("applies safe defaults", () => {
    const config = loadConfig(buildTestEnv({ NODE_ENV: undefined, LOG_LEVEL: undefined }));

    expect(config.app).toMatchObject({ env: "development", port: 3000, defaultLocale: "vi" });
    expect(config.log.level).toBe("info");
    expect(config.http.corsOrigins).toEqual(["http://localhost:3001"]);
  });

  it("fails when DATABASE_URL is missing", () => {
    expect(() => loadConfig(buildTestEnv({ DATABASE_URL: undefined }))).toThrow(
      ConfigValidationError,
    );
  });

  it("requires REDIS_URL only when the redis cache driver is selected", () => {
    expect(() => loadConfig(buildTestEnv({ REDIS_URL: undefined }))).toThrow(/REDIS_URL/);

    const config = loadConfig(buildTestEnv({ REDIS_URL: undefined, CACHE_DRIVER: "memory" }));

    expect(config.redis).toEqual({ enabled: false });
  });

  it("requires RABBITMQ_URL only when the rabbitmq bus driver is selected", () => {
    expect(() => loadConfig(buildTestEnv({ RABBITMQ_URL: undefined }))).toThrow(/RABBITMQ_URL/);

    const config = loadConfig(
      buildTestEnv({ RABBITMQ_URL: undefined, MESSAGE_BUS_DRIVER: "memory" }),
    );

    expect(config.rabbitMq).toEqual({ enabled: false });
  });

  it("uses postgres search unless elasticsearch is selected", () => {
    expect(loadConfig(buildTestEnv()).search).toEqual({ driver: "postgres" });
    expect(() => loadConfig(buildTestEnv({ SEARCH_DRIVER: "elasticsearch" }))).toThrow(
      /ELASTICSEARCH_URL/,
    );

    const config = loadConfig(
      buildTestEnv({
        SEARCH_DRIVER: "elasticsearch",
        ELASTICSEARCH_URL: "http://localhost:9200",
        ELASTICSEARCH_API_KEY: "key",
      }),
    );

    expect(config.search).toEqual({
      driver: "elasticsearch",
      elasticsearch: { url: "http://localhost:9200", apiKey: "key" },
    });
  });

  it("treats empty optional values as missing", () => {
    const config = loadConfig(
      buildTestEnv({
        SEARCH_DRIVER: "elasticsearch",
        ELASTICSEARCH_URL: "http://localhost:9200",
        ELASTICSEARCH_API_KEY: "",
      }),
    );

    expect(config.search).toEqual({
      driver: "elasticsearch",
      elasticsearch: { url: "http://localhost:9200" },
    });
  });

  it("parses comma separated CORS origins and boolean flags", () => {
    const config = loadConfig(
      buildTestEnv({
        HTTP_CORS_ORIGINS: "https://a.example.com, https://b.example.com",
        HTTP_TRUST_PROXY: "true",
      }),
    );

    expect(config.http.corsOrigins).toEqual(["https://a.example.com", "https://b.example.com"]);
    expect(config.http.trustProxy).toBe(true);
  });

  it("lists every invalid variable in the error", () => {
    try {
      loadConfig(buildTestEnv({ PORT: "not-a-port", DEFAULT_LOCALE: "fr" }));
      expect.unreachable();
    } catch (error) {
      expect(error).toBeInstanceOf(ConfigValidationError);
      expect(String(error)).toMatch(/PORT/);
      expect(String(error)).toMatch(/DEFAULT_LOCALE/);
    }
  });
});
