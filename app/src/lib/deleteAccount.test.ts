import { describe, expect, it } from "vitest";
import { canDelete } from "./deleteAccount";

describe("canDelete", () => {
  it("needs the exact word", () => {
    expect(canDelete("DELETE")).toBe(true);
    expect(canDelete("  DELETE ")).toBe(true);
    expect(canDelete("delete")).toBe(false);
    expect(canDelete("")).toBe(false);
  });
});
