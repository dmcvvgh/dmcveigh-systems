import { describe, expect, it } from "vitest";
import { buildDemoData } from "./demoData";

const today = new Date(2026, 11, 11, 15, 0); // 11 Dec 2026, 3pm

describe("buildDemoData", () => {
  const d = buildDemoData(today);
  it("makes two weeks of meals, none in the future", () => {
    expect(d.meals.length).toBeGreaterThan(30);
    expect(d.meals.every((m) => new Date(m.eatenAt) <= today)).toBe(true);
    expect(d.meals.every((m) => m.calories > 0)).toBe(true);
  });
  it("puts workouts only on the heavy days", () => {
    expect(d.workouts.length).toBeGreaterThan(0);
    for (const w of d.workouts) {
      const [y, m, day] = w.date.split("-").map(Number);
      expect(d.profile.heavyDays).toContain(new Date(y, m - 1, day).getDay());
    }
  });
  it("has weigh-ins and a goal in the future", () => {
    expect(d.progress.some((p) => p.kind === "weight")).toBe(true);
    expect(d.profile.goal.targetDate > "2026-12-11").toBe(true);
  });
});
