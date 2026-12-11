import { describe, expect, it } from "vitest";
import { complementOf, customFrom, DEFAULT_PREFS, greeting, inkFor, parsePrefs } from "./prefs";
import { logStreak } from "./streak";
import type { Meal } from "./meals";

describe("parsePrefs", () => {
  it("uses the defaults for empty or damaged text", () => {
    expect(parsePrefs(null)).toEqual(DEFAULT_PREFS);
    expect(parsePrefs("{not json")).toEqual(DEFAULT_PREFS);
  });
  it("keeps good values and drops bad ones", () => {
    const p = parsePrefs(JSON.stringify({ mode: "dark", accent: "ocean", ringSize: "huge", name: "Dill", motion: false }));
    expect(p).toMatchObject({ mode: "dark", accent: "ocean", ringSize: "medium", name: "Dill", motion: false });
  });
  it("falls back to volt when custom is chosen but has no valid colour", () => {
    expect(parsePrefs(JSON.stringify({ accent: "custom", custom: { accent: "red" } })).accent).toBe("volt");
  });
  it("accepts a custom colour", () => {
    const p = parsePrefs(JSON.stringify({ accent: "custom", custom: { accent: "#8b5cf6" } }));
    expect(p.accent).toBe("custom");
    expect(p.custom?.accent).toBe("#8b5cf6");
  });
});

describe("colour helpers", () => {
  it("picks readable text", () => {
    expect(inkFor("#c6f432")).toBe("#14140f");
    expect(inkFor("#2f1b8a")).toBe("#ffffff");
  });
  it("rejects a bad colour", () => expect(customFrom("blue")).toBeNull());
  it("makes a different colour for burned", () => expect(complementOf("#2f7bff")).not.toBe("#2f7bff"));
});

describe("greeting", () => {
  it("uses the time of day and the name", () => {
    expect(greeting(9, "Dill")).toBe("Good morning, Dill");
    expect(greeting(14, "")).toBe("Good afternoon");
    expect(greeting(20, " Sam ")).toBe("Good evening, Sam");
  });
});

describe("logStreak", () => {
  const meal = (iso: string): Meal => ({ id: iso, name: "x", calories: 1, protein: 0, fats: 0, carbs: 0, eatenAt: iso, source: "hand" });
  const today = new Date(2026, 11, 10, 15);
  it("counts consecutive days", () => {
    const m = [meal("2026-12-10T08:00:00"), meal("2026-12-09T08:00:00"), meal("2026-12-08T08:00:00"), meal("2026-12-06T08:00:00")];
    expect(logStreak(m, today)).toBe(3);
  });
  it("does not break when today is not logged yet", () => {
    expect(logStreak([meal("2026-12-09T08:00:00")], today)).toBe(1);
  });
  it("is zero with a gap", () => expect(logStreak([meal("2026-12-07T08:00:00")], today)).toBe(0));
});
