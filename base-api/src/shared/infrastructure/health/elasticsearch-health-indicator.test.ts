import { createServer, type IncomingHttpHeaders, type Server } from "node:http";
import { afterEach, describe, expect, it } from "vitest";
import { ElasticsearchHealthIndicator } from "./elasticsearch-health-indicator.ts";

type StubResponse = { status: number; body: unknown };

let server: Server | undefined;

async function startStub(
  response: StubResponse,
): Promise<{ url: string; requests: IncomingHttpHeaders[] }> {
  const requests: IncomingHttpHeaders[] = [];
  server = createServer((req, res) => {
    requests.push(req.headers);
    res.writeHead(response.status, { "content-type": "application/json" });
    res.end(JSON.stringify(response.body));
  });
  await new Promise<void>((resolve) => server?.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  const port = typeof address === "object" && address !== null ? address.port : 0;
  return { url: `http://127.0.0.1:${port}`, requests };
}

afterEach(async () => {
  await new Promise((resolve) => server?.close(resolve));
  server = undefined;
});

describe("ElasticsearchHealthIndicator", () => {
  it.each(["green", "yellow"])("passes when the cluster is %s", async (status) => {
    const { url } = await startStub({ status: 200, body: { status } });

    await expect(new ElasticsearchHealthIndicator({ url }).check()).resolves.toBeUndefined();
  });

  it("fails when the cluster is red", async () => {
    const { url } = await startStub({ status: 200, body: { status: "red" } });

    await expect(new ElasticsearchHealthIndicator({ url }).check()).rejects.toThrow(/red/);
  });

  it("fails on a non-success http status", async () => {
    const { url } = await startStub({ status: 401, body: {} });

    await expect(new ElasticsearchHealthIndicator({ url }).check()).rejects.toThrow(/401/);
  });

  it("sends the api key when configured", async () => {
    const { url, requests } = await startStub({ status: 200, body: { status: "green" } });

    await new ElasticsearchHealthIndicator({ url, apiKey: "key-123" }).check();

    expect(requests[0]?.authorization).toBe("ApiKey key-123");
  });
});
