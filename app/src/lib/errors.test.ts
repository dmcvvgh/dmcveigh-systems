import { describe, expect, it } from "vitest";
import { messageOf } from "./errors";

describe("messageOf", () => {
  it("reads Error, string and Supabase-style objects", () => {
    expect(messageOf(new Error("boom"), "x")).toBe("boom");
    expect(messageOf("plain", "x")).toBe("plain");
    expect(messageOf({ message: "row level security", code: "42501" }, "x")).toBe("row level security");
  });
  it("falls back when there is nothing readable", () => {
    expect(messageOf(null, "fallback")).toBe("fallback");
    expect(messageOf({}, "fallback")).toBe("fallback");
  });
  it("explains a missing delete function", () => {
    expect(messageOf({ message: "Could not find the function public.delete_my_account without parameters in the schema cache" }, "x")).toMatch(/schema\.sql/);
  });
});
