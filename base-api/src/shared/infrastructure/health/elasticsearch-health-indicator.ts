import { z } from "zod";
import type { ElasticsearchConfig } from "#/config/app-config.ts";
import type { HealthIndicator } from "./health-indicator.ts";

const clusterHealthSchema = z.object({ status: z.enum(["green", "yellow", "red"]) });

const HEALTHY_STATUSES = new Set(["green", "yellow"]);

export class ElasticsearchHealthIndicator implements HealthIndicator {
  readonly name = "elasticsearch";
  private readonly config: ElasticsearchConfig;

  constructor(config: ElasticsearchConfig) {
    this.config = config;
  }

  async check(): Promise<void> {
    const response = await fetch(new URL("/_cluster/health", this.config.url), {
      headers: this.buildHeaders(),
    });
    if (!response.ok) {
      throw new Error(`Elasticsearch responded with HTTP ${response.status}`);
    }
    const { status } = clusterHealthSchema.parse(await response.json());
    if (!HEALTHY_STATUSES.has(status)) {
      throw new Error(`Elasticsearch cluster status is ${status}`);
    }
  }

  private buildHeaders(): Record<string, string> {
    return this.config.apiKey === undefined
      ? {}
      : { authorization: `ApiKey ${this.config.apiKey}` };
  }
}
