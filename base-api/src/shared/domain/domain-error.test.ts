import { describe, expect, it } from "vitest";
import { DomainError } from "./domain-error.ts";

describe("DomainError", () => {
  it("carries code, kind and details", () => {
    const cause = new Error("root cause");
    const error = new DomainError("USER_NOT_FOUND", "not_found", "User not found", {
      details: [{ field: "id" }],
      cause,
    });

    expect(error).toBeInstanceOf(Error);
    expect(error.code).toBe("USER_NOT_FOUND");
    expect(error.kind).toBe("not_found");
    expect(error.details).toEqual([{ field: "id" }]);
    expect(error.cause).toBe(cause);
  });

  it("defaults details to an empty list", () => {
    expect(new DomainError("CONFLICT", "conflict", "Conflict").details).toEqual([]);
  });
});
