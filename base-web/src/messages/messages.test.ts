import { describe, expect, it } from "vitest";
import en from "./en.json";
import vi from "./vi.json";

function collectKeys(value: unknown, prefix = ""): string[] {
  if (typeof value !== "object" || value === null) {
    return [prefix];
  }
  return Object.entries(value).flatMap(([key, child]) =>
    collectKeys(child, prefix === "" ? key : `${prefix}.${key}`),
  );
}

describe("messages", () => {
  it("has the same keys in every locale", () => {
    expect(collectKeys(en).sort()).toEqual(collectKeys(vi).sort());
  });
});
