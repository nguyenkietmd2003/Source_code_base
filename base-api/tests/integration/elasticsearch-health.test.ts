import {
  ElasticsearchContainer,
  type StartedElasticsearchContainer,
} from "@testcontainers/elasticsearch";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { ElasticsearchHealthIndicator } from "#/shared/infrastructure/health/elasticsearch-health-indicator.ts";

describe("Elasticsearch health against a real cluster", () => {
  let elasticsearch: StartedElasticsearchContainer;

  beforeAll(async () => {
    elasticsearch = await new ElasticsearchContainer("elasticsearch:9.5.7")
      .withEnvironment({ "xpack.security.enabled": "false", ES_JAVA_OPTS: "-Xms512m -Xmx512m" })
      .start();
  });

  afterAll(async () => {
    await elasticsearch.stop();
  });

  it("reports the cluster as healthy", async () => {
    const indicator = new ElasticsearchHealthIndicator({ url: elasticsearch.getHttpUrl() });

    await expect(indicator.check()).resolves.toBeUndefined();
  });
});
