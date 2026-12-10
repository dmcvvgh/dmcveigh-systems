import { describe, expect, it, vi } from "vitest";
import { supabaseOrigin } from "./supabase";

describe("supabaseOrigin", () => {
  it("keeps a correct project URL as is", () => {
    expect(supabaseOrigin("https://abc.supabase.co")).toBe("https://abc.supabase.co");
  });

  it("drops extra paths, slashes, and spaces", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(supabaseOrigin("https://abc.supabase.co/rest/v1/")).toBe("https://abc.supabase.co");
    expect(supabaseOrigin("https://abc.supabase.co/")).toBe("https://abc.supabase.co");
    expect(supabaseOrigin(" https://abc.supabase.co ")).toBe("https://abc.supabase.co");
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });

  it("explains a value that is not a web address", () => {
    expect(() => supabaseOrigin("abc.supabase.co")).toThrow(/not a valid web address/);
  });
});
