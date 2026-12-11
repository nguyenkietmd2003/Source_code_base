import { Writable } from "node:stream";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { runWithRequestContext } from "#/shared/infrastructure/request-context/request-context.ts";
import { createLogger, toApplicationLogger } from "./create-logger.ts";

const logLineSchema = z.record(z.string(), z.unknown());

function captureLogs(): { stream: Writable; lines: () => Record<string, unknown>[] } {
  const chunks: string[] = [];
  const stream = new Writable({
    write(chunk: Buffer, _encoding, callback) {
      chunks.push(chunk.toString());
      callback();
    },
  });
  const lines = (): Record<string, unknown>[] =>
    chunks.map((chunk) => logLineSchema.parse(JSON.parse(chunk)));
  return { stream, lines };
}

describe("createLogger", () => {
  it("redacts sensitive fields", () => {
    const { stream, lines } = captureLogs();
    const logger = toApplicationLogger(createLogger({ level: "info", pretty: false }, stream));

    logger.info({ user: { password: "secret-value", email: "a@b.c" }, token: "abc" }, "login");

    const [line] = lines();
    expect(line).toMatchObject({
      user: { password: "[REDACTED]", email: "a@b.c" },
      token: "[REDACTED]",
    });
  });

  it("adds the request id from the current request context", () => {
    const { stream, lines } = captureLogs();
    const logger = toApplicationLogger(createLogger({ level: "info", pretty: false }, stream));

    runWithRequestContext({ requestId: "req-1" }, () => {
      logger.child({ component: "test" }).warn({}, "inside request");
    });

    expect(lines()[0]).toMatchObject({ requestId: "req-1", component: "test", level: "warn" });
  });
});
